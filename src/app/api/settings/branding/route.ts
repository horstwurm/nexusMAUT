import { requireUser } from "@/lib/server/auth";
import { getBranding, saveBranding } from "@/lib/server/branding";
import { NO_STORE, readJson, route } from "@/lib/server/http";
import { brandingItemInput } from "@/lib/server/schemas";

// The branding (Admin → Branding) – one for the app.
// GET /api/settings/branding – the branding or null (editors)
// PUT /api/settings/branding { companyName, font?, header?, footer?, colorPrim, colorSec } – save (admins)

export const GET = route(async () => {
  await requireUser();
  return Response.json(await getBranding(), { headers: NO_STORE });
});

export const PUT = route(async (req: Request) => {
  await requireUser("admin");
  return Response.json(await saveBranding(await readJson(req, brandingItemInput)), { headers: NO_STORE });
});
