import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { aboutDetails, achievements, availability, certifications, contactEmail, githubUrl, githubUsername, linkedinUrl, skillGroups } from '../data';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface AboutProps {
  status?: string;
}

/* ---------- moving layers ---------- */

/** Huge outlined words drifting behind the panels. `speed` is relative to the panels (1 = same). */
const BACK_WORDS = [
  { text: 'ABOUT', top: '66%', start: 0.02, speed: 0.35 },
  { text: 'BUILD', top: '4%', start: 0.75, speed: -0.2 },
  { text: 'SECURE', top: '22%', start: 1.25, speed: 0.3 },
  { text: 'LEARN', top: '64%', start: 1.85, speed: 0.45 },
];

/** Skill tags floating in front, a little faster than the panels. */
const TAGS = skillGroups.flatMap((g) => g.skills).filter((_, i) => i % 2 === 0);
const TAG_ROWS = ['9%', '84%', '16%', '78%', '90%', '6%'];

/** Thin code/security symbols that turn as you scroll. */
const SYMBOLS: { node: ReactNode; top: string; start: number; speed: number; spin: number }[] = [
  { node: '{ }', top: '30%', start: 0.42, speed: 0.75, spin: 120 },
  { node: '</>', top: '70%', start: 0.95, speed: 1.2, spin: -90 },
  { node: <span className="sym-ring" />, top: '14%', start: 1.5, speed: 0.6, spin: 180 },
  { node: <ShieldCheck size={30} strokeWidth={1.2} />, top: '74%', start: 2.05, speed: 0.85, spin: -60 },
  { node: '+', top: '40%', start: 2.6, speed: 1.15, spin: 270 },
];

/** Staggered fade-up for panel content, driven by the panel's focus `--in` (0 → 1). */
const step = (k: number) => ({ '--k': k } as CSSProperties);

/** The intro line, read word by word as you scroll (before the strip starts moving). */
const STATEMENT: { text: string; accent?: boolean; breakAfter?: boolean }[] = [
  { text: 'I' },
  { text: 'build' },
  { text: 'intelligent', accent: true },
  { text: 'systems', breakAfter: true },
  { text: 'that' },
  { text: 'stay' },
  { text: 'secure', accent: true },
];
/** Academic years that have co-curricular roles, oldest first. */
const ACHIEVEMENT_YEARS = Array.from(new Set(achievements.map((a) => a.year)));

