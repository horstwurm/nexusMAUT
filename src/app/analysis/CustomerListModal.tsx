"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { Notice } from "@/components/Notice";
import { CustomerPositionsPanel } from "@/app/customers/[id]/Positions";
import { AttrCell, AttrHeader } from "@/app/customers/[id]/AttributeFields";
import { SourceCells, SourceHeaders } from "@/app/customers/[id]/SourceColumns";
import { api, errorText } from "@/lib/client";
import { formatDay } from "@/lib/customers";
import type { AttributeDef } from "@/lib/positions";
import type { Condition } from "@/lib/rules";
import type { Customer, DomainValue } from "@/lib/types";

type Row = Customer & { positionCount: number };

/**
 * «Kunden anzeigen» in the Kundenanalyse: the selected customers in a big dialog, like the Kunden list – ID, name,
 * birth date, customer attributes, source; each opens to its positions and transactions (CustomerPositionsPanel).
 */
export function CustomerListModal({
  selection,
  title,
  types,
  attributesByType,
  trxAttributesByType,
  customerAttributes,
  isAdmin,
  onClose,
}: {
  selection: { match: "all" | "any"; conditions: Condition[] };
  /** e.g. the Selektion's name */
  title: string;
  types: DomainValue[];
  attributesByType: Record<string, AttributeDef[]>;
  trxAttributesByType: Record<string, AttributeDef[]>;
  customerAttributes: AttributeDef[];
  isAdmin: boolean;
  onClose: () => void;
}) {
  const [data, setData] = useState<{ customers: Row[]; total: number; more: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        setData(await api("/api/analysis/customers", { body: selection }));
      } catch (err) {
        setError(errorText(err));
      }
    }, 0);
    return () => clearTimeout(t);
  }, [selection]);

  const needle = q.trim().toLowerCase();
  const shown = (data?.customers ?? []).filter(
    (c) => !needle || `${c.name} ${c.lastname} ${c.externalId}`.toLowerCase().includes(needle),
  );
  const toggle = (id: string) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpen(next);
  };
  const setCount = (id: string, n: number) =>
    setData((d) => (d ? { ...d, customers: d.customers.map((c) => (c.id === id ? { ...c, positionCount: n } : c)) } : d));

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal modal-wide customer-list-modal" onClick={(e) => e.stopPropagation()}>
        <div className="card-head">
          <h2 style={{ margin: 0 }}>
            Ausgewählte Kunden {data && <span className="count-badge">{data.total}</span>}
            <span className="small muted" style={{ fontWeight: 400 }}>
              {" "}
              – {title}
            </span>
          </h2>
          <button type="button" className="btn" onClick={onClose}>
            Schliessen
          </button>
        </div>
        <Notice kind="error">{error}</Notice>
        {data?.more && <Notice kind="warn">Es werden die ersten {data.customers.length} von {data.total} Kunden angezeigt.</Notice>}
        <div className="row" style={{ marginBottom: 12 }}>
          <input type="search" placeholder="Suchen (Vor-, Nachname oder ID)" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 360 }} />
          <span className="small muted">{data ? `${shown.length} Kunden` : "Lädt …"}</span>
        </div>
        {data && shown.length === 0 ? (
          <p className="empty">{q ? "Keine Kunden gefunden." : "Keine Kunden in dieser Auswahl."}</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 1 }} aria-label="Positionen aufklappen" />
                  <th>ID</th>
                  <th>Nachname</th>
                  <th>Vorname</th>
                  <th>Geburtsdatum</th>
                  {customerAttributes.map((a) => (
                    <AttrHeader key={a.id} def={a} />
                  ))}
                  <SourceHeaders />
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => (
                  <Fragment key={c.id}>
                    <tr>
                      <td>
                        <button
                          className="btn btn-sm accordion-toggle"
                          onClick={() => toggle(c.id)}
                          aria-expanded={open.has(c.id)}
                          title={`${c.positionCount} Position${c.positionCount === 1 ? "" : "en"} ${open.has(c.id) ? "schliessen" : "öffnen"}`}
                        >
                          {open.has(c.id) ? "▾" : "▸"} {c.positionCount}
                        </button>
                      </td>
                      <td className="mono small">{c.externalId || <span className="muted">–</span>}</td>
                      <td>
                        <strong>{c.lastname}</strong>
                      </td>
                      <td>{c.name}</td>
                      <td>{formatDay(c.dateOfBirth)}</td>
                      {customerAttributes.map((a) => (
                        <AttrCell key={a.id} def={a} value={c.attributes[a.id]} fetched={c.serviceFetched} />
                      ))}
                      <SourceCells source={c.uploadSource} name={c.uploadName} date={c.uploadDate} />
                      <td>
                        <Link className="btn btn-sm" href={`/customers/${c.id}`} target="_blank">
                          Details
                        </Link>
                      </td>
                    </tr>
                    {open.has(c.id) && (
                      <tr>
                        <td colSpan={7 + customerAttributes.length} className="accordion-body">
                          <CustomerPositionsPanel
                            customerId={c.id}
                            types={types}
                            attributesByType={attributesByType}
                            trxAttributesByType={trxAttributesByType}
                            isAdmin={isAdmin}
                            onCounts={(p) => setCount(c.id, p)}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
