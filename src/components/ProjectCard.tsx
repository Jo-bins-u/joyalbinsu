import type { CSSProperties } from 'react';
import { ExternalLink } from 'lucide-react';
import { useScrollTilt } from '../hooks/useScrollTilt';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  color: string;
}

export default function ProjectCard({ project, color }: ProjectCardProps) {
  const reduceMotion = useReducedMotion();
  const { ref, deg } = useScrollTilt<HTMLDivElement>({ maxDeg: 6, disabled: reduceMotion });
  const cssVars = { '--proj-color': color } as CSSProperties;

  return (
    <div
      ref={ref}
      className="tilt-wrap"
      style={{ transform: `perspective(1400px) rotateX(${deg}deg)` }}
    >
      <div className="project-card" style={cssVars}>
        <div className="project-top">
          <div className="project-name">{project.name}</div>
          <span className="project-num">{String(project.id).padStart(3, '0')}</span>
        </div>
        <p className="project-desc">{project.description}</p>
        <div className="project-tags">
          {project.tags.map((tag) => (
            <span
              className={`project-tag${project.featuredTags?.includes(tag) ? ' featured' : ''}`}
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
        {project.liveUrl && (
          <div className="project-links">
            <a
              href={project.liveUrl}
              className="btn-outline project-link-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              Live Demo <ExternalLink size={12} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
