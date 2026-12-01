"use client";

import { useState } from "react";
import { FormattedContent } from "@/components/Formatting";
import { Notice } from "@/components/Notice";
import { api, errorText, formatDate } from "@/lib/client";
import { FONT_RE, FONT_SUGGESTIONS, fontStack } from "@/lib/branding";
import type { BrandingItemView } from "@/lib/types";

type Draft = Omit<BrandingItemView, "updatedAt">;
const DEFAULT: Draft = { companyName: "", font: "", header: "", footer: "", colorPrim: "#0c8599", colorSec: "#f1f3f5" };
const URL_ = "/api/settings/branding";
const HEX = /^#[0-9a-fA-F]{6}$/;

/** Admin tab «Branding»: the one branding of the app – company name, font, header / footer and colours. */
export function BrandingAdmin({ initial }: { initial: BrandingItemView | null }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState<Draft>(initial ?? DEFAULT);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const valid = draft.companyName.trim() && HEX.test(draft.colorPrim) && HEX.test(draft.colorSec) && FONT_RE.test(draft.font);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const b = await api<BrandingItemView>(URL_, { method: "PUT", body: draft });
      setSaved(b);
      setDraft({ companyName: b.companyName, font: b.font, header: b.header, footer: b.footer, colorPrim: b.colorPrim, colorSec: b.colorSec });
      setInfo("Branding gespeichert.");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>Branding</h2>
      <p className="small muted">
        Das Erscheinungsbild von nexusMAUT gegenüber Kunden: Firmenname, Schrift, Kopf- und Fusszeile (mit Formatierung wie in Schritt-Inhalten)
        sowie Primär- und Sekundärfarbe.{" "}
        {saved ? `Zuletzt gespeichert am ${formatDate(saved.updatedAt, true)}.` : "Noch nicht gespeichert."}
      </p>
      <Notice kind="error">{error}</Notice>
      <Notice kind="ok">{info}</Notice>

      <form onSubmit={save}>
        <div className="grid2">
          <div>
            <label className="field">
              <span>Firmenname</span>
              <input type="text" required maxLength={120} value={draft.companyName} onChange={(e) => setDraft({ ...draft, companyName: e.target.value })} placeholder="z.B. Musterbank AG" />
            </label>
            <label className="field">
              <span>Schrift</span>
              <input type="text" list="branding-fonts" maxLength={80} value={draft.font} onChange={(e) => setDraft({ ...draft, font: e.target.value })} placeholder="leer = Standard" />
              <datalist id="branding-fonts">
                {FONT_SUGGESTIONS.map((f) => (
                  <option key={f} value={f} />
                ))}
              </datalist>
              {!FONT_RE.test(draft.font) && (
                <span className="hint" style={{ color: "var(--danger)" }}>
                  Nur Buchstaben, Ziffern, Leerzeichen und -
                </span>
              )}
            </label>
            <div className="grid2">
              <ColorField label="Primärfarbe" value={draft.colorPrim} onChange={(colorPrim) => setDraft({ ...draft, colorPrim })} />
              <ColorField label="Sekundärfarbe" value={draft.colorSec} onChange={(colorSec) => setDraft({ ...draft, colorSec })} />
            </div>
            <label className="field">
              <span>Kopfzeile</span>
              <textarea rows={3} maxLength={2000} value={draft.header} onChange={(e) => setDraft({ ...draft, header: e.target.value })} placeholder="z.B. **Musterbank AG** · Kundencenter" />
            </label>
            <label className="field">
              <span>Fusszeile</span>
              <textarea rows={3} maxLength={2000} value={draft.footer} onChange={(e) => setDraft({ ...draft, footer: e.target.value })} placeholder="z.B. Musterbank AG · Bahnhofstrasse 1 · 8000 Zürich" />
              <span className="hint">Formatierung: **fett**, *kursiv*, [Link](https://…)</span>
            </label>
          </div>
          <div className="field">
            <span>Vorschau</span>
            <BrandingPreview item={draft} />
          </div>
        </div>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn btn-primary" disabled={busy || !valid}>
            {busy ? "Speichert …" : "Speichern"}
          </button>
        </div>
      </form>
    </section>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
        <input type="color" value={HEX.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} aria-label={`${label} wählen`} style={{ width: 44, padding: 2 }} />
        <input type="text" className="mono" value={value} maxLength={7} onChange={(e) => onChange(e.target.value)} aria-label={`${label} als #rrggbb`} />
      </div>
      {!HEX.test(value) && (
        <span className="hint" style={{ color: "var(--danger)" }}>
          Format #rrggbb
        </span>
      )}
    </label>
  );
}

/** How a branded page looks: header in the primary colour, body, footer on the secondary colour. */
function BrandingPreview({ item }: { item: Pick<BrandingItemView, "companyName" | "font" | "header" | "footer" | "colorPrim" | "colorSec"> }) {
  const prim = HEX.test(item.colorPrim) ? item.colorPrim : "#0c8599";
  const sec = HEX.test(item.colorSec) ? item.colorSec : "#f1f3f5";
  return (
    <div className="brand-preview" style={{ fontFamily: fontStack(item.font) }}>
      <div className="brand-head" style={{ background: prim }}>
        {item.header.trim() ? <FormattedContent markdown={item.header} /> : <strong>{item.companyName || "Firmenname"}</strong>}
      </div>
      <div className="brand-body">
        Guten Tag Anna Muster
        <br />
        Vielen Dank für Ihr Vertrauen.{" "}
        <span className="brand-button" style={{ background: prim }}>
          Antworten
        </span>
      </div>
      <div className="brand-foot" style={{ background: sec, borderTopColor: prim }}>
        {item.footer.trim() ? <FormattedContent markdown={item.footer} /> : <span>{item.companyName || "Firmenname"}</span>}
      </div>
    </div>
  );
}
