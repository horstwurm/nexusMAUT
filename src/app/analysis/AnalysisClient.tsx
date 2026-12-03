"use client";

import { Fragment, useEffect, useState } from "react";
import { Notice } from "@/components/Notice";
import { ConditionsEditor, type Lookup } from "@/app/rules/RulesClient";
import { CustomerListModal } from "./CustomerListModal";
import { SelectionsPanel } from "./SelectionsPanel";
import type { AnalysisResult, Distribution } from "@/lib/analysis";
import { api, errorText } from "@/lib/client";
import type { AttributeDef } from "@/lib/positions";
import type { Condition } from "@/lib/rules";
import type { DomainValue, RuleView } from "@/lib/types";

type Selection = { match: "all" | "any"; conditions: Condition[] };
const ALL: Selection = { match: "all", conditions: [] };
const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);

/**
 * Kundenanalyse: left the «Kundenselektion» (conditions as in Kunden Selektionen, or taken over from a saved one;
 * none = all customers), right the number of selected customers and their distribution over the other attributes.
 */
export function AnalysisClient({
  rules: initialRules,
  customerTotal,
  types,
  positionAttributes,
  trxAttributes,
  customerAttributes,
  isAdmin,
}: {
  rules: RuleView[];
  /** all customers (for the hit share of the Selektionen) */
  customerTotal: number;
  types: DomainValue[];
  positionAttributes: Record<string, AttributeDef[]>;
  trxAttributes: Record<string, AttributeDef[]>;
  customerAttributes: AttributeDef[];
  /** positions in «Kunden anzeigen» – as on the Kunden list */
  isAdmin: boolean;
}) {
  const lookup: Lookup = {
    types,
    positionAttributes,
    trxAttributes,
    customerAttributes,
  };
  const [rules, setRules] = useState(initialRules);
  const [sel, setSel] = useState<Selection>(ALL);
  const [saving, setSaving] = useState(false);
  /** «Kunden anzeigen»: the selected customers in a big dialog */
  const [listing, setListing] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /** the saved Selektion in the analysis (null = own conditions / all customers) */
  const active = rules.find((r) => r.id === from) ?? null;

  /** «Selektion löschen»: deletes the loaded Selektion; its conditions stay as own conditions */
  async function deleteSelection(r: RuleView) {
    if (!window.confirm(`Selektion «${r.name}» löschen? Die Bedingungen bleiben hier als eigene Bedingungen stehen.`)) return;
    setError(null);
    try {
      await api(`/api/rules/${r.id}`, { method: "DELETE" });
      setRules(rules.filter((x) => x.id !== r.id));
      setFrom("");
      setInfo(`Selektion «${r.name}» gelöscht.`);
    } catch (err) {
      setError(errorText(err));
    }
  }

  // recalculated shortly after every change
  useEffect(() => {
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        setResult(await api<AnalysisResult>("/api/analysis", { body: sel }));
        setError(null);
      } catch (err) {
        setError(errorText(err));
      } finally {
        setBusy(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [sel]);

  // attributes whose values are (nearly) all different – e.g. IBANs or numbers – get no chart
  const charts = result?.distributions.filter((d) => !d.skipped) ?? [];
  const unique = result?.distributions.filter((d) => d.skipped) ?? [];

  return (
    <>
      <div className="side-layout side-layout-wide">
        <div className="side-col">
          <SelectionsPanel
            rules={rules}
            customerTotal={customerTotal}
            activeId={from}
            onAnalyse={(r) => {
              setFrom(r.id);
              setSel({ match: r.match, conditions: r.conditions });
              setInfo(null);
            }}
            onAll={() => {
              setFrom("");
              setSel(ALL);
              setInfo(null);
            }}
          />
        </div>
        <div className="side-main">
          <div className="page-head">
            <div>
              <h1>Kundenanalyse und Selektionen</h1>
              <p className="muted" style={{ margin: 0 }}>
                Links die Kunden Selektionen – rechts, wie sich die gewählten
                Kunden auf die übrigen Merkmale verteilen. «Selektion speichern»
                legt Bedingungen als Kunden Selektion ab.
              </p>
            </div>
          </div>
          <Notice kind="error">{error}</Notice>
          <Notice kind="ok">{info}</Notice>

          <div className="analysis-layout">
            <section className="card">
              {/* the loaded Selektion's name as the heading */}
              <h2 style={{ marginBottom: 2 }}>{active ? active.name : "Kundenselektion"}</h2>
              {active?.description && <p className="small" style={{ margin: "0 0 4px" }}>{active.description}</p>}
              <div className="row" style={{ marginBottom: 12 }}>
                <span className="small muted">
                  {active
                    ? "Kunden Selektion – Änderungen an den Bedingungen gelten erst mit «Selektion speichern»."
                    : "Eigene Bedingungen – oder links eine Kunden Selektion wählen."}
                </span>
                {sel.conditions.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setSel(ALL);
                      setFrom("");
                    }}
                  >
                    Zurücksetzen
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  style={{ marginLeft: "auto" }}
                  disabled={!sel.conditions.length}
                  title={
                    sel.conditions.length
                      ? "Diese Bedingungen als Kunden Selektion speichern"
                      : "Zuerst mindestens eine Bedingung festlegen"
                  }
                  onClick={() => setSaving(true)}
                >
                  Selektion speichern
                </button>
                {active && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteSelection(active)}>
                    Selektion löschen
                  </button>
                )}
              </div>
              {sel.conditions.length === 0 && (
                <p className="small muted">
                  Ohne Bedingung zählen alle Kunden. Mit «+ Kunde», «+ Position»
                  oder «+ Transaktion» eingrenzen.
                </p>
              )}
              <ConditionsEditor
                match={sel.match}
                conditions={sel.conditions}
                lookup={lookup}
                onChange={(match, conditions) => setSel({ match, conditions })}
              />
            </section>

            {saving && (
              <SaveSelectionModal
                selection={sel}
                source={rules.find((r) => r.id === from) ?? null}
                count={result?.count ?? null}
                onClose={() => setSaving(false)}
                onSaved={(rule, created) => {
                  setRules(
                    created
                      ? [...rules, rule].sort((a, b) =>
                          a.name.localeCompare(b.name, "de"),
                        )
                      : rules.map((r) => (r.id === rule.id ? rule : r)),
                  );
                  setFrom(rule.id);
                  setSaving(false);
                  setInfo(
                    `Selektion «${rule.name}» ${created ? "angelegt" : "gespeichert"} – ${rule.matchCount ?? 0} Kunden.`,
                  );
                }}
              />
            )}

            <section className="card">
              <div
                className="row"
                style={{ alignItems: "baseline", gap: 10, marginBottom: 12 }}
              >
                <h2 style={{ margin: 0 }}>Ausgewählte Kunden</h2>
                {result && (
                  <>
                    <span className="badge badge-accent analysis-count">
                      {result.count.toLocaleString("de-CH")}
                    </span>
                    <span className="small muted">
                      von {result.total.toLocaleString("de-CH")} Kunden (
                      {pct(result.count, result.total)} %)
                    </span>
                  </>
                )}
                {busy && <span className="small muted">rechnet …</span>}
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ marginLeft: "auto" }}
                  disabled={!result || result.count === 0}
                  onClick={() => setListing(true)}
                  title="Die ausgewählten Kunden mit Positionen und Transaktionen anzeigen"
                >
                  Kunden anzeigen
                </button>
              </div>
              {listing && (
                <CustomerListModal
                  selection={sel}
                  title={
                    rules.find((r) => r.id === from)?.name
                      ? `Selektion «${rules.find((r) => r.id === from)!.name}»`
                      : sel.conditions.length
                        ? "eigene Bedingungen"
                        : "alle Kunden"
                  }
                  types={types}
                  attributesByType={positionAttributes}
                  trxAttributesByType={trxAttributes}
                  customerAttributes={customerAttributes}
                  isAdmin={isAdmin}
                  onClose={() => setListing(false)}
                />
              )}
              {result && result.count === 0 ? (
                <p className="empty">
                  Keine Kunden erfüllen diese Bedingungen.
                </p>
              ) : (
                <div
                  className="analysis-charts"
                  style={{ opacity: busy ? 0.6 : 1 }}
                >
                  {charts.map((d, i) => (
                    <Fragment key={d.id}>
                      {d.group && d.group !== charts[i - 1]?.group && (
                        <h3 className="analysis-group">
                          {d.group}{" "}
                          <span className="small muted">
                            – {d.base?.label}, Anteile an diesen {d.base?.unit}
                          </span>
                        </h3>
                      )}
                      <Bars d={d} of={d.base?.count ?? result?.count ?? 0} />
                    </Fragment>
                  ))}
                </div>
              )}
              {result && result.count > 0 && (
                <p className="small muted" style={{ marginBottom: 0 }}>
                  Merkmale, nach denen die Selektion schon filtert, sind
                  ausgeblendet.
                  {unique.length > 0 &&
                    ` Ohne Grafik, weil (fast) jeder Wert nur einmal vorkommt: ${unique.map((d) => (d.group ? `${d.title} (${d.group})` : d.title)).join(", ")}.`}
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * «Selektion speichern»: name + description; taken over from a saved Selektion → update it or save as a new one
 * (POST /api/rules or PUT /api/rules/ID with the current conditions).
 */
function SaveSelectionModal({
  selection,
  source,
  count,
  onClose,
  onSaved,
}: {
  selection: Selection;
  /** the saved Selektion the conditions were taken over from */
  source: RuleView | null;
  count: number | null;
  onClose: () => void;
  onSaved: (rule: RuleView, created: boolean) => void;
}) {
  const [mode, setMode] = useState<"update" | "new">(source ? "update" : "new");
  const [name, setName] = useState(source ? source.name : "");
  const [description, setDescription] = useState(source?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="modal-back" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            const update = mode === "update" && source;
            const body = {
              name,
              description,
              match: selection.match,
              conditions: selection.conditions,
            };
            const rule = await api<RuleView>(
              update ? `/api/rules/${source.id}` : "/api/rules",
              { method: update ? "PUT" : "POST", body },
            );
            onSaved(
              update
                ? rule
                : { ...rule, matchCount: rule.matchCount ?? count ?? 0 },
              !update,
            );
          } catch (err) {
            setError(errorText(err));
            setBusy(false);
          }
        }}
      >
        <h2>Selektion speichern</h2>
        <p className="small muted">
          {selection.conditions.length} Bedingung
          {selection.conditions.length === 1 ? "" : "en"} (
          {selection.match === "all"
            ? "alle erfüllt"
            : "mindestens eine erfüllt"}
          ){count !== null && ` – zurzeit ${count} Kunden`}. Gespeichert
          erscheint sie links unter «Kunden Selektionen» und lässt sich Journeys
          zuweisen.
        </p>
        <Notice kind="error">{error}</Notice>
        {source && (
          <div className="field">
            <span>Speichern als</span>
            <label className="check">
              <input
                type="radio"
                checked={mode === "update"}
                onChange={() => {
                  setMode("update");
                  setName(source.name);
                  setDescription(source.description);
                }}
              />
              <span>Selektion «{source.name}» aktualisieren</span>
            </label>
            <label className="check">
              <input
                type="radio"
                checked={mode === "new"}
                onChange={() => {
                  setMode("new");
                  setName(`${source.name} (Kopie)`);
                }}
              />
              <span>neue Selektion</span>
            </label>
          </div>
        )}
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="z.B. Anleger mit Nestlé-Aktien"
          />
        </label>
        <label className="field">
          <span>Beschreibung</span>
          <input
            type="text"
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>
            Abbrechen
          </button>
          <button className="btn btn-primary" disabled={busy || !name.trim()}>
            {busy
              ? "Speichert …"
              : mode === "update" && source
                ? "Aktualisieren"
                : "Speichern"}
          </button>
        </div>
      </form>
    </div>
  );
}

/** One attribute as a horizontal bar chart: share of the selected customers per value. */
function Bars({ d, of }: { d: Distribution; of: number }) {
  const max = Math.max(1, ...d.buckets.map((b) => b.count));
  return (
    <figure className="analysis-chart">
      <figcaption>
        <strong>{d.title}</strong>
        {d.note && <span className="small muted"> – {d.note}</span>}
      </figcaption>
      {d.buckets.length === 0 ? (
        <p className="small muted">Keine Werte.</p>
      ) : (
        d.buckets.map((b) => (
          <div
            key={b.label}
            className="analysis-bar-row"
            title={`${b.label}: ${b.count} ${d.base?.unit ?? "Kunden"} (${pct(b.count, of)} %)`}
          >
            <span
              className={`analysis-bar-label${b.label === "(leer)" ? " muted" : ""}`}
            >
              {b.label}
            </span>
            <span className="analysis-bar-track">
              <span style={{ width: `${(b.count / max) * 100}%` }} />
            </span>
            <span className="analysis-bar-value">
              {b.count} <span className="muted">({pct(b.count, of)} %)</span>
            </span>
          </div>
        ))
      )}
    </figure>
  );
}
