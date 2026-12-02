"use client";

import { ButtonLink } from "@/components/ui";
import { deckStats } from "@/lib/leitner";
import { useDeck, useHydrated, useProgress } from "@/lib/store";

export default function Home() {
  const [deck] = useDeck();
  const { progress } = useProgress(deck);
  const hydrated = useHydrated();
  const stats = deckStats(deck, progress);
  const dueToday = stats.due + stats.fresh;

  return (
    <div className="flex flex-col gap-10">
      <section className="pt-4 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Due today
        </p>
        <p className="mt-2 text-7xl font-semibold tabular-nums tracking-tight">{hydrated ? dueToday : "–"}</p>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {hydrated ? `${stats.due} to review · ${stats.fresh} new` : " "}
        </p>
      </section>

      <div className="flex flex-col gap-3">
        <ButtonLink href="/flashcards">{dueToday > 0 ? "Start review" : "Browse flashcards"}</ButtonLink>
        <ButtonLink href="/quiz" variant="secondary">
          Take a quiz
        </ButtonLink>
      </div>

      <dl className="flex justify-center gap-8 text-center text-sm">
        <Stat label="Learned" value={hydrated ? `${stats.learned}/${stats.total}` : "–"} />
        <Stat label="Streak" value={hydrated ? `${stats.streak}d` : "–"} />
        <Stat
          label="Accuracy"
          value={hydrated && stats.accuracy !== null ? `${Math.round(stats.accuracy * 100)}%` : "–"}
        />
      </dl>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
