import type { CSSProperties } from 'react';
import { Code2, Brain, Globe, ShieldCheck } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { skillGroups } from '../data';

const GROUP_STYLE: Record<string, { icon: JSX.Element; color: string }> = {
  Languages: { icon: <Code2 size={14} />, color: '#d9442b' },
  'AI / ML': { icon: <Brain size={14} />, color: '#23407a' },
  Web: { icon: <Globe size={14} />, color: '#b7791f' },
  Security: { icon: <ShieldCheck size={14} />, color: '#2f6b4f' },
};

export default function Skills() {
  return (
    <section id="skills">
      <Reveal><SectionHeader icon={<Code2 size={18} />} title="Stack" color="#23407a" /></Reveal>
      <Reveal className="skills-grid" stagger>
        {skillGroups.map((group) => {
          const style = GROUP_STYLE[group.label];
          const cssVars = { '--group-color': style?.color } as CSSProperties;
          return (
          <div className="skill-group" key={group.label} style={cssVars}>
            <div className="skill-group-label">{style?.icon}{group.label}</div>
            <div className="skill-tags">
              {group.skills.map((skill) => (
                <span className="skill-tag" key={skill}>{skill}</span>
              ))}
            </div>
          </div>
          );
        })}
      </Reveal>
    </section>
  );
}
