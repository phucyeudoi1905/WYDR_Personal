export type ContributionDay = {
  date: string; // YYYY-MM-DD
  count: number;
  intensity: number; // 0.0 to 1.0
};

export type ContributionGridData = {
  id: string; // tracked_graph id
  tag: string;
  color: string;
  days: ContributionDay[];
};
