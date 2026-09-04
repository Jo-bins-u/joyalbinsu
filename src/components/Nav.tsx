import { ShieldHalf } from 'lucide-react';
import { useActiveSection } from '../hooks/useActiveSection';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'game', label: 'Game' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contact' },
];

interface NavProps {
  onOpenAdmin: () => void;
  showAdmin: boolean;
  scrollY: number;
}

export default function Nav({ onOpenAdmin, showAdmin, scrollY }: NavProps) {
  const active = useActiveSection(['hero', ...LINKS.map((l) => l.id)]);
  const scrolled = scrollY > 40;

  return (
    <nav className={scrolled ? 'scrolled' : ''}>
      <a href="#hero" className="nav-logo">
        <ShieldHalf size={18} /> JB
      </a>
      <ul className="nav-links">
        {LINKS.map((link) => (
          <li key={link.id}>
            <a href={`#${link.id}`} className={active === link.id ? 'active' : ''}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      {showAdmin && (
        <button className="nav-admin" onClick={onOpenAdmin}>
          Admin
        </button>
      )}
    </nav>
  );
}