/** Scroll spent reading the intro line, as a fraction of the viewport height. */
const READ_SCROLL = 0.9;
/** Scroll spent moving from one panel to the next (including its pause), in viewport heights. */
const PANEL_SCROLL = 1.25;
/** Share of each panel-to-panel stretch spent holding still on the current panel. */
const HOLD = 0.4;
/** Extra hold on the last panel before the page carries on, in panel stretches. */
const END_HOLD = 0.45;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function About({ status }: AboutProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const layers = layersRef.current;
    if (!section || !track || !layers || reduceMotion) return;

    let distance = 0; // how far the track travels sideways in total
    let readLen = 0; // vertical scroll spent reading the intro line first
    let moveLen = 0; // vertical scroll spent travelling through the panels
    let stops: number[] = []; // track offset that centres each panel
    let raf = 0;
    const words = Array.from(track.querySelectorAll<HTMLElement>('.rw'));
    const panels = Array.from(track.querySelectorAll<HTMLElement>('.hpanel'));
    const intro = track.querySelector<HTMLElement>('.hpanel-intro');
    const movers = Array.from(layers.querySelectorAll<HTMLElement>('[data-speed]'));

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      distance = Math.max(0, track.scrollWidth - vw);
      stops = panels.map((panel, i) =>
        i === 0 ? 0 : Math.min(0, Math.max(-distance, vw / 2 - (panel.offsetLeft + panel.offsetWidth / 2))),
      );
      readLen = vh * READ_SCROLL;
      moveLen = vh * PANEL_SCROLL * (panels.length - 1 + END_HOLD);
      // Vertical room = reading the intro line + travelling the panels; then the page carries on.
      section.style.height = `${readLen + moveLen + vh}px`;
      update();
    };

    const update = () => {
      raf = 0;
      const vw = window.innerWidth;
      const scrolled = -section.getBoundingClientRect().top;

      // Phase 1: read the intro line word by word.
      const lead = window.innerHeight * 0.55; // start reading before the section pins
      const read = clamp01((scrolled + lead) / (readLen + lead));
      words.forEach((word, i) => word.style.setProperty('--w', clamp01(read * words.length - i).toFixed(3)));
      intro?.style.setProperty('--read', read.toFixed(3));

      // Phase 2: panel to panel — hold on each one, then glide to the next.
      const p = moveLen ? clamp01((scrolled - readLen) / moveLen) : 0; // raw progress, for the drifting layers
      const seg = p * (panels.length - 1 + END_HOLD);
      const i = Math.min(panels.length - 1, Math.floor(seg));
      const t = i >= panels.length - 1 ? 0 : easeInOut(clamp01((seg - i - HOLD) / (1 - HOLD)));
      const x = stops.length ? stops[i] + ((stops[i + 1] ?? stops[i]) - stops[i]) * t : 0;
      track.style.transform = `translate3d(${x}px, 0, 0)`;

      // Only the panel in focus shows its content; it fades up as it settles and away as it leaves.
      panels.forEach((panel, k) => {
        const gap = Math.abs((stops[k + 1] ?? stops[k - 1] ?? 0) - stops[k]) || vw;
        const focus = 1 - clamp01(Math.abs(x - stops[k]) / (gap * 0.6));
        panel.style.setProperty('--in', focus.toFixed(3));
      });

      // Drifting layers follow the raw scroll, so they keep moving gently during the pauses.
      movers.forEach((el) => {
        const start = parseFloat(el.dataset.start ?? '0') * vw;
        const speed = parseFloat(el.dataset.speed ?? '1');
        const spin = parseFloat(el.dataset.spin ?? '0');
        el.style.transform = `translate3d(${start - p * distance * speed}px, 0, 0) rotate(${p * spin}deg)`;
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      section.style.height = '';
      track.style.transform = '';
    };
  }, [reduceMotion, isNarrow]);

  const university = aboutDetails.find((d) => d.label === 'University')?.value;
  const degree = aboutDetails.find((d) => d.label === 'Degree')?.value;
  const batch = aboutDetails.find((d) => d.label === 'Batch')?.value;
  const cgpa = aboutDetails.find((d) => d.label === 'CGPA')?.value;

  return (
    <section id="about" ref={sectionRef} className={`hscroll${reduceMotion ? ' is-static' : ''}`} aria-label="About">
      <div className="hscroll-sticky">
        {/* Back layer: slow outlined words */}
        <div className="hs-layer hs-back" ref={layersRef} aria-hidden="true">
          {BACK_WORDS.map((w) => (
            <span key={w.text} className="hs-word" style={{ top: w.top }} data-start={w.start} data-speed={w.speed}>
              {w.text}
            </span>
          ))}
          {SYMBOLS.map((s, i) => (
            <span key={i} className="hs-sym" style={{ top: s.top }} data-start={s.start} data-speed={s.speed} data-spin={s.spin}>
              {s.node}
            </span>
          ))}
          {TAGS.map((t, i) => (
            <span
              key={t}
              className={`hs-tag-wrap${['16%', '78%'].includes(TAG_ROWS[i % TAG_ROWS.length]) ? ' is-inner' : ''}`}
              style={{ top: TAG_ROWS[i % TAG_ROWS.length] }}
              data-start={0.3 + i * 0.32}
              data-speed={1.3 + (i % 3) * 0.15}
            >
              <span className="hs-tag" style={{ animationDelay: `${-i * 0.7}s` }}>{t}</span>
            </span>
          ))}
        </div>

        {/* The panels */}
        <div className="hs-track" ref={trackRef}>
          <article className="hpanel hpanel-intro">
            <span className="hp-label" style={step(0)}>01 — intro</span>
            <h2 className="hp-statement" style={step(1)} aria-label="I build intelligent systems that stay secure.">
              {STATEMENT.map((w, i) => (
                <span key={i} aria-hidden="true">
                  <span className={`rw${w.accent ? ' is-accent' : ''}`}>{w.text}</span>
                  {i === STATEMENT.length - 1 ? <span className="rw rw-dot">.</span> : ' '}
                  {w.breakAfter && <br className="hp-br" />}
                </span>
              ))}
            </h2>
            <p className="hp-sub" style={step(2)}>AI/ML engineer · full-stack developer · security enthusiast</p>
          </article>

          <article className="hpanel">
            <span className="hp-label" style={step(0)}>02 — who I am</span>
            <p className="hp-lead" style={step(1)}>
              A Computer Science student focused on <b>Artificial Intelligence</b>, <b>Machine Learning</b> and{' '}
              <b>Cybersecurity</b>.
            </p>
            <p className="hp-body" style={step(2)}>
              I like building systems that are actually useful — not just demos. From RAG-based chatbots to fake APK
              detection, my work sits where intelligent systems meet security.
            </p>
          </article>

          <article className="hpanel">
            <span className="hp-label" style={step(0)}>03 — education</span>
            <p className="hp-lead" style={step(1)}>{university}</p>
            <div className="hp-facts" style={step(2)}>
              <div><span>Degree</span>{degree}</div>
              <div><span>Honours</span>Cyber Security</div>
              <div><span>Batch</span>{batch}</div>
              {cgpa && <div><span>CGPA</span>{cgpa}</div>}
              {certifications.map((c) => (
                <div key={c.name}><span>Certified</span>{c.name}</div>
              ))}
            </div>
          </article>

          <article className="hpanel hpanel-wide">
            <span className="hp-label" style={step(0)}>04 — achievements</span>
            <div className="hp-achievements">
              {ACHIEVEMENT_YEARS.map((year, k) => (
                <div className="hp-year" key={year} style={step(k + 1)}>
                  <span className="hp-year-label">{year}</span>
                  <ul>
                    {achievements
                      .filter((a) => a.year === year)
                      .map((a) => (
                        <li key={a.role + a.org}>
                          <span className="hp-ach-role">{a.role}</span>
                          <span className="hp-ach-org">{a.org}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>

          <article className="hpanel">
            <span className="hp-label" style={step(0)}>05 — off the clock</span>
            <p className="hp-lead" style={step(1)}>
              A <b>leader</b> at heart. I take on responsibility — and when I'm not building, I'm behind a{' '}
              <b>camera</b>.
            </p>
            <p className="hp-body" style={step(2)}>
              I shoot and edit videos and photos. Turns out a good edit and good code need the same skill: knowing
              what to cut.
            </p>
            <div className="hp-traits" style={step(3)}>
              {['Leadership', 'Ownership', 'Photography', 'Videography', 'Editing'].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>

          <article className="hpanel hpanel-contact">
            <span className="hp-label" style={step(0)}>06 — say hello</span>
            <p className="hp-status" style={step(1)}>
              <span className="hp-status-dot" /> {status || availability || 'Open to opportunities'}
            </p>
            <ul className="hp-links" style={step(2)}>
              <li><a href={`mailto:${contactEmail}`}>{contactEmail}</a></li>
              <li><a href={linkedinUrl} target="_blank" rel="noopener noreferrer">linkedin / joyal-binsu</a></li>
              <li><a href={githubUrl} target="_blank" rel="noopener noreferrer">github / {githubUsername}</a></li>
            </ul>
            <a href="#contact" className="btn-primary hp-cta" style={step(3)}>
              Get in touch <ArrowRight size={14} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
