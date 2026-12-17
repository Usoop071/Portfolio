import RevealHeading from './RevealHeading.jsx';

/**
 * Shared editorial header for every chapter.
 */
export default function SectionIntro({
  id,
  number,
  label,
  kicker,
  lines,
  lead,
  tone = 'blue',
  className = '',
  children,
}) {
  return (
    <header className={`section-intro ${className}`.trim()}>
      <div className="chapter-bar" data-reveal="left">
        <span className={`chapter-bar__no chapter-bar__no--${tone}`}>{number}</span>
        <span className="chapter-bar__rule" aria-hidden="true" />
        <span className="chapter-bar__label">{label}</span>
        <span className="chapter-bar__scroll" aria-hidden="true">
          SCROLL <span>↓</span>
        </span>
      </div>
      {kicker ? (
        <p className="kicker" data-reveal="left">
          <span className="kicker__square" aria-hidden="true" />
          {kicker}
        </p>
      ) : null}
      <RevealHeading as="h2" id={id} lines={lines} className="section-title" />
      {lead ? (
        <p className="lead" data-reveal="up">
          {lead}
        </p>
      ) : null}
      {children}
    </header>
  );
}
