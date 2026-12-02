import type { Metadata } from "next";
import { Progress } from "./progress";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return <Progress />;
}
