import { useEffect, useState } from 'react';
import { githubUsername } from '../data';

interface GitHubStats {
  repos: number | null;
  commits: string | null;
  languages: number | null;
  status: 'loading' | 'ok' | 'error';
}

interface GitHubRepo {
  language: string | null;
}

export function useGitHubStats(): GitHubStats {
  const [stats, setStats] = useState<GitHubStats>({
    repos: null,
    commits: null,
    languages: null,
    status: 'loading',
  });

  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      try {
        const userRes = await fetch(`https://api.github.com/users/${githubUsername}`);
        if (!userRes.ok) throw new Error('API limit');
        const userData = await userRes.json();

        const reposRes = await fetch(`https://api.github.com/users/${githubUsername}/repos?per_page=100`);
        if (!reposRes.ok) throw new Error('API limit');
        const reposData: GitHubRepo[] = await reposRes.json();

        let commitsCount = 0;
        try {
          const commitsRes = await fetch(`https://api.github.com/search/commits?q=author:${githubUsername}`, {
            headers: { Accept: 'application/vnd.github.cloak-preview' },
          });
          if (commitsRes.ok) {
            const commitsData = await commitsRes.json();
            commitsCount = commitsData.total_count ?? 0;
          }
        } catch {
          // Commit search is best-effort only.
        }

        const langs = new Set<string>();
        reposData.forEach((r) => { if (r.language) langs.add(r.language); });

        if (!cancelled) {
          setStats({
            repos: userData.public_repos,
            commits: commitsCount > 0 ? String(commitsCount) : '50+',
            languages: langs.size,
            status: 'ok',
          });
        }
      } catch {
        if (!cancelled) setStats((s) => ({ ...s, status: 'error' }));
      }
    }

    fetchStats();
    return () => { cancelled = true; };
  }, []);

  return stats;
}
