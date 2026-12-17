import SectionIntro from '../components/SectionIntro.jsx';
import CaptureSlot from '../components/CaptureSlot.jsx';
import Icon from '../components/Icons.jsx';
import { assets, serverCaptures, serverLabels, serverServices } from '../data/site.js';

/* A clearly-labelled technical illustration — NOT a photograph of real hardware. */
function MiniPcIllustration() {
  return (
    <div className="minipc">
      <svg viewBox="0 0 270 190" className="minipc__svg" role="img" aria-label="Technical illustration of a GMKtec mini PC">
        <rect x="28" y="160" width="214" height="9" fill="#171717" opacity="0.16" />
        {/* top face */}
        <polygon
          points="34,66 154,28 238,56 118,94"
          fill="#FFFDF6"
          stroke="#171717"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M72 66l76-23M86 71l76-23M100 76l76-23"
          fill="none"
          stroke="#171717"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* left face */}
        <polygon
          points="34,66 118,94 118,150 34,120"
          fill="#F5EFE2"
          stroke="#171717"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="44" y="92" width="12" height="7" fill="#171717" />
        <rect x="60" y="97" width="12" height="7" fill="#171717" />
        <circle cx="54" cy="119" r="4.5" fill="#FFD83D" stroke="#171717" strokeWidth="2.4" />
        {/* right face */}
        <polygon
          points="118,94 238,56 238,112 118,150"
          fill="#E9E1CF"
          stroke="#171717"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <g fill="none" stroke="#171717" strokeWidth="2.4" strokeLinecap="round">
          <path d="M130 106l92-29M130 114l92-29" opacity="0.55" />
        </g>
        <g fill="#171717">
          <polygon points="136,127 154,121 154,131 136,137" />
          <polygon points="162,119 180,113 180,123 162,129" />
          <polygon points="188,110 200,106 200,114 188,118" />
        </g>
        <circle cx="220" cy="98" r="5" fill="#50BF72" stroke="#171717" strokeWidth="2.5" />
        <path d="M213 84l14-5" stroke="#171717" strokeWidth="2.4" strokeLinecap="round" />
        <text x="135" y="182" textAnchor="middle" className="minipc__label">
          TECHNICAL ILLUSTRATION · HARDWARE PHOTO PENDING
        </text>
      </svg>
    </div>
  );
}

function ArchNode({ no, tone = 'paper', icon, title, subtitle, wide = false }) {
  return (
    <div className={`arch-node arch-node--${tone} ${wide ? 'arch-node--wide' : ''}`.trim()}>
      <span className="arch-node__no">{no}</span>
      <span className="arch-node__icon">
        <Icon name={icon} size={18} />
      </span>
      <span className="arch-node__text">
        <strong>{title}</strong>
        <small>{subtitle}</small>
      </span>
    </div>
  );
}

function ArchLink({ label }) {
  return (
    <div className="arch-link" aria-hidden="true">
      <span className="arch-link__line" />
      {label ? <em>{label}</em> : null}
    </div>
  );
}

