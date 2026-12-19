import { describe, expect, it } from "vitest";
import { SECS } from "./content";
import { DISP, LEVELS, P } from "./levels";
import { keyText } from "./logic";

describe("difficulty levels", () => {
  it("builds five complete levels covering all four TEAS domains", () => {
    expect(LEVELS).toHaveLength(5);
    expect(LEVELS.map((lv) => lv.id)).toEqual([1, 2, 3, 4, 5]);
    for (const lv of LEVELS) {
      expect(lv.secs.map((s) => s.name)).toEqual(["Reading", "Mathematics", "Science", "English & Language Usage"]);
      expect(lv.secs.every((s) => s.qs.length >= 10)).toBe(true);
      const scienceSubs = new Set(lv.secs[2].qs.map((q) => q.sub));
      expect(scienceSubs.has("AP")).toBe(true);
      expect(scienceSubs.has("BIO")).toBe(true);
      expect(scienceSubs.has("CHEM")).toBe(true);
      expect(scienceSubs.has("SR")).toBe(true);
    }
  });

  it("gives every level question a prompt, explanation, and valid key", () => {
    const ids = new Set<string>();
    for (const lv of LEVELS) {
      for (const s of lv.secs) {
        const keys = new Set(s.subs.map(([k]) => k));
        for (const q of s.qs) {
          expect(ids.has(q.id)).toBe(false);
          ids.add(q.id);
          expect(q.q.trim().length).toBeGreaterThan(8);
          expect(q.e.trim().length).toBeGreaterThan(8);
          expect(keys.has(q.sub)).toBe(true);
          if (q.p) expect(P[q.p]).toBeTruthy();
          if (q.t === "mc") {
            expect(q.o).toHaveLength(4);
            expect(q.a).toEqual([0]);
            expect(DISP[q.id].slice().sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
          }
          if (q.t === "fill") expect(typeof q.n).toBe("number");
          expect(keyText(q).length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("does not reuse the same stems across levels", () => {
    const stems = LEVELS.flatMap((lv) => lv.secs.flatMap((s) => s.qs.map((q) => q.q)));
    expect(new Set(stems).size).toBe(stems.length);
  });

  it("keeps level banks original relative to the classic 170-question exam", () => {
    const classic = new Set(SECS.flatMap((s) => s.qs.map((q) => q.q)));
    for (const lv of LEVELS) {
      for (const s of lv.secs) {
        for (const q of s.qs) expect(classic.has(q.q)).toBe(false);
      }
    }
    expect(LEVELS[1].secs.reduce((n, s) => n + s.qs.length, 0)).toBe(48);
  });
});
