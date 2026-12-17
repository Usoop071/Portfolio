import SectionIntro from '../components/SectionIntro.jsx';
import ImageReveal from '../components/ImageReveal.jsx';
import Icon from '../components/Icons.jsx';
import GitHubContributions from '../components/GitHubContributions.jsx';
import { webProjects, webStack } from '../data/site.js';

const [featured, ...archive] = webProjects;

export default function WebDevelopment() {
  return (
    <section id="web" className="section section--web" aria-labelledby="web-title">
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="web-top"
        data-side="left"
        data-pos="top"
        data-label="02 · WEB"
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="web-mid"
        data-side="left"
        style={{ top: '52%' }}
        aria-hidden="true"
      />
      <span
        className="thread-anchor"
        data-thread-node
        data-node-id="web-bottom"
        data-side="left"
        data-pos="bottom"
        aria-hidden="true"
      />

      <div className="container">
        <div className="web-head">
          <SectionIntro
            id="web-title"
            number="CH.02"
            label="WEB DEVELOPMENT"
            tone="coral"
            kicker="LEARNING BY BUILDING FOR THE BROWSER"
            lines={[
              <>From ideas to</>,
              <>
                <span className="mark mark--blue">interfaces.</span>
              </>,
            ]}
            lead="I learn web development by building with it — turning ideas into responsive pages, interactive experiments and interfaces that move."
          />

          <div className="stack-panel" data-reveal="right" data-vine-grab="web-stack">
            <div className="stack-panel__head">
              <span className="stack-panel__title">
                <i className="panel__sq panel__sq--coral" aria-hidden="true" />
                TOOLKIT
              </span>
              <span className="panel__badge panel__badge--yellow">09 THINGS</span>
            </div>
            <ul className="stack-grid">
              {webStack.map((item) => (
                <li className={`stack-tile stack-tile--${item.tone}`} key={item.name}>
                  <span className="stack-tile__no">{item.no}</span>
                  <span className="stack-tile__name">{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <article className="project-feature" aria-labelledby="featured-project-title">
          <div className="project-feature__media" data-reveal="left" data-vine-grab="web-feature-media">
            <span className="img-backing img-backing--yellow" aria-hidden="true" />
            <ImageReveal
              src={featured.image}
              alt={featured.alt}
              label={featured.label}
              caption={featured.caption}
              captionRight={featured.captionRight}
              aspect="1115 / 642"
              dotTone="yellow"
              parallax={false}
            />
          </div>

          <div className="project-feature__body" data-reveal="right" data-vine-grab="web-feature-body">
            <p className="eyebrow">{featured.eyebrow}</p>
            <h3 id="featured-project-title" className="project-feature__title">
              {featured.title}
            </h3>
            <p className="project-feature__desc">{featured.description}</p>
            <ul className="check-list">
              {featured.points.map((point) => (
                <li key={point}>
                  <span className="check-list__box">
                    <Icon name="check" size={13} strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <div className="project-feature__actions">
              <a
                href={featured.live}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ink"
              >
                {featured.liveLabel} <span aria-hidden="true">↗</span>
              </a>
              <a
                href={featured.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--paper"
              >
                <Icon name="github" size={16} /> Source <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>

        <div className="archive-head" data-reveal="left">
          <span className="archive-head__title">ARCHIVE / EARLIER ITERATIONS</span>
          <span className="archive-head__rule" aria-hidden="true" />
          <span className="archive-head__count">02 MORE BUILDS</span>
        </div>

        <div className="web-archive" data-reveal-group="alternate">
          {archive.map((project, index) => (
            <article className="archive-card" key={project.id} data-vine-grab={`web-archive-${project.id}`}>
              <ImageReveal
                src={project.image}
                alt={project.alt}
                label={project.label}
                caption={project.caption}
                captionRight={project.captionRight}
                aspect="1440 / 900"
                dotTone={index === 0 ? 'green' : 'coral'}
                className="archive-card__image"
                parallax={false}
              />
              <div className="archive-card__body">
                <p className="eyebrow">{project.eyebrow}</p>
                <h3 className="archive-card__title">{project.title}</h3>
                <p className="archive-card__desc">{project.description}</p>
                <div className="archive-card__actions">
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    {project.liveLabel} <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link text-link--muted"
                  >
                    <Icon name="github" size={15} /> GitHub <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <GitHubContributions />
      </div>
    </section>
  );
}
