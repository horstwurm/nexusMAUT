"use client";

import { columnDef, formatValue, type AttributeDef, type TableRow } from "@/lib/positions";
import type { FormValue } from "./AttributeFields";

// Table attributes of positions (e.g. the securities of a depot): rows with the attribute's columns.
// Form state per row: column name → FormValue (strings, bool true / false / null); the server checks the cells.

export type FormRow = Record<string, FormValue>;

const cellForm = (type: string, v: TableRow[string] | undefined): FormValue =>
  v === undefined ? (type === "bool" ? null : "") : type === "bool" ? (typeof v === "boolean" ? v : null) : String(v);

/** Form rows from stored rows. */
export const formRows = (def: AttributeDef, rows: TableRow[] | undefined): FormRow[] =>
  (rows ?? []).map((r) => Object.fromEntries(def.list!.columns.map((c) => [c.attribute, cellForm(c.attributeType, r[c.attribute])])));

const emptyRow = (def: AttributeDef): FormRow => Object.fromEntries(def.list!.columns.map((c) => [c.attribute, c.attributeType === "bool" ? null : ""]));

/** Editing the rows of one table attribute: a grid with an input per cell, + Zeile / ✕. */
export function TableEditor({ def, rows, onChange }: { def: AttributeDef; rows: FormRow[]; onChange: (rows: FormRow[]) => void }) {
  const cols = def.list!.columns;
  const set = (i: number, col: string, v: FormValue) => onChange(rows.map((r, j) => (j === i ? { ...r, [col]: v } : r)));
  return (
    <div className="field">
      <span>
        {def.attribute} <span className="count-badge">{rows.length}</span>
      </span>
      {rows.length > 0 && (
        <div className="table-wrap">
          <table className="table-editor">
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c.attribute}>{c.attribute}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {cols.map((c) => {
                    const v = r[c.attribute];
                    const label = `${def.attribute} Zeile ${i + 1}: ${c.attribute}`;
                    return (
                      <td key={c.attribute}>
                        {c.attributeType === "bool" ? (
                          <select value={v === null || v === undefined ? "" : v ? "1" : "0"} onChange={(e) => set(i, c.attribute, e.target.value === "" ? null : e.target.value === "1")} aria-label={label}>
                            <option value="">–</option>
                            <option value="1">Ja</option>
                            <option value="0">Nein</option>
                          </select>
                        ) : c.attributeType === "list" ? (
                          <select value={(v as string) ?? ""} onChange={(e) => set(i, c.attribute, e.target.value)} aria-label={label}>
                            <option value="">–</option>
                            {typeof v === "string" && v && !c.options.includes(v) && <option value={v}>{v} (nicht mehr in der Liste)</option>}
                            {c.options.map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={c.attributeType === "date" ? "date" : "text"}
                            inputMode={c.attributeType === "num" ? "decimal" : undefined}
                            maxLength={500}
                            value={(v as string) ?? ""}
                            onChange={(e) => set(i, c.attribute, e.target.value)}
                            aria-label={label}
                          />
                        )}
                      </td>
                    );
                  })}
                  <td>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={`Zeile ${i + 1} entfernen`}>
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button type="button" className="btn btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => onChange([...rows, emptyRow(def)])}>
        + Zeile
      </button>
    </div>
  );
}

/** The rows of a table attribute, read-only (e.g. under a position). */
export function TableView({ def, rows }: { def: AttributeDef; rows: TableRow[] | undefined }) {
  const cols = def.list!.columns;
  const list = rows ?? [];
  return (
    <div style={{ marginBottom: 12 }}>
      <h4 style={{ margin: "0 0 6px" }}>
        {def.attribute} <span className="count-badge">{list.length}</span>
      </h4>
      {list.length === 0 ? (
        <p className="small muted" style={{ margin: 0 }}>
          Keine Zeilen.
        </p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c.attribute} className={c.attributeType === "num" ? "num" : ""}>
                    {c.attribute}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={i}>
                  {cols.map((c) => (
                    <td key={c.attribute} className={c.attributeType === "num" ? "num" : ""}>
                      {formatValue(columnDef(c), r[c.attribute])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
