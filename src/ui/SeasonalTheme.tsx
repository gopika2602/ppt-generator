import { useEffect, useState, type ReactNode } from 'react';
import { millisecondsUntilLocalMidnight, seasonalThemeForDate, type SeasonalTheme } from './seasonalCalendar';
import WinterEffects from './WinterEffects';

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
    {season === 'winter' && <WinterEffects />}
    {season === 'new-year' && <div className="seasonal-decor seasonal-fireworks" aria-hidden="true">
      {fireworks.map((firework, index) => <span
        key={index}
        className="seasonal-firework"
        style={{ left: firework.left, top: firework.top, animationDelay: firework.delay }}
      />)}
    </div>}
  </div>;
}
