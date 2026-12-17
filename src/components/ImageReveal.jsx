import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Framed screenshot / photograph with:
 *  - a left-to-right clip-path reveal
 *  - a gentle image scale-down
 *  - subtle scroll parallax
 *  - CSS hover lift on the frame
 */
export default function ImageReveal({
  src,
  alt,
  label,
  caption,
  captionRight,
  aspect = '16 / 10',
  className = '',
  mediaClassName = '',
  imageClassName = '',
  objectPosition = '50% 50%',
  priority = false,
  parallax = true,
  dotTone = 'yellow',
  children,
}) {
  const frameRef = useRef(null);
  const imgRef = useRef(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: frame, start: 'top 84%', once: true },
        });
        tl.fromTo(
          frame,
          { clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'power4.out' },
        ).fromTo(
          img,
          { scale: 1.16 },
          { scale: 1, duration: 1.5, ease: 'power3.out' },
          0,
        );

        if (parallax) {
          gsap.fromTo(
            img,
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }
      }, frame);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [parallax]);

  return (
    <figure
      ref={frameRef}
      className={`image-reveal image-reveal--dot-${dotTone} ${className}`.trim()}
    >
      {label ? (
        <div className="image-reveal__head">
          <span className="image-reveal__label">
            <i className="image-reveal__dot" aria-hidden="true" />
            {label}
          </span>
          <span className="image-reveal__file" aria-hidden="true">
            [ IMG ]
          </span>
        </div>
      ) : null}
      <div className={`image-reveal__media ${mediaClassName}`.trim()} style={{ aspectRatio: aspect }}>
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          className={imageClassName}
          style={{
            objectPosition,
            // Screenshots (parallax off) are shown in full; photos get a little bleed
            // so the parallax tween never reveals an edge.
            height: parallax ? '112%' : '100%',
            top: parallax ? '-6%' : 0,
          }}
        />
        {children}
      </div>
      {caption ? (
        <figcaption className="image-reveal__caption">
          <span className="image-reveal__caption-main">{caption}</span>
          {captionRight ? <span className="image-reveal__caption-side">{captionRight}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
