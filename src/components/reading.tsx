import type { Deck } from "@/lib/decks";
import { TONE_CLASS, toSyllables } from "@/lib/pinyin";

/** Pinyin colored by tone for tonal decks; plain text otherwise. */
export function Reading({ deck, text, className = "" }: { deck: Deck; text?: string; className?: string }) {
  if (!text) return null;
  if (!deck.tonal) return <span className={className}>{text}</span>;
  const syllables = toSyllables(text);
  return (
    <span className={className}>
      {syllables.map((s, i) => (
        <span key={i} className={TONE_CLASS[s.tone]}>
          {s.text}
          {i < syllables.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
