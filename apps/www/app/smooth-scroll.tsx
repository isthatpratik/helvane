"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/** Gap under the floating nav when a target has no `scroll-margin-top`. */
const NAV_GAP = 96;

/**
 * Smooth wheel scrolling for the site, with Lenis.
 * - Touch keeps the native scroll, so phones feel the same as before.
 * - Reduced motion turns smoothing off (Lenis default `respectReducedMotion`).
 * - Nested scroll areas (code panels, feeds, menus) scroll on their own.
 * - Same-page anchor links land at the target's `scroll-margin-top`.
 *   Demos above the target can change height while the page scrolls past them
 *   (streams, reveals). When the scroll ends, we aim once more.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.12,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });

    // Lenis already subtracts `scroll-margin-top`. Add the nav gap only when it is not set.
    const offsetOf = (el: HTMLElement) => (parseFloat(getComputedStyle(el).scrollMarginTop) ? 0 : -NAV_GAP);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.hash.slice(1);
      const target = id ? document.getElementById(decodeURIComponent(id)) : null;
      if (!link || !target) return;
      event.preventDefault();
      history.pushState(null, "", link.hash);
      const offset = offsetOf(target);
      lenis.scrollTo(target, {
        offset,
        onComplete: () => {
          const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
          const drift = target.getBoundingClientRect().top - margin + offset;
          if (Math.abs(drift) > 2) lenis.scrollTo(target, { offset, duration: 0.4 });
        },
      });
    };
    document.addEventListener("click", onClick);

    // An open modal dialog must not move the page behind it.
    const sync = () => (document.querySelector("dialog[open]") ? lenis.stop() : lenis.start());
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    return () => {
      document.removeEventListener("click", onClick);
      observer.disconnect();
      lenis.destroy();
    };
  }, []);
  return null;
}
