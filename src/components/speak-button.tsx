"use client";

import { useEffect } from "react";
import { speak, speechSupported } from "@/lib/speech";
import { KEYS, useHydrated, useStored, writeStored } from "@/lib/store";
import { SpeakerIcon } from "./icons";

export function useSlowSpeech(): [boolean, (slow: boolean) => void] {
  const slow = useStored<boolean>(KEYS.slow, false);
  return [slow, (next) => writeStored(KEYS.slow, next)];
}

export function SpeakButton({ text, lang, className = "" }: { text: string; lang: string; className?: string }) {
  const hydrated = useHydrated();
  const [slow] = useSlowSpeech();
  const supported = hydrated && speechSupported();

  useEffect(() => {
    // Chrome loads voices lazily; asking early makes the first play use a zh-CN voice.
    if (speechSupported()) window.speechSynthesis.getVoices();
  }, []);

  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text, lang, slow);
      }}
      aria-label={`Play pronunciation${slow ? " (slow)" : ""}`}
      className={`grid size-11 place-items-center rounded-full bg-zinc-100 text-zinc-700 hover:bg-zinc-200 active:scale-95 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 ${className}`}
    >
      <SpeakerIcon />
    </button>
  );
}

export function SlowToggle() {
  const hydrated = useHydrated();
  const [slow, setSlow] = useSlowSpeech();
  if (!hydrated || !speechSupported()) return null;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={slow}
      onClick={() => setSlow(!slow)}
      className="rounded-full border border-zinc-200 px-3 py-1.5 text-sm text-zinc-600 aria-checked:border-zinc-900 aria-checked:bg-zinc-900 aria-checked:text-white dark:border-zinc-700 dark:text-zinc-300 dark:aria-checked:border-zinc-100 dark:aria-checked:bg-zinc-100 dark:aria-checked:text-zinc-900"
    >
      Slow
    </button>
  );
}
