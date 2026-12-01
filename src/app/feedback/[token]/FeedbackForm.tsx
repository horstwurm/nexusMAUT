"use client";

import { useState } from "react";
import { Notice } from "@/components/Notice";
import { api, errorText, formatDate } from "@/lib/client";
import type { FeedbackPage } from "@/lib/server/feedbackLinks";

/** The customer's side: content, options as buttons, comment, rating 1–5, «Feedback senden». */
export function FeedbackForm({ data }: { data: FeedbackPage }) {
  const [feedback, setFeedback] = useState(data.given?.feedback ?? "");
  const [comment, setComment] = useState(data.given?.feedbackComment ?? "");
  const [rating, setRating] = useState<number | null>(data.given?.feedbackRating ?? null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const free = data.options.length === 0;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(`/api/feedback/${data.token}`, { body: { feedback, feedbackComment: comment, feedbackRating: rating } });
      setSent(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="feedback-thanks" role="status">
        <h1>Vielen Dank für Ihr Feedback</h1>
        <p>Sie können diese Seite wieder schliessen.</p>
      </div>
    );
  }

  return (
    <form onSubmit={send}>
      {data.journeyName && <h1>{data.journeyName}</h1>}
      {data.html !== null ? (
        <div className="step-preview md" style={{ whiteSpace: "normal", maxHeight: "none" }} dangerouslySetInnerHTML={{ __html: data.html }} />
      ) : (
        <div className="step-preview" style={{ maxHeight: "none" }}>
          {data.content}
        </div>
      )}

      <h2>Ihre Antwort</h2>
      {free ? (
        <label className="field">
          <span>Feedback</span>
          <input value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={200} required />
        </label>
      ) : (
        <div className="row" style={{ gap: 8, marginBottom: 16 }} role="radiogroup" aria-label="Antwort">
          {data.options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={feedback === o.option}
              className={`btn${feedback === o.option ? " btn-primary" : ""}`}
              onClick={() => setFeedback(o.option)}
            >
              {o.option}
            </button>
          ))}
        </div>
      )}

      <label className="field">
        <span>Kommentar (optional)</span>
        <textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} />
      </label>

      <div className="field">
        <span>Bewertung (optional)</span>
        <div className="feedback-stars" role="radiogroup" aria-label="Bewertung">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} von 5`}
              className={rating !== null && n <= rating ? "on" : ""}
              onClick={() => setRating(rating === n ? null : n)}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <Notice kind="error">{error}</Notice>
      {data.given && <p className="small muted">Sie haben am {formatDate(data.given.at, true)} bereits Feedback gegeben – erneutes Senden ersetzt es.</p>}
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <button className="btn btn-primary" disabled={busy || !feedback.trim()}>
          {busy ? "Sendet …" : "Feedback senden"}
        </button>
      </div>
    </form>
  );
}
