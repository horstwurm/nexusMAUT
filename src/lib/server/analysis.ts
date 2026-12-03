import "server-only";
import { ageBuckets, attributeDistribution, type AnalysisResult, type Distribution } from "@/lib/analysis";
import { ageOn, compareValue, passes, trxPicked, type PositionCondition, type Rule, type TableCondition, type TrxCondition } from "@/lib/rules";
import { columnDef, type TableRow } from "@/lib/positions";
import { customerAttributeDefs } from "./customers";
import { attributesByType, domainValues } from "./domains";
import { loadRuleDataset, matchingCustomers } from "./rules";

// Kundenanalyse: the customers of an unsaved selection (no conditions = all customers) and how they are
// spread over the attributes the selection doesn't already filter on: Alter, every customer attribute and
// the product types they hold positions of. For every position type a condition names, also the values of
// that type's position attributes over the positions the selection picks: the selected customers' positions of the
// type that pass the condition's filter (any of them when several conditions name the type; shares of those positions).
// Likewise for every transaction type: the selected customers' transactions of the type that pass a condition's filter
// and period – and belong to the picked positions when a position condition names the same type. Attributes every
// condition of a type filters on (or takes the period from) are hidden. And for every table a «Tabelle» condition names: its
// columns over the rows the condition picks (shares of those rows).

