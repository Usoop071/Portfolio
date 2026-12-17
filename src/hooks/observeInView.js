/**
 * Run `onEnter` once for each target when it scrolls into view.
 *
 * Uses IntersectionObserver rather than ScrollTrigger so reveal animations are
 * independent of ScrollTrigger.refresh() calls made by the journey thread and
 * parallax. Once started, a GSAP tween is never reset or frozen by a refresh —
 * it always runs smoothly to completion.
 */
export function observeInView(targets, onEnter, options = {}) {
  const elements = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
  if (!elements.length) return () => {};

  if (typeof IntersectionObserver === 'undefined') {
    elements.forEach((el) => onEnter(el));
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        onEnter(entry.target);
      });
    },
    {
      root: null,
      threshold: 0,
      ...options,
    },
  );

  elements.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
