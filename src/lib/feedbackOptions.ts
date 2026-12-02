// Feedback options of a journey step (relation journeyStepFeedbackOptions):
// the answers a customer can give, each with a fixed meaning – from the
// strongest sales signal (Lead) to none (Kein Interesse).

export const FEEDBACK_MEANINGS = ["LEAD", "CHANCE", "INTEREST", "INDIFFERENT", "NO_INTEREST_NOW", "NO_INTEREST"] as const;
export type FeedbackMeaning = (typeof FEEDBACK_MEANINGS)[number];

export const MEANING_INFO: Record<FeedbackMeaning, { label: string; badge: string }> = {
  LEAD: { label: "Lead", badge: "badge-ok" },
  CHANCE: { label: "Chance", badge: "badge-ok" },
  INTEREST: { label: "Interesse", badge: "badge-accent" },
  INDIFFERENT: { label: "Indifferent", badge: "" },
  NO_INTEREST_NOW: { label: "Kein Interesse aktuell", badge: "badge-warn" },
  NO_INTEREST: { label: "Kein Interesse", badge: "badge-danger" },
};

/** The first meanings (OK / WARN / NOK, until 2026-11-23) → today's; `init` converts stored options once. */
export const OLD_MEANINGS: Record<string, FeedbackMeaning> = { OK: "INTEREST", WARN: "INDIFFERENT", NOK: "NO_INTEREST" };

/** Where a step's feedback is handled – by the journey step's flag `feedbackHandlingByNexus`. */
export const feedbackHandlingText = (byNexus: boolean) =>
  byNexus ? "Feedback wird auf nexusMAUT verarbeitet." : "Feedback wird im Zielsystem verarbeitet.";

/** Feedback Mgt on the KundenJourneys page: positive or negative feedbacks. */
export const FEEDBACK_POLARITIES = ["positive", "negative"] as const;
export type FeedbackPolarity = (typeof FEEDBACK_POLARITIES)[number];
export const POLARITY_LABELS: Record<FeedbackPolarity, string> = { positive: "Positiv", negative: "Negativ" };

const POLARITY_OF_MEANING: Record<FeedbackMeaning, FeedbackPolarity | null> = {
  LEAD: "positive",
  CHANCE: "positive",
  INTEREST: "positive",
  INDIFFERENT: null,
  NO_INTEREST_NOW: "negative",
  NO_INTEREST: "negative",
};

/**
 * Whether a given feedback is positive or negative: by the meaning of the step's option it names
 * (Lead / Chance / Interesse = positive, Kein Interesse (aktuell) = negative, Indifferent = neither);
 * a feedback that names no option goes by its rating (4–5 positive, 1–2 negative); else neither (null).
 */
export function feedbackPolarity(
  feedback: string,
  options: { option: string; meaning: FeedbackMeaning }[],
  rating: number | null,
): { polarity: FeedbackPolarity | null; meaning: FeedbackMeaning | null } {
  const key = feedback.trim().toLocaleLowerCase("de");
  const match = options.find((o) => o.option.trim().toLocaleLowerCase("de") === key);
  if (match) return { polarity: POLARITY_OF_MEANING[match.meaning], meaning: match.meaning };
  if (rating == null) return { polarity: null, meaning: null };
  return { polarity: rating >= 4 ? "positive" : rating <= 2 ? "negative" : null, meaning: null };
}
