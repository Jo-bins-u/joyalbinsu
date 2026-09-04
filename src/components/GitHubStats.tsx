import { Activity } from 'lucide-react';
import Reveal from './Reveal';
import GitHubStatCard from './GitHubStatCard';
import { useGitHubStats } from '../hooks/useGitHubStats';

export default function GitHubStats() {
  const { repos, commits, languages, status } = useGitHubStats();

  return (
    <section id="github">
      <Reveal>
        <div className="github-header">
          <div className="github-tag"><Activity size={13} /> TELEMETRY</div>
          <h2 className="github-title">GitHub Activity</h2>
          <p className="github-subtitle">Real-time stats from my public development profile.</p>
        </div>
      </Reveal>

      <Reveal className="github-stats-grid" stagger>
        <div><GitHubStatCard value={repos ?? <span className="gh-loading" />} label="Repositories" /></div>
        <div><GitHubStatCard value={commits ?? <span className="gh-loading" />} label="Contributions" /></div>
        <div><GitHubStatCard value={languages ?? <span className="gh-loading" />} label="Languages" /></div>
      </Reveal>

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
