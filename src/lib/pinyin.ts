export type Tone = 1 | 2 | 3 | 4 | 5;

const TONE_MARKS: Record<string, Tone> = {
  "\u0304": 1,
  "\u0301": 2,
  "\u030C": 3,
  "\u0300": 4,
};
const DIAERESIS = "\u0308";

export const TONE_CLASS: Record<Tone, string> = {
  1: "text-red-600 dark:text-red-400",
  2: "text-orange-500 dark:text-orange-400",
  3: "text-green-600 dark:text-green-400",
  4: "text-blue-600 dark:text-blue-400",
  5: "text-zinc-400 dark:text-zinc-500",
};

export type Syllable = { text: string; tone: Tone };

/** Splits stored pinyin such as "nǐ hǎo" into syllables (space separated) with their tone. */
export function toSyllables(pinyin: string): Syllable[] {
  return pinyin
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((text) => ({ text, tone: toneOf(text) }));
}

function toneOf(syllable: string): Tone {
  for (const ch of syllable.normalize("NFD")) {
    if (ch in TONE_MARKS) return TONE_MARKS[ch];
  }
  return 5;
}

type ParsedPinyin = {
  /** Letters without tones; ü is kept as u + combining diaeresis. */
  base: string;
  /** Non-neutral tones, each attached to the index of a base character. */
  tones: { index: number; tone: number }[];
  /** For each base character, the index of the space-separated segment it belongs to. */
  segments: number[];
};

function parse(input: string): ParsedPinyin {
  const text = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/u:/g, `u${DIAERESIS}`)
    .replace(/v/g, `u${DIAERESIS}`);
  let base = "";
  const tones: ParsedPinyin["tones"] = [];
  const segments: number[] = [];
  let segment = 0;
  let inSegment = false;
  for (const ch of text) {
    if (ch in TONE_MARKS) {
      tones.push({ index: base.length - 1, tone: TONE_MARKS[ch] });
    } else if (/[1-4]/.test(ch)) {
      tones.push({ index: base.length - 1, tone: Number(ch) });
    } else if (ch === "0" || ch === "5") {
      // Neutral tone written as a number.
    } else if (/[a-z]/.test(ch) || ch === DIAERESIS) {
      if (!inSegment && base.length > 0) segment++;
      inSegment = true;
      base += ch;
      segments.push(segment);
    } else {
      inSegment = false;
    }
  }
  return { base, tones, segments };
}

export type PinyinCheck = { correct: boolean; missingTones: boolean };

/**
 * Grades typed pinyin against the expected tone-marked pinyin.
 * Accepts tone marks (nǐ hǎo), tone numbers (ni3 hao3) or a mix, with or
 * without spaces; v or u: may be typed for ü. Neutral-tone syllables are
 * not graded on tone.
 */
export function checkPinyin(input: string, expected: string): PinyinCheck {
  const want = parse(expected);
  const got = parse(input);
  if (!got.base || got.base !== want.base) {
    return { correct: false, missingTones: false };
  }
  const segmentCount = (want.segments.at(-1) ?? 0) + 1;
  const wanted: number[][] = Array.from({ length: segmentCount }, () => []);
  const given: number[][] = Array.from({ length: segmentCount }, () => []);
  for (const t of want.tones) wanted[want.segments[t.index]].push(t.tone);
  for (const t of got.tones) {
    if (t.index < 0) return { correct: false, missingTones: false };
    given[want.segments[t.index]].push(t.tone);
  }
  const correct = wanted.every(
    (tones, i) =>
      tones.length === 0 ||
      (tones.length === given[i].length && tones.every((t, j) => t === given[i][j])),
  );
  return {
    correct,
    missingTones: !correct && got.tones.length === 0 && want.tones.length > 0,
  };
}

/** Case- and accent-insensitive comparison for decks without tones. */
export function foldText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
