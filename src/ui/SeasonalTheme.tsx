import { useEffect, useState, type ReactNode } from 'react';
import { Snowflake } from 'lucide-react';
import { millisecondsUntilLocalMidnight, seasonalThemeForDate, type SeasonalTheme } from './seasonalCalendar';

const snowflakes = [
  { left: '8%', delay: '-4s', duration: '19s', size: 22 },
  { left: '23%', delay: '-13s', duration: '24s', size: 16 },
  { left: '39%', delay: '-7s', duration: '21s', size: 19 },
  { left: '61%', delay: '-17s', duration: '26s', size: 14 },
  { left: '78%', delay: '-10s', duration: '22s', size: 20 },
  { left: '93%', delay: '-2s', duration: '25s', size: 15 },
];

const fireworks = [
  { left: '14%', top: '20%', delay: '-1.4s' },
  { left: '81%', top: '27%', delay: '-3.8s' },
  { left: '67%', top: '70%', delay: '-2.6s' },
];

export default function SeasonalTheme({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState<SeasonalTheme>(() => seasonalThemeForDate(new Date()));

  useEffect(() => {
    let timer = 0;

    const refreshAndSchedule = () => {
      const now = new Date();
      setSeason(seasonalThemeForDate(now));
      window.clearTimeout(timer);
      timer = window.setTimeout(refreshAndSchedule, millisecondsUntilLocalMidnight(now));
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refreshAndSchedule();
    };

    refreshAndSchedule();
    window.addEventListener('focus', refreshAndSchedule);
    document.addEventListener('visibilitychange', refreshWhenVisible);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refreshAndSchedule);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, []);

  return <div className="seasonal-shell" data-season={season ?? 'normal'}>
    {children}
    {season === 'winter' && <div className="seasonal-decor seasonal-snow" aria-hidden="true">
      {snowflakes.map((flake, index) => <Snowflake
        key={index}
        className="seasonal-snowflake"
        style={{ left: flake.left, animationDelay: flake.delay, animationDuration: flake.duration, width: flake.size, height: flake.size }}
      />)}
    </div>}
    {season === 'new-year' && <div className="seasonal-decor seasonal-fireworks" aria-hidden="true">
      {fireworks.map((firework, index) => <span
        key={index}
        className="seasonal-firework"
        style={{ left: firework.left, top: firework.top, animationDelay: firework.delay }}
      />)}
    </div>}
  </div>;
}
