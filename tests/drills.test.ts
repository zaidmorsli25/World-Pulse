import { describe, expect, it } from "vitest";
import countries from "@/data/generated/countries.json";
import { BLOCS, CHOKEPOINTS } from "@/data/drills";

describe("drill blocs", () => {
  const known = new Set((countries as { iso3?: string; id?: string }[]).map((c) => c.iso3 ?? c.id));

  it("only uses country codes the map knows, so every choice shows a real name", () => {
    for (const b of BLOCS) for (const id of [...b.members, ...b.near]) expect(known.has(id), `${b.id}: ${id}`).toBe(true);
  });

  it("has enough wrong answers and no duplicates in each bloc", () => {
    for (const b of BLOCS) {
      expect(b.near.length, b.id).toBeGreaterThanOrEqual(3);
      expect(new Set(b.members).size, b.id).toBe(b.members.length);
      expect(new Set(b.near).size, b.id).toBe(b.near.length);
    }
    expect(new Set(BLOCS.map((b) => b.id)).size).toBe(BLOCS.length);
    expect(new Set(CHOKEPOINTS.map((c) => c.id)).size).toBe(CHOKEPOINTS.length);
  });

  it("reflects the 2025 Sahel split from ECOWAS", () => {
    const ecowas = BLOCS.find((b) => b.id === "ecowas")!;
    const aes = BLOCS.find((b) => b.id === "aes")!;
    for (const id of aes.members) expect(ecowas.members).not.toContain(id);
  });
});
