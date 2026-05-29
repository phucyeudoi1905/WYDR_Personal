-- Phase 2: Add image support for expenses

-- 1. Add image_url column to expenses table
alter table public.expenses add column if not exists image_url text;

-- 2. Create storage bucket for expense images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'expense-images',
  'expense-images',
  true,
  5242880, -- 5MB limit
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- 3. Storage policies: users can upload to their own folder
create policy "Users can upload expense images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'expense-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can view expense images"
  on storage.objects for select to authenticated
  using (bucket_id = 'expense-images');

create policy "Users can delete own expense images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'expense-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Public access for expense images (since bucket is public)
create policy "Public can view expense images"
  on storage.objects for select to anon
  using (bucket_id = 'expense-images');
