"use client";

import type { Card, Deck } from "@/lib/decks";
import { Reading } from "./reading";
import { SlowToggle, SpeakButton } from "./speak-button";

export function Flashcard({
  deck,
  card,
  flipped,
  onFlip,
}: {
  deck: Deck;
  card: Card;
  flipped: boolean;
  onFlip: () => void;
}) {
  const termClass = deck.cjk ? "font-hanzi font-medium" : "font-semibold tracking-tight";
  const size = card.term.length > 3 ? "text-6xl" : "text-8xl";

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? "Show front" : "Show meaning"}
        onClick={onFlip}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onFlip();
          }
        }}
        className="perspective-distant block w-full cursor-pointer select-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
      >
        <div
          className={`relative aspect-[4/5] max-h-[60dvh] w-full transition-transform duration-500 transform-3d motion-reduce:transition-none ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          <Face>
            <span className="absolute left-5 top-4 text-xs uppercase tracking-widest text-zinc-400">
              {card.category}
            </span>
            <span lang={deck.lang} className={`${termClass} ${size} leading-none`}>
              {card.term}
            </span>
            <Reading deck={deck} text={card.reading} className="mt-6 text-2xl font-medium" />
            <span className="absolute bottom-4 text-xs text-zinc-400">Tap to flip</span>
          </Face>
          <Face back>
            <span className="px-6 text-center text-3xl font-semibold tracking-tight">{card.english}</span>
            <span lang={deck.lang} className={`${termClass} mt-6 text-4xl text-zinc-500 dark:text-zinc-400`}>
              {card.term}
            </span>
            <Reading deck={deck} text={card.reading} className="mt-2 text-lg" />
          </Face>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <SpeakButton text={card.term} lang={deck.lang} />
        <SlowToggle />
      </div>
    </div>
  );
}

function Face({ back = false, children }: { back?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white shadow-sm backface-hidden dark:border-zinc-800 dark:bg-zinc-900 ${
        back ? "rotate-y-180" : ""
      }`}
    >
      {children}
    </div>
  );
}