export default function HomeServer() {
  const hardware = assets.server.hardware;

  return (
    <section
      id="infrastructure"
      className="section section--server"
      aria-labelledby="server-title"
    >
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="server-top"
        data-side="left"
        data-pos="top"
        data-label="04 · HOME SERVER"
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="server-mid-1"
        data-side="left"
        style={{ top: '38%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="server-mid-2"
        data-side="left"
        style={{ top: '70%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="server-bottom"
        data-side="left"
        data-pos="bottom"
        aria-hidden="true"
      />

      <div className="container">
        <SectionIntro
          id="server-title"
          number="CH.04"
          label="INFRASTRUCTURE / HOME LAB"
          tone="green"
          kicker="A SMALL MACHINE RUNNING IN THE CORNER"
          lines={[
            <>Beyond the screen.</>,
            <>
              <span className="mark mark--green">Into infrastructure.</span>
            </>,
          ]}
          lead="I built and configured my own home server using a GMKtec mini PC and Ubuntu Server. I use it to explore Linux administration, remote access, networking, and self-hosted services."
        />

        <div className="tag-row" data-reveal="up">
          {serverLabels.map((item) => (
            <span className={`tag tag--paper tag--${item.tone}`} key={item.text}>
              <i className={`tag__sq tag__sq--${item.tone}`} aria-hidden="true" />
              {item.text}
            </span>
          ))}
        </div>

        <div className="server-control">
          {/* Network architecture — control room panel */}
          <div className="panel panel--ink server-arch" data-reveal="left" data-vine-grab="server-arch">
            <div className="panel__head panel__head--dark">
              <span className="panel__title">
                <i className="panel__sq panel__sq--green" aria-hidden="true" />
                NETWORK / ARCHITECTURE
              </span>
              <span className="panel__badge panel__badge--green">PRIVATE PATH</span>
            </div>

            <div
              className="arch"
              role="img"
              aria-label="Network architecture diagram. A personal computer connects over a private Tailscale network to a GMKtec mini PC running Ubuntu Server. The server hosts Cockpit for management and File Browser for file access."
            >
              <ArchNode no="01" tone="paper" icon="monitor" title="PERSONAL COMPUTER" subtitle="my workstation" />
              <ArchLink label="PRIVATE LINK" />
              <ArchNode no="02" tone="blue" icon="network" title="TAILSCALE" subtitle="private networking · mesh" />
              <ArchLink />
              <ArchNode no="03" tone="yellow" icon="chipBox" title="GMKTEC MINI PC" subtitle="hardware" />
              <ArchLink />
              <ArchNode no="04" tone="dark" icon="server" title="UBUNTU SERVER" subtitle="operating system" />
              <div className="arch-fork" aria-hidden="true">
                <span className="arch-fork__stem" />
                <span className="arch-fork__arm" />
              </div>
              <div className="arch-branches">
                <ArchNode no="05" tone="green" icon="gauge" title="COCKPIT" subtitle="server management" />
                <ArchNode no="06" tone="coral" icon="folder" title="FILE BROWSER" subtitle="file access" />
              </div>
            </div>

            <div className="server-arch__foot">
              <Icon name="lock" size={16} />
              <p>
                Access stays inside a private Tailscale network. Nothing here is exposed publicly.
              </p>
            </div>
          </div>

          {/* Hardware + services */}
          <div className="server-side">
            <div className="panel panel--paper server-hw" data-reveal="right" data-vine-grab="server-hw">
              <div className="panel__head">
                <span className="panel__title">
                  <i className="panel__sq panel__sq--yellow" aria-hidden="true" />
                  HARDWARE / 01
                </span>
                <span className="panel__badge panel__badge--green">SELF-HOSTED</span>
              </div>
              <div className="server-hw__body">
                <div className="server-hw__art">
                  {hardware ? (
                    <img
                      src={hardware}
                      alt="GMKtec mini PC used as the home server"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <MiniPcIllustration />
                  )}
                </div>
                <div className="server-hw__text">
                  <h3>
                    GMKTEC
                    <br />
                    MINI PC
                  </h3>
                  <p>
                    A compact mini PC that I use as a home lab to practise Linux administration
                    and self-hosting.
                  </p>
                  <ul className="mini-specs">
                    <li>
                      <span>OS</span>
                      <strong>UBUNTU SERVER</strong>
                    </li>
                    <li>
                      <span>ACCESS</span>
                      <strong>SSH + TAILSCALE</strong>
                    </li>
                    <li>
                      <span>NETWORK</span>
                      <strong>WI-FI + ETHERNET</strong>
                    </li>
                  </ul>
                  {!hardware ? (
                    <p className="placeholder-note">
                      <Icon name="lock" size={13} /> PHOTO PLACEHOLDER — register{' '}
                      <code>server-hardware.jpg</code>
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="server-services" data-reveal-group="alternate" data-vine-grab="server-services">
              {serverServices.map((service) => (
                <article className={`service-card service-card--${service.tone}`} key={service.no}>
                  <div className="service-card__top">
                    <span className="service-card__icon">
                      <Icon name={service.icon} size={20} />
                    </span>
                    <span className="service-card__no">{service.no}</span>
                  </div>
                  <h3>{service.title}</h3>
                  <p className="service-card__sub">{service.subtitle}</p>
                  <p className="service-card__text">{service.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Real captures — placeholder slots until real screenshots are supplied */}
        <div className="captures-head" data-reveal="left">
          <span className="captures-head__title">CAPTURE LOG / THE REAL THING</span>
          <span className="captures-head__rule" aria-hidden="true" />
          <span className="captures-head__note">
            ONLY REAL SCREENSHOTS GO HERE — PLACEHOLDERS UNTIL THEN
          </span>
        </div>

        <div className="server-captures" data-reveal-group="alternate">
          {serverCaptures.map((capture, index) => (
            <CaptureSlot
              key={capture.id}
              grab={`server-capture-${index}`}
              index={`SLOT 0${index + 1}`}
              title={capture.title}
              subtitle={capture.subtitle}
              hint={capture.hint}
              file={capture.file}
              icon={capture.icon}
              tone={capture.tone}
              src={capture.src}
            />
          ))}
        </div>

        <div className="server-note" data-reveal="up" data-vine-grab="server-note">
          <Icon name="network" size={20} />
          <p>
            <strong>How it fits together:</strong> the mini PC runs Ubuntu Server, Tailscale keeps
            the connection private, SSH handles remote administration, and Cockpit and File
            Browser sit on top for management and file access.
          </p>
        </div>
      </div>
    </section>
  );
}
