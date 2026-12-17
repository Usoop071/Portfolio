import { Fragment } from 'react';
import SectionIntro from '../components/SectionIntro.jsx';
import Icon from '../components/Icons.jsx';
import { interests } from '../data/site.js';

const ROWS = [interests.slice(0, 3), interests.slice(3, 6), interests.slice(6, 9)];

export default function Interests() {
  return (
    <section id="about" className="section section--interests" aria-labelledby="interests-title">
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="interests-top"
        data-side="right"
        data-pos="top"
        data-label="05 · EXPLORING"
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="interests-mid"
        data-side="right"
        style={{ top: '50%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="interests-bottom"
        data-side="right"
        data-pos="bottom"
        aria-hidden="true"
      />

      <div className="container">
        <SectionIntro
          id="interests-title"
          number="CH.05"
          label="OPEN TABS / WHAT'S NEXT"
          tone="coral"
          kicker="THE LIST KEEPS GROWING"
          lines={[
            <>Curiosity doesn&apos;t</>,
            <>
              <span className="mark mark--coral">stop here.</span>
            </>,
          ]}
          lead="These are the fields I'm exploring and learning — not a list of things I've mastered. They're the open tabs I keep coming back to and the questions I want to answer next."
        />

        <div className="interests-board">
          {ROWS.map((row, rowIndex) => (
            <Fragment key={`row-${rowIndex}`}>
              {rowIndex > 0 ? (
                <div className="interests-connector" aria-hidden="true">
                  <span className="interests-connector__line" />
                  <span className="interests-connector__node" />
                  <span className="interests-connector__line" />
                </div>
              ) : null}
              <div className="interests-row" data-reveal-group="alternate" data-vine-grab={`interests-row-${rowIndex}`}>
                {row.map((item) => (
                  <article className={`interest-card interest-card--${item.tone}`} key={item.no}>
                    <div className="interest-card__top">
                      <span className="interest-card__icon">
                        <Icon name={item.icon} size={24} strokeWidth={1.8} />
                      </span>
                      <span className="interest-card__no">{item.no}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <div className="interest-card__foot">
                      <span className="interest-card__status">
                        <i aria-hidden="true" />
                        {item.status}
                      </span>
                      <span className="interest-card__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </Fragment>
          ))}
        </div>

        <div className="interests-note" data-reveal="up" data-vine-grab="interests-note">
          <span className="interests-note__icon">
            <Icon name="spark" size={20} />
          </span>
          <p>
            <strong>Work in progress, on purpose.</strong> Everything above is something I&apos;m
            actively reading about, experimenting with or building small projects around — never a
            claim of expertise.
          </p>
        </div>
      </div>
    </section>
  );
}
