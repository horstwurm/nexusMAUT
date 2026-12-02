"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Notice } from "@/components/Notice";
import { MeaningBadge } from "@/app/journeys/FeedbackOptionsModal";
import { api, errorText, formatDate } from "@/lib/client";
import { POLARITY_LABELS, type FeedbackPolarity } from "@/lib/feedbackOptions";
import type { CustomerFeedbacksList, FeedbackMgtEntry, FeedbackMgtList } from "@/lib/types";

const PAGE = 100;
const RUN_STATUS: Record<string, { label: string; badge: string }> = {
  active: { label: "aktiv", badge: "badge-accent" },
  done: { label: "abgeschlossen", badge: "badge-ok" },
  cancelled: { label: "abgebrochen", badge: "" },
};

/**
 * Feedback Mgt (third panel on the KundenJourneys page): all positive or negative feedbacks given to
 * KundenJourney steps, newest first, each with a link to its KundenJourney.
 */
export function FeedbackMgt({
  polarity,
  onCounts,
  onOpenRun,
}: {
  polarity: FeedbackPolarity;
  onCounts: (counts: FeedbackMgtList["counts"]) => void;
  onOpenRun: (journeyId: string, runId: string) => void;
}) {
  const [limit, setLimit] = useState(PAGE);
  const [data, setData] = useState<FeedbackMgtList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const r = await api<FeedbackMgtList>(`/api/customer-journeys/feedbacks?polarity=${polarity}&limit=${limit}`);
      setData(r);
      onCounts(r.counts);
      setError(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }, [polarity, limit, onCounts]);

  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);

  const label = POLARITY_LABELS[polarity];
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Feedback Mgt · {label}</h1>
          <p className="muted" style={{ margin: 0 }}>
            Alle {polarity === "positive" ? "positiven" : "negativen"} Feedbacks zu Schritten von KundenJourneys, das neueste zuerst.
          </p>
        </div>
      </div>
      <Notice kind="error">{error}</Notice>
      <section className="card">
        <p className="small muted" style={{ marginTop: 0 }}>
          {polarity === "positive"
            ? "Positiv: die gewählte Feedback-Option bedeutet Lead, Chance oder Interesse"
            : "Negativ: die gewählte Feedback-Option bedeutet Kein Interesse (aktuell)"}
          {" – "}nennt das Feedback keine Option des Schritts, zählt die Bewertung ({polarity === "positive" ? "4–5" : "1–2"} Sterne).
          {data && data.counts.neither > 0 && ` ${data.counts.neither} Feedback${data.counts.neither === 1 ? "" : "s"} weder positiv noch negativ (Indifferent, 3 Sterne oder ohne Bewertung).`}
        </p>
        {data && !data.entries.length ? (
          <p className="empty">Noch keine {polarity === "positive" ? "positiven" : "negativen"} Feedbacks.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Feedback</th>
                  <th>Bewertung</th>
                  <th>Kommentar</th>
                  <th>Kunde</th>
                  <th>KundenJourney</th>
                  <th>Von</th>
                </tr>
              </thead>
              <tbody>
                {data?.entries.map((e) => (
                  <tr key={e.id}>
                    <td className="small" style={{ whiteSpace: "nowrap" }}>
                      {formatDate(e.at, true)}
                    </td>
                    <td>
                      <strong>{e.feedback}</strong>
                      {e.meaning && (
                        <div style={{ marginTop: 4 }}>
                          <MeaningBadge meaning={e.meaning} />
                        </div>
                      )}
                    </td>
                    <td>
                      <Stars rating={e.feedbackRating} />
                    </td>
                    <td className="small" style={{ maxWidth: 360, whiteSpace: "pre-wrap" }}>
                      {e.feedbackComment || <span className="muted">–</span>}
                    </td>
                    <td>
                      <Link href={`/customers/${e.customerId}`}>{e.customerName}</Link>
                    </td>
                    <td>
                      {e.journeyId ? (
                        <button type="button" className="btn-link" onClick={() => onOpenRun(e.journeyId, e.customerJourneyId)} title="KundenJourney öffnen">
                          {e.journeyName}
                        </button>
                      ) : (
                        <span className="muted">{e.journeyName}</span>
                      )}
                      <div className="small muted">
                        {e.stepLabel} · <span className={`badge ${RUN_STATUS[e.runStatus].badge}`}>{RUN_STATUS[e.runStatus].label}</span>
                      </div>
                    </td>
                    <td className="small">{e.givenBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.more && (
          <div className="row" style={{ justifyContent: "center", marginTop: 12 }}>
            <button className="btn" disabled={busy} onClick={() => setLimit(limit + PAGE)}>
              {busy ? "Lädt …" : "Mehr anzeigen"}
            </button>
          </div>
        )}
      </section>
    </>
  );
}

/** Column «Feedbacks» in the run list: the customer's positive / negative counts as badges (click → dialog). */
export function FeedbackCountBadges({ counts, onOpen }: { counts: { positive: number; negative: number }; onOpen: () => void }) {
  if (!counts.positive && !counts.negative) return <span className="muted">–</span>;
  return (
    <button
      type="button"
      className="feedback-counts"
      onClick={onOpen}
      title={`${counts.positive} positive, ${counts.negative} negative Feedbacks des Kunden über alle seine KundenJourneys – anzeigen`}
    >
      <span className={`badge ${counts.positive ? "badge-ok" : ""}`}>▲ {counts.positive}</span>
      <span className={`badge ${counts.negative ? "badge-danger" : ""}`}>▼ {counts.negative}</span>
    </button>
  );
}

/** A customer's positive and negative feedbacks over all of their KundenJourneys, in two columns. */
export function CustomerFeedbacksModal({
  customerId,
  customerName,
  onClose,
  onOpenRun,
}: {
  customerId: string;
  customerName: string;
  onClose: () => void;
  onOpenRun: (journeyId: string, runId: string) => void;
}) {
  const [data, setData] = useState<CustomerFeedbacksList | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        setData(await api<CustomerFeedbacksList>(`/api/customer-journeys/feedbacks?customerId=${customerId}`));
      } catch (err) {
        setError(errorText(err));
      }
    }, 0);
    return () => clearTimeout(t);
  }, [customerId]);

  const column = (polarity: FeedbackPolarity, list: FeedbackMgtEntry[]) => (
    <div className={`feedback-col feedback-col-${polarity}`}>
      <h3>
        {POLARITY_LABELS[polarity]} <span className={`badge ${polarity === "positive" ? "badge-ok" : "badge-danger"}`}>{list.length}</span>
      </h3>
      {list.length === 0 && <p className="small muted">Keine {polarity === "positive" ? "positiven" : "negativen"} Feedbacks.</p>}
      {list.map((e) => (
        <div key={e.id} className="feedback-item">
          <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "nowrap" }}>
            <strong>{e.feedback}</strong>
            <Stars rating={e.feedbackRating} />
          </div>
          {e.meaning && <MeaningBadge meaning={e.meaning} />}
          {e.feedbackComment && <p className="small" style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{e.feedbackComment}</p>}
          <div className="small muted" style={{ marginTop: 6 }}>
            {e.journeyId ? (
              <button type="button" className="btn-link" onClick={() => onOpenRun(e.journeyId, e.customerJourneyId)} title="KundenJourney öffnen">
                {e.journeyName}
              </button>
            ) : (
              e.journeyName
            )}{" "}
            · {e.stepLabel} · <span className={`badge ${RUN_STATUS[e.runStatus].badge}`}>{RUN_STATUS[e.runStatus].label}</span>
          </div>
          <div className="small muted">
            {formatDate(e.at, true)} · {e.givenBy}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal modal-wide" style={{ maxWidth: 1100 }} onClick={(e) => e.stopPropagation()}>
        <h2>Feedbacks von {customerName}</h2>
        <p className="small muted">
          Über alle KundenJourneys des Kunden, das neueste zuerst.
          {data && data.neither > 0 && ` ${data.neither} weitere${data.neither === 1 ? "s" : ""} Feedback${data.neither === 1 ? "" : "s"} weder positiv noch negativ.`}
        </p>
        <Notice kind="error">{error}</Notice>
        {!data && !error && <p className="small muted">Lädt …</p>}
        {data && (
          <div className="feedback-cols">
            {column("positive", data.positive)}
            {column("negative", data.negative)}
          </div>
        )}
        <div className="actions">
          <button className="btn" onClick={onClose}>
            Schliessen
          </button>
        </div>
      </div>
    </div>
  );
}

function Stars({ rating }: { rating: number | null }) {
  if (!rating) return <span className="small muted">–</span>;
  return (
    <span style={{ whiteSpace: "nowrap" }} aria-label={`${rating} von 5 Sternen`}>
      {"★".repeat(rating)}
      <span className="muted">{"★".repeat(5 - rating)}</span>
    </span>
  );
}
