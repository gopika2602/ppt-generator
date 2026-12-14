export type SeasonalTheme = 'winter' | 'new-year' | null;

/** Returns the interface season for a user's local calendar date. */
export function seasonalThemeForDate(date: Date): SeasonalTheme {
  if (Number.isNaN(date.getTime())) return null;

  const month = date.getMonth();
  const day = date.getDate();

  if (month === 11 && day >= 14) return 'winter';
  if (month === 0) return 'new-year';
  return null;
}

/** Milliseconds until just after the next local midnight. */
export function millisecondsUntilLocalMidnight(now: Date): number {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(1, nextMidnight.getTime() - now.getTime() + 50);
}
