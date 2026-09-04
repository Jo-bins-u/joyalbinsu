import type { ReactNode, CSSProperties } from 'react';

interface SectionHeaderProps {
  icon: ReactNode;
  title: string;
  color: string; // hex or css color value
}

export default function SectionHeader({ icon, title, color }: SectionHeaderProps) {
  const style = {
    '--icon-bg': `${color}1a`,
    '--icon-border': `${color}4d`,
    '--icon-color': color,
  } as CSSProperties;

  return (
    <div className="section-header">
      <span className="section-badge" style={style}>{icon}</span>
      <h2 className="section-title">{title}</h2>
      <div className="section-line" />
    </div>
  );
}
