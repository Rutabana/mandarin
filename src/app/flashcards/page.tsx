import type { Metadata } from "next";
import { Flashcards } from "./flashcards";

export const metadata: Metadata = { title: "Flashcards" };

export default function FlashcardsPage() {
  return <Flashcards />;
}
