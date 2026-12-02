import "server-only";
import { ObjectId, type Filter } from "mongodb";
import { feedbackPolarity, type FeedbackMeaning, type FeedbackPolarity } from "@/lib/feedbackOptions";
import type { CustomerFeedbacksList, FeedbackMgtEntry, FeedbackMgtList } from "@/lib/types";
import { collections, type CustomerFeedbackDoc, type CustomerJourneyStepDoc } from "./db";
import { CUSTOMER_LINK } from "./feedbackLinks";

// Feedback Mgt: feedbacks given to KundenJourney steps, positive or negative, newest first, each with its
// KundenJourney – for the panel «Feedback Mgt» (all customers) and the column «Feedbacks» of the run list
// (one customer, all of their KundenJourneys). Positive / negative comes from the meaning of the step option
// the feedback names, else from the rating (feedbackPolarity).

type Classified = {
  f: CustomerFeedbackDoc;
  step: Pick<CustomerJourneyStepDoc, "_id" | "stepId" | "actionId"> | undefined;
  polarity: FeedbackPolarity | null;
  meaning: FeedbackMeaning | null;
};

const unique = (ids: ObjectId[]) => [...new Set(ids.map((id) => id.toHexString()))].map((id) => new ObjectId(id));

/** The feedbacks matching `filter`, newest first, each classified by its step's options / rating. */
async function classified(filter: Filter<CustomerFeedbackDoc>): Promise<Classified[]> {
  const c = await collections();
  const all = await c.customerFeedbacks.find(filter).sort({ updatedAt: -1, _id: -1 }).toArray();
  if (!all.length) return [];
  const stepDocs = await c.customerJourneySteps
    .find({ _id: { $in: unique(all.map((f) => f.customerJourneyStepId)) } }, { projection: { stepId: 1, actionId: 1 } })
    .toArray();
  const steps = new Map(stepDocs.map((s) => [s._id.toHexString(), s]));
  const options = await c.feedbackOptions.find({ stepId: { $in: unique(stepDocs.map((s) => s.stepId)) } }, { projection: { stepId: 1, option: 1, meaning: 1 } }).toArray();
  return all.map((f) => {
    const step = steps.get(f.customerJourneyStepId.toHexString());
    const opts = step ? options.filter((o) => o.stepId.equals(step.stepId)) : [];
    return { f, step, ...feedbackPolarity(f.feedback, opts, f.feedbackRating) };
  });
}

const countsOf = (list: Classified[]) => ({
  positive: list.filter((x) => x.polarity === "positive").length,
  negative: list.filter((x) => x.polarity === "negative").length,
  neither: list.filter((x) => x.polarity === null).length,
});

/** Who recorded a feedback, by `createdBy`. */
function givenBy(createdBy: string, users: Map<string, string>, actions: Map<string, string>): string {
  if (createdBy === CUSTOMER_LINK) return "Kunde (Feedback-Link)";
  if (createdBy.startsWith("action:")) return `Aktion «${actions.get(createdBy.slice(7)) ?? "gelöscht"}»`;
  return users.get(createdBy) ?? "(unbekannter Benutzer)";
}

