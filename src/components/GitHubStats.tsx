import type { CSSProperties } from 'react';
import { Activity } from 'lucide-react';
import Reveal from './Reveal';
import GitHubStatCard from './GitHubStatCard';
import CountUp from './CountUp';
import { useGitHubStats } from '../hooks/useGitHubStats';

export default function GitHubStats() {
  const { repos, commits, languages, status } = useGitHubStats();

  return (
    <section id="github">
      <div className="github-header" data-sfx data-sfx-start="0.95" data-sfx-end="0.45">
          <div className="github-tag"><Activity size={13} /> TELEMETRY</div>
          <h2 className="github-title">GitHub Activity</h2>
          <p className="github-subtitle">Real-time stats from my public development profile.</p>
      </div>

      {/* A camera focus-pull: the cards start blurred and oversized and snap into focus with the scroll. */}
      <div className="github-stats-grid" data-sfx data-sfx-start="0.98" data-sfx-end="0.4">
        {[
          { v: repos, label: 'Repositories' },
          { v: commits, label: 'Contributions' },
          { v: languages, label: 'Languages' },
        ].map((stat, i) => (
          <div className="gh-slot" key={stat.label} style={{ '--i': i } as CSSProperties}>
            <GitHubStatCard
              value={stat.v == null ? <span className="gh-loading" /> : <CountUp value={stat.v} />}
              label={stat.label}
            />
          </div>
        ))}
      </div>

      <Reveal>
        <div className="github-activity-box">
          <p id="gh-activity-msg" style={status === 'ok' ? { color: 'var(--muted)' } : undefined}>
            {status === 'ok'
              ? 'Profile data successfully synchronized.'
              : status === 'error'
              ? 'Profile data could not be reached at this time.'
              : 'Syncing profile data…'}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
