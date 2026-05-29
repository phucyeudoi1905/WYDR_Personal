-- Phase 3: Database Restructuring & Optimization
-- Run AFTER phase-1-schema.sql and phase-2-images.sql

-- ================================================================
-- 1. CREATE CATEGORIES TABLE
-- ================================================================

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) <= 100),
  icon_name text not null default 'MoreHorizontal',
  color_hex text not null default '#a4b0be' check (char_length(color_hex) <= 9),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Unique constraint: one category name per user
create unique index if not exists idx_categories_user_name
  on public.categories(user_id, lower(name));

create index if not exists idx_categories_user_id
  on public.categories(user_id);

-- Updated_at trigger
drop trigger if exists set_categories_updated_at on public.categories;
create trigger set_categories_updated_at
before update on public.categories
for each row
execute function public.handle_updated_at();

-- RLS
alter table public.categories enable row level security;

drop policy if exists "categories_select_own" on public.categories;
create policy "categories_select_own"
  on public.categories for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "categories_insert_own" on public.categories;
create policy "categories_insert_own"
  on public.categories for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "categories_update_own" on public.categories;
create policy "categories_update_own"
  on public.categories for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "categories_delete_own" on public.categories;
create policy "categories_delete_own"
  on public.categories for delete to authenticated
  using (auth.uid() = user_id);

-- ================================================================
-- 2. SEED DEFAULT CATEGORIES FOR EXISTING USERS
--    (New users get categories via a trigger below)
-- ================================================================

-- Function to seed default categories for a given user
create or replace function public.seed_default_categories(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (user_id, name, icon_name, color_hex, is_default) values
    (target_user_id, 'Food & Drink',       'UtensilsCrossed', '#ff6b6b', true),
    (target_user_id, 'Living',             'Home',            '#4ecdc4', true),
    (target_user_id, 'Education',          'GraduationCap',   '#45b7d1', true),
    (target_user_id, 'Personal',           'User',            '#f9ca24', true),
    (target_user_id, 'Fuel / Gas',         'Fuel',            '#f0932b', true),
    (target_user_id, 'Transport',          'Car',             '#6c5ce7', true),
    (target_user_id, 'Entertainment',      'Gamepad2',        '#e056fd', true),
    (target_user_id, 'Shopping',           'ShoppingBag',     '#00d2d3', true),
    (target_user_id, 'Health',             'HeartPulse',      '#ff4757', true),
    (target_user_id, 'Bills & Utilities',  'Receipt',         '#7bed9f', true),
    (target_user_id, 'Savings',            'PiggyBank',       '#ffa502', true),
    (target_user_id, 'Other',             'MoreHorizontal',  '#a4b0be', true)
  on conflict do nothing;
end;
$$;

-- Seed defaults for all existing users
do $$
declare
  uid uuid;
begin
  for uid in select id from auth.users loop
    perform public.seed_default_categories(uid);
  end loop;
end;
$$;

-- Update the new-user trigger to also seed categories
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;

  -- Seed default categories for the new user
  perform public.seed_default_categories(new.id);

  return new;
end;
$$;

-- ================================================================
-- 3. ADD category_id FK TO EXPENSES
-- ================================================================

-- Add the new FK column (nullable initially for migration)
alter table public.expenses
  add column if not exists category_id uuid references public.categories(id) on delete set null;

create index if not exists idx_expenses_category_id
  on public.expenses(category_id);

-- ================================================================
-- 4. UPDATE TASKS TABLE: add tag + completed_at
-- ================================================================

alter table public.tasks
  add column if not exists tag text check (char_length(tag) <= 100);

alter table public.tasks
  add column if not exists completed_at timestamptz;

create index if not exists idx_tasks_tag on public.tasks(tag);
create index if not exists idx_tasks_completed_at on public.tasks(completed_at);

-- Trigger: auto-set completed_at when status changes to 'done'
create or replace function public.handle_task_completion()
returns trigger
language plpgsql
as $$
begin
  -- When status changes to 'done', record the completion timestamp
  if new.status = 'done' and (old.status is distinct from 'done') then
    new.completed_at = now();
  end if;
  -- When status changes away from 'done', clear completed_at
  if new.status <> 'done' and (old.status = 'done') then
    new.completed_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists set_task_completed_at on public.tasks;
create trigger set_task_completed_at
before update on public.tasks
for each row
execute function public.handle_task_completion();

-- Backfill completed_at for already-done tasks
update public.tasks
  set completed_at = updated_at
  where status = 'done' and completed_at is null;

-- ================================================================
-- 5. CREATE TRACKED_GRAPHS TABLE
-- ================================================================

create table if not exists public.tracked_graphs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tracked_tag text not null check (char_length(tracked_tag) <= 100),
  theme_color text not null default '#00ff88' check (char_length(theme_color) <= 9),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Unique: one graph per tag per user
create unique index if not exists idx_tracked_graphs_user_tag
  on public.tracked_graphs(user_id, lower(tracked_tag));

create index if not exists idx_tracked_graphs_user_id
  on public.tracked_graphs(user_id);

-- Updated_at trigger
drop trigger if exists set_tracked_graphs_updated_at on public.tracked_graphs;
create trigger set_tracked_graphs_updated_at
before update on public.tracked_graphs
for each row
execute function public.handle_updated_at();

-- RLS
alter table public.tracked_graphs enable row level security;

drop policy if exists "tracked_graphs_select_own" on public.tracked_graphs;
create policy "tracked_graphs_select_own"
  on public.tracked_graphs for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "tracked_graphs_insert_own" on public.tracked_graphs;
create policy "tracked_graphs_insert_own"
  on public.tracked_graphs for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "tracked_graphs_update_own" on public.tracked_graphs;
create policy "tracked_graphs_update_own"
  on public.tracked_graphs for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "tracked_graphs_delete_own" on public.tracked_graphs;
create policy "tracked_graphs_delete_own"
  on public.tracked_graphs for delete to authenticated
  using (auth.uid() = user_id);

-- Enforce max 4 tracked graphs per user via trigger
create or replace function public.enforce_max_tracked_graphs()
returns trigger
language plpgsql
as $$
declare
  graph_count integer;
begin
  select count(*) into graph_count
    from public.tracked_graphs
    where user_id = new.user_id;

  if graph_count >= 4 then
    raise exception 'Maximum of 4 tracked graphs per user. Please delete one before adding a new one.';
  end if;

  return new;
end;
$$;

drop trigger if exists check_max_tracked_graphs on public.tracked_graphs;
create trigger check_max_tracked_graphs
before insert on public.tracked_graphs
for each row
execute function public.enforce_max_tracked_graphs();
