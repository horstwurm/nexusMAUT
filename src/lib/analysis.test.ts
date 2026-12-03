import { describe, expect, it } from "vitest";
import { ageBuckets, attributeBuckets, attributeDistribution, mostlyUnique } from "./analysis";

describe("ageBuckets", () => {
  it("puts ages into the fixed bands", () => {
    expect(ageBuckets([18, 24, 25, 40, 64, 65, 90])).toEqual([
      { label: "bis 24", count: 2 },
      { label: "25–34", count: 1 },
      { label: "35–44", count: 1 },
      { label: "45–54", count: 0 },
      { label: "55–64", count: 1 },
      { label: "65+", count: 2 },
    ]);
  });
});

describe("attributeBuckets", () => {
  it("list: options in order, unknown as «Andere», empty last", () => {
    expect(attributeBuckets(["Herr", "Frau", "Frau", undefined, "Divers"], "list", ["Frau", "Herr"])).toEqual([
      { label: "Frau", count: 2 },
      { label: "Herr", count: 1 },
      { label: "Andere", count: 1 },
      { label: "(leer)", count: 1 },
    ]);
  });
  it("bool and empty", () => {
    expect(attributeBuckets([true, false, true, null], "bool")).toEqual([
      { label: "Ja", count: 2 },
      { label: "Nein", count: 1 },
      { label: "(leer)", count: 1 },
    ]);
  });
  it("numbers: five ranges covering min … max", () => {
    const b = attributeBuckets([0, 10, 20, 30, 40, 50], "num");
    expect(b).toHaveLength(5);
    expect(b.reduce((n, x) => n + x.count, 0)).toBe(6);
    expect(b[0].label).toBe("0 – 10");
    expect(b[4]).toEqual({ label: "40 – 50", count: 2 });
    expect(attributeBuckets([7, 7], "num")).toEqual([{ label: "7", count: 2 }]);
  });
  it("dates per year, texts by frequency with «Andere»", () => {
    expect(attributeBuckets(["2025-03-01", "2024-01-01", "2025-12-31"], "date")).toEqual([
      { label: "2024", count: 1 },
      { label: "2025", count: 2 },
    ]);
    const texts = attributeBuckets(["a", "b", "b", "c", "d", "e", "f", "g", "h", "i", "j"], "alpha");
    expect(texts[0]).toEqual({ label: "b", count: 2 });
    expect(texts.at(-1)).toEqual({ label: "Andere", count: 2 });
    expect(texts).toHaveLength(9);
  });
});

describe("attributeDistribution", () => {
  it("skips texts with nearly only different values (identifiers)", () => {
    const ibans = ["CH01", "CH02", "CH03", "CH04", "CH05", "CH06"];
    expect(mostlyUnique(ibans)).toBe(true);
    expect(attributeDistribution("x", "IBAN", ibans, "alpha")).toMatchObject({ buckets: [], skipped: expect.stringContaining("verschiedene") });
    expect(mostlyUnique(["a", "a", "b", "b", "a", "b"])).toBe(false);
    expect(mostlyUnique(["a", "b", "c"])).toBe(false);
    // only texts – numbers are grouped in ranges anyway
    expect(attributeDistribution("y", "Saldo", [1, 2, 3, 4, 5, 6], "num").skipped).toBeUndefined();
  });
});