/** List rows: names of customer, journey, action and user; the step's number within its run. */
async function toEntries(list: Classified[]): Promise<FeedbackMgtEntry[]> {
  if (!list.length) return [];
  const c = await collections();
  const runIds = unique(list.map((x) => x.f.customerJourneyId));
  const actionIds = [
    ...list.flatMap((x) => (x.step ? [x.step.actionId.toHexString()] : [])),
    ...list.map((x) => (x.f.createdBy.startsWith("action:") ? x.f.createdBy.slice(7) : "")),
  ].filter((id) => ObjectId.isValid(id));
  const [runs, customers, users, actions, runSteps] = await Promise.all([
    c.customerJourneys.find({ _id: { $in: runIds } }, { projection: { journeyId: 1, status: 1 } }).toArray(),
    c.customers.find({ _id: { $in: unique(list.map((x) => x.f.customerId)) } }, { projection: { name: 1, lastname: 1 } }).toArray(),
    c.users.find({ _id: { $in: [...new Set(list.map((x) => x.f.createdBy))] } }, { projection: { name: 1 } }).toArray(),
    c.actions.find({ _id: { $in: [...new Set(actionIds)].map((id) => new ObjectId(id)) } }, { projection: { name: 1 } }).toArray(),
    // the steps of these runs, to number the step within its run
    c.customerJourneySteps.find({ customerJourneyId: { $in: runIds } }, { projection: { customerJourneyId: 1, sort: 1 } }).sort({ sort: 1, _id: 1 }).toArray(),
  ]);
  const journeys = await c.journeys.find({ _id: { $in: unique(runs.map((r) => r.journeyId)) } }, { projection: { name: 1 } }).toArray();
  const runMap = new Map(runs.map((r) => [r._id.toHexString(), r]));
  const customerName = new Map(customers.map((x) => [x._id.toHexString(), `${x.name} ${x.lastname}`]));
  const journeyName = new Map(journeys.map((j) => [j._id.toHexString(), j.name]));
  const actionName = new Map(actions.map((a) => [a._id.toHexString(), a.name]));
  const userName = new Map(users.map((u) => [u._id, u.name]));

  return list.map(({ f, step, meaning }) => {
    const run = runMap.get(f.customerJourneyId.toHexString());
    const journeyId = run?.journeyId.toHexString() ?? "";
    const n = step ? runSteps.filter((s) => s.customerJourneyId.equals(f.customerJourneyId)).findIndex((s) => s._id.equals(step._id)) + 1 : 0;
    return {
      id: f._id.toHexString(),
      at: f.updatedAt.toISOString(),
      feedback: f.feedback,
      feedbackComment: f.feedbackComment,
      feedbackRating: f.feedbackRating,
      meaning,
      givenBy: givenBy(f.createdBy, userName, actionName),
      customerId: f.customerId.toHexString(),
      customerName: customerName.get(f.customerId.toHexString()) ?? "(gelöschter Kunde)",
      journeyId,
      journeyName: journeyName.get(journeyId) ?? "(gelöschte Journey)",
      customerJourneyId: f.customerJourneyId.toHexString(),
      runStatus: run?.status ?? "cancelled",
      stepLabel: step ? `Schritt ${n} · ${actionName.get(step.actionId.toHexString()) ?? "(gelöschte Aktion)"}` : "(gelöschter Schritt)",
    };
  });
}

/** Panel «Feedback Mgt»: the positive or negative feedbacks of all customers. */
export async function listFeedbacks(polarity: FeedbackPolarity, limit: number): Promise<FeedbackMgtList> {
  const all = await classified({});
  const chosen = all.filter((x) => x.polarity === polarity);
  return { entries: await toEntries(chosen.slice(0, limit)), more: chosen.length > limit, counts: countsOf(all) };
}

/** Column «Feedbacks» → dialog: one customer's positive and negative feedbacks over all of their KundenJourneys. */
export async function customerFeedbackLists(customerId: ObjectId): Promise<CustomerFeedbacksList> {
  const all = await classified({ customerId });
  const [positive, negative] = await Promise.all([
    toEntries(all.filter((x) => x.polarity === "positive")),
    toEntries(all.filter((x) => x.polarity === "negative")),
  ]);
  return { positive, negative, neither: countsOf(all).neither };
}

/** Positive / negative counts per customer (over all of their KundenJourneys). */
export async function feedbackCountsByCustomer(customerIds: ObjectId[]): Promise<Map<string, { positive: number; negative: number }>> {
  const counts = new Map<string, { positive: number; negative: number }>();
  if (!customerIds.length) return counts;
  for (const x of await classified({ customerId: { $in: unique(customerIds) } })) {
    if (!x.polarity) continue;
    const key = x.f.customerId.toHexString();
    const n = counts.get(key) ?? { positive: 0, negative: 0 };
    n[x.polarity]++;
    counts.set(key, n);
  }
  return counts;
}
