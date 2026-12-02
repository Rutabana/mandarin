import { describe, expect, it } from "vitest";
import { decks } from "../src/lib/decks";
import { toSyllables } from "../src/lib/pinyin";

describe.each(decks)("$name deck", (deck) => {
  it("has unique ids and complete rows", () => {
    const ids = deck.cards.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of deck.cards) {
      expect(c.id && c.term && c.english && c.category, `card ${c.id}`).toBeTruthy();
    }
  });

  it.runIf(deck.tonal)("has one pinyin syllable per character", () => {
    for (const c of deck.cards) {
      expect(c.reading, `card ${c.id}`).toBeTruthy();
      expect(toSyllables(c.reading!).length, `card ${c.id} ${c.term}`).toBe([...c.term].length);
    }
  });
});
