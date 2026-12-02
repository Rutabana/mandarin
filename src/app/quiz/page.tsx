import type { Metadata } from "next";
import { Quiz } from "./quiz";

export const metadata: Metadata = { title: "Quiz" };

export default function QuizPage() {
  return <Quiz />;
}
