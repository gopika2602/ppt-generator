import type { Theme } from '../types';
import { themes } from './themes';

const topicTerms: Record<string,string[]> = {
  'Heavenly Clouds':['heaven','glory','angel','eternity','eternal','heavenly','பரலோகம்','மகிமை','தூதர்','நித்தியம்'],
  'The Cross':['cross','calvary','sacrifice','blood','crucified','சிலுவை','கல்வாரி','பலியாய்','இரத்தம்'],
  'Creation of God':['creation','mountain','nature','earth','river','forest','படைப்பு','மலை','இயற்கை','பூமி','காடு'],
  'Still Waters':['peace','rest','stillness','trust','calm','சமாதானம்','அமைதி','இளைப்பாறு','நம்பிக்கை','இளைப்பாறுதல்'],
  'Royal Glory':['praise','victory','majesty','king','kingdom','triumph','வெற்றி','ஸ்தோத்திரம்','ராஜா','அரசாட்சி','துதி'],
  'Heavenly Sunrise':['sunrise','hope','new beginning','dawn','morning','renewal','நம்பிக்கை','புதிய','உதயம்','விடியல்','காலை'],
  'Deep Worship':['prayer','surrender','repentance','reverence','humble','ஜெபம்','ஒப்புக்கொடு','மனந்திரும்பு','தாழ்மை','ஆராதனை'],
  'Christmas Glory':['christmas','nativity','birth of','manger','bethlehem','கிறிஸ்துமஸ்','பிறப்பு','பெத்லகேம்','மாட்டுத்தொழுவம்'],
};
const fontOptions=['Poppins','Montserrat','Lato','Playfair Display','Cinzel','Cormorant Garamond','Libre Baskerville','Manrope','DM Sans'];
const tamilFontOptions=['Noto Sans Tamil'];
export type WorshipMood='Worship'|'Adoration'|'Surrender'|'Prayer'|'Thanksgiving'|'Joy'|'Repentance'|'Hope'|'Comfort'|'Peace'|'Holiness'|'Power'|'Cross'|'Victory'|'Faith';
export type VisualDirection={mood:WorshipMood;category:string;confidence:number;language:'Tamil'|'English'|'Mixed'};
export type DesignSelection={theme:Theme;font:string;textColor:string;recent:string[];direction:VisualDirection};

const moodCues: { mood: WorshipMood; category: string; cues: string[] }[] = [
  { mood: 'Cross', category: 'The Cross', cues: ['the cross','calvary','crucified','blood of jesus','சிலுவை','கல்வாரி','சிலுவையில்','இரத்தம்'] },
  { mood: 'Peace', category: 'Still Waters', cues: ['peace','still waters','rest in you','சமாதானம்','அமைதி','இளைப்பாறுதல்','சாந்தம்'] },
  { mood: 'Prayer', category: 'Deep Worship', cues: ['prayer','i pray','hear my cry','ஜெபம்','ஜெபிக்கிறேன்','வேண்டுகிறேன்','மன்றாடுகிறேன்'] },
  { mood: 'Surrender', category: 'Deep Worship', cues: ['surrender','i give my life','i submit','ஒப்புக்கொடுக்கிறேன்','அர்ப்பணம்','சரணடைந்தேன்','உம்மிடம் ஒப்படைக்கிறேன்'] },
  { mood: 'Thanksgiving', category: 'Heavenly Sunrise', cues: ['thank you','thanksgiving','i thank','நன்றி','நன்றியுடன்','ஸ்தோத்திரம்'] },
  { mood: 'Joy', category: 'Royal Glory', cues: ['rejoice','joy','celebrate','hallelujah','மகிழ்ச்சி','ஆனந்தம்','களிகூர்ந்து','அல்லேலூயா'] },
  { mood: 'Victory', category: 'Royal Glory', cues: ['victory','triumph','overcome','ஜெயம்','வெற்றி','வென்றீர்'] },
  { mood: 'Holiness', category: 'Heavenly Clouds', cues: ['holy','holiness','righteous','பரிசுத்தம்','பரிசுத்தர்','தூயவர்','நீதியுள்ள'] },
  { mood: 'Comfort', category: 'Still Waters', cues: ['comfort','you are with me','you uphold','ஆறுதல்','தேற்றுகிறீர்','தேற்றுகின்றீர்','தாங்குகிறீர்','துணையாய்','மேய்ப்பர்','மேய்ப்பரானீர்','வழிநடத்துகின்றீர்','அடைக்கலம்'] },
  { mood: 'Hope', category: 'Heavenly Sunrise', cues: ['hope','tomorrow','new morning','நம்பிக்கை','விடியல்','புதிய கிருபை'] },
  { mood: 'Power', category: 'Deep Worship', cues: ['almighty','mighty god','power','sovereign','வல்லவர்','சர்வவல்லவர்','மகத்துவம்'] },
  { mood: 'Faith', category: 'Still Waters', cues: ['i trust','i believe','faithful','நம்புகிறேன்','விசுவாசம்','உண்மையுள்ளவர்'] },
  { mood: 'Adoration', category: 'Heavenly Clouds', cues: ['adore','worship you','i exalt','ஆராதிக்கிறேன்','உம்மை உயர்த்தி','போற்றுகிறேன்'] },
  { mood: 'Repentance', category: 'The Cross', cues: ['forgive me','mercy on me','repent','மன்னியும்','கிருபை தாரும்','இரங்கும்'] },
];

