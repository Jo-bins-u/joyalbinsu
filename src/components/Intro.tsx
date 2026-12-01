import { useEffect, useRef, useState, type RefObject } from 'react';
import NameMark from './NameMark';

/** Mask rise (see the `name-rise` keyframes in index.css) plus a short hold. */
const REVEAL_MS = 2500;
/** Time for the name to glide from centre-stage onto the hero heading. */
const FLOW_MS = 1150;
const FONT_WAIT_MS = 2500;

type Phase = 'waiting' | 'playing' | 'settled';

interface IntroProps {
  /** The hero heading's wordmark — where the intro name lands. */
  targetRef: RefObject<HTMLElement>;
  /** Called as the name starts gliding to the side (reveal the rest of the page). */
  onFlow: () => void;
  /** Called once the name has landed; the overlay can be removed. */
  onDone: () => void;
}

/**
 * Full-screen landing intro: on a blank screen each line of the name rises
 * into view from behind an invisible edge at its baseline, then the name
 * glides into its place on the left of the hero. Click, Esc, Enter or Space
 * skips it.
 */
export default function Intro({ targetRef, onFlow, onDone }: IntroProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>('waiting');

  useEffect(() => {
    let alive = true;
    const timers: number[] = [];
    const anims: Animation[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    const finish = () => {
      if (!alive) return;
      alive = false;
      onFlow();
      onDone();
    };

    const glide = () => {
      const mark = markRef.current;
      const target = targetRef.current;
      const backdrop = backdropRef.current;
      if (!alive || !mark || !target || !backdrop) return finish();

      const from = mark.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const dx = to.left - from.left;
      const dy = to.top - from.top;
      const scale = from.height ? to.height / from.height : 1;

      onFlow();
      anims.push(
        mark.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1)' },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})` },
          ],
          { duration: FLOW_MS, easing: 'cubic-bezier(0.83, 0, 0.17, 1)', fill: 'forwards' },
        ),
        backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: FLOW_MS * 0.8,
          delay: FLOW_MS * 0.2,
          easing: 'ease-in-out',
          fill: 'forwards',
        }),
      );
      later(() => {
        if (!alive) return;
        alive = false;
        onDone();
      }, FLOW_MS);
    };

    // Wait for the display font so the name is laid out (and measured) in the real serif, not a fallback.
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, FONT_WAIT_MS))]).then(() => {
      if (!alive) return;
      setPhase('playing');
      // Once both lines are up, drop the masks (so nothing can clip during the glide).
      later(() => setPhase('settled'), REVEAL_MS - 250);
      later(glide, REVEAL_MS);
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    const overlay = overlayRef.current;
    overlay?.addEventListener('click', finish);
    window.addEventListener('keydown', onKey);

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      anims.forEach((a) => a.cancel());
      overlay?.removeEventListener('click', finish);
      window.removeEventListener('keydown', onKey);
    };
    // Runs once per mount; the callbacks are stable setters from App.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={overlayRef} className={`intro is-${phase}`} aria-hidden="true">
      <div ref={backdropRef} className="intro-backdrop" />
      <div className="hero-name intro-name">
        <NameMark markRef={markRef} />
      </div>
    </div>
  );
}
