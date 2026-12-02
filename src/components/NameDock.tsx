import { useEffect, useRef, type RefObject } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface NameDockProps {
  /** The cover's wordmark (`.name-mark` in the hero heading). */
  heroNameRef: RefObject<HTMLElement>;
  /** The masthead logo, which holds one `.nl-w` span per word. */
  logoRef: RefObject<HTMLElement>;
  /** Off until the landing intro has finished. */
  active: boolean;
}

/** Scroll distance (in viewport heights) over which the name flies from the cover into the masthead. */
const DOCK = 0.34;
/** How far the two words drift apart mid-flight (parallax), as a share of the viewport width. */
const SPREAD = 0.07;

/** Quick lift-off, gentle landing — keeps the name clear of the text scrolling up behind it. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * One continuous name from top to bottom of the page.
 *  - At the top it's the big cover name.
 *  - As you scroll, the name stays on screen while "Joyal" and "Binsu" drift
 *    apart (parallax), then the same two words shrink and glide up into the
 *    masthead, closing back together into the small "Joyal Binsu" that stays put
 *    for the rest of the page.
 * It's tied to scroll position, so scrolling back up flies it back out.
 *
 * How: while flying, a fixed "flyer" copy is shown, positioned each frame
 * between the cover lines' resting place and the masthead words' live boxes,
 * so the hand-off at both ends is seamless.
 */
export default function NameDock({ heroNameRef, logoRef, active }: NameDockProps) {
  const flyerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const hero = heroNameRef.current;
    const logo = logoRef.current;
    const flyer = flyerRef.current;
    if (!active || !hero || !logo || !flyer) return;

    const heroInks = Array.from(hero.querySelectorAll<HTMLElement>('.ink'));
    const logoWords = Array.from(logo.querySelectorAll<HTMLElement>('.nl-w'));
    const flyLines = Array.from(flyer.querySelectorAll<HTMLElement>('.fly-line'));
    let raf = 0;
    let state = '';

    const setState = (next: 'cover' | 'flying' | 'docked') => {
      if (next === state) return;
      state = next;
      hero.style.visibility = next === 'cover' ? '' : 'hidden';
      flyer.style.visibility = next === 'flying' ? 'visible' : 'hidden';
      logo.style.visibility = next === 'docked' ? 'visible' : 'hidden';
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const y = window.scrollY;
      const raw = clamp01(y / (DOCK * vh));
      const t = easeOut(raw);

      if (y < 1) return setState('cover');
      if (raw >= 1) return setState('docked');
      setState('flying');

      // Parallax: the words drift apart, most in the middle of the flight, then close up again.
      const drift = reduceMotion ? 0 : Math.sin(Math.PI * raw) * SPREAD * vw;

      flyLines.forEach((line, i) => {
        const ink = heroInks[i];
        const to = logoWords[i]?.getBoundingClientRect();
        if (!ink || !to) return;
        // Where this line sits on the cover with the page at the top (the cover has scrolled by y since).
        const from = ink.getBoundingClientRect();
        if (!from.width) return;
        const startLeft = from.left;
        const startTop = from.top + y;
        const scaleEnd = to.width / from.width;
        // "Joyal" sits near the left edge, so it drifts less than "Binsu" and never leaves the screen.
        const x = Math.max(6, startLeft + (to.left - startLeft) * t + (i === 0 ? -drift * 0.35 : drift));
        const top = startTop + (to.top - startTop) * t;
        const s = 1 + (scaleEnd - 1) * t;
        line.style.transform = `translate3d(${x.toFixed(2)}px, ${top.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      hero.style.visibility = '';
      logo.style.visibility = '';
      flyer.style.visibility = 'hidden';
    };
  }, [active, heroNameRef, logoRef, reduceMotion]);

  return (
    <div className="name-flyer" ref={flyerRef} aria-hidden="true">
      {/* Same typography as the cover's name lines; each word flies on its own. */}
      <span className="hero-name fly-line">
        <span className="ink"><span className="ink-static">Joyal</span></span>
      </span>
      <span className="hero-name fly-line is-accent">
        <span className="ink"><span className="ink-static">Binsu</span></span>
      </span>
    </div>
  );
}
