import "server-only";
import type { BrandingItemView } from "@/lib/types";
import { collections, type BrandingItemDoc } from "./db";

// The branding (Admin → Branding): one document in brandingItems, `_id: "branding"`.

export const BRANDING_ID = "branding" as const;

const toView = (b: BrandingItemDoc): BrandingItemView => ({
  companyName: b.companyName,
  font: b.font,
  header: b.header,
  footer: b.footer,
  colorPrim: b.colorPrim,
  colorSec: b.colorSec,
  updatedAt: b.updatedAt.toISOString(),
});

/** The branding, or null while none is saved. */
export async function getBranding(): Promise<BrandingItemView | null> {
  const { brandingItems } = await collections();
  const doc = await brandingItems.findOne({ _id: BRANDING_ID });
  return doc ? toView(doc) : null;
}

export async function saveBranding(input: Omit<BrandingItemView, "updatedAt">) {
  const { brandingItems } = await collections();
  const now = new Date();
  const doc = await brandingItems.findOneAndUpdate(
    { _id: BRANDING_ID },
    { $set: { ...input, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true, returnDocument: "after" },
  );
  return toView(doc!);
}
