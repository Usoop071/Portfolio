import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { observeInView } from '../hooks/observeInView.js';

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
      const inners = Array.from(el.querySelectorAll('.line__inner'));
      if (!inners.length) return undefined;

      gsap.set(inners, { yPercent: 125, rotate: 1.5, willChange: 'transform' });

      const disconnect = observeInView(
        el,
        () => {
          gsap.to(inners, {
            yPercent: 0,
            rotate: 0,
            duration: 1,
            stagger: 0.09,
            ease: 'power4.out',
            force3D: true,
            clearProps: 'transform,willChange',
          });
        },
        { rootMargin: '0px 0px -9% 0px' },
      );

      return () => {
        disconnect();
        gsap.killTweensOf(inners);
      };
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
