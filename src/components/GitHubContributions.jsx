import { useEffect, useMemo, useRef } from 'react';
import Icon from './Icons.jsx';
import { site } from '../data/site.js';
import snapshot from '../data/contributions.json';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_LABELS = ['', 'MON', '', 'WED', '', 'FRI', ''];

const parseDay = (iso) => new Date(`${iso}T00:00:00Z`);

function formatShort(iso) {
  const date = parseDay(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

function formatLong(iso) {
  const date = parseDay(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function buildSnapshot(days) {
  const weeks = [];
  let week = null;

  for (const day of days) {
    if (!week || parseDay(day.date).getUTCDay() === 0) {
      week = [];
      weeks.push(week);
    }
    week.push(day);
  }

  const paddedWeeks = weeks.map((entry) => [
    ...entry,
    ...Array.from({ length: 7 - entry.length }, () => null),
  ]);

  let previousMonth = -1;
  const monthLabels = paddedWeeks.map((entry) => {
    const first = entry.find(Boolean);
    if (!first) return '';
    const month = parseDay(first.date).getUTCMonth();
    if (month === previousMonth) return '';
    previousMonth = month;
    return MONTHS[month];
  });

  const activeDays = days.filter((day) => day.count > 0);
  let longestStreak = 0;
  let streak = 0;
  let previousTime = null;

  for (const day of days) {
    const time = parseDay(day.date).getTime();
    if (day.count > 0) {
      streak = previousTime !== null && time - previousTime === DAY_MS ? streak + 1 : 1;
      longestStreak = Math.max(longestStreak, streak);
    } else {
      streak = 0;
    }
    previousTime = time;
  }

  const busiest = days.reduce(
    (best, day) => (day.count > best.count ? day : best),
    { date: days[0].date, count: 0 },
  );

  return {
    weeks: paddedWeeks,
    monthLabels,
    stats: {
      total: days.reduce((sum, day) => sum + day.count, 0),
      activeDays: activeDays.length,
      days: days.length,
      longestStreak,
      busiest,
      first: days[0].date,
      last: days[days.length - 1].date,
    },
  };
}

/**
 * A real snapshot of the public GitHub contribution calendar for @Usoop071.
 * The JSON is refreshed with `npm run refresh:contributions`, never invented.
 */
export default function GitHubContributions() {
  const scrollRef = useRef(null);
  const calendar = useMemo(() => buildSnapshot(snapshot.contributions), []);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    // The newest weeks matter most on narrow screens.
    if (scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = scroller.scrollWidth;
    }
  }, []);

  return (
    <div className="gh-panel panel" data-reveal="up" data-vine-grab="github-contributions">
      <div className="panel__head">
        <span className="panel__title">
          <i className="panel__sq panel__sq--green" aria-hidden="true" />
          GITHUB / CONTRIBUTIONS
        </span>
        <span className="panel__badge panel__badge--green">PUBLIC ACTIVITY</span>
      </div>

      <div className="gh-panel__body">
        <div className="gh-panel__summary">
          <p className="eyebrow">OPEN SOURCE / BUILDING IN PUBLIC</p>
          <h3 className="gh-panel__title">
            Committed,
            <br />
            <span className="mark mark--green">block by block.</span>
          </h3>
          <p className="gh-panel__text">
            A rolling snapshot of my public GitHub activity over the last twelve months. Every
            square is a day; the darker the block, the busier the day.
          </p>

          <dl className="gh-stats">
            <div className="gh-stat">
              <dt>CONTRIBUTIONS</dt>
              <dd>{calendar.stats.total}</dd>
              <small>LAST 12 MONTHS</small>
            </div>
            <div className="gh-stat">
              <dt>ACTIVE DAYS</dt>
              <dd>{calendar.stats.activeDays}</dd>
              <small>OF {calendar.stats.days} DAYS</small>
            </div>
            <div className="gh-stat">
              <dt>LONGEST STREAK</dt>
              <dd>{calendar.stats.longestStreak}</dd>
              <small>CONSECUTIVE DAYS</small>
            </div>
            <div className="gh-stat">
              <dt>BUSIEST DAY</dt>
              <dd>{calendar.stats.busiest.count}</dd>
              <small>{formatShort(calendar.stats.busiest.date)}</small>
            </div>
          </dl>

          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ink gh-panel__cta"
          >
            <Icon name="github" size={17} /> View GitHub profile{' '}
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="gh-panel__calendar">
          <div className="gh-cal__meta">
            <span className="gh-cal__range">
              {formatLong(calendar.stats.first)} — {formatLong(calendar.stats.last)}
            </span>
            <span className="gh-cal__user">@{snapshot.username}</span>
          </div>

          <div className="gh-cal__scroll" ref={scrollRef}>
            <div className="gh-cal">
              <div className="gh-cal__months-row">
                <span className="gh-cal__months-spacer" aria-hidden="true" />
                <div
                  className="gh-cal__months"
                  style={{ gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))` }}
                  aria-hidden="true"
                >
                  {calendar.monthLabels.map((label, index) => (
                    <span className="gh-cal__month" key={`month-${index}`}>
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="gh-cal__body">
                <div className="gh-cal__days" aria-hidden="true">
                  {WEEKDAY_LABELS.map((label, index) => (
                    <span key={`day-${index}`}>{label}</span>
                  ))}
                </div>

                <div
                  className="gh-cal__weeks"
                  style={{ gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))` }}
                  role="group"
                  aria-label={`GitHub contributions for ${snapshot.username} from ${calendar.stats.first} to ${calendar.stats.last}`}
                >
                  {calendar.weeks.flatMap((week, weekIndex) =>
                    week.map((day, dayIndex) =>
                      day ? (
                        <span
                          key={day.date}
                          className={`gh-cell gh-cell--level-${day.level}`}
                          title={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatShort(day.date)}`}
                          aria-label={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatShort(day.date)}`}
                          role="img"
                        />
                      ) : (
                        <span
                          key={`empty-${weekIndex}-${dayIndex}`}
                          className="gh-cell gh-cell--empty"
                          aria-hidden="true"
                        />
                      ),
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="gh-cal__foot">
            <span className="gh-cal__note">
              SNAPSHOT · {formatLong(snapshot.fetchedAt)} · REFRESH VIA{' '}
              <code>npm run refresh:contributions</code>
            </span>
            <span className="gh-legend" aria-hidden="true">
              LESS
              <i className="gh-legend__cell gh-cell--level-0" />
              <i className="gh-legend__cell gh-cell--level-1" />
              <i className="gh-legend__cell gh-cell--level-2" />
              <i className="gh-legend__cell gh-cell--level-3" />
              <i className="gh-legend__cell gh-cell--level-4" />
              MORE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
