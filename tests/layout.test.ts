import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Regression (2026-12-04): on a 390px phone the Field reports intro squeezed into a 1-word-wide
// column. A `min-w-0 flex-1` child inside a `flex-wrap` row never wraps (its basis is 0), so the
// fixed-width stat boxes beside it took the space. Such text columns need a real minimum width.
describe("wrapping header rows", () => {
  it("give their flexible text column a minimum width so it wraps on phones", () => {
    const dir = join(__dirname, "..", "src", "components", "career");
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const src = readFileSync(join(dir, file), "utf8");
      const bad = src.match(/className="[^"]*\bflex-wrap\b[^"]*"[^>]*>\s*<div className="min-w-0 flex-1">/g);
      expect(bad, file).toBeNull();
    }
  });
});
