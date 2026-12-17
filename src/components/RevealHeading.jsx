import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Multi-line heading with a masked line-by-line reveal.
 * `lines` is an array of React nodes; each entry becomes one line.
 * Content is fully visible without JS / with reduced motion.
 */
export default function RevealHeading({ as: Tag = 'h2', lines, className = '', id, start = 'top 84%' }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el.querySelectorAll('.line__inner'),
          { yPercent: 125, rotate: 1.5 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.95,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: { trigger: el, start, once: true },
          },
        );
      }, el);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [start]);

  return (
    <Tag ref={ref} id={id} className={`reveal-heading ${className}`.trim()}>
      {lines.map((line, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <span className="line" key={index}>
          <span className="line__inner">{line}</span>
        </span>
      ))}
    </Tag>
  );
}
