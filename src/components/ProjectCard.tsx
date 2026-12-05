import type { CSSProperties } from 'react';
import { ExternalLink, GitBranch } from 'lucide-react';
import { useScrollTilt } from '../hooks/useScrollTilt';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  color: string;
  /** Turn off the card's own scroll tilt (when a parent supplies its own depth motion). */
  tilt?: boolean;
}

export default function ProjectCard({ project, color, tilt = true }: ProjectCardProps) {
  const reduceMotion = useReducedMotion();
  const { ref, deg } = useScrollTilt<HTMLDivElement>({ maxDeg: 6, disabled: reduceMotion || !tilt });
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
        {(project.liveUrl || project.codeUrl) && (
          <div className="project-links">
            {project.liveUrl && (
              <a href={project.liveUrl} className="btn-outline project-link-btn" target="_blank" rel="noopener noreferrer">
                Live Demo <ExternalLink size={12} />
              </a>
            )}
            {project.codeUrl && (
              <a href={project.codeUrl} className="btn-outline project-link-btn" target="_blank" rel="noopener noreferrer">
                <GitBranch size={12} /> Code
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
