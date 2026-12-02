import { describe, expect, it } from "vitest";
import { feedbackPolarity } from "./feedbackOptions";

const options = [
  { option: "Termin vereinbart", meaning: "LEAD" as const },
  { option: "Vielleicht später", meaning: "INDIFFERENT" as const },
  { option: "Kein Bedarf", meaning: "NO_INTEREST" as const },
];

describe("feedbackPolarity", () => {
  it("goes by the meaning of the named option (case-insensitive)", () => {
    expect(feedbackPolarity(" termin VEREINBART ", options, 1)).toEqual({ polarity: "positive", meaning: "LEAD" });
    expect(feedbackPolarity("Kein Bedarf", options, 5)).toEqual({ polarity: "negative", meaning: "NO_INTEREST" });
    expect(feedbackPolarity("Vielleicht später", options, 5)).toEqual({ polarity: null, meaning: "INDIFFERENT" });
  });
  it("falls back to the rating", () => {
    expect(feedbackPolarity("Gerne", options, 4).polarity).toBe("positive");
    expect(feedbackPolarity("Nein", options, 2).polarity).toBe("negative");
    expect(feedbackPolarity("Hm", options, 3).polarity).toBeNull();
    expect(feedbackPolarity("Hm", [], null).polarity).toBeNull();
  });
});
