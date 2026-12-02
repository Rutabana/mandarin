import { describe, expect, it } from "vitest";
import { checkPinyin, foldText, toSyllables } from "../src/lib/pinyin";

describe("toSyllables", () => {
  it("reads the tone of each syllable", () => {
    expect(toSyllables("nǐ hǎo").map((s) => s.tone)).toEqual([3, 3]);
    expect(toSyllables("méi guān xi").map((s) => s.tone)).toEqual([2, 1, 5]);
    expect(toSyllables("nǚ ér").map((s) => s.tone)).toEqual([3, 2]);
    expect(toSyllables("xiè xie").map((s) => s.tone)).toEqual([4, 5]);
  });
});

describe("checkPinyin", () => {
  const ok = (input: string, expected: string) => checkPinyin(input, expected).correct;

  it("accepts tone marks with or without spaces", () => {
    expect(ok("nǐ hǎo", "nǐ hǎo")).toBe(true);
    expect(ok("Nǐhǎo", "nǐ hǎo")).toBe(true);
  });

  it("accepts tone numbers", () => {
    expect(ok("ni3 hao3", "nǐ hǎo")).toBe(true);
    expect(ok("ni3hao3", "nǐ hǎo")).toBe(true);
    expect(ok("nv3 er2", "nǚ ér")).toBe(true);
    expect(ok("nu:3er2", "nǚ ér")).toBe(true);
  });

  it("does not grade neutral-tone syllables", () => {
    expect(ok("xie4xie", "xiè xie")).toBe(true);
    expect(ok("xie4 xie5", "xiè xie")).toBe(true);
    expect(ok("xie4 xie4", "xiè xie")).toBe(true);
  });

  it("rejects wrong tones, wrong letters and tone-less input", () => {
    expect(ok("ni2 hao3", "nǐ hǎo")).toBe(false);
    expect(ok("ni3 hao", "nǐ hǎo")).toBe(false);
    expect(ok("nu3 er2", "nǚ ér")).toBe(false);
    expect(ok("li3", "nǐ")).toBe(false);
    expect(checkPinyin("ni hao", "nǐ hǎo")).toEqual({ correct: false, missingTones: true });
  });

  it("checks tones per syllable, not just their order", () => {
    expect(ok("ma1ma", "mā ma")).toBe(true);
    expect(ok("mama1", "mā ma")).toBe(false);
  });
});

describe("foldText", () => {
  it("ignores case, accents and punctuation", () => {
    expect(foldText("  Muraho! ")).toBe("muraho");
    expect(foldText("Café")).toBe("cafe");
  });
});
