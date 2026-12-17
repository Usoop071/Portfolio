import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { observeInView } from './hooks/observeInView.js';
import Navbar from './components/Navbar.jsx';
import JourneyThread from './components/JourneyThread.jsx';
import Hero from './sections/Hero.jsx';
import LinuxJourney from './sections/LinuxJourney.jsx';
import WebDevelopment from './sections/WebDevelopment.jsx';
import Blocksort from './sections/Blocksort.jsx';
import HomeServer from './sections/HomeServer.jsx';
import Interests from './sections/Interests.jsx';
import Contact from './sections/Contact.jsx';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const mainRef = useRef(null);

  /* One place for all generic scroll reveals, staggered groups and parallax. */
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups = [];

      const offsetFor = (dir, distance) => {
        if (dir === 'left') return { x: -distance, y: 0 };
        if (dir === 'right') return { x: distance, y: 0 };
        return { x: 0, y: distance };
      };

      // Start reveals a little before the element reaches the bottom edge so
      // they are already gliding in as they enter the viewport.
      const revealOptions = { rootMargin: '0px 0px -9% 0px' };

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        const delay = parseFloat(el.dataset.revealDelay || '0');
        const rawDir = el.dataset.reveal;
        const dir = rawDir && rawDir !== 'true' ? rawDir : 'up';
        const distance = parseFloat(el.dataset.revealDistance || '38');
        const from = offsetFor(dir, distance);

        gsap.set(el, { ...from, autoAlpha: 0, willChange: 'transform, opacity' });

        cleanups.push(
          observeInView(
            el,
            () => {
              gsap.to(el, {
                x: 0,
                y: 0,
                autoAlpha: 1,
                duration: 0.9,
                delay,
                ease: 'power3.out',
                force3D: true,
                clearProps: 'transform,opacity,visibility,willChange',
              });
            },
            revealOptions,
          ),
        );
      });

      gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
        const children = Array.from(group.children);
        if (!children.length) return;
        const mode = group.dataset.revealGroup || 'up';
        const offsets = children.map((_, index) => {
          if (mode === 'alternate') {
            return offsetFor(index % 2 === 0 ? 'left' : 'right', 42);
          }
          if (mode === 'left' || mode === 'right') return offsetFor(mode, 42);
          return offsetFor('up', 34);
        });

        gsap.set(children, {
          x: (index) => offsets[index].x,
          y: (index) => offsets[index].y,
          autoAlpha: 0,
          willChange: 'transform, opacity',
        });

        cleanups.push(
          observeInView(
            group,
            () => {
              gsap.to(children, {
                x: 0,
                y: 0,
                autoAlpha: 1,
                duration: 0.85,
                stagger: 0.085,
                ease: 'power3.out',
                force3D: true,
                clearProps: 'transform,opacity,visibility,willChange',
              });
            },
            revealOptions,
          ),
        );
      });

      gsap.utils.toArray('[data-parallax]').forEach((el) => {
        const amount = parseFloat(el.dataset.parallax || '8');
        gsap.fromTo(
          el,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      return () => cleanups.forEach((cleanup) => cleanup());
    });

    const refresh = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(refresh);

    window.addEventListener('load', refresh);
    if (document.fonts?.ready) document.fonts.ready.then(refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', refresh);
      mm.revert();
    };
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main" ref={mainRef} className="page-main">
        <Hero />
        <LinuxJourney />
        <WebDevelopment />
        <Blocksort />
        <HomeServer />
        <Interests />
        <Contact />
        <JourneyThread />
      </main>
    </>
  );
}
