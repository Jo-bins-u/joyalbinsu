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
  /** Kept out of sight while the landing intro plays. */
  hidden?: boolean;
}

/** Magazine-style masthead: title on the left, sections in the middle, dateline on the right. */
export default function Nav({ onOpenAdmin, showAdmin, scrollY, hidden = false }: NavProps) {
  const active = useActiveSection(['hero', ...LINKS.map((l) => l.id)]);
  const scrolled = scrollY > 40;

  return (
    <nav className={[scrolled && 'scrolled', hidden && 'intro-hidden'].filter(Boolean).join(' ') || undefined}>
      <a href="#hero" className="nav-logo">Joyal Binsu</a>
      <ul className="nav-links">
        {LINKS.map((link) => (
          <li key={link.id}>
            <a href={`#${link.id}`} className={active === link.id ? 'active' : ''}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <span className="nav-meta">
        {showAdmin ? (
          <button className="nav-admin" onClick={onOpenAdmin}>
            Admin
          </button>
        ) : (
          <>Bangalore — {new Date().getFullYear()}</>
        )}
      </span>
    </nav>
  );
}
