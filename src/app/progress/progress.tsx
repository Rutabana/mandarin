"use client";

import { Button, PageTitle } from "@/components/ui";
import { BOX_COUNT, INTERVAL_DAYS, LEARNED_BOX, deckStats } from "@/lib/leitner";
import { useDeck, useHydrated, useProgress } from "@/lib/store";

export function Progress() {
  const [deck] = useDeck();
  const hydrated = useHydrated();
  const { progress, reset } = useProgress(deck);
  const stats = deckStats(deck, progress);
  const show = (value: string) => (hydrated ? value : "–");

  function confirmReset() {
    if (window.confirm(`Reset all ${deck.name} progress on this device? This cannot be undone.`)) reset();
  }

  return (
    <div>
      <PageTitle sub={`${deck.name} · saved on this device`}>Progress</PageTitle>

      <dl className="grid grid-cols-3 gap-4 border-y border-zinc-200 py-5 dark:border-zinc-800">
        <Stat label="Words learned" value={show(`${stats.learned}`)} detail={`of ${stats.total}`} />
        <Stat
          label="Accuracy"
          value={show(stats.accuracy === null ? "–" : `${Math.round(stats.accuracy * 100)}%`)}
          detail={`${stats.answers} answers`}
        />
        <Stat label="Streak" value={show(`${stats.streak}`)} detail={stats.streak === 1 ? "day" : "days"} />
      </dl>

      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-semibold">Leitner boxes</h2>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {show(`${stats.due}`)} due today
          </span>
        </div>
        <ul className="flex flex-col gap-3">
          <BoxRow label="Not started" count={stats.total - stats.seen} total={stats.total} hydrated={hydrated} />
          {Array.from({ length: BOX_COUNT }, (_, i) => (
            <BoxRow
              key={i}
              label={`Box ${i + 1}`}
              detail={`every ${INTERVAL_DAYS[i]}d`}
              count={stats.boxes[i]}
              total={stats.total}
              hydrated={hydrated}
            />
          ))}
        </ul>
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
          A word counts as learned from box {LEARNED_BOX}. Missed words drop back to box 1 and are due again today.
        </p>
      </section>

      <Button variant="danger" className="mt-10 w-full" onClick={confirmReset}>
        Reset progress
      </Button>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{value}</dd>
      <dd className="text-xs text-zinc-500 dark:text-zinc-400">{detail}</dd>
    </div>
  );
}

function BoxRow({
  label,
  detail,
  count,
  total,
  hydrated,
}: {
  label: string;
  detail?: string;
  count: number;
  total: number;
  hydrated: boolean;
}) {
  const pct = hydrated && total ? (count / total) * 100 : 0;
  return (
    <li className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
      <span>
        {label}
        {detail && <span className="block text-xs text-zinc-400">{detail}</span>}
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
        <span className="block h-full rounded-full bg-zinc-900 dark:bg-zinc-100" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-right tabular-nums">{hydrated ? count : "–"}</span>
    </li>
  );
}
