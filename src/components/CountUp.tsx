import { useEffect, useRef, useState } from 'react';

/**
 * Counts a number up from 0 the first time it comes into view, like an
 * instrument needle settling. Keeps any suffix ("50+" counts to 50, then shows
 * the "+"). Shows the final value straight away under reduced motion.
 */
export default function CountUp({ value, ms = 1400 }: { value: number | string; ms?: number }) {
  const text = String(value);
  const match = text.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : NaN;
  const suffix = match ? match[2] : '';
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || Number.isNaN(target)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(target);
      return;
    }
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / ms);
          const eased = 1 - Math.pow(1 - t, 3);
          setN(Math.round(target * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, ms]);

  if (Number.isNaN(target)) return <span>{text}</span>;
  const done = n === target;
  return (
    <span ref={ref} className="count-up" aria-label={text}>
      <span aria-hidden="true">{n ?? target}{done ? suffix : ''}</span>
    </span>
  );
}