export async function analyse(rule: Rule): Promise<AnalysisResult> {
  const [ds, attrs, types] = await Promise.all([loadRuleDataset(), customerAttributeDefs(), domainValues("productServiceType")]);
  const chosen = rule.conditions.length ? matchingCustomers(rule, ds) : ds.customers;
  const customerConds = rule.conditions.filter((c) => c.level === "customer");
  const usesAge = customerConds.some((c) => c.field === "age" || c.field === "dateOfBirth");
  const usedAttrs = new Set(customerConds.flatMap((c) => (c.field === "attribute" && c.attrId ? [c.attrId] : [])));

  const distributions: Distribution[] = [];
  if (!usesAge) distributions.push({ id: "age", title: "Alter", buckets: ageBuckets(chosen.map((c) => ageOn(c.dateOfBirth, ds.ctx.today))) });
  for (const a of attrs) {
    if (usedAttrs.has(a.id)) continue;
    distributions.push(attributeDistribution(`attr:${a.id}`, a.attribute, chosen.map((c) => c.data.attributes[a.id]), a.attributeType, a.options));
  }
  const held = types
    .map((t) => ({ label: t.label, count: chosen.filter((c) => c.data.positions.some((p) => p.type === t.code)).length }))
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count);
  if (held.length) distributions.push({ id: "products", title: "Produkte (Positionen)", note: "Kunden mit mindestens einer Position des Typs – Mehrfachnennung möglich", buckets: held });

  // positions / transactions the selection picks, per type a condition names
  const positionConds = rule.conditions.filter((c): c is PositionCondition => c.level === "position");
  const trxConds = rule.conditions.filter((c): c is TrxCondition => c.level === "trx");
  const positionTypes = [...new Set(positionConds.map((c) => c.type))];
  const trxTypes = [...new Set(trxConds.map((c) => c.type))];
  const typeLabel = (code: string) => types.find((t) => t.code === code)?.label ?? code;
  const pickedPositions = new Map(
    positionTypes.map((code) => {
      const conds = positionConds.filter((c) => c.type === code);
      return [code, chosen.flatMap((c) => c.data.positions.filter((p) => p.type === code && conds.some((k) => passes(k.filter, p.values, ds.ctx))))];
    }),
  );
  /** attributes every condition of a type filters on (or limits the period by) – hidden like the customer attributes */
  const filteredOn = (conds: (PositionCondition | TrxCondition)[]) => {
    const ids = conds.map((c) => new Set([c.filter?.attrId, c.level === "trx" ? c.period?.dateAttrId : undefined].filter(Boolean)));
    return (id: string) => ids.every((set) => set.has(id));
  };

  if (positionTypes.length) {
    const posAttrs = await attributesByType(types.filter((t) => positionTypes.includes(t.code)), "position");
    for (const code of positionTypes) {
      const positions = pickedPositions.get(code)!;
      if (!positions.length) continue; // e.g. «hat keine»
      const conds = positionConds.filter((c) => c.type === code);
      const hidden = filteredOn(conds);
      const n = `${positions.length} Position${positions.length === 1 ? "" : "en"} «${typeLabel(code)}»`;
      const base = { count: positions.length, unit: "Positionen" as const, label: `${n} der ausgewählten Kunden${conds.every((c) => c.filter) ? ", die den Filter der Bedingung erfüllen" : ""}` };
      for (const a of posAttrs[code] ?? []) {
        if (a.list || hidden(a.id)) continue; // tables: own group with a «Tabelle» condition
        const d = attributeDistribution(`pos:${a.id}`, a.attribute, positions.map((p) => p.values[a.id]), a.attributeType, a.options);
        distributions.push({ ...d, group: `Position «${typeLabel(code)}»`, base });
      }
    }
  }

  if (trxTypes.length) {
    const trxAttrs = await attributesByType(types.filter((t) => trxTypes.includes(t.code)), "trx");
    for (const code of trxTypes) {
      const conds = trxConds.filter((c) => c.type === code);
      // only transactions of the picked positions when a position condition names the same type
      const ofPositions = pickedPositions.has(code) ? new Set(pickedPositions.get(code)!.map((p) => p.id)) : null;
      const list = chosen.flatMap((c) =>
        c.data.transactions.filter((t) => conds.some((k) => trxPicked(k, t, ds.ctx)) && (!ofPositions || (t.positionId !== undefined && ofPositions.has(t.positionId)))),
      );
      if (!list.length) continue;
      const hidden = filteredOn(conds);
      const limits = [
        ofPositions && "aus den ausgewählten Positionen",
        conds.every((c) => c.filter) && "die den Filter erfüllen",
        conds.every((c) => c.period) && "im Zeitraum der Bedingung",
      ].filter(Boolean);
      const n = `${list.length} Transaktion${list.length === 1 ? "" : "en"} «${typeLabel(code)}»`;
      const base = { count: list.length, unit: "Transaktionen" as const, label: `${n} der ausgewählten Kunden${limits.length ? `, ${limits.join(", ")}` : ""}` };
      for (const a of trxAttrs[code] ?? []) {
        if (hidden(a.id)) continue;
        const d = attributeDistribution(`trx:${a.id}`, a.attribute, list.map((t) => t.values[a.id]), a.attributeType, a.options);
        distributions.push({ ...d, group: `Transaktion «${typeLabel(code)}»`, base });
      }
    }
  }
  // rows of a table a «Tabelle» condition names: of the selected customers' positions of the type (only the picked positions
  // when a position condition names the type), passing a condition's column filter; the filter columns are hidden
  const tableConds = rule.conditions.filter((c): c is TableCondition => c.level === "table");
  for (const attrId of [...new Set(tableConds.map((c) => c.attrId))]) {
    const conds = tableConds.filter((c) => c.attrId === attrId);
    const columns = ds.ctx.tables?.get(attrId);
    if (!columns) continue;
    const code = conds[0].type;
    const posAttrs = await attributesByType(types.filter((t) => t.code === code), "position");
    const name = (posAttrs[code] ?? []).find((a) => a.id === attrId)?.attribute ?? "Tabelle";
    const ofPositions = pickedPositions.has(code) ? new Set(pickedPositions.get(code)!.map((p) => p.id)) : null;
    const passesFilter = (k: TableCondition, r: TableRow) => {
      if (!k.filter) return true;
      const col = columns.find((x) => x.attribute.toLowerCase() === k.filter!.column.toLowerCase());
      return !!col && compareValue(col.attributeType, r[col.attribute], k.filter.op, k.filter.value, ds.ctx.today);
    };
    const rows = chosen.flatMap((c) =>
      c.data.positions
        .filter((p) => p.type === code && (!ofPositions || (p.id !== undefined && ofPositions.has(p.id))))
        .flatMap((p) => p.tables?.[attrId] ?? [])
        .filter((r) => conds.some((k) => passesFilter(k, r))),
    );
    if (!rows.length) continue;
    const filtered = conds.every((k) => k.filter);
    const hiddenCols = new Set(conds.every((k) => k.filter) ? conds.map((k) => k.filter!.column.toLowerCase()) : []);
    const limits = [ofPositions && "aus den ausgewählten Positionen", filtered && "die den Filter erfüllen"].filter(Boolean);
    const base = {
      count: rows.length,
      unit: "Zeilen" as const,
      label: `${rows.length} Zeile${rows.length === 1 ? "" : "n"} «${name}» der ausgewählten Kunden${limits.length ? `, ${limits.join(", ")}` : ""}`,
    };
    for (const col of columns) {
      if (hiddenCols.size && [...hiddenCols].every((h) => h === col.attribute.toLowerCase())) continue;
      const d = attributeDistribution(`table:${attrId}:${col.attribute}`, col.attribute, rows.map((r) => r[col.attribute]), columnDef(col).attributeType, col.options);
      distributions.push({ ...d, group: `Tabelle «${name}» (${typeLabel(code)})`, base });
    }
  }
  return { count: chosen.length, total: ds.customers.length, distributions };
}
