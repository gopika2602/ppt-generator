import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true, entries: [] }, logLevel: 'silent' });
try {
  const { millisecondsUntilLocalMidnight, seasonalThemeForDate } = await server.ssrLoadModule('/src/ui/seasonalCalendar.ts');
  const seasonalCss = await readFile(new URL('./src/ui/seasonal.css', import.meta.url), 'utf8');
  const localDate = (year, month, day, hour = 12) => new Date(year, month - 1, day, hour);

  assert.equal(seasonalThemeForDate(localDate(2026, 12, 13)), null);
  assert.equal(seasonalThemeForDate(localDate(2026, 12, 14)), 'winter');
  assert.equal(seasonalThemeForDate(localDate(2026, 12, 31)), 'winter');
  assert.equal(seasonalThemeForDate(localDate(2027, 1, 1)), 'new-year');
  assert.equal(seasonalThemeForDate(localDate(2027, 1, 31)), 'new-year');
  assert.equal(seasonalThemeForDate(localDate(2027, 2, 1)), null);
  assert.equal(seasonalThemeForDate(localDate(2027, 12, 14)), 'winter');
  assert.equal(seasonalThemeForDate(new Date(Number.NaN)), null);

  const justBeforeMidnight = localDate(2027, 1, 31, 23);
  justBeforeMidnight.setMinutes(59, 59, 950);
  const nextMidnight = new Date(justBeforeMidnight.getTime() + millisecondsUntilLocalMidnight(justBeforeMidnight));
  assert.equal(nextMidnight.getHours(), 0);
  assert.equal(nextMidnight.getDate(), 1);
  assert.equal(seasonalThemeForDate(nextMidnight), null);

  assert.match(seasonalCss, /@media\s*\(max-width:\s*640px\)/, 'seasonal effects include a mobile layout');
  assert.match(seasonalCss, /prefers-reduced-motion:\s*reduce/, 'seasonal motion respects accessibility settings');
  assert.match(seasonalCss, /:has\(\.slide-canvas\)[\s\S]*?:has\(\.live-slide\)/, 'seasonal decorations stay off worship slide surfaces');

  const instant = new Date('2026-12-14T07:30:00.000Z');
  const originalTimezone = process.env.TZ;
  process.env.TZ = 'America/Los_Angeles';
  assert.equal(seasonalThemeForDate(instant), null, 'local December 13 remains normal in Los Angeles');
  process.env.TZ = 'Asia/Kolkata';
  assert.equal(seasonalThemeForDate(instant), 'winter', 'local December 14 activates winter in Kolkata');
  if (originalTimezone === undefined) delete process.env.TZ;
  else process.env.TZ = originalTimezone;

  console.log(JSON.stringify({ dateBoundaries: 'passed', localTimezones: 'passed', midnightRollover: 'passed', responsiveAndMotionRules: 'passed', presentationIsolation: 'passed' }));
} finally {
  await server.close();
}
