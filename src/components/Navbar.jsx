import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Logo from './Logo.jsx';
import Icon from './Icons.jsx';
import ProgressIndicator from './ProgressIndicator.jsx';
import { navItems, site } from '../data/site.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = navItems.map((item) => item.id);

export default function Navbar() {
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const progressRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  /* Scroll progress bar + active section tracking (one ScrollTrigger, no scroll listeners). */
  useLayoutEffect(() => {
    const positions = { current: [] };
    let lastActive = '';

    const compute = () => {
      positions.current = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return { id, top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity };
      });
    };

    const onUpdate = () => {
      const doc = document.documentElement;
      const y = window.scrollY;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      let current = '';
      for (let i = 0; i < positions.current.length; i += 1) {
        if (positions.current[i].top - 170 <= y) current = positions.current[i].id;
      }
      if (max > 0 && y >= max - 2) current = 'contact';

      if (current !== lastActive) {
        lastActive = current;
        setActive(current);
      }
      if (headerRef.current) headerRef.current.classList.toggle('is-scrolled', y > 16);
    };

    compute();
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate,
      onRefresh: () => {
        compute();
        onUpdate();
      },
    });
    onUpdate();

    return () => trigger.kill();
  }, []);

  /* Mobile menu: Escape to close + scroll lock while open. */
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 960) setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const handleMobileNavigate = (event, id) => {
    event.preventDefault();
    setOpen(false);
    document.body.style.overflow = '';
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (window.history?.replaceState) window.history.replaceState(null, '', `#${id}`);
    });
  };

  return (
    <header className="navbar" ref={headerRef}>
      <div className="navbar__inner">
        <a href="#top" className="navbar__brand" aria-label="Usoop — back to the top">
          <Logo />
        </a>

        <nav className="navbar__links" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="navbar__right">
          <ProgressIndicator />
          <span className="navbar__status">
            <i aria-hidden="true" />
            KTM · NEPAL
          </span>
          <button
            type="button"
            className="navbar__menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'menu'} size={18} />
            <span>{open ? 'CLOSE' : 'MENU'}</span>
          </button>
        </div>
      </div>

      <div className="navbar__progress" aria-hidden="true">
        <span ref={progressRef} className="navbar__progress-fill" />
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mobile-menu__eyebrow">INDEX / THE JOURNEY</p>
            <nav className="mobile-menu__nav" aria-label="Mobile navigation">
              {navItems.map((item, index) => {
                const isActive = active === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`mobile-menu__link ${isActive ? 'is-active' : ''}`}
                    onClick={(event) => handleMobileNavigate(event, item.id)}
                  >
                    <span className="mobile-menu__no">0{index + 1}</span>
                    <span className="mobile-menu__text">{item.label}</span>
                    <Icon name="arrowRight" size={20} />
                  </a>
                );
              })}
            </nav>
            <div className="mobile-menu__foot">
              <a href={site.github} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={16} /> GITHUB ↗
              </a>
              <a href={`mailto:${site.email}`}>
                <Icon name="mail" size={16} /> EMAIL ↗
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
