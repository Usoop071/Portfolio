import SectionIntro from '../components/SectionIntro.jsx';
import ImageReveal from '../components/ImageReveal.jsx';
import Icon from '../components/Icons.jsx';
import {
  assets,
  blocksortAlgorithms,
  blocksortFeatures,
  blocksortSpecs,
  blocksortTags,
  site,
} from '../data/site.js';

const BEFORE = [
  { h: 46, c: '#4169E1' },
  { h: 86, c: '#FF6B5B' },
  { h: 28, c: '#FFD83D' },
  { h: 68, c: '#4169E1' },
  { h: 42, c: '#50BF72' },
  { h: 98, c: '#FF6B5B' },
];

const AFTER = [28, 42, 46, 68, 86, 98];

function SortBars() {
  const barWidth = 16;
  const gap = 8;

  return (
    <div className="sortbars" aria-hidden="true">
      <div className="sortbars__head">
        <span className="sortbars__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="sortbars__file">sort_demo.bars</span>
      </div>
      <svg viewBox="0 0 360 136" className="sortbars__svg" focusable="false">
        <line x1="10" y1="116" x2="350" y2="116" stroke="#171717" strokeWidth="2.5" />
        {BEFORE.map((bar, index) => (
          <rect
            key={`before-${bar.h}`}
            x={12 + index * (barWidth + gap)}
            y={113 - bar.h}
            width={barWidth}
            height={bar.h}
            fill={bar.c}
            stroke="#171717"
            strokeWidth="2.5"
          />
        ))}
        <path
          d="M160 66h24m-7-6 7 6-7 6"
          fill="none"
          stroke="#171717"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {AFTER.map((h, index) => (
          <rect
            key={`after-${h}`}
            x={198 + index * (barWidth + gap)}
            y={113 - h}
            width={barWidth}
            height={h}
            fill="#50BF72"
            stroke="#171717"
            strokeWidth="2.5"
          />
        ))}
        <text x="12" y="131" className="sortbars__label">
          BEFORE
        </text>
        <text x="326" y="131" className="sortbars__label" textAnchor="middle">
          AFTER
        </text>
      </svg>
    </div>
  );
}

