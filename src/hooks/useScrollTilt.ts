import { useEffect, useRef, useState } from 'react';

interface TiltOptions {
  maxDeg?: number; // max rotateX in degrees
  disabled?: boolean;
}

/**
 * Tracks an element's position relative to the viewport center as the page
 * scrolls and returns a small continuous rotateX value — the element tilts
 * toward the viewer as it enters, sits flat near center, and tilts away as
 * it leaves. Distinct from useReveal (which is a one-shot fade-in): this
 * keeps responding for as long as the element is near the viewport.
 */
export function useScrollTilt<T extends HTMLElement = HTMLDivElement>({
  maxDeg = 7,
  disabled = false,
}: TiltOptions = {}) {
  const ref = useRef<T | null>(null);
  const [deg, setDeg] = useState(0);
  const ticking = useRef(false);

  useEffect(() => {
    if (disabled) {
      setDeg(0);
      return;
    }

    function update() {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const elCenter = rect.top + rect.height / 2;
      const viewCenter = vh / 2;
      // -1 when far above center, +1 when far below center, 0 at center.
      const progress = Math.max(-1, Math.min(1, (elCenter - viewCenter) / (vh / 2)));
      setDeg(progress * maxDeg);
    }

    function onScroll() {
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(() => {
          update();
          ticking.current = false;
        });
      }
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [maxDeg, disabled]);

  return { ref, deg };
}
