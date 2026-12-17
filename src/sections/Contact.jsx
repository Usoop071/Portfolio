import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SectionIntro from '../components/SectionIntro.jsx';
import Icon from '../components/Icons.jsx';
import Footer from '../components/Footer.jsx';
import { assets, journeyLog, site } from '../data/site.js';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';

function Stamp() {
  return (
    <div className="stamp" aria-hidden="true">
      <svg viewBox="0 0 124 124" className="stamp__svg" focusable="false">
        <defs>
          <path
            id="stamp-path"
            d="M62,62 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
          />
        </defs>
        <circle cx="62" cy="62" r="59" fill="#FFD83D" stroke="#171717" strokeWidth="3" />
        <circle
          cx="62"
          cy="62"
          r="35"
          fill="#FFFDF6"
          stroke="#171717"
          strokeWidth="2.5"
        />
        <text className="stamp__text">
          <textPath href="#stamp-path" startOffset="0" textLength="276" lengthAdjust="spacing">
            STILL BUILDING · STILL EXPLORING ·
          </textPath>
        </text>
        <rect x="46" y="56" width="5" height="14" fill="#4169E1" stroke="#171717" strokeWidth="1.6" />
        <rect x="53" y="49" width="5" height="21" fill="#FFD83D" stroke="#171717" strokeWidth="1.6" />
        <rect x="60" y="52" width="5" height="18" fill="#50BF72" stroke="#171717" strokeWidth="1.6" />
        <rect x="67" y="43" width="5" height="27" fill="#FF6B5B" stroke="#171717" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(site.email);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const area = document.createElement('textarea');
        area.value = site.email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        success = document.execCommand('copy');
        document.body.removeChild(area);
      } catch {
        success = false;
      }
    }

    setCopied(success);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section id="contact" className="section section--contact" aria-labelledby="contact-title">
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="contact-top"
        data-side="left"
        data-pos="top"
        data-label="06 · NEXT CHAPTER"
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="contact-mid"
        data-side="left"
        style={{ top: '86%' }}
        aria-hidden="true"
      />

      <div className="container">
        <SectionIntro
          id="contact-title"
          number="CH.06"
          label="THE NEXT CHAPTER"
          tone="yellow"
          kicker="THE JOURNEY IS STILL LOADING"
          lines={[
            <>Still building.</>,
            <>
              <span className="mark mark--yellow">Still exploring.</span>
            </>,
          ]}
          lead="There's a lot more to understand, build, and experiment with. This journey is just getting started."
        />

        <div className="contact-grid">
          <div className="contact-card-wrap" data-reveal="left" data-vine-grab="contact-card">
            <div className="contact-card">
              <div className="contact-card__head">
                <span className="tag tag--yellow">
                  <i className="tag__sq tag__sq--ink" aria-hidden="true" />
                  SAY HELLO
                </span>
                <span className="contact-card__status">
                  <i className="status-dot status-dot--green" aria-hidden="true" />
                  KATHMANDU · UTC+5:45
                </span>
              </div>

              <p className="contact-card__label">EMAIL / DIRECT LINE</p>
              <a className="contact-card__email" href={`mailto:${site.email}`}>
                {site.email}
              </a>

              <p className="contact-card__text">
                Have a question, an idea to trade, or just want to talk about code, Linux and the
                systems in between? Send a note — I&apos;m always up for a good tech conversation.
              </p>

              <div className="contact-card__actions">
                <a className="btn btn--yellow" href={`mailto:${site.email}`}>
                  <Icon name="mail" size={17} /> Email me <span aria-hidden="true">↗</span>
                </a>
                <button type="button" className="btn btn--paper" onClick={handleCopy}>
                  <Icon name={copied ? 'check' : 'copy'} size={17} />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? 'copied' : 'copy'}
                      initial={{ opacity: 0, y: reducedMotion ? 0 : 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.16 }}
                    >
                      {copied ? 'Copied to clipboard' : 'Copy email'}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>

              <div className="contact-card__socials">
                <a
                  href={site.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                >
                  <Icon name="github" size={18} />
                  <span>
                    <small>CODE &amp; EXPERIMENTS</small>
                    GITHUB <span aria-hidden="true">↗</span>
                  </span>
                </a>
                {site.linkedin ? (
                  <a
                    href={site.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-link"
                  >
                    <Icon name="linkedin" size={18} />
                    <span>
                      <small>PROFESSIONAL</small>
                      LINKEDIN <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                ) : (
                  <span
                    className="social-link social-link--pending"
                    aria-disabled="true"
                    title="Add a LinkedIn profile URL in src/data/site.js to activate this link."
                  >
                    <Icon name="linkedin" size={18} />
                    <span>
                      <small>LINK PENDING</small>
                      LINKEDIN <span>[ add URL in site.js ]</span>
                    </span>
                  </span>
                )}
              </div>

              <div className="contact-card__foot">
                <span>
                  <i className="status-dot status-dot--yellow" aria-hidden="true" /> OPEN TO
                  QUESTIONS &amp; IDEAS
                </span>
                <span className="contact-card__prompt" aria-hidden="true">
                  usoop@journey:~$ <b>say_hello</b>
                </span>
              </div>
            </div>
          </div>

          <div className="contact-side">
            <figure className="contact-portrait" data-reveal="right" data-vine-grab="contact-portrait">
              <span className="contact-portrait__block" aria-hidden="true" />
              <div className="contact-portrait__media">
                <img
                  src={assets.profile}
                  alt="Portrait of Utsab Shah in Kathmandu, Nepal."
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              </div>
              <figcaption className="contact-portrait__caption">
                <span>UTSAB SHAH</span>
                <span>KATHMANDU · NEPAL</span>
              </figcaption>
              <Stamp />
            </figure>

            <nav className="contact-log" aria-label="Journey recap" data-reveal="right" data-vine-grab="contact-log">
              <p className="contact-log__title">JOURNEY LOG / 07 STOPS</p>
              <ul>
                {journeyLog.map((item) => (
                  <li key={item.no}>
                    <a href={item.href}>
                      <span className="contact-log__no">{item.no}</span>
                      <span className="contact-log__label">{item.label}</span>
                      <span className="contact-log__arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      <div className="contact-endcap">
        <span className="contact-endcap__text" aria-hidden="true">
          END OF THREAD · START OF NEXT
        </span>
        <span
          className="thread-anchor thread-anchor--end"
          data-thread-node
          data-node-id="end"
          data-side="center"
          data-label="STILL BUILDING · STILL EXPLORING"
          data-variant="terminal"
          aria-hidden="true"
        />
      </div>

      <Footer />
    </section>
  );
}
