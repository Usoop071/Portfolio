import SectionIntro from '../components/SectionIntro.jsx';
import ImageReveal from '../components/ImageReveal.jsx';
import Icon from '../components/Icons.jsx';
import { assets, linuxCards, linuxFacts, linuxFocus, linuxLabels } from '../data/site.js';

export default function LinuxJourney() {
  return (
    <section id="journey" className="section section--linux" aria-labelledby="linux-title">
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="linux-top"
        data-side="right"
        data-pos="top"
        data-label="01 · LINUX"
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="linux-mid"
        data-side="right"
        style={{ top: '46%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="linux-bottom"
        data-side="right"
        data-pos="bottom"
        aria-hidden="true"
      />

      <div className="container">
        <SectionIntro
          id="linux-title"
          number="CH.01"
          label="LINUX / SYSTEMS"
          tone="blue"
          kicker="THE OPERATING SYSTEM THAT CHANGED HOW I LEARN"
          lines={[
            <>Where the terminal</>,
            <>
              <span className="mark mark--yellow">became home.</span>
            </>,
          ]}
          lead="Linux introduced me to the systems behind the interface. From configuring my desktop to troubleshooting services, the terminal became an essential part of how I work."
        />

        <div className="tag-row" data-reveal="up">
          {linuxLabels.map((item) => (
            <span className={`tag tag--paper tag--${item.tone}`} key={item.text}>
              <i className={`tag__sq tag__sq--${item.tone}`} aria-hidden="true" />
              {item.text}
            </span>
          ))}
        </div>

        <div className="linux-grid">
          <div className="linux-shot" data-reveal="left" data-vine-grab="linux-shot">
            <span className="img-backing img-backing--blue" aria-hidden="true" />
            <span className="img-backing img-backing--dots" aria-hidden="true" />
            <ImageReveal
              src={assets.linux.fastfetch}
              alt="Terminal screenshot showing fastfetch on Omarchy: a stylized Arch logo beside system information for a ThinkPad running Hyprland on Wayland."
              label="REAL SCREENSHOT / FASTFETCH"
              caption="~/ fastfetch — Omarchy on ThinkPad"
              captionRight="REAL CAPTURE · DEC 2026"
              aspect="1187 / 758"
              dotTone="blue"
              parallax={false}
            />
            <span className="sticker sticker--ink linux-sticker" aria-hidden="true">
              <strong>OMARCHY</strong>
              <small>4.6.1-1</small>
            </span>
            <span className="sticker sticker--yellow linux-sticker--two" aria-hidden="true">
              <strong>HYPRLAND</strong>
              <small>WAYLAND</small>
            </span>
          </div>

          <aside className="linux-side" aria-label="Linux notes">
            <div className="panel panel--paper linux-index" data-reveal="right" data-vine-grab="linux-index">
              <div className="panel__head">
                <span className="panel__title">
                  <i className="panel__sq panel__sq--blue" aria-hidden="true" />
                  SYSTEM NOTES
                </span>
                <span className="panel__badge panel__badge--green">LIVE SETUP</span>
              </div>
              <ul className="index-list">
                {linuxFocus.map((item, index) => (
                  <li key={item.title}>
                    <span className="index-list__no">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="linux-facts" data-reveal="right" data-vine-grab="linux-facts" aria-label="Details from the fastfetch screenshot">
              {linuxFacts.map((fact) => (
                <div className="fact-box" key={fact.label}>
                  <span className="fact-box__label">{fact.label}</span>
                  <span className="fact-box__value">{fact.value}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="linux-cards" data-reveal-group="alternate">
          {linuxCards.map((card) => (
            <article className={`process-card process-card--${card.tone}`} key={card.no} data-vine-grab={`linux-card-${card.no}`}>
              <div className="process-card__top">
                <span className="process-card__no">{card.no}</span>
                <Icon name="arrowUpRight" size={20} />
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
