import { useEffect, useRef, type CSSProperties } from 'react';
import { FolderGit2 } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import ProjectCard from './ProjectCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Project } from '../types';

interface ProjectsProps {
  projects: Project[];
}

const CARD_COLORS = ['#d9442b', '#23407a', '#b7791f', '#2f6b4f'];

/** Short label for the big background text; falls back to the first part of the name. */
function shortNameOf(project: Project) {
  return project.shortName ?? project.name.split(/\s+[-—–]\s+/)[0];
}

/**
 * Projects as parallax rows. Each row has three depths that move at
 * different speeds as it passes through the viewport:
 *   back  — a huge outlined number and the project's short name (slower),
 *   mid   — the project card (moves with the page),
 *   front — a small glowing accent ring (faster).
 * Rows alternate sides. The speeds are applied in CSS from each row's `--rel`
 * (its distance from the viewport centre: -1 above … 0 centred … 1 below).
 */
export default function Projects({ projects }: ProjectsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const list = listRef.current;
    if (!list || reduceMotion) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      list.querySelectorAll<HTMLElement>('.pp-row').forEach((row) => {
        const r = row.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return; // far off-screen: skip
        const rel = Math.max(-1.3, Math.min(1.3, (r.top + r.height / 2 - vh / 2) / vh));
        row.style.setProperty('--rel', rel.toFixed(4));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      list.querySelectorAll<HTMLElement>('.pp-row').forEach((row) => row.style.removeProperty('--rel'));
    };
  }, [reduceMotion, projects.length]);

  return (
    <section id="projects">
      <Reveal><SectionHeader icon={<FolderGit2 size={18} />} title="Projects" color="#b7791f" /></Reveal>
      <div className="pp-list" ref={listRef}>
        {projects.map((project, i) => {
          const color = CARD_COLORS[i % CARD_COLORS.length];
          return (
            <div
              key={project.id}
              className={`pp-row${i % 2 ? ' is-flip' : ''}`}
              style={{ '--proj-color': color } as CSSProperties}
            >
              <div className="pp-layer pp-back" aria-hidden="true">
                <span className="pp-num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="pp-layer pp-title-layer" aria-hidden="true">
                <span className="pp-title">{shortNameOf(project)}</span>
              </div>
              <Reveal className="pp-card">
                <ProjectCard project={project} color={color} />
              </Reveal>
              <div className="pp-layer pp-front" aria-hidden="true">
                <span className="pp-ring" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
