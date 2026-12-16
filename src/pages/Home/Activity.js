import React, { useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';

const endpoint = 'https://github-contributions-api.jogruber.de/v4/gabrielhirakawa?y=last';
const pulse = keyframes`
  from { opacity: .45; }
  to { opacity: 1; }
`;

const Calendar = styled.section`
  margin-top: clamp(32px, 6vh, 70px);
  max-width: 760px;
  min-height: 166px;
  font-size: 13px;
  color: var(--muted);
  h2 { font-size: 16px; color: var(--ink); }
  .summary {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 14px;
  }
  .placeholder {
    width: 192px;
    height: 1em;
    background: var(--accent);
    opacity: .16;
    border-radius: 4px;
  }
  &[aria-busy="true"] .scroll { overflow: hidden; pointer-events: none; }
  @media (prefers-reduced-motion: no-preference) {
    &[aria-busy="true"] .weeks {
      animation: ${pulse} 900ms ease-in-out infinite alternate;
    }
  }
  .scroll { overflow-x: auto; scrollbar-width: thin; }
  .weeks { display: flex; gap: 4px; min-width: 100%; width: max-content; }
  .week { flex: 1 0 9px; position: relative; padding-top: 22px; }
  .week small { position: absolute; top: 0; font-size: 12px; }
  .day {
    aspect-ratio: 1;
    border-radius: 2px;
    background: var(--accent);
    margin-bottom: 4px;
    opacity: .13;
  }
  [data-level="1"] { opacity: .36; }
  [data-level="2"] { opacity: .56; }
  [data-level="3"] { opacity: .78; }
  [data-level="4"], .day:hover { opacity: 1; }
  .day:hover { outline: 1px solid var(--ink); }
`;

export default function Activity({ text }) {
  const formatDate = new Intl.DateTimeFormat(text.locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const [days, setDays] = useState(null);
  const scroll = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('GitHub indisponível');
        return response.json();
      })
      .then(data => setDays(data.contributions || []))
      .catch(() => {
        if (!controller.signal.aborted) setDays([]);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth;
  }, [days]);

  if (days && !days.length) {
    return (
      <Calendar role="status">
        <a href="https://github.com/gabrielhirakawa">{text.profile} ↗</a>
      </Calendar>
    );
  }

  const total = (days || []).reduce((sum, day) => sum + day.count, 0);
  const weeks = [];
  (days || []).forEach(day => {
    if (!weeks.length || new Date(day.date).getUTCDay() === 0) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  });

  return (
    <Calendar aria-label={text.activity} aria-busy={!days}>
      <div className="summary">
        <h2>{text.activity}</h2>
        {days ? <div>{text.contributions(total)} {text.period}</div> :
          <div className="placeholder" role="status" aria-label={text.loading} />}
      </div>
      <div className="scroll" ref={scroll}>
        <div className="weeks">
          {!days && Array.from({ length: 53 }, (_, column) => (
            <div className="week" key={column} aria-hidden="true">
              {Array.from({ length: 7 }, (_, row) => (
                <div className="day" key={row} />
              ))}
            </div>
          ))}
          {weeks.map((week, index) => {
            const start = new Date(week[0].date);
            return (
              <div className="week" key={week[0].date}>
                {start.getUTCDate() <= 7 && index < weeks.length - 1 &&
                  <small>{text.months[start.getUTCMonth()]}</small>}
                {week.map(({ date, count, level }) => {
                  const label = formatDate.format(new Date(date)) + ' · ' + text.contributions(count);
                  return <div className="day" key={date} data-level={level}
                    title={label} role="img" aria-label={label} />;
                })}
              </div>
            );
          })}
        </div>
      </div>
    </Calendar>
  );
}
