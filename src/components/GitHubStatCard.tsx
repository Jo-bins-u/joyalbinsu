import type { ReactNode } from 'react';

interface StatCardProps {
  value: ReactNode;
  label: string;
}

/** One telemetry reading. Its scroll motion (the focus-pull) lives on the wrapping .gh-slot. */
export default function GitHubStatCard({ value, label }: StatCardProps) {
  return (
    <div className="github-stat-card">
      <div className="github-stat-value">{value}</div>
      <div className="github-stat-label">{label}</div>
    </div>
  );
}
