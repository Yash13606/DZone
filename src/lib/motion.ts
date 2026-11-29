/** Motion setup only. No animation or scrolling starts until the app opts in. */
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

export { gsap, ScrollTrigger, useGSAP };

// Register at import so any useGSAP/ScrollTrigger call is safe before smooth scroll starts.
if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

let activeLenis: Lenis | null = null;

/** Smoothly scroll to a page Y position through Lenis when it runs, otherwise natively. */
export function scrollToY(y: number) {
  const top = Math.max(0, y);
  if (activeLenis) {
    activeLenis.scrollTo(window.scrollY, { immediate: true }); // resync in case something scrolled natively
    activeLenis.scrollTo(top, { duration: 1.1 });
  }
  else window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/**
 * A single GSAP ticker drives Lenis and ScrollTrigger. Call from a mounted
 * client effect and return the result as its cleanup. Native scrolling remains
 * active on reduced-motion devices, including when the preference changes.
 */
export function setupSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {};

  gsap.registerPlugin(ScrollTrigger, useGSAP);
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cleanup = () => {};

  const sync = () => {
    cleanup();
    cleanup = () => {};
    if (preference.matches) return;

    const lenis = new Lenis({ autoRaf: false, anchors: true });
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    activeLenis = lenis;

    cleanup = () => {
      activeLenis = null;
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
    };
  };

  sync();
  preference.addEventListener('change', sync);
  return () => {
    preference.removeEventListener('change', sync);
    cleanup();
  };
}
