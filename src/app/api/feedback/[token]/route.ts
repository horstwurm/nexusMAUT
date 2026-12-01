import { writeLog } from "@/lib/server/changeLog";
import { saveLinkFeedback } from "@/lib/server/feedbackLinks";
import { NO_STORE, readJson, route } from "@/lib/server/http";
import { customerFeedbackInput } from "@/lib/server/schemas";

// POST /api/feedback/TOKEN { feedback, feedbackComment?, feedbackRating? } – public (no login): the customer's
// feedback from the feedback page /feedback/TOKEN (feedbackLinks.ts). One per step, sending again replaces it.

export const POST = route(async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  const { token } = await ctx.params;
  const input = await readJson(req, customerFeedbackInput);
  const { step, journeyId, replaced } = await saveLinkFeedback(token, input);
  await writeLog(
    {
      area: "Kundenfeedback",
      entityId: step._id.toHexString(),
      entityName: input.feedback,
      action: replaced ? "updated" : "created",
      changes: [],
      note: `Über den Feedback-Link${input.feedbackRating ? ` · Bewertung ${input.feedbackRating}` : ""}`,
      link: `/customer-journeys?journey=${journeyId.toHexString()}`,
    },
    { id: "customer", name: "Kunde (Feedback-Link)", email: "" },
  );
  return Response.json({ ok: true }, { headers: NO_STORE });
});
