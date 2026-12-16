import { useEffect, useRef, useState } from 'react';
import { messages } from '../lib/messages';
import type { Language } from '../lib/posts';

type Day = { count: number; level: number; date: string };
const endpoint = 'https://github-contributions-api.jogruber.de/v4/gabrielhirakawa?y=last';

export default function Activity({ lang }: { lang: Language }) {
  const text = messages[lang];
  const formatDate = new Intl.DateTimeFormat(text.locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const [days, setDays] = useState<Day[] | null>(null);
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(endpoint) || 'null');
      if (Array.isArray(cached?.days) && Date.now() - cached.time < 3600000) {
        setDays(cached.days);
        return;
      }
    } catch { /* Storage may be unavailable. */ }
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('GitHub indisponível');
        return response.json();
      })
      .then(({ contributions }) => {
        if (!Array.isArray(contributions)) throw new Error('Invalid response');
        setDays(contributions);
        try {
          localStorage.setItem(endpoint, JSON.stringify({ days: contributions, time: Date.now() }));
        } catch { /* The calendar also works without storage. */ }
      })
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
      <section className="calendar" role="status">
        <a href="https://github.com/gabrielhirakawa">{text.profile} ↗</a>
      </section>
    );
  }

  const total = (days || []).reduce((sum, day) => sum + day.count, 0);
  const weeks: Day[][] = [];
  (days || []).forEach(day => {
    if (!weeks.length || new Date(day.date).getUTCDay() === 0) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  });

  return (
    <section className="calendar" aria-label={text.activity} aria-busy={!days}>
      <div className="summary">
        <h2>{text.activity}</h2>
        {days ? <div>{text.contributions(total)} {text.period}</div> :
          <div className="placeholder" role="status" aria-label={text.loading} />}
      </div>
      <div className="scroll" ref={scroll}>
        <div className="weeks">
          {!days && <div className="skeleton" aria-hidden="true" />}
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
    </section>
  );
}
