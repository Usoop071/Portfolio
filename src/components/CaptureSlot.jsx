import Icon from './Icons.jsx';
import ImageReveal from './ImageReveal.jsx';

/**
 * Honest placeholder for a screenshot / photo that hasn't been supplied yet.
 * When a real `src` is registered in src/data/site.js this renders ImageReveal.
 */
export default function CaptureSlot({
  index,
  title,
  subtitle,
  hint,
  file,
  icon = 'terminal',
  tone = 'blue',
  src = null,
  alt = '',
  grab = '',
}) {
  if (src) {
    return (
      <ImageReveal
        src={src}
        alt={alt || `${title} — real capture from Utsab's home server`}
        label={`REAL CAPTURE / ${title}`}
        caption={subtitle}
        captionRight="HOME SERVER"
        aspect="16 / 10"
        dotTone={tone}
        parallax={false}
      />
    );
  }

  return (
    <figure className={`capture-slot capture-slot--${tone}`} data-capture-slot data-vine-grab={grab || undefined}>
      <div className="capture-slot__head">
        <span className="capture-slot__index">{index}</span>
        <span className="capture-slot__title">{title}</span>
        <span className="capture-slot__status">AWAITING CAPTURE</span>
      </div>
      <div className="capture-slot__body">
        <span className="capture-slot__corner capture-slot__corner--tl" aria-hidden="true" />
        <span className="capture-slot__corner capture-slot__corner--tr" aria-hidden="true" />
        <span className="capture-slot__corner capture-slot__corner--bl" aria-hidden="true" />
        <span className="capture-slot__corner capture-slot__corner--br" aria-hidden="true" />
        <span className="capture-slot__icon">
          <Icon name={icon} size={42} strokeWidth={1.6} />
        </span>
        <span className="capture-slot__tag">SCREENSHOT PLACEHOLDER</span>
        <p className="capture-slot__hint">{hint}</p>
        <code className="capture-slot__file">src/assets/images/{file}</code>
      </div>
      <figcaption className="capture-slot__foot">
        <span>{subtitle}</span>
        <span>DROP REAL FILE → REGISTER IN site.js</span>
      </figcaption>
    </figure>
  );
}
