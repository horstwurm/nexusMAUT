import { ObjectId } from "mongodb";
import { FEEDBACK_POLARITIES, type FeedbackPolarity } from "@/lib/feedbackOptions";
import { requireUser } from "@/lib/server/auth";
import { customerFeedbackLists, listFeedbacks } from "@/lib/server/feedbackMgt";
import { HttpError, NO_STORE, route } from "@/lib/server/http";

// GET /api/customer-journeys/feedbacks?polarity=positive|negative&limit=100 (editors)
// → { entries (newest first, with their KundenJourney), more, counts } – Feedback Mgt on the KundenJourneys page
// GET /api/customer-journeys/feedbacks?customerId=ID → { positive, negative, neither } – one customer, all of their
// KundenJourneys (column «Feedbacks» of the run list)

export const GET = route(async (req: Request) => {
  await requireUser();
  const params = new URL(req.url).searchParams;
  const customerId = params.get("customerId");
  if (customerId !== null) {
    if (!ObjectId.isValid(customerId)) throw new HttpError(404, "Kunde nicht gefunden.");
    return Response.json(await customerFeedbackLists(new ObjectId(customerId)), { headers: NO_STORE });
  }
  const polarity = params.get("polarity") ?? "positive";
  if (!FEEDBACK_POLARITIES.includes(polarity as FeedbackPolarity)) throw new HttpError(400, "Unbekannte Auswahl.");
  const limit = Math.min(Math.max(Number(params.get("limit")) || 100, 1), 1000);
  return Response.json(await listFeedbacks(polarity as FeedbackPolarity, limit), { headers: NO_STORE });
});
