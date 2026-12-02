import { describe, expect, it } from "vitest";
import type { Deck } from "../src/lib/decks";
import {
  NEW_PER_DAY,
  deckStats,
  dueCards,
  emptyProgress,
  newCardsToday,
  recordAnswer,
  schedule,
  streak,
} from "../src/lib/leitner";

const today = "2026-12-02";

describe("schedule", () => {
  it("moves a correct new card to box 1, due tomorrow", () => {
    expect(schedule(undefined, true, today)).toMatchObject({ box: 1, due: "2026-12-03" });
  });

  it("promotes due cards and caps at box 5", () => {
    const s = schedule({ box: 2, due: today, firstSeen: "2026-11-01", lastSeen: "2026-11-30" }, true, today);
    expect(s).toMatchObject({ box: 3, due: "2026-12-06" });
    const top = schedule({ box: 5, due: today, firstSeen: today, lastSeen: today }, true, today);
    expect(top).toMatchObject({ box: 5, due: "2026-12-18" });
  });

  it("sends a missed card to box 1, due today", () => {
    const s = schedule({ box: 4, due: today, firstSeen: "2026-11-01", lastSeen: "2026-11-30" }, false, today);
    expect(s).toMatchObject({ box: 1, due: today, firstSeen: "2026-11-01" });
  });

  it("leaves cards that are not due yet in place on a correct answer", () => {
    const prev = { box: 2, due: "2026-12-04", firstSeen: "2026-11-01", lastSeen: "2026-12-01" };
    expect(schedule(prev, true, today)).toMatchObject({ box: 2, due: "2026-12-04" });
  });
});

describe("streak", () => {
  it("counts consecutive active days ending today or yesterday", () => {
    expect(streak(["2026-11-30", "2026-12-01", "2026-12-02"], today)).toBe(3);
    expect(streak(["2026-11-30", "2026-12-01"], today)).toBe(2);
    expect(streak(["2026-11-29"], today)).toBe(0);
    expect(streak(["2026-12-31", "2027-01-01"], "2027-01-01")).toBe(2);
  });
});

describe("deck progress", () => {
  const deck: Deck = {
    id: "t",
    name: "Test",
    nativeName: "Test",
    lang: "en",
    termLabel: "Word",
    tonal: false,
    cjk: false,
    cards: Array.from({ length: 15 }, (_, i) => ({
      id: String(i + 1),
      term: `w${i + 1}`,
      english: `e${i + 1}`,
      category: "c",
    })),
  };

  it("tracks due, new, accuracy and learned words", () => {
    let p = recordAnswer(emptyProgress, "1", false, today);
    p = recordAnswer(p, "2", true, today);
    expect(dueCards(deck, p, today).map((c) => c.id)).toEqual(["1"]);
    expect(newCardsToday(deck, p, today)).toHaveLength(NEW_PER_DAY - 2);
    const stats = deckStats(deck, p, today);
    expect(stats).toMatchObject({ seen: 2, learned: 0, accuracy: 0.5, streak: 1, due: 1 });
    expect(stats.boxes).toEqual([2, 0, 0, 0, 0]);
  });
});
