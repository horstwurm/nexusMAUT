import { ObjectId } from "mongodb";
import { requireUser } from "@/lib/server/auth";
import { toCustomer } from "@/lib/server/customers";
import { collections } from "@/lib/server/db";
import { NO_STORE, readJson, route } from "@/lib/server/http";
import { loadRuleDataset, matchingCustomers } from "@/lib/server/rules";
import { ruleInput } from "@/lib/server/schemas";

// POST /api/analysis/customers { match, conditions } (editors) – «Kunden anzeigen» in the Kundenanalyse: the customers
// of the selection (no conditions = all), as the Kunden list has them (with positionCount), by last name; at most
// LIMIT, `more` when there are more. Reads only – not logged (SKIP in changeLog.ts).

const LIMIT = 1000;

export const POST = route(async (req: Request) => {
  await requireUser();
  const rule = await readJson(req, ruleInput.partial({ name: true }));
  const ds = await loadRuleDataset();
  const chosen = rule.conditions.length ? matchingCustomers(rule, ds) : ds.customers;
  const ids = chosen.slice(0, LIMIT).map((c) => c.id);
  const { customers, customerPositions } = await collections();
  const [docs, counts] = await Promise.all([
    customers.find({ _id: { $in: ids } }).toArray(),
    customerPositions.aggregate<{ _id: ObjectId; n: number }>([{ $match: { customerId: { $in: ids } } }, { $group: { _id: "$customerId", n: { $sum: 1 } } }]).toArray(),
  ]);
  const byId = new Map(docs.map((d) => [d._id.toHexString(), d]));
  const countOf = new Map(counts.map((c) => [c._id.toHexString(), c.n]));
  // in the dataset's order (last name, first name)
  const list = ids.flatMap((id) => {
    const d = byId.get(id.toHexString());
    return d ? [{ ...toCustomer(d), positionCount: countOf.get(id.toHexString()) ?? 0 }] : [];
  });
  return Response.json({ customers: list, total: chosen.length, more: chosen.length > LIMIT }, { headers: NO_STORE });
});
