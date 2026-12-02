import { useEffect, useState, type Ref } from 'react';
import { useActiveSection } from '../hooks/useActiveSection';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'internships', label: 'Internships' },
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
  /** The masthead name; the cover name flies into it as you scroll (NameDock). */
  logoRef?: Ref<HTMLAnchorElement>;
}

/**
 * Magazine-style masthead: title on the left, sections in the middle, dateline
 * on the right. On phones the links move into a full-screen "contents" menu.
 */
export default function Nav({ onOpenAdmin, showAdmin, scrollY, hidden = false, logoRef }: NavProps) {
  const active = useActiveSection(['hero', ...LINKS.map((l) => l.id)]);
  const scrolled = scrollY > 40;
  const [menuOpen, setMenuOpen] = useState(false);

  // Lock the page behind the open menu; Esc closes it.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.classList.add('menu-open');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <nav className={[scrolled && 'scrolled', hidden && 'intro-hidden'].filter(Boolean).join(' ') || undefined}>
        <a href="#hero" className="nav-logo" ref={logoRef} aria-label="Joyal Binsu">
          <span className="nl-w">Joyal</span> <span className="nl-w is-accent">Binsu</span>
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
        <span className="nav-meta">
          {showAdmin ? (
            <button className="nav-admin" onClick={onOpenAdmin}>
              Admin
            </button>
          ) : (
            <>Bangalore — {new Date().getFullYear()}</>
          )}
        </span>
        <button
          className="nav-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </nav>

      <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' is-open' : ''}`} aria-hidden={!menuOpen}>
        <span className="mobile-menu-label">Contents</span>
        <ol>
          {LINKS.map((link, i) => (
            <li key={link.id} style={{ transitionDelay: menuOpen ? `${0.05 + i * 0.04}s` : '0s' }}>
              <a href={`#${link.id}`} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
                <b>{String(i + 1).padStart(2, '0')}</b>
                {link.label}
              </a>
            </li>
          ))}
        </ol>
        <span className="mobile-menu-foot">Bangalore — {new Date().getFullYear()}</span>
      </div>
    </>
  );
}
