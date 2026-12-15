YªçŠx-®éÜj×¢ëiºÚ+Š§j[h‘éÜ¢éíó^¢Ö¥¢ëiºÙbë5import type { Section, Slide } from '../types';

const sectionLabel = /^(verse\s*\d*|chorus|bridge|refrain|ending|intro|opening|stanza\s*\d*)\s*:?$/i;

/** Normalize newline conventions only; lyric characters and line wording are retained. */
export function splitStanzas(input: string): string[][] {ë^-¢G§²ÚîÆ­yÓlides(sections: Section[], themeId: string, transition = 'fade'): Slide[] {
  return sections
    .filter(section => section.lines.some(line => line.length > 0))
    .map(section => ({
      id: crypto.randomUUID(),
      text: section.lines.join('\n'),
      themeId,
      transition,
    }));
}
