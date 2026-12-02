import StarGlyph from './StarGlyph';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Editorial ornaments scattered down the whole page — ink rings, red dots,
 * print registration marks, asterisks, sea-wave squiggles, halftone patches
 * and little italic serif words. Each drifts at its own speed (some against
 * the scroll), and some turn as you scroll, so the page feels layered and
 * alive. They sit behind all content and never take clicks.
 */

type Kind = 'disc' | 'ring' | 'reg' | 'star' | 'wave' | 'dots' | 'word' | 'rule' | 'plus';

interface Item {
  kind: Kind;
  /** Position down the page (0–100% of the main content height) and across it (0–100vw). */
  top: number;
  left: number;
  size: number;
  /** Parallax speed relative to the page: negative drifts up faster, positive lags behind. */
  speed: number;
  /** Degrees turned per 1000px scrolled. */
  spin?: number;
  word?: string;
  tone?: 'ink' | 'accent' | 'blue';
}

const WORDS = ['fig.', '&', '§', '¶', 'no.', 'ibid.', '→', 'cf.', 'p. 04', '†'];
const KINDS: Kind[] = ['ring', 'reg', 'star', 'wave', 'dots', 'word', 'disc', 'rule', 'plus', 'word', 'ring', 'star'];

/** Deterministic pseudo-random so the layout is the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildItems(): Item[] {
  const rnd = seeded(20261201);
  const items: Item[] = [];
  const count = 46;
  for (let i = 0; i < count; i++) {
    const kind = KINDS[i % KINDS.length];
    // Mostly in the margins, a few drifting across the middle.
    const side = rnd();
    const left = side < 0.4 ? rnd() * 12 : side < 0.8 ? 86 + rnd() * 11 : 15 + rnd() * 70;
    const tones: Item['tone'][] = ['ink', 'ink', 'accent', 'blue'];
    items.push({
      kind,
      top: 4 + (i / count) * 94 + (rnd() - 0.5) * 3,
      left,
      size: kind === 'dots' ? 70 + rnd() * 60 : kind === 'wave' ? 90 + rnd() * 70 : kind === 'rule' ? 60 + rnd() * 80 : 18 + rnd() * 34,
      speed: (rnd() - 0.5) * 0.7,
      spin: kind === 'reg' || kind === 'star' || kind === 'plus' || kind === 'ring' ? (rnd() - 0.5) * 120 : kind === 'rule' ? 30 : 0,
      word: kind === 'word' ? WORDS[Math.floor(rnd() * WORDS.length)] : undefined,
      tone: kind === 'disc' ? 'accent' : tones[Math.floor(rnd() * tones.length)],
    });
  }
  return items;
}

const ITEMS = buildItems();

function Ornament({ item }: { item: Item }): ReactNode {
  const s = item.size;
  switch (item.kind) {
    case 'disc':
      return <span className="dc-disc" style={{ width: s * 0.6, height: s * 0.6 }} />;
    case 'ring':
      return <span className="dc-ring" style={{ width: s, height: s }} />;
    case 'reg':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="20" cy="20" r="11" />
          <path d="M20 2v36M2 20h36" />
        </svg>
      );
    case 'plus':
      return (
        <svg width={s * 0.7} height={s * 0.7} viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6">
          <path d="M10 1v18M1 10h18" />
        </svg>
      );
    case 'star':
      return <StarGlyph size={Math.round(s * 0.95)} />;
    case 'word':
      return <span className="dc-word" style={{ fontSize: s * 0.9 }}>{item.word}</span>;
    case 'wave':
      return (
        <svg width={s} height={s * 0.22} viewBox="0 0 100 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M2 11c8-9 16-9 24 0s16 9 24 0 16-9 24 0 16 9 24 0" />
        </svg>
      );
    case 'dots':
      return <span className="dc-dots" style={{ width: s, height: s }} />;
    case 'rule':
      return <span className="dc-rule" style={{ width: s }} />;
  }
}

export default function ScrollDecor() {
  const layerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;
    if (!layer || !host || reduceMotion) return;
    const els = Array.from(layer.children) as HTMLElement[];
    let bases: number[] = [];
    let raf = 0;

    const measure = () => {
      const h = host.offsetHeight;
      bases = ITEMS.map((it) => (it.top / 100) * h);
      update();
    };
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const mid = y + window.innerHeight / 2;
      els.forEach((el, i) => {
        const it = ITEMS[i];
        const base = bases[i] ?? 0;
        if (Math.abs(base - mid) > window.innerHeight * 2.2) return; // off-screen: leave it
        const dy = (mid - base) * it.speed;
        const sway = Math.sin((y + i * 400) / 600) * 10;
        el.style.transform = `translate3d(${sway}px, ${dy}px, 0) rotate(${(y / 1000) * (it.spin ?? 0)}deg)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduceMotion]);

  return (
    <div className="scroll-decor" ref={layerRef} aria-hidden="true">
      {ITEMS.map((it, i) => (
        <span
          key={i}
          className={`dc dc-${it.tone}${it.left > 12 && it.left < 86 ? ' dc-mid' : ''}`}
          style={{ top: `${it.top}%`, left: `${it.left}vw` } as CSSProperties}
        >
          <Ornament item={it} />
        </span>
      ))}
    </div>
  );
}
