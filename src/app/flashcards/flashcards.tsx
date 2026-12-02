"use client";

import { useState } from "react";
import { Flashcard } from "@/components/flashcard";
import { Button, PageTitle, Segmented } from "@/components/ui";
import { categoriesOf, type Card, type Deck } from "@/lib/decks";
import { dueCards, newCardsToday } from "@/lib/leitner";
import { shuffle } from "@/lib/random";
import { useDeck, useHydrated, useProgress } from "@/lib/store";

type Mode = "review" | "browse";

export function Flashcards() {
  const [deck] = useDeck();
  const [mode, setMode] = useState<Mode>("review");

  return (
    <div>
      <PageTitle>Flashcards</PageTitle>
      <div className="mb-6">
        <Segmented
          label="Flashcard mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "review", label: "Review" },
            { value: "browse", label: "Browse" },
          ]}
        />
      </div>
      {mode === "review" ? <Review key={deck.id} deck={deck} /> : <Browse key={deck.id} deck={deck} />}
    </div>
  );
}

function Review({ deck }: { deck: Deck }) {
  const hydrated = useHydrated();
  const { progress, record } = useProgress(deck);
  const [queue, setQueue] = useState<Card[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [tally, setTally] = useState({ right: 0, wrong: 0 });

  if (!hydrated) return null;

  if (queue === null) {
    const due = dueCards(deck, progress);
    const fresh = newCardsToday(deck, progress);
    const total = due.length + fresh.length;
    return (
      <div className="py-10 text-center">
        <p className="text-5xl font-semibold tabular-nums">{total}</p>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {due.length} due for review · {fresh.length} new
        </p>
        {total > 0 ? (
          <Button className="mt-8 w-full" onClick={() => setQueue(shuffle([...due, ...fresh]))}>
            Start review
          </Button>
        ) : (
          <p className="mt-8 text-zinc-600 dark:text-zinc-300">All caught up for today. Browse or take a quiz.</p>
        )}
      </div>
    );
  }

  const card = queue[0];
  if (!card) {
    return (
      <div className="py-10 text-center">
        <p className="text-2xl font-semibold">Session complete</p>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          {tally.right} correct · {tally.wrong} missed
        </p>
        <Button
          variant="secondary"
          className="mt-8 w-full"
          onClick={() => {
            setQueue(null);
            setTally({ right: 0, wrong: 0 });
          }}
        >
          Done
        </Button>
      </div>
    );
  }

  function grade(correct: boolean) {
    record(card.id, correct);
    setTally((t) => (correct ? { ...t, right: t.right + 1 } : { ...t, wrong: t.wrong + 1 }));
    setFlipped(false);
    // Missed cards go to the back of the queue so they come back this session.
    setQueue((q) => {
      const rest = (q ?? []).slice(1);
      return correct ? rest : [...rest, card];
    });
  }

  return (
    <div>
      <p className="mb-3 text-right text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
        {queue.length} left
      </p>
      <Flashcard deck={deck} card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
      <div className="mt-6 grid grid-cols-2 gap-3">
        {flipped ? (
          <>
            <Button variant="danger" onClick={() => grade(false)}>
              Missed
            </Button>
            <Button onClick={() => grade(true)}>Got it</Button>
          </>
        ) : (
          <Button className="col-span-2" variant="secondary" onClick={() => setFlipped(true)}>
            Show meaning
          </Button>
        )}
      </div>
    </div>
  );
}

function Browse({ deck }: { deck: Deck }) {
  const [category, setCategory] = useState("all");
  const [order, setOrder] = useState<Card[]>(deck.cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = category === "all" ? order : order.filter((c) => c.category === category);
  const card = cards[Math.min(index, cards.length - 1)];

  function go(delta: number) {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setIndex(0);
            setFlipped(false);
          }}
          className="h-10 flex-1 rounded-xl border border-zinc-200 bg-transparent px-3 text-sm capitalize dark:border-zinc-700"
        >
          <option value="all">All categories</option>
          {categoriesOf(deck).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setOrder(shuffle(deck.cards));
            setIndex(0);
            setFlipped(false);
          }}
          className="h-10 rounded-xl border border-zinc-200 px-3 text-sm dark:border-zinc-700"
        >
          Shuffle
        </button>
      </div>
      {card && (
        <>
          <Flashcard deck={deck} card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
          <div className="mt-6 flex items-center gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => go(-1)} aria-label="Previous card">
              ←
            </Button>
            <span className="w-20 text-center text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
              {Math.min(index, cards.length - 1) + 1} / {cards.length}
            </span>
            <Button variant="secondary" className="flex-1" onClick={() => go(1)} aria-label="Next card">
              →
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
