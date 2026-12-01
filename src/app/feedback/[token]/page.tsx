import type { Metadata } from "next";
import { connection } from "next/server";
import { fontStack, textOn } from "@/lib/branding";
import { markdownToHtml } from "@/lib/markdown";
import { getBranding } from "@/lib/server/branding";
import { feedbackPage, type FeedbackPage } from "@/lib/server/feedbackLinks";
import { HttpError } from "@/lib/server/http";
import { FeedbackForm } from "./FeedbackForm";

export const metadata: Metadata = { title: "Ihr Feedback" };
export const maxDuration = 60;

/**
 * Public feedback page of a KundenJourney step (no login): the step's content, its feedback
 * options, comment and rating – for steps whose journey step has «Feedback durch nexus verarbeiten».
 * Styled with the branding (Admin → Branding): font, header on the primary colour, buttons in the
 * primary colour, footer on the secondary colour; without a branding the plain nexusMAUT look.
 */
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const [branding, result] = await Promise.all([
    getBranding(),
    feedbackPage(token).then(
      (data): { data: FeedbackPage; error: null } => ({ data, error: null }),
      (err) => {
        if (!(err instanceof HttpError)) throw err;
        return { data: null, error: err.message };
      },
    ),
  ]);
  const { data, error } = result;

  const style = branding
    ? ({
        fontFamily: fontStack(branding.font),
        "--accent": branding.colorPrim,
        "--accent-text": textOn(branding.colorPrim),
      } as React.CSSProperties)
    : undefined;

  return (
    <main className="page feedback-page" style={style}>
      <div className="feedback-card card">
        {branding ? (
          <div className="feedback-brand-head md" style={{ background: branding.colorPrim, color: textOn(branding.colorPrim) }}>
            {branding.header.trim() ? (
              <div dangerouslySetInnerHTML={{ __html: markdownToHtml(branding.header) }} />
            ) : (
              <strong>{branding.companyName}</strong>
            )}
          </div>
        ) : (
          <p className="feedback-brand">nexusMAUT</p>
        )}
        <div className="feedback-body">{data ? <FeedbackForm data={data} /> : <p className="empty">{error}</p>}</div>
        {branding && (
          <div className="feedback-brand-foot md" style={{ background: branding.colorSec, color: textOn(branding.colorSec), borderTopColor: branding.colorPrim }}>
            {branding.footer.trim() ? (
              <div dangerouslySetInnerHTML={{ __html: markdownToHtml(branding.footer) }} />
            ) : (
              <span>{branding.companyName}</span>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
