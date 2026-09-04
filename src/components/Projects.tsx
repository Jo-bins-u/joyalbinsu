import { FolderGit2 } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import ProjectCard from './ProjectCard';
import type { Project } from '../types';

interface ProjectsProps {
  projects: Project[];
}

const CARD_COLORS = ['#22d3ee', '#a78bfa', '#f472b6', '#34d399'];

export default function Projects({ projects }: ProjectsProps) {
  return (
    <section id="projects">
      <Reveal><SectionHeader icon={<FolderGit2 size={18} />} title="Projects" color="#f472b6" /></Reveal>
      <Reveal className="projects-grid" stagger>
        {projects.map((project, i) => (
          <div key={project.id}>
            <ProjectCard project={project} color={CARD_COLORS[i % CARD_COLORS.length]} />
          </div>
        ))}
      </Reveal>
    </section>
  );
}
