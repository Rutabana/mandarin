"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { localDay } from "./dates";
import type { Deck } from "./decks";
import { getDeck } from "./decks";
import { emptyProgress, normalizeProgress, recordAnswer } from "./leitner";

const PREFIX = "vocab:";
export const KEYS = {
  deck: `${PREFIX}deck`,
  theme: `${PREFIX}theme`,
  slow: `${PREFIX}slow-speech`,
  progress: (deckId: string) => `${PREFIX}progress:${deckId}`,
};

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function notify() {
  listeners.forEach((l) => l());
}

export function readStored<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return fallback;
  }
  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.value as T;
  let value: unknown = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value as T;
}

export function writeStored(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or disabled: keep the app usable without persistence.
  }
  notify();
}

export function removeStored(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
  notify();
}

/** `fallback` must be a stable reference (module constant or primitive). */
export function useStored<T>(key: string, fallback: T): T {
  return useSyncExternalStore(
    subscribe,
    () => readStored(key, fallback),
    () => fallback,
  );
}

const noopSubscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function useDeck(): [Deck, (id: string) => void] {
  const id = useStored<string | null>(KEYS.deck, null);
  const setDeck = useCallback((next: string) => writeStored(KEYS.deck, next), []);
  return [getDeck(id), setDeck];
}

export function useProgress(deck: Deck) {
  const key = KEYS.progress(deck.id);
  const raw = useStored<unknown>(key, emptyProgress);
  const progress = useMemo(() => normalizeProgress(raw), [raw]);
  const record = useCallback(
    (cardId: string, correct: boolean) => {
      const latest = normalizeProgress(readStored<unknown>(key, emptyProgress));
      writeStored(key, recordAnswer(latest, cardId, correct, localDay()));
    },
    [key],
  );
  const reset = useCallback(() => removeStored(key), [key]);
  return { progress, record, reset };
}
