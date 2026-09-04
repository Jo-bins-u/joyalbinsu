import type { ElementType, ReactNode } from 'react';
import { useReveal } from '../hooks/useReveal';

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  stagger?: boolean;
  className?: string;
  id?: string;
}

export default function Reveal({ children, as: Tag = 'div', stagger = false, className = '', id }: RevealProps) {
  const { ref, inView } = useReveal();
  const classes = [stagger ? 'reveal-stagger' : 'reveal', inView ? 'in-view' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag ref={ref} id={id} className={classes}>
      {children}
    </Tag>
  );
}
