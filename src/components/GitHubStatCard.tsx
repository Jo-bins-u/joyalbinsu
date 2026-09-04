import type { ReactNode } from 'react';
import { useScrollTilt } from '../hooks/useScrollTilt';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface StatCardProps {
  value: ReactNode;
  label: string;
}

export default function GitHubStatCard({ value, label }: StatCardProps) {
  const reduceMotion = useReducedMotion();
  const { ref, deg } = useScrollTilt<HTMLDivElement>({ maxDeg: 8, disabled: reduceMotion });

  return (
    <div ref={ref} className="tilt-wrap" style={{ transform: `perspective(1200px) rotateX(${deg}deg)` }}>
      <div className="github-stat-card">
        <div className="github-stat-value">{value}</div>
        <div className="github-stat-label">{label}</div>
      </div>
    </div>
  );
}
