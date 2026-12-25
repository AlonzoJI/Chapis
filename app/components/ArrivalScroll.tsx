'use client';

import { useEffect } from 'react';
import { takePendingScroll } from '@/app/lib/pendingScroll';

/**
 * On the home page: scrolls to the section a "back" link asked for, and
 * strips a #section from old shared links so the address stays chapis.me.
 */
export default function ArrivalScroll() {
  useEffect(() => {
    // Wait a frame: other components (the Experience tabs) still resize
    // themselves in their own effects, which would shift the target.
    const frame = requestAnimationFrame(() => {
      const section = takePendingScroll();
      const target = section ? document.getElementById(section) : null;
      if (!target) return;
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    });
    if (window.location.hash) {
      // The browser has already scrolled to the #section; just tidy the URL.
      history.replaceState(history.state, '', window.location.pathname + window.location.search);
    }
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
