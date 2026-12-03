"use client";

import type { RuleView } from "@/lib/types";

/**
 * «Kunden Selektionen» as the left navigation of the Kundenanalyse und Selektionen (was the page /rules): «Alle Kunden»,
 * then the saved Selektionen – name, hits (share and description as tooltip); a click takes the conditions over into
 * the analysis on the right (named there, changed and saved with «Selektion speichern», deleted with «Selektion löschen»).
 */
export function SelectionsPanel({
  rules,
  customerTotal,
  activeId,
  onAnalyse,
  onAll,
}: {
  rules: RuleView[];
  customerTotal: number;
  /** the Selektion currently in the analysis ("" = own conditions / all customers) */
  activeId: string;
  onAnalyse: (rule: RuleView) => void;
  /** «Alle Kunden»: no conditions */
  onAll: () => void;
}) {
  const pct = (n: number | undefined) => (customerTotal ? `${Math.round(((n ?? 0) / customerTotal) * 100)} %` : "");

  return (
    <nav className="side-nav" aria-label="Kunden Selektionen">
      <div className="side-nav-head">Kunden Selektionen</div>
      <button type="button" className={`side-nav-item${activeId === "" ? " active" : ""}`} onClick={onAll} aria-current={activeId === "" ? "page" : undefined}>
        <span className="side-nav-name">Alle Kunden / eigene Bedingungen</span>
        <span className="side-nav-count">{customerTotal}</span>
      </button>
      {rules.length === 0 && <p className="small muted" style={{ padding: "4px 8px" }}>Noch keine Selektionen – Bedingungen festlegen und «Selektion speichern».</p>}
      {rules.map((r) => (
        <button
          key={r.id}
          type="button"
          className={`side-nav-item${r.id === activeId ? " active" : ""}`}
          onClick={() => onAnalyse(r)}
          aria-current={r.id === activeId ? "page" : undefined}
          title={`${r.name}${r.description ? ` – ${r.description}` : ""} · ${r.matchCount ?? 0} von ${customerTotal} Kunden (${pct(r.matchCount)})`}
        >
          <span className="side-nav-name">{r.name}</span>
          <span className="side-nav-count">{r.matchCount ?? 0}</span>
        </button>
      ))}
    </nav>
  );
}
