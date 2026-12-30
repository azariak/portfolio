import React, { useEffect, useRef } from 'react';
import contributions from '../data/githubContributions.json';
import './ContributionBackdrop.css';

// GitHub username whose contribution graph is shown in the terminal footer.
const GITHUB_USER = 'azariak';
const LEVELS = [0, 1, 2, 3, 4];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const toDate = (iso) => new Date(`${iso}T00:00:00Z`);

const formatDate = (iso) =>
  toDate(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

// Lay the days out like GitHub's graph: one column per week (Sunday-first),
// one row per weekday. `slots` is column-major so CSS grid can flow it.
const buildGrid = (days) => {
  if (!days.length) return { slots: [], columns: 0, labels: [] };

  const firstWeekday = toDate(days[0].date).getUTCDay();
  const columns = Math.floor((days.length - 1 + firstWeekday) / 7) + 1;
  const slots = new Array(columns * 7).fill(null);
  const labels = [];

  days.forEach((day, i) => {
    const date = toDate(day.date);
    const col = Math.floor((i + firstWeekday) / 7);
    const row = date.getUTCDay();
    slots[col * 7 + row] = day;
    // Label a column with the month name on each month's 1st.
    if (date.getUTCDate() === 1) {
      labels.push({ col, text: MONTHS[date.getUTCMonth()] });
    }
  });

  return { slots, columns, labels };
};

const { slots, columns, labels } = buildGrid(contributions.contributions);
const total = contributions.contributions.reduce((sum, d) => sum + d.count, 0);
const first = contributions.contributions[0]?.date;
const last = contributions.contributions.at(-1)?.date;

const ContributionBackdrop = () => {
  const scrollRef = useRef(null);

  // Start scrolled to the far right so the most recent weeks are in view
  // when the graph overflows (phones).
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, []);

  return (
  <section className="contribution-panel" aria-label="GitHub contribution activity">
    <header className="contribution-panel__header">
      <a
        className="contribution-panel__profile"
        href={`https://github.com/${GITHUB_USER}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        @{GITHUB_USER} ↗
      </a>
    </header>

    <div className="contribution-panel__scroll" ref={scrollRef}>
      <div
        className="contribution-panel__months"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {labels.map((label) => (
          <span key={`${label.text}-${label.col}`} style={{ gridColumn: label.col + 1 }}>
            {label.text}
          </span>
        ))}
      </div>

      <div
        className="contribution-panel__grid"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        role="img"
        aria-label={`${total.toLocaleString()} contributions from ${formatDate(first)} to ${formatDate(last)}`}
      >
        {slots.map((day, i) =>
          day ? (
            <span
              key={day.date}
              className="contribution-panel__cell"
              data-level={day.level}
              title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDate(day.date)}`}
            />
          ) : (
            <span key={`empty-${i}`} className="contribution-panel__cell is-empty" />
          )
        )}
      </div>
    </div>

    <footer className="contribution-panel__footer">
      <span>
        <strong>{total.toLocaleString()}</strong> contributions, {formatDate(first)} – {formatDate(last)}.
        Source: GitHub.
      </span>
      <span className="contribution-panel__legend">
        Less
        {LEVELS.map((level) => (
          <span key={level} className="contribution-panel__cell" data-level={level} />
        ))}
        More
      </span>
    </footer>
  </section>
  );
};

export default ContributionBackdrop;
