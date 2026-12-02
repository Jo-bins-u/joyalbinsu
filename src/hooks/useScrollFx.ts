import { useEffect } from 'react';

/**
 * Scroll-scrubbed effects for any element marked `data-sfx`.
 *
 * Each marked element gets a CSS variable `--p` running 0 → 1 as it travels up
 * the screen: 0 when its top is at `data-sfx-start` (a fraction of the viewport
 * height, default 1 = bottom edge) and 1 when its top reaches `data-sfx-end`
 * (default 0.45). CSS then turns `--p` into motion, so effects play forward
 * when scrolling down and rewind when scrolling back up.
 *
 * Performance: positions are measured only on resize / layout change, never in
 * the frame loop; each frame just does arithmetic on window.scrollY and writes
 * `--p` (rounded, and only when it changed). Put `data-sfx` on an element that
 * isn't itself transformed, and animate its children.
 * Reduced motion: every element is set to its finished state (`--p: 1`).
 */
export function useScrollFx(deps: unknown[] = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-sfx]'));
    if (!els.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.style.setProperty('--p', '1'));
      return;
    }

    let tops: number[] = [];
    let starts: number[] = [];
    let ends: number[] = [];
    const last: string[] = els.map(() => '');
    let raf = 0;

    const measure = () => {
      const y = window.scrollY;
      tops = els.map((el) => el.getBoundingClientRect().top + y);
      starts = els.map((el) => parseFloat(el.dataset.sfxStart ?? '1'));
      ends = els.map((el) => parseFloat(el.dataset.sfxEnd ?? '0.45'));
      update();
    };

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      els.forEach((el, i) => {
        const top = tops[i] - y;
        const from = starts[i] * vh;
        const to = ends[i] * vh;
        const p = Math.min(1, Math.max(0, (from - top) / Math.max(1, from - to)));
        const v = p.toFixed(3);
        if (v !== last[i]) {
          last[i] = v;
          el.style.setProperty('--p', v);
        }
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    // Layout above can change (the pinned About section sets its own height, fonts load…).
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
