import { availability, resumeUrl } from '../data';
import StarGlyph from './StarGlyph';
import type { CSSProperties, Ref } from 'react';
import { Download } from 'lucide-react';
import NameMark from './NameMark';
import Silhouette from './Silhouette';

export type IntroStage = 'intro' | 'flow' | 'done';

interface HeroProps {
  bio?: string;
  /** Pixels scrolled; drives the cover's parallax layers (0 = still). */
  scroll?: number;
  /** Where the landing intro is: the hero holds back its content until the name has glided in. */
  stage?: IntroStage;
  /** The heading's wordmark, used by the intro as its landing target. */
  nameRef?: Ref<HTMLSpanElement>;
}

const INDEX = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

const delay = (s: number) => ({ '--d': `${s}s` } as CSSProperties);

/** Ornaments that live on the cover itself, each at its own depth (see .hero-orn in index.css). */
const ORNAMENTS: { kind: string; top: string; left: string; k: number; spin: number; tone: string }[] = [
  { kind: 'wave', top: '78%', left: '46%', k: 0.55, spin: 0, tone: 'dc-blue' },
  { kind: 'star', top: '22%', left: '50%', k: -0.35, spin: 0.25, tone: 'dc-accent' },
  { kind: 'ring', top: '14%', left: '93%', k: 0.7, spin: 0, tone: 'dc-ink' },
  { kind: 'reg', top: '64%', left: '57%', k: -0.2, spin: -0.3, tone: 'dc-ink' },
  { kind: 'word', top: '40%', left: '52%', k: 0.3, spin: 0, tone: 'dc-ink' },
  { kind: 'plus', top: '9%', left: '64%', k: -0.5, spin: 0.4, tone: 'dc-blue' },
];

function CoverOrnament({ kind }: { kind: string }) {
  switch (kind) {
    case 'wave':
      return (
        <svg width="130" height="28" viewBox="0 0 100 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M2 11c8-9 16-9 24 0s16 9 24 0 16-9 24 0 16 9 24 0" />
        </svg>
      );
    case 'star':
      return <StarGlyph size={34} />;
    case 'ring':
      return <span className="dc-ring" style={{ width: 64, height: 64 }} />;
    case 'reg':
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="20" cy="20" r="11" />
          <path d="M20 2v36M2 20h36" />
        </svg>
      );
    case 'plus':
      return (
        <svg width="22" height="22" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6">
          <path d="M10 1v18M1 10h18" />
        </svg>
      );
    default:
      return <span className="dc-word" style={{ fontSize: 26 }}>fig.</span>;
  }
}

/** The hero, laid out like a magazine cover. */
/**
 * The hero, laid out like a magazine cover. As you scroll away every layer
 * moves at its own speed: the big "No. 04" and the red disc lag far behind,
 * the silhouette sinks gently, "Joyal" and "Binsu" slide apart, and the text
 * lifts away faster than the page. Speeds live in index.css (`--hs` × k).
 */
export default function Hero({ bio, scroll = 0, stage = 'done', nameRef }: HeroProps) {
  const stageClass = stage === 'done' ? 'is-revealed is-named' : stage === 'flow' ? 'is-revealed' : undefined;

  return (
    <section id="hero" className={stageClass} style={{ '--hs': scroll } as CSSProperties}>
      <span className="hero-bgword" aria-hidden="true">No. 04</span>
      <div className="hero-orns" aria-hidden="true">
        {ORNAMENTS.map((o, i) => (
          <span
            key={i}
            className={`hero-orn ${o.tone}`}
            style={{ top: o.top, left: o.left, '--k': o.k, '--spin': o.spin } as CSSProperties}
          >
            <CoverOrnament kind={o.kind} />
          </span>
        ))}
      </div>
      <div className="hero-sub hero-reveal" style={delay(0.5)}>
        <span>The Portfolio Issue</span>
        <span>AI · ML · Cybersecurity · Full-Stack</span>
        <span>No. 04</span>
      </div>

      {/* The cover figure drifts slower than the text as you scroll. */}
      <figure className="hero-fig">
        <span className="hero-disc hero-reveal" style={delay(0.55)} />
        <span className="hero-figure hero-reveal" style={delay(0.7)}>
          <Silhouette className="hero-silhouette" />
        </span>
        <figcaption className="hero-reveal" style={delay(1.2)}>Fig. 01 — The author, by the sea</figcaption>
      </figure>

      <div className="hero-content">
        <div className="hero-kicker hero-reveal" style={delay(0.6)}>ML/AI Engineer &amp; Full-Stack Developer</div>
        <h1 className="hero-name" aria-label="Joyal Binsu">
          <NameMark markRef={nameRef} />
        </h1>
        <div className={`hero-cols hero-reveal${bio ? ' is-single' : ''}`} style={delay(0.9)}>
          {bio ? (
            <p>{bio}</p>
          ) : (
            <>
              <p>
                Fourth-year computer science student at CHRIST University, Bangalore, specialising in AI and machine
                learning with honours in cyber security.
              </p>
              <p>
                I build intelligent systems that stay secure — from retrieval-augmented chatbots to tools that catch
                malicious Android apps.
              </p>
            </>
          )}
        </div>
        <div className="hero-actions hero-reveal" style={delay(1.1)}>
          <a href="#projects" className="btn-primary">View Projects</a>
          <a href={resumeUrl} target="_blank" rel="noopener" className="btn-outline"><Download size={13} /> Resume</a>
          <span className="hero-stats">
            <b>8+</b> projects built <i>·</i> <b>8.9</b> CGPA
          </span>
        </div>
        {availability && (
          <p className="hero-avail hero-reveal" style={delay(1.2)}>
            <span className="hero-avail-dot" aria-hidden="true" />
            {availability}
          </p>
        )}
      </div>

      <div className="hero-index hero-reveal" style={delay(1.3)} role="navigation" aria-label="Sections">
        {INDEX.map((item, i) => (
          <a key={item.id} href={`#${item.id}`}>
            <b>{String(i + 1).padStart(2, '0')}</b>
            {item.label}
          </a>
        ))}
      </div>
    </section>
  );
}