/** Offline bilingual cue analysis; it preserves lyrics and never translates or rewrites them. */
export function analyzeVisualDirection(lyrics: string): VisualDirection {
  const text = lyrics.toLocaleLowerCase();
  const tamil = /[\u0B80-\u0BFF]/u.test(lyrics);
  const english = /[A-Za-z]/u.test(lyrics);
  const scored = moodCues.map(item => ({ ...item, score: item.cues.reduce((sum, cue) => sum + (text.includes(cue.toLocaleLowerCase()) ? (cue.includes(' ') ? 2 : 1) : 0), 0) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
  const winner = scored[0];
  const total = scored.reduce((sum, item) => sum + item.score, 0);
  return {
    mood: winner?.mood || 'Worship',
    category: winner?.category || 'Deep Worship',
    confidence: total ? winner.score / total : 0,
    language: tamil && english ? 'Mixed' : tamil ? 'Tamil' : 'English',
  };
}

export function selectDesign(lyrics:string,favourites:string[]=[],recent:string[]=[]):DesignSelection{
  const text=lyrics.toLocaleLowerCase();
  const direction=analyzeVisualDirection(lyrics);
  const scored=themes.map(theme=>{
    const terms=topicTerms[theme.category]||[];
    const hits=terms.reduce((count,term)=>count+(text.includes(term.toLocaleLowerCase())?1:0),0)+(theme.category===direction.category&&direction.confidence>=0.34?2:0);
    const favorite=favourites.includes(theme.id)||favourites.includes(`theme:${theme.id}`)||favourites.includes(`background:${theme.id}`);
    const repeated=recent.indexOf(theme.id);
    const recencyMultiplier=repeated<0?1:Math.max(.24,.38+repeated*.18);
    // Quick Present should usually use the supplied cinematic photos, while
    // leaving gradients in rotation and allowing recent/favourite preferences.
    const backgroundMultiplier=theme.image?5:0.85;
    // Semantic relevance is the main signal; favourites get a moderate boost,
    // while the final weighted draw and recency penalty keep variety.
    const relevance=1+hits*2.7;
    const preferenceMultiplier=favorite?1.45:1;
    return {theme,hits,weight:relevance*preferenceMultiplier*recencyMultiplier*backgroundMultiplier};
  });
  const strongestSignal=Math.max(...scored.map(item=>item.hits));
  // Require multiple independent lyric cues before narrowing the candidate pool;
  // when the topic is clear, keep unrelated categories out of the draw.
  const candidates=strongestSignal>=2?scored.filter(item=>item.hits>0):scored;
  const total=candidates.reduce((sum,item)=>sum+item.weight,0);
  let draw=Math.random()*total;
  const chosen=candidates.find(item=>(draw-=item.weight)<=0)?.theme||candidates[candidates.length-1].theme;
  const moodFont: Record<WorshipMood, string> = {
    Worship:'Playfair Display', Adoration:'Playfair Display', Surrender:'DM Sans', Prayer:'DM Sans',
    Thanksgiving:'Manrope', Joy:'Manrope', Repentance:'Playfair Display', Hope:'DM Sans',
    Comfort:'DM Sans', Peace:'DM Sans', Holiness:'Playfair Display', Power:'Manrope',
    Cross:'Playfair Display', Victory:'Manrope', Faith:'DM Sans',
  };
  const compatibleFonts=direction.language==='English'?fontOptions:tamilFontOptions;
  const fontFavourites=favourites.map(item=>item.startsWith('font:')?item.slice(5):item).filter(item=>compatibleFonts.includes(item));
  const font=direction.language!=='English'?(fontFavourites[0]||'Noto Sans Tamil'):(fontFavourites[0]||moodFont[direction.mood]||'Playfair Display');
  return {theme:chosen,font,textColor:chosen.text||'#fffaf0',recent:[chosen.id,...recent.filter(id=>id!==chosen.id)].slice(0,5),direction};
}

