import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { observeInView } from '../hooks/observeInView.js';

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
      const cleanups = [];
      let revealTl = null;

      gsap.set(frame, { clipPath: 'inset(0% 100% 0% 0%)', willChange: 'clip-path' });
      gsap.set(img, { scale: 1.16, willChange: 'transform' });

      cleanups.push(
        observeInView(
          frame,
          () => {
            revealTl = gsap.timeline({
              defaults: { ease: 'power3.out' },
              onComplete: () => {
                gsap.set(frame, { clearProps: 'clipPath,willChange' });
                gsap.set(img, { clearProps: 'willChange' });
              },
            });
            revealTl
              .to(
                frame,
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'power4.out' },
                0,
              )
              .to(img, { scale: 1, duration: 1.45 }, 0);
          },
          { rootMargin: '0px 0px -10% 0px' },
        ),
      );

      cleanups.push(() => {
        if (revealTl) revealTl.kill();
      });

      if (parallax) {
        cleanups.push(() => gsap.killTweensOf(img));
        const parallaxTween = gsap.fromTo(
          img,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          },
        );
        cleanups.push(() => {
          if (parallaxTween.scrollTrigger) parallaxTween.scrollTrigger.kill();
          parallaxTween.kill();
        });
      }

      return () => cleanups.forEach((cleanup) => cleanup());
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
