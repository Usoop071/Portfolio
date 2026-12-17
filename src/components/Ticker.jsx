import { tickerItems } from '../data/site.js';

const TONES = ['blue', 'green', 'coral', 'ink'];

export default function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {[0, 1].map((copy) => (
          <div className="ticker__group" key={copy}>
            {tickerItems.map((item, index) => (
              <span className="ticker__item" key={`${copy}-${item}`}>
                <i className={`ticker__sq ticker__sq--${TONES[index % TONES.length]}`} />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
