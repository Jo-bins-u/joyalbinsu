import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Weighted, inertial page scrolling powered by Lenis (https://github.com/darkroomengineering/lenis).
 *
 * - Mouse wheels and trackpads glide and settle instead of stepping.
 * - In-page links (#about, #projects…) glide to their section (`anchors`).
 * - Paused while the landing intro plays or the phone menu is open.
 * - Touch scrolling stays native (phones/tablets already have momentum).
 * - Reduced-motion users: Lenis stops smoothing on its own (`respectReducedMotion`, on by default).
 * - Anything marked `data-lenis-prevent` (the admin modal, message boxes) scrolls on its own.
 */

/** How quickly the page catches up each frame (lower = heavier, floatier). */
const LERP = 0.085;

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: LERP,
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false, // keep native touch scrolling
      anchors: true,
      autoRaf: false, // driven by the loop below — exactly one driver
    });

    let raf = requestAnimationFrame(function frame(time) {
      lenis.raf(time); // milliseconds
      raf = requestAnimationFrame(frame);
    });

    // Pause while the page is locked (intro playing, phone menu open).
    const syncLock = () => {
      const locked = document.body.classList.contains('intro-active') || document.body.classList.contains('menu-open') || document.body.classList.contains('reader-open');
      if (locked) lenis.stop();
      else lenis.start();
    };
    syncLock();
    const lockObserver = new MutationObserver(syncLock);
    lockObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => {
      cancelAnimationFrame(raf);
      lockObserver.disconnect();
      lenis.destroy();
    };
  }, []);
}
