import { addDays, localDay } from "./dates";
import type { Card, Deck } from "./decks";

export const BOX_COUNT = 5;
/** Days until a card in box N (index N - 1) is due again. */
export const INTERVAL_DAYS = [1, 2, 4, 8, 16] as const;
export const NEW_PER_DAY = 10;
/** A word counts as learned once it reaches this box. */
export const LEARNED_BOX = 3;

export type CardState = {
  box: number;
  due: string;
  firstSeen: string;
  lastSeen: string;
};

export type DeckProgress = {
  cards: Record<string, CardState>;
  answers: number;
  correct: number;
  activeDays: string[];
};

export const emptyProgress: DeckProgress = {
  cards: {},
  answers: 0,
  correct: 0,
  activeDays: [],
};

export function normalizeProgress(value: unknown): DeckProgress {
  const v = (value && typeof value === "object" ? value : {}) as Partial<DeckProgress>;
  return {
    cards: v.cards && typeof v.cards === "object" ? v.cards : {},
    answers: Number(v.answers) || 0,
    correct: Number(v.correct) || 0,
    activeDays: Array.isArray(v.activeDays) ? v.activeDays : [],
  };
}

/**
 * Leitner scheduling: a correct answer on a due (or new) card moves it up one
 * box; a miss sends it back to box 1 and makes it due again today. Correct
 * answers on cards that are not yet due leave the schedule unchanged.
 */
export function schedule(
  prev: CardState | undefined,
  correct: boolean,
  today: string,
): CardState {
  const firstSeen = prev?.firstSeen ?? today;
  if (!correct) return { box: 1, due: today, firstSeen, lastSeen: today };
  if (prev && prev.due > today) return { ...prev, lastSeen: today };
  const box = Math.min(BOX_COUNT, (prev?.box ?? 0) + 1);
  return { box, due: addDays(today, INTERVAL_DAYS[box - 1]), firstSeen, lastSeen: today };
}

export function recordAnswer(
  progress: DeckProgress,
  cardId: string,
  correct: boolean,
  today = localDay(),
): DeckProgress {
  return {
    cards: { ...progress.cards, [cardId]: schedule(progress.cards[cardId], correct, today) },
    answers: progress.answers + 1,
    correct: progress.correct + (correct ? 1 : 0),
    activeDays: progress.activeDays.includes(today)
      ? progress.activeDays
      : [...progress.activeDays, today].slice(-400),
  };
}

export function dueCards(deck: Deck, progress: DeckProgress, today = localDay()): Card[] {
  return deck.cards.filter((c) => {
    const s = progress.cards[c.id];
    return s !== undefined && s.due <= today;
  });
}

export function newCardsToday(deck: Deck, progress: DeckProgress, today = localDay()): Card[] {
  const introducedToday = Object.values(progress.cards).filter((s) => s.firstSeen === today).length;
  const remaining = Math.max(0, NEW_PER_DAY - introducedToday);
  return deck.cards.filter((c) => !progress.cards[c.id]).slice(0, remaining);
}

export function streak(activeDays: string[], today = localDay()): number {
  const days = new Set(activeDays);
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

export function deckStats(deck: Deck, progress: DeckProgress, today = localDay()) {
  const states = deck.cards.map((c) => progress.cards[c.id]).filter(Boolean);
  const boxes = Array.from({ length: BOX_COUNT }, (_, i) =>
    states.filter((s) => s.box === i + 1).length,
  );
  return {
    total: deck.cards.length,
    seen: states.length,
    learned: states.filter((s) => s.box >= LEARNED_BOX).length,
    boxes,
    accuracy: progress.answers ? progress.correct / progress.answers : null,
    answers: progress.answers,
    streak: streak(progress.activeDays, today),
    due: dueCards(deck, progress, today).length,
    fresh: newCardsToday(deck, progress, today).length,
  };
}
