import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({
  configFile: './vite.config.ts',
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, entries: [] },
  logLevel: 'silent',
});

try {
  const { detectSections, generateSlides, splitStanzas } = await server.ssrLoadModule('/src/engine/lyrics.ts');
  const { analyzeVisualDirection, selectDesign } = await server.ssrLoadModule('/src/engine/design.ts');
  const { fitTextScale, suggestContrast } = await server.ssrLoadModule('/src/engine/visual.ts');
  const { themes } = await server.ssrLoadModule('/src/engine/themes.ts');
  const tamil = 'நீர் எந்தன் மேய்ப்பரானீர்\nஎனக்கேதும் குறைவில்லை\nபசும்புல் மேய்ச்சலில் நடத்துகின்றீர்\n\nநீர் என்னைத் தேற்றுகின்றீர்\nஎன் பாதையைச் செவ்வையாக்குகின்றீர்';
  const expectedTamil = [
    ['நீர் எந்தன் மேய்ப்பரானீர்', 'எனக்கேதும் குறைவில்லை', 'பசும்புல் மேய்ச்சலில் நடத்துகின்றீர்'],
    ['நீர் என்னைத் தேற்றுகின்றீர்', 'என் பாதையைச் செவ்வையாக்குகின்றீர்'],
  ];

  assert.deepEqual(splitStanzas(tamil), expectedTamil, 'Tamil paste keeps the empty-line stanza boundary');
  assert.deepEqual(splitStanzas(tamil.replaceAll('\n', '\r\n')), expectedTamil, 'Windows CRLF paste has identical stanzas');
  assert.deepEqual(splitStanzas(tamil.replace('\n\n', '\n\n\n\n')), expectedTamil, 'multiple empty lines form one boundary, not empty slides');
  assert.deepEqual(splitStanzas('Amazing grace\nHow sweet the sound\n\nI once was lost\nBut now am found'), [
    ['Amazing grace', 'How sweet the sound'], ['I once was lost', 'But now am found'],
  ], 'English stanzas remain separate');
  assert.deepEqual(splitStanzas('கர்த்தர் என் ஒளி\nLord, You are my light\n\nஉம்மை நம்புகிறேன்'), [
    ['கர்த்தர் என் ஒளி', 'Lord, You are my light'], ['உம்மை நம்புகிறேன்'],
  ], 'mixed-language lyrics remain intact');

  const sections = detectSections(tamil);
  assert.equal(sections.length, 2);
  assert.equal(sections[0].label, 'Opening');
  assert.equal(sections[1].label, 'Verse 1');
  const slides = generateSlides(sections, 'deep-photo');
  assert.equal(slides.length, 2, 'one slide is generated per stanza');
  assert.deepEqual(slides.map(slide => slide.text), expectedTamil.map(stanza => stanza.join('\n')));
  assert.ok(slides.every(slide => slide.themeId === 'deep-photo'));

  const longLines = Array.from({ length: 18 }, (_, index) => `Long lyric ${index + 1} — கிருபை எங்களைத் தாங்குகிறது`);
  assert.equal(generateSlides([{ id: 'long', label: 'Verse', lines: longLines }], 'royal-photo').length, 1, 'long stanzas are not auto-split');
  const repeated = detectSections('நீர் நல்லவர்\nஎன்றும் மாறாதவர்\n\nநீர் நல்லவர்\nஎன்றும் மாறாதவர்');
  assert.deepEqual(repeated.map(section => section.label), ['Chorus', 'Chorus (repeat)']);

  assert.equal(analyzeVisualDirection('சிலுவையில் என் பாவத்தைச் சுமந்தீர்').mood, 'Cross');
  assert.equal(analyzeVisualDirection('உம் சமாதானம் என் உள்ளத்தில்').mood, 'Peace');
  assert.equal(analyzeVisualDirection('நீர் எந்தன் மேய்ப்பரானீர்; நீர் என்னைத் தேற்றுகின்றீர்').mood, 'Comfort');
  assert.equal(analyzeVisualDirection('Thank You Lord for Your grace').mood, 'Thanksgiving');
  assert.equal(analyzeVisualDirection('கர்த்தர் என் நம்பிக்கை, You are faithful').language, 'Mixed');
  assert.equal(selectDesign('கர்த்தர் என் நம்பிக்கை, You are faithful').font, 'Noto Sans Tamil');
  assert.equal(selectDesign('Thank You Lord for Your grace').font, 'Manrope');
  assert.ok(fitTextScale(longLines.join('\n'), 'Noto Sans Tamil', 42) < 1, 'long stanzas receive a smaller measured scale instead of a split');
  for (const theme of themes.filter(item => item.image)) {
    assert.ok(existsSync(new URL(`./public${theme.image}`, import.meta.url)), `background asset exists for ${theme.name}`);
  }
  let minimumContrast = Infinity;
  for (const theme of themes) {
    const contrast = await suggestContrast(theme.id);
    minimumContrast = Math.min(minimumContrast, contrast.contrastRatio);
    assert.ok(contrast.contrastRatio >= 4.5, `contrast suggestion meets normal-text target for ${theme.name}`);
  }

  console.log(JSON.stringify({ tamil: 'pass', english: 'pass', mixed: 'pass', crlf: 'pass', multipleBlankLines: 'pass', longStanza: 'one slide with fit scale', repeatedChorus: 'pass', moodAnalysis: 'pass', minimumEstimatedContrast: minimumContrast.toFixed(2), backgrounds: themes.filter(item => item.image).length }));
} finally {
  await server.close();
}

