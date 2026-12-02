# Mandarin Vocabulary

Flashcards, quizzes and Leitner spaced repetition for the 100 most common beginner Mandarin words.
Next.js (App Router), TypeScript and Tailwind. No backend: progress lives in `localStorage`.

Live: https://mandarin.loic-rutabana.com

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm test           # vitest: pinyin grading, Leitner scheduling, deck data checks
npm run build
```

## Adding words

Append rows to `data/words.json`. Use the next unused `id` and never reuse or renumber ids, since
progress is stored by id. Write pinyin with tone marks, one space between syllables
(`"nǐ hǎo"`), so each syllable gets its tone color.

```json
{ "id": 101, "hanzi": "朋友们", "pinyin": "péng you men", "english": "friends", "category": "family" }
```

`npm test` checks that ids are unique and that every word has one pinyin syllable per character.

## Adding a deck (e.g. Kinyarwanda)

1. Add `data/kinyarwanda.json` with rows of `{ id, word, english, category }`.
2. Import it in `src/lib/decks.ts` and add a `Deck` entry (the commented Kinyarwanda example there).

A language switch appears in the header as soon as there is more than one deck. Each deck keeps its own
progress. Decks with `tonal: false` skip tone colors, and the typed quiz asks for the word itself,
ignoring case and accents.

## How it works

- `src/lib/leitner.ts`: 5 boxes due after 1, 2, 4, 8 and 16 days. A correct answer on a due or new
  word moves it up a box; a miss sends it to box 1, due again today, and puts it back in the current
  review. Up to 10 new words a day. A word counts as learned from box 3.
- `src/lib/pinyin.ts`: tone parsing and typed-answer grading (tone marks, tone numbers, `v`/`u:` for
  ü; neutral-tone syllables are not graded on tone).
- `src/lib/speech.ts`: Web Speech API with `zh-CN` and a slow rate toggle. Voices depend on the
  browser and OS.
