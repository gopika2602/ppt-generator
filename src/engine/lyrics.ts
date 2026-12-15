import type { Section, Slide } from '../types';

const sectionLabel = /^(verse\s*\d*|chorus|bridge|refrain|ending|intro|opening|stanza\s*\d*)\s*:?$/i;

/** Normalize newline conventions only; lyric characters and line wording are retained. */
export function splitStanzas(input: string): string[][] {
  const lines = input.replace(/\r\n?/g, '\n').split('\n');
  const stanzas: string[][] = [];
  let current: string[] = [];
  for (const line of lines) {
    if (/^[\t ]*$/.test(line)) {
      if (current.length) {
        stanzas.push(current);
        current = [];
      }
    } else {
      current.push(line);
    }
  }
  if (current.length) stanzas.push(current);
  return stanzas;
}

export function titleFromLyrics(lyrics: string) {
  const words = lyrics.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || [];
  return words.slice(0, 4).join(' ');
}

const repeatedStanzaKey = (lines: string[]) => lines
  .map(line => line.trim().toLocaleLowerCase().replace(/[.,!?;:'"“”‘’—–-]/g, '').replace(/\s+/g, ' '))
  .join('|');

export function detectSections(input: string): Section[] {
  const blocks = splitStanzas(input).map(lines => {
    const first = lines[0]?.trim() || '';
    const hasLabel = sectionLabel.test(first);
    return { lines: hasLabel ? lines.slice(1) : lines, declared: hasLabel ? first.replace(/:$/, '') : '' };
  }).filter(block => block.lines.length > 0);

  const counts = new Map<string, number>();
  for (const block of blocks) {
    const key = repeatedStanzaKey(block.lines);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  let verse = 0;
  const seen = new Set<string>();
  return blocks.map((block, index) => {
    const key = repeatedStanzaKey(block.lines);
    let label = block.declared || (counts.get(key)! > 1 ? 'Chorus' : index === 0 ? 'Opening' : `Verse ${++verse}`);
    if (counts.get(key)! > 1 && seen.has(key) && !block.declared) label = 'Chorus (repeat)';
    seen.add(key);
    return { id: crypto.randomUUID(), label, lines: block.lines };
  });
}

/** Generate exactly one slide per supplied stanza/section. Long stanzas are never auto-split. */
export function generateSlides(sections: Section[], themeId: string, transition = 'fade'): Slide[] {
  return sections
    .filter(section => section.lines.some(line => line.length > 0))
    .map(section => ({
      id: crypto.randomUUID(),
      text: section.lines.join('\n'),
      themeId,
      transition,
    }));
}

