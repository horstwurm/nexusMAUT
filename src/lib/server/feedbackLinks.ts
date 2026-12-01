import "server-only";
import { ObjectId } from "mongodb";
import { contentFormatOf, contentHtml } from "@/lib/contentFormats";
import { hmac, safeEqual } from "./crypto";
import { collections, type CustomerJourneyStepDoc } from "./db";
import { appUrl, HttpError } from "./http";
import { rendered, rulesOf } from "./stepContent";
import { previewStep } from "./stepPreview";

// Feedback link of a KundenJourney step whose template step has «Feedback durch nexus verarbeiten»
// (`feedbackHandlingByNexus`): a public page /feedback/<token> where the customer sees the step's
// content, picks a feedback option and adds a comment and a rating – no login.
// Token = step id + HMAC(SECRET_KEY) of it: stable (the same link every time), not guessable,
// nothing stored. Changing SECRET_KEY makes earlier links invalid.

const sign = (stepId: string) => hmac(`feedback:${stepId}`).slice(0, 32);

export const feedbackToken = (stepId: ObjectId) => `${stepId.toHexString()}.${sign(stepId.toHexString())}`;
export const feedbackLink = (stepId: ObjectId) => `${appUrl()}/feedback/${feedbackToken(stepId)}`;

/** createdBy of a feedback given on the feedback page */
export const CUSTOMER_LINK = "customer:link";

const INVALID = "Dieser Feedback-Link ist nicht (mehr) gültig.";

/** The step behind a token – only while its template step handles feedback in nexusMAUT and the run isn't cancelled. */
async function stepOfToken(token: string) {
  const m = /^([0-9a-f]{24})\.([A-Za-z0-9_-]{32})$/.exec(token);
  if (!m || !safeEqual(m[2], sign(m[1]))) throw new HttpError(404, INVALID);
  const c = await collections();
  const step = await c.customerJourneySteps.findOne({ _id: new ObjectId(m[1]) });
  if (!step) throw new HttpError(404, INVALID);
  const [template, run] = await Promise.all([
    c.journeySteps.findOne({ _id: step.stepId }, { projection: { feedbackHandlingByNexus: 1 } }),
    c.customerJourneys.findOne({ _id: step.customerJourneyId }),
  ]);
  if (!template?.feedbackHandlingByNexus || !run || run.status === "cancelled") throw new HttpError(404, INVALID);
  return { step, run };
}

export type FeedbackPage = {
  token: string;
  journeyName: string;
  contentFormat: "markdown" | "text";
  content: string;
  /** the content as HTML (formatted actions), null for «Nur Text» */
  html: string | null;
  options: { id: string; option: string }[];
  /** the feedback given on this page before (sending again replaces it) */
  given: { feedback: string; feedbackComment: string; feedbackRating: number | null; at: string } | null;
};

/** What the feedback page shows: the content (done: as stored; otherwise rendered now) and the options. */
export async function feedbackPage(token: string): Promise<FeedbackPage> {
  const { step, run } = await stepOfToken(token);
  const c = await collections();
  const [action, journey, options, given] = await Promise.all([
    c.actions.findOne({ _id: step.actionId }),
    c.journeys.findOne({ _id: run.journeyId }, { projection: { name: 1 } }),
    c.feedbackOptions.find({ stepId: step.stepId }).sort({ sort: 1, createdAt: 1 }).toArray(),
    c.customerFeedbacks.findOne({ customerJourneyStepId: step._id, createdBy: CUSTOMER_LINK }),
  ]);
  const rules = rulesOf(action);
  const content = await contentOf(step, rules);
  return {
    token,
    journeyName: journey?.name ?? "",
    contentFormat: contentFormatOf(action),
    content,
    html: contentHtml(content, rules.contentFormat),
    options: options.map((o) => ({ id: o._id.toHexString(), option: o.option })),
    given: given
      ? { feedback: given.feedback, feedbackComment: given.feedbackComment, feedbackRating: given.feedbackRating, at: given.updatedAt.toISOString() }
      : null,
  };
}

async function contentOf(step: CustomerJourneyStepDoc, rules: ReturnType<typeof rulesOf>) {
  if (step.status === "done" && typeof step.content === "string") return step.content;
  return rendered(await previewStep(step.template, step.customerId, undefined, rules.contentFormat), rules).content;
}

/**
 * Stores the customer's feedback from the page: one per step – sending again replaces it.
 * The feedback must be one of the step's options (when it has any).
 */
export async function saveLinkFeedback(token: string, input: { feedback: string; feedbackComment: string; feedbackRating: number | null }) {
  const { step, run } = await stepOfToken(token);
  const c = await collections();
  const options = await c.feedbackOptions.find({ stepId: step.stepId }, { projection: { option: 1 } }).toArray();
  if (options.length && !options.some((o) => o.option === input.feedback)) throw new HttpError(400, "Bitte wählen Sie eine der Antworten.");
  const now = new Date();
  const before = await c.customerFeedbacks.findOne({ customerJourneyStepId: step._id, createdBy: CUSTOMER_LINK });
  if (before) {
    await c.customerFeedbacks.updateOne({ _id: before._id }, { $set: { ...input, updatedAt: now } });
  } else {
    await c.customerFeedbacks.insertOne({
      _id: new ObjectId(),
      customerJourneyStepId: step._id,
      customerJourneyId: step.customerJourneyId,
      customerId: step.customerId,
      ...input,
      createdBy: CUSTOMER_LINK,
      createdAt: now,
      updatedAt: now,
    });
  }
  return { step, journeyId: run.journeyId, replaced: !!before };
}
