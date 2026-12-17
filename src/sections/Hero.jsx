import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import Icon from '../components/Icons.jsx';
import Ticker from '../components/Ticker.jsx';
import { assets, site } from '../data/site.js';

export default function Hero() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.06 });

        tl.fromTo(
          '.hero__portrait',
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'power4.out' },
          0,
        )
          .fromTo('.hero__portrait img', { scale: 1.16 }, { scale: 1, duration: 1.5 }, 0)
          .fromTo(
            '.hero__name .line__inner',
            { yPercent: 122 },
            { yPercent: 0, duration: 1.05, stagger: 0.09, ease: 'power4.out' },
            0.12,
          )
          .fromTo(
            '[data-hero-item]',
            { y: 26, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.075 },
            0.24,
          )
          .fromTo(
            '.hero__block',
            { scale: 0 },
            { scale: 1, duration: 0.55, stagger: 0.08, ease: 'back.out(1.7)' },
            0.4,
          )
          .fromTo(
            '.hero__sticker',
            { scale: 0.3, autoAlpha: 0, rotate: -14 },
            {
              scale: 1,
              autoAlpha: 1,
              rotate: (index, el) => parseFloat(el.dataset.rotate || '0'),
              duration: 0.55,
              stagger: 0.12,
              ease: 'back.out(1.8)',
            },
            0.72,
          )
          .fromTo(
            '.hero__portrait-tag',
            { y: 14, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08 },
            0.85,
          );
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" ref={sectionRef}>
      <div className="container hero__grid">
        <div className="hero__copy">
          <div className="hero__meta" data-hero-item>
            <span className="tag tag--ink">
              <i className="tag__sq tag__sq--yellow" aria-hidden="true" />
              PORTFOLIO / 2026
            </span>
            <span className="tag tag--paper">
              <i className="tag__sq tag__sq--green" aria-hidden="true" />
              KATHMANDU, NEPAL · UTC+5:45
            </span>
          </div>

          <p className="hero__eyebrow" data-hero-item>
            HELLO, I&apos;M
          </p>

          <h1 id="hero-title" className="hero__name">
            <span className="line">
              <span className="line__inner">UTSAB</span>
            </span>
            <span className="line">
              <span className="line__inner">
                SHAH<span className="hero__dot" aria-hidden="true" />
              </span>
            </span>
          </h1>

          <div className="hero__identity" data-hero-item>
            <span className="identity-chip">
              aka <strong>USOOP</strong>
            </span>
            <span className="identity-rule" aria-hidden="true" />
            <span className="identity-role">DEVELOPER / TECH ENTHUSIAST</span>
          </div>

          <h2 className="hero__headline" data-hero-item>
            Building things, <span className="mark mark--yellow">breaking things,</span> learning
            everything.
          </h2>

          <p className="hero__intro" data-hero-item>
            I&apos;m a technology enthusiast exploring software development, Linux, cybersecurity,
            robotics, and the systems that power the digital world.
          </p>

          <p className="hero__support" data-hero-item>
            <span className="hero__support-mark" aria-hidden="true">
              //
            </span>
            An ongoing journey through code, systems, and technology.
          </p>

          <div className="hero__actions" data-hero-item>
            <a href="#journey" className="btn btn--blue">
              Explore my journey <Icon name="arrowDown" size={18} />
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ink"
            >
              <Icon name="github" size={17} /> GitHub <span aria-hidden="true">↗</span>
            </a>
            {site.linkedin ? (
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--paper"
              >
                <Icon name="linkedin" size={17} /> LinkedIn <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span
                className="btn btn--pending"
                aria-disabled="true"
                title="Add a LinkedIn profile URL in src/data/site.js to activate this link."
              >
                <Icon name="linkedin" size={17} /> LinkedIn <small>[ link pending ]</small>
              </span>
            )}
          </div>
        </div>

        <div className="hero__visual">
          <span className="hero__block hero__block--yellow" aria-hidden="true" />
          <span className="hero__block hero__block--blue" aria-hidden="true" />
          <span className="hero__block hero__block--grid" aria-hidden="true" />

          <figure className="hero__portrait">
            <div className="hero__portrait-head">
              <span className="hero__portrait-loc">
                <i className="status-dot" aria-hidden="true" />
                KATHMANDU, NEPAL
              </span>
              <span className="hero__portrait-year">2026</span>
            </div>
            <div className="hero__portrait-media">
              <img
                src={assets.profile}
                alt="Utsab Shah standing on a balcony in Kathmandu with mountains behind him."
                fetchpriority="high"
                decoding="async"
                draggable="false"
              />
              <span className="hero__portrait-grain" aria-hidden="true" />
            </div>
            <figcaption className="hero__portrait-foot">
              <span className="hero__portrait-name">UTSAB SHAH</span>
              <span className="hero__portrait-alias">USOOP</span>
              <span className="hero__portrait-id">FIG. 00 / KTM</span>
            </figcaption>
          </figure>

          <div
            className="hero__sticker hero__sticker--yellow"
            data-rotate="-6"
            aria-hidden="true"
          >
            <span>BUILD</span>
            <span>BREAK</span>
            <span>LEARN</span>
          </div>

          <div className="hero__sticker hero__sticker--ink" data-rotate="3" aria-hidden="true">
            <span className="hero__sticker-kicker">CURRENTLY</span>
            <strong>building &amp; breaking</strong>
            <span className="hero__sticker-dots">
              <i />
              <i />
              <i />
            </span>
          </div>

          <div className="hero__portrait-tag" aria-hidden="true">
            <span className="hero__portrait-tag-no">N 27.71°</span>
            <span className="hero__portrait-tag-no">E 85.32°</span>
          </div>
        </div>
      </div>

      {/* The thread begins right here, above the ticker. */}
      <span
        className="thread-anchor thread-anchor--start"
        data-thread-node
        data-node-id="start"
        data-side="center"
        data-label="00 · START HERE"
        data-variant="terminal"
        aria-hidden="true"
      />

      <Ticker />
    </section>
  );
}
