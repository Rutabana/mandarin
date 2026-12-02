import type { Card, Deck } from "./decks";
import { foldText, checkPinyin } from "./pinyin";
import { shuffle } from "./random";

export type QuizMode = "term-to-english" | "english-to-term" | "typed";

export type Question = { card: Card; options: Card[] };

export const ROUND_LENGTH = 10;

export function modeLabels(deck: Deck): Record<QuizMode, string> {
  return {
    "term-to-english": `${deck.termLabel} → English`,
    "english-to-term": `English → ${deck.termLabel}`,
    typed: deck.tonal && deck.readingLabel ? `Type ${deck.readingLabel.toLowerCase()}` : "Type the word",
  };
}

/** Due cards come first, then the rest of the deck, each group shuffled. */
export function buildRound(deck: Deck, mode: QuizMode, dueIds: Set<string>, length = ROUND_LENGTH): Question[] {
  const due = deck.cards.filter((c) => dueIds.has(c.id));
  const rest = deck.cards.filter((c) => !dueIds.has(c.id));
  const picked = [...shuffle(due), ...shuffle(rest)].slice(0, length);
  return shuffle(picked).map((card) => ({
    card,
    options: mode === "typed" ? [] : optionsFor(deck, card, mode),
  }));
}

function optionsFor(deck: Deck, card: Card, mode: QuizMode): Card[] {
  const shown = (c: Card) => (mode === "term-to-english" ? c.english : c.term);
  const others = deck.cards.filter((c) => c.id !== card.id && shown(c) !== shown(card));
  const sameCategory = shuffle(others.filter((c) => c.category === card.category));
  const otherCategory = shuffle(others.filter((c) => c.category !== card.category));
  const distractors: Card[] = [];
  for (const c of [...sameCategory, ...otherCategory]) {
    if (distractors.length === 3) break;
    if (!distractors.some((d) => shown(d) === shown(c))) distractors.push(c);
  }
  return shuffle([card, ...distractors]);
}

export type TypedResult = { correct: boolean; hint?: string };

export function checkTyped(deck: Deck, card: Card, input: string): TypedResult {
  if (deck.tonal && card.reading) {
    const result = checkPinyin(input, card.reading);
    return {
      correct: result.correct,
      hint: result.missingTones ? "Include the tones, e.g. nǐ hǎo or ni3 hao3." : undefined,
    };
  }
  return { correct: foldText(input) !== "" && foldText(input) === foldText(card.term) };
}
