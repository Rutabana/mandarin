import mandarinWords from "../../data/words.json";

/** A deck-agnostic vocabulary card. Every deck's JSON rows are mapped to this shape. */
export type Card = {
  id: string;
  term: string;
  reading?: string;
  english: string;
  category: string;
};

export type Deck = {
  id: string;
  name: string;
  nativeName: string;
  /** BCP 47 tag used for the Web Speech API and the `lang` attribute. */
  lang: string;
  termLabel: string;
  readingLabel?: string;
  /** Tonal decks color the reading by tone and grade typed answers by tone. */
  tonal: boolean;
  /** Large CJK font for the term. */
  cjk: boolean;
  cards: Card[];
};

type MandarinRow = {
  id: number;
  hanzi: string;
  pinyin: string;
  english: string;
  category: string;
};

export const decks: Deck[] = [
  {
    id: "zh",
    name: "Mandarin",
    nativeName: "中文",
    lang: "zh-CN",
    termLabel: "Hanzi",
    readingLabel: "Pinyin",
    tonal: true,
    cjk: true,
    cards: (mandarinWords as MandarinRow[]).map((w) => ({
      id: String(w.id),
      term: w.hanzi,
      reading: w.pinyin,
      english: w.english,
      category: w.category,
    })),
  },
  // To add Kinyarwanda: create data/kinyarwanda.json with rows of
  // { id, word, english, category }, import it above, and add:
  // {
  //   id: "rw", name: "Kinyarwanda", nativeName: "Ikinyarwanda", lang: "rw-RW",
  //   termLabel: "Word", tonal: false, cjk: false,
  //   cards: kinyarwandaWords.map((w) => ({ id: String(w.id), term: w.word, english: w.english, category: w.category })),
  // },
];

export const defaultDeck = decks[0];

export function getDeck(id: string | null | undefined): Deck {
  return decks.find((d) => d.id === id) ?? defaultDeck;
}

export function categoriesOf(deck: Deck): string[] {
  return [...new Set(deck.cards.map((c) => c.category))];
}
