"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { decks } from "@/lib/decks";
import { useDeck } from "@/lib/store";
import { CardsIcon, ChartIcon, HomeIcon, QuizIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/flashcards", label: "Cards", Icon: CardsIcon },
  { href: "/quiz", label: "Quiz", Icon: QuizIcon },
  { href: "/progress", label: "Progress", Icon: ChartIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [deck, setDeck] = useDeck();

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-zinc-200/70 bg-white/85 px-4 py-3 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/85">
        <Link href="/" className="flex items-baseline gap-2 font-semibold tracking-tight">
          <span lang={deck.lang} className={deck.cjk ? "font-hanzi text-xl" : "text-lg"}>
            {deck.nativeName}
          </span>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">{deck.name}</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm sm:flex" aria-label="Main">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="rounded-full px-3 py-1.5 text-zinc-500 hover:text-zinc-900 aria-[current=page]:bg-zinc-100 aria-[current=page]:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:aria-[current=page]:bg-zinc-800 dark:aria-[current=page]:text-zinc-100"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {decks.length > 1 && (
            <select
              aria-label="Language"
              value={deck.id}
              onChange={(e) => setDeck(e.target.value)}
              className="rounded-full border border-zinc-200 bg-transparent px-3 py-1.5 text-sm dark:border-zinc-700"
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-4 pb-28 pt-6 sm:pb-12">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/70 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden dark:border-zinc-800/70 dark:bg-zinc-950/90"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-4">
          {NAV.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex flex-col items-center gap-1 py-2.5 text-xs text-zinc-500 aria-[current=page]:text-zinc-900 dark:text-zinc-400 dark:aria-[current=page]:text-zinc-100"
              >
                <Icon />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
