"use client";

import { useState } from "react";
import { Reading } from "@/components/reading";
import { SlowToggle, SpeakButton } from "@/components/speak-button";
import { Button, PageTitle } from "@/components/ui";
import type { Card, Deck } from "@/lib/decks";
import { dueCards } from "@/lib/leitner";
import { buildRound, checkTyped, modeLabels, type Question, type QuizMode } from "@/lib/quiz";
import { useDeck, useProgress } from "@/lib/store";

type Answer = { card: Card; correct: boolean };

export function Quiz() {
  const [deck] = useDeck();
  return <QuizForDeck key={deck.id} deck={deck} />;
}

function QuizForDeck({ deck }: { deck: Deck }) {
  const { progress, record } = useProgress(deck);
  const [mode, setMode] = useState<QuizMode>("term-to-english");
  const [round, setRound] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const labels = modeLabels(deck);

  function start() {
    const due = new Set(dueCards(deck, progress).map((c) => c.id));
    setRound(buildRound(deck, mode, due));
    setAnswers([]);
  }

  if (!round) {
    return (
      <div>
        <PageTitle sub="10 questions. Due words come first, and every answer updates your review schedule.">
          Quiz
        </PageTitle>
        <div role="radiogroup" aria-label="Quiz mode" className="flex flex-col gap-3">
          {(Object.keys(labels) as QuizMode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className="rounded-2xl border border-zinc-200 px-5 py-4 text-left font-medium aria-checked:border-zinc-900 aria-checked:ring-1 aria-checked:ring-zinc-900 dark:border-zinc-800 dark:aria-checked:border-zinc-100 dark:aria-checked:ring-zinc-100"
            >
              {labels[m]}
            </button>
          ))}
        </div>
        <Button className="mt-8 w-full" onClick={start}>
          Start
        </Button>
      </div>
    );
  }

  const question = round[answers.length];

  if (!question) {
    const score = answers.filter((a) => a.correct).length;
    const missed = answers.filter((a) => !a.correct);
    return (
      <div>
        <div className="py-6 text-center">
          <p className="text-sm uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Score</p>
          <p className="mt-2 text-6xl font-semibold tabular-nums">
            {score}/{answers.length}
          </p>
        </div>
        {missed.length > 0 && (
          <div className="mt-4">
            <h2 className="mb-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">To practice</h2>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {missed.map(({ card }) => (
                <li key={card.id} className="flex items-center gap-4 py-3">
                  <span lang={deck.lang} className={deck.cjk ? "font-hanzi text-2xl" : "text-lg font-semibold"}>
                    {card.term}
                  </span>
                  <Reading deck={deck} text={card.reading} />
                  <span className="ml-auto text-right text-sm text-zinc-500 dark:text-zinc-400">{card.english}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-8 flex flex-col gap-3">
          <Button onClick={start}>Play again</Button>
          <Button variant="secondary" onClick={() => setRound(null)}>
            Change mode
          </Button>
        </div>
      </div>
    );
  }

  function answer(correct: boolean) {
    record(question.card.id, correct);
  }

  function next(correct: boolean) {
    setAnswers((a) => [...a, { card: question.card, correct }]);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-400">
        <span>{labels[mode]}</span>
        <span className="tabular-nums">
          {answers.length + 1} / {round.length}
        </span>
      </div>
      <div className="mb-6 h-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
        <div
          className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
          style={{ width: `${(answers.length / round.length) * 100}%` }}
        />
      </div>
      {mode === "typed" ? (
        <TypedQuestion key={answers.length} deck={deck} card={question.card} onAnswer={answer} onNext={next} />
      ) : (
        <ChoiceQuestion
          key={answers.length}
          deck={deck}
          mode={mode}
          question={question}
          onAnswer={answer}
          onNext={next}
        />
      )}
    </div>
  );
}

type QuestionProps = {
  deck: Deck;
  onAnswer: (correct: boolean) => void;
  onNext: (correct: boolean) => void;
};

function Term({ deck, card, className }: { deck: Deck; card: Card; className: string }) {
  return (
    <span lang={deck.lang} className={`${deck.cjk ? "font-hanzi font-medium" : "font-semibold"} ${className}`}>
      {card.term}
    </span>
  );
}

function Prompt({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-48 flex-col items-center justify-center text-center">{children}</div>;
}

function ChoiceQuestion({
  deck,
  mode,
  question,
  onAnswer,
  onNext,
}: QuestionProps & { mode: Exclude<QuizMode, "typed">; question: Question }) {
  const [picked, setPicked] = useState<string | null>(null);
  const { card, options } = question;
  const answered = picked !== null;
  const correct = picked === card.id;

  function pick(id: string) {
    if (answered) return;
    setPicked(id);
    onAnswer(id === card.id);
  }

  return (
    <div>
      <Prompt>
        {mode === "term-to-english" ? (
          <>
            <Term deck={deck} card={card} className="text-8xl leading-none" />
            <div className="mt-4 h-8">
              {answered && <Reading deck={deck} text={card.reading} className="text-2xl font-medium" />}
            </div>
          </>
        ) : (
          <p className="text-3xl font-semibold tracking-tight">{card.english}</p>
        )}
      </Prompt>
      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => {
          const state = !answered ? "idle" : o.id === card.id ? "right" : o.id === picked ? "wrong" : "idle";
          return (
            <button
              key={o.id}
              type="button"
              disabled={answered}
              onClick={() => pick(o.id)}
              data-state={state}
              className="min-h-20 rounded-2xl border border-zinc-200 px-3 py-3 text-center transition enabled:hover:bg-zinc-50 enabled:active:scale-[0.98] data-[state=right]:border-green-600 data-[state=right]:bg-green-50 data-[state=wrong]:border-red-500 data-[state=wrong]:bg-red-50 dark:border-zinc-800 dark:enabled:hover:bg-zinc-900 dark:data-[state=right]:border-green-500 dark:data-[state=right]:bg-green-950 dark:data-[state=wrong]:border-red-500 dark:data-[state=wrong]:bg-red-950"
            >
              {mode === "term-to-english" ? (
                <span className="font-medium">{o.english}</span>
              ) : (
                <span className="flex flex-col items-center gap-1">
                  <Term deck={deck} card={o} className="text-4xl" />
                  {answered && <Reading deck={deck} text={o.reading} className="text-sm" />}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {answered && <Feedback deck={deck} card={card} correct={correct} onNext={() => onNext(correct)} />}
    </div>
  );
}

function TypedQuestion({ deck, card, onAnswer, onNext }: QuestionProps & { card: Card }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ correct: boolean } | null>(null);
  const [hint, setHint] = useState<string>();
  const typingReading = deck.tonal && !!card.reading;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (result) return onNext(result.correct);
    if (!input.trim()) return;
    const checked = checkTyped(deck, card, input);
    if (checked.hint) {
      setHint(checked.hint);
      return;
    }
    setResult({ correct: checked.correct });
    onAnswer(checked.correct);
  }

  return (
    <form onSubmit={submit}>
      <Prompt>
        {typingReading ? (
          <>
            <Term deck={deck} card={card} className="text-8xl leading-none" />
            <p className="mt-4 text-zinc-500 dark:text-zinc-400">{card.english}</p>
          </>
        ) : (
          <p className="text-3xl font-semibold tracking-tight">{card.english}</p>
        )}
      </Prompt>
      <input
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setHint(undefined);
        }}
        readOnly={!!result}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="go"
        aria-label={typingReading ? deck.readingLabel : deck.termLabel}
        placeholder={typingReading ? "nǐ hǎo or ni3 hao3" : "Type the word"}
        className="h-14 w-full rounded-2xl border border-zinc-200 bg-transparent px-4 text-center text-xl outline-none focus:border-zinc-900 dark:border-zinc-700 dark:focus:border-zinc-100"
      />
      <p className="mt-2 min-h-5 text-center text-sm text-orange-600 dark:text-orange-400" aria-live="polite">
        {hint}
      </p>
      {result ? (
        <Feedback deck={deck} card={card} correct={result.correct} submit />
      ) : (
        <Button type="submit" className="mt-2 w-full">
          Check
        </Button>
      )}
    </form>
  );
}

function Feedback({
  deck,
  card,
  correct,
  onNext,
  submit = false,
}: {
  deck: Deck;
  card: Card;
  correct: boolean;
  onNext?: () => void;
  submit?: boolean;
}) {
  return (
    <div className="mt-6" aria-live="polite">
      <div className="flex items-center gap-4 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-900">
        <div className="flex-1">
          <p className={`text-sm font-semibold ${correct ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
            {correct ? "Correct" : "Not quite"}
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <Term deck={deck} card={card} className="text-2xl" />
            <Reading deck={deck} text={card.reading} className="font-medium" />
            <span className="text-zinc-500 dark:text-zinc-400">{card.english}</span>
          </p>
        </div>
        <SpeakButton text={card.term} lang={deck.lang} />
      </div>
      <div className="mt-3 flex justify-center">
        <SlowToggle />
      </div>
      <Button
        type={submit ? "submit" : "button"}
        autoFocus={!submit}
        onClick={submit ? undefined : onNext}
        className="mt-4 w-full"
      >
        Next
      </Button>
    </div>
  );
}
