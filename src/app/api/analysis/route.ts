import { requireUser } from "@/lib/server/auth";
import { analyse } from "@/lib/server/analysis";
import { NO_STORE, readJson, route } from "@/lib/server/http";
import { ruleInput } from "@/lib/server/schemas";

// POST /api/analysis { match, conditions } (editors) – Kundenanalyse: number of matching customers (no
// conditions = all) and their distribution over Alter, customer attributes and product types.
// Reads only – not logged (see SKIP in changeLog.ts).

export const POST = route(async (req: Request) => {
  await requireUser();
  const rule = await readJson(req, ruleInput.partial({ name: true }));
  return Response.json(await analyse(rule), { headers: NO_STORE });
});