export default function Blocksort() {
  return (
    <section id="projects" className="section section--blocksort" aria-labelledby="blocksort-title">
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="blocksort-top"
        data-side="right"
        data-pos="top"
        data-label="03 · BLOCKSORT"
        data-tone="yellow"
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="blocksort-mid-1"
        data-side="right"
        data-tone="yellow"
        style={{ top: '36%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="blocksort-mid-2"
        data-side="right"
        data-tone="yellow"
        style={{ top: '68%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="blocksort-bottom"
        data-side="right"
        data-pos="bottom"
        data-tone="yellow"
        aria-hidden="true"
      />

      <div className="container">
        <div className="blocksort-head">
          <SectionIntro
            id="blocksort-title"
            number="CH.03"
            label="FEATURED PROJECT / BLOCKSORT"
            tone="yellow"
            kicker="A PLAYGROUND FOR ALGORITHMS"
            lines={[
              <>Blocksort —</>,
              <>
                <span className="mark mark--ink">block by block.</span>
              </>,
            ]}
            lead="Blocksort transforms sorting algorithms into something you can watch, pause, and explore. It provides an interactive playground where every comparison, swap, and step becomes understandable."
          />

          <div className="blocksort-head__aside" data-reveal="right" data-vine-grab="blocksort-aside">
            <SortBars />
            <div className="blocksort-head__bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="blocksort-bar" data-reveal="up">
          <div className="blocksort-bar__tags">
            {blocksortTags.map((tag) => (
              <span className={`tag tag--${tag.tone}`} key={tag.text}>
                <i className={`tag__sq tag__sq--${tag.tone === 'ink' ? 'yellow' : 'ink'}`} aria-hidden="true" />
                {tag.text}
              </span>
            ))}
          </div>
          <div className="blocksort-bar__actions">
            <a
              href={site.blocksort.live}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ink"
            >
              Live demo <span aria-hidden="true">↗</span>
            </a>
            <a
              href={site.blocksort.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--paper"
            >
              <Icon name="github" size={17} /> GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="blocksort-gallery">
          <div className="blocksort-gallery__main" data-reveal="up" data-vine-grab="blocksort-gallery-main">
            <span className="img-backing img-backing--blue" aria-hidden="true" />
            <ImageReveal
              src={assets.blocksort.primary}
              alt="Blocksort website screenshot: a bold headline reading 'Sorting, block by block.' beside a before-and-after bar illustration, with the Bubble Sort visualizer and algorithm list below."
              label="PRIMARY SCREENSHOT / SORTING CANVAS"
              caption="Blocksort — hero + Bubble Sort visualizer"
              captionRight="13 ALGORITHMS · INTERACTIVE CONTROLS"
              aspect="1490 / 954"
              priority
              dotTone="yellow"
              parallax={false}
            />
            <span className="sticker sticker--blue blocksort-sticker" aria-hidden="true">
              <strong>13</strong>
              <small>ALGORITHMS</small>
            </span>
            <span className="sticker sticker--paper blocksort-sticker--two" aria-hidden="true">
              <strong>PAUSE · STEP · SORT</strong>
            </span>
          </div>

          <div className="blocksort-gallery__lower">
            <div className="blocksort-gallery__card blocksort-gallery__card--wide" data-reveal="left" data-vine-grab="blocksort-visualizer">
              <ImageReveal
                src={assets.blocksort.visualizer}
                alt="Screenshot of the live Blocksort build in its ready state, with an unsorted array of blue bars, comparison counters, and the list of 13 algorithms."
                label="LIVE BUILD / VISUALIZER READY"
                caption="Bubble Sort — ready state"
                captionRight="REAL CAPTURE OF THE BUILD"
                aspect="1440 / 1000"
                dotTone="blue"
                parallax={false}
              />
            </div>
            <div className="blocksort-gallery__card blocksort-gallery__card--narrow" data-reveal="right" data-vine-grab="blocksort-converter">
              <ImageReveal
                src={assets.blocksort.converter}
                alt="Screenshot of the Blocksort base converter showing the number 42 converted into binary, decimal, hexadecimal and octal."
                label="LIVE BUILD / BASE CONVERTER"
                caption="One number, four bases"
                captionRight="BINARY · DECIMAL · HEX · OCTAL"
                aspect="1320 / 500"
                dotTone="green"
                parallax={false}
              />
              <div className="blocksort-gallery__note">
                <Icon name="spark" size={18} />
                <p>
                  Extra tools live right beside the visualizer — conversion, pseudocode and
                  plain-English algorithm notes.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="blocksort-details">
          <div className="panel panel--paper blocksort-features" data-reveal="left" data-vine-grab="blocksort-features">
            <div className="panel__head">
              <span className="panel__title">
                <i className="panel__sq panel__sq--yellow" aria-hidden="true" />
                WHAT IT DOES
              </span>
              <span className="panel__badge panel__badge--yellow">08 FEATURES</span>
            </div>
            <ul className="feature-grid">
              {blocksortFeatures.map((feature, index) => (
                <li key={feature.title}>
                  <span className="feature-grid__check" aria-hidden="true">
                    <Icon name="check" size={13} strokeWidth={3} />
                  </span>
                  <div>
                    <strong>
                      <span className="feature-grid__no">{String(index + 1).padStart(2, '0')}</span>
                      {feature.title}
                    </strong>
                    <p>{feature.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="blocksort-spec" data-reveal="right" data-vine-grab="blocksort-spec">
            <div className="panel panel--ink blocksort-spec__panel">
              <div className="panel__head panel__head--dark">
                <span className="panel__title">
                  <i className="panel__sq panel__sq--blue" aria-hidden="true" />
                  PROJECT FILE
                </span>
                <span className="panel__badge panel__badge--yellow">BLOCKSORT</span>
              </div>

              <dl className="spec-list">
                {blocksortSpecs.map((spec) => (
                  <div className="spec-list__row" key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="algo-list__title">THE 13 ALGORITHMS</p>
              <ol className="algo-grid">
                {blocksortAlgorithms.map((algorithm, index) => (
                  <li key={algorithm}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {algorithm}
                  </li>
                ))}
              </ol>

              <div className="blocksort-spec__links">
                <a
                  href={site.blocksort.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link text-link--light"
                >
                  Open live demo <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={site.blocksort.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link text-link--light"
                >
                  <Icon name="github" size={15} /> View source <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
