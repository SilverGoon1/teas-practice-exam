import { describe, expect, it } from "vitest";
import { DISP, P, SECS, TOTAL } from "./content";
import {
  KEY,
  answered,
  ansText,
  endBreak,
  freshSt,
  isCorrect,
  keyText,
  level,
  load,
  mmss,
  parseNum,
  pct,
  sectionsOf,
  startExam,
  submitSection,
  type St,
} from "./logic";

function installStorage(initial: Record<string, string> = {}) {
  const mem = new Map(Object.entries(initial));
  const ls = {
    getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
    clear: () => mem.clear(),
    key: (i: number) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size;
    },
  };
  Object.defineProperty(globalThis, "localStorage", { value: ls, configurable: true });
}

describe("exam content", () => {
  it("keeps the four TEAS section sizes", () => {
    expect(SECS.map((s) => [s.name, s.qs.length, s.min])).toEqual([
      ["Reading", 45, 55],
      ["Mathematics", 38, 57],
      ["Science", 50, 60],
      ["English & Language Usage", 37, 37],
    ]);
    expect(TOTAL).toBe(170);
    expect(SECS.reduce((n, s) => n + s.min, 0)).toBe(209);
  });

  it("gives every question a prompt, explanation, subcategory, and display order", () => {
    const ids = new Set<string>();
    for (const s of SECS) {
      const keys = new Set(s.subs.map(([k]) => k));
      expect(s.qs.filter((q) => keys.has(q.sub)).length).toBe(s.qs.length);
      for (const q of s.qs) {
        expect(ids.has(q.id)).toBe(false);
        ids.add(q.id);
        expect(q.q.trim().length).toBeGreaterThan(0);
        expect(q.e.trim().length).toBeGreaterThan(0);
        if (q.t === "fill") expect(DISP[q.id]).toEqual([]);
        else expect(DISP[q.id]?.length).toBeGreaterThan(0);
        if (q.p) expect(P[q.p]).toBeTruthy();
        if (q.t === "mc") {
          expect(q.o).toHaveLength(4);
          expect(q.a).toEqual([0]);
          expect(DISP[q.id].slice().sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
        }
        if (q.t === "ms") {
          expect(q.a.length).toBeGreaterThan(1);
          expect(new Set(q.a).size).toBe(q.a.length);
          q.a.forEach((i) => expect(i).toBeGreaterThanOrEqual(0));
          q.a.forEach((i) => expect(i).toBeLessThan(q.o.length));
          expect(DISP[q.id].slice().sort((a, b) => a - b)).toEqual(q.o.map((_, i) => i));
        }
        if (q.t === "fill") expect(typeof q.n).toBe("number");
        if (q.t === "ord") {
          expect(q.o.length).toBeGreaterThan(1);
          expect(DISP[q.id].every((v, i) => v === i)).toBe(false);
        }
        if (q.t === "hot") {
          expect(q.g).toBeTruthy();
          expect(q.g!.cells.length % q.g!.cols).toBe(0);
          expect(q.a[0]).toBeGreaterThanOrEqual(0);
          expect(q.a[0]).toBeLessThan(q.g!.cells.length);
          expect(q.o).toEqual(q.g!.cells);
        }
        expect(keyText(q).length).toBeGreaterThan(0);
      }
    }
    expect(ids.size).toBe(170);
  });
});

describe("scoring", () => {
  it("parses decimals, fractions, mixed numbers, and units", () => {
    expect(parseNum("5.5")).toBe(5.5);
    expect(parseNum("37.5%")).toBe(37.5);
    expect(parseNum("3/8")).toBeCloseTo(0.375);
    expect(parseNum("1 7/12")).toBeCloseTo(1 + 7 / 12);
    expect(parseNum("-1 1/2")).toBeCloseTo(-1.5);
    expect(parseNum("-3/2")).toBeCloseTo(-1.5);
    expect(parseNum("220 mg")).toBe(220);
    expect(parseNum("$68.04")).toBe(68.04);
    expect(parseNum("100.4°F")).toBe(100.4);
    expect(parseNum("125 mL/h")).toBe(125);
    expect(parseNum("120 mL/h")).toBe(120);
    expect(parseNum("")).toBeNaN();
    expect(parseNum("abc")).toBeNaN();
  });

  it("scores each item type", () => {
    const all = SECS.flatMap((s) => s.qs);
    const mc = all.find((q) => q.t === "mc")!;
    const ms = all.find((q) => q.t === "ms")!;
    const fill = all.find((q) => q.t === "fill" && q.n === 5.5)!;
    const ord = all.find((q) => q.t === "ord")!;
    const hot = all.find((q) => q.t === "hot")!;

    expect(isCorrect(mc, 0)).toBe(true);
    expect(isCorrect(mc, 1)).toBe(false);
    expect(isCorrect(mc, undefined)).toBe(false);

    expect(isCorrect(ms, [...ms.a])).toBe(true);
    expect(isCorrect(ms, [...ms.a].reverse())).toBe(true);
    expect(isCorrect(ms, ms.a.slice(0, -1))).toBe(false);
    const extra = ms.o.findIndex((_, i) => !ms.a.includes(i));
    expect(isCorrect(ms, [...ms.a, extra])).toBe(false);

    expect(isCorrect(fill, "5.5")).toBe(true);
    expect(isCorrect(fill, "11/2")).toBe(true);
    expect(isCorrect(fill, "5.5 lb")).toBe(true);
    expect(isCorrect(fill, "6")).toBe(false);
    expect(isCorrect(fill, "")).toBe(false);

    const identity = ord.o.map((_, i) => i);
    expect(isCorrect(ord, identity)).toBe(true);
    expect(isCorrect(ord, DISP[ord.id])).toBe(false);

    expect(isCorrect(hot, hot.a[0])).toBe(true);
    expect(isCorrect(hot, (hot.a[0] + 1) % hot.o.length)).toBe(false);

    expect(ansText(mc, undefined)).toBe("No answer");
    expect(ansText(mc, 0)).toContain(mc.o[0]);
    expect(keyText(mc)).toContain(mc.o[0]);
    expect(keyText(all.find((q) => q.u === "%")!)).toBe("37.5%");
    expect(keyText(fill)).toBe("5.5 lb");
  });

  it("maps preparedness cutoffs and percents", () => {
    expect(level(100)).toBe("Exemplary");
    expect(level(90.7)).toBe("Exemplary");
    expect(level(90.69)).toBe("Advanced");
    expect(level(80)).toBe("Advanced");
    expect(level(79.99)).toBe("Proficient");
    expect(level(58.7)).toBe("Proficient");
    expect(level(58.69)).toBe("Basic");
    expect(level(41.3)).toBe("Basic");
    expect(level(41.29)).toBe("Developmental");
    expect(level(0)).toBe("Developmental");
    expect(pct(10, 45)).toBe("22.2%");
    expect(pct(1, 2)).toBe("50%");
    expect(pct(0, 0)).toBe("0%");
    expect(mmss(0)).toBe("0:00");
    expect(mmss(65)).toBe("1:05");
    expect(mmss(600)).toBe("10:00");
  });

  it("treats blanks as unanswered", () => {
    expect(answered(undefined)).toBe(false);
    expect(answered("")).toBe(false);
    expect(answered("  ")).toBe(false);
    expect(answered("1")).toBe(true);
    expect(answered([])).toBe(false);
    expect(answered([0])).toBe(true);
    expect(answered(0)).toBe(true);
  });
});

describe("section flow", () => {
  const qState = (sec: number): St => ({
    ...freshSt(false),
    phase: "q",
    track: "classic",
    sec,
    deadline: 1_000_000,
  });

  it("advances Reading to Math, Math to the break, Science to English, and English to results", () => {
    const now = 1_000_000 - 120_000;
    const reading = submitSection(qState(0), now);
    expect(reading.phase).toBe("intro");
    expect(reading.sec).toBe(1);
    expect(reading.used[0]).toBe(55 * 60 - 120);

    const math = submitSection(qState(1), now);
    expect(math.phase).toBe("break");
    expect(math.deadline).toBe(now + 600_000);
    expect(endBreak(math).phase).toBe("intro");
    expect(endBreak(math).sec).toBe(2);

    const science = submitSection(qState(2), now);
    expect(science.phase).toBe("intro");
    expect(science.sec).toBe(3);

    const english = submitSection(qState(3), now);
    expect(english.phase).toBe("results");
    expect(english.used[3]).toBe(37 * 60 - 120);
  });

  it("leaves other phases unchanged", () => {
    const start = freshSt(false);
    expect(submitSection(start)).toBe(start);
    expect(endBreak(start)).toBe(start);
  });
});

describe("localStorage", () => {
  it("restores a saved exam and rejects corrupt data", () => {
    installStorage();
    expect(load()).toEqual(freshSt(false));

    const saved: St = {
      ...freshSt(true),
      phase: "q",
      track: "classic",
      sec: 1,
      idx: 4,
      ans: { "1-3": "5.5" },
      flag: { "1-3": true },
      chk: { "1-3": true },
      deadline: 12345,
      used: [10, 0, 0, 0],
      paused: false,
      pausedAt: 0,
    };
    installStorage({ [KEY]: JSON.stringify(saved) });
    expect(load()).toEqual(saved);

    installStorage({ [KEY]: "{" });
    expect(load().phase).toBe("start");

    installStorage({ [KEY]: JSON.stringify({ ...saved, idx: 999 }) });
    expect(load().idx).toBe(SECS[1].qs.length - 1);
  });

  it("starts a chosen level and restores it", () => {
    installStorage();
    const started = startExam(true, "level", 5, "full");
    expect(started.level).toBe(5);
    expect(started.phase).toBe("intro");
    expect(sectionsOf(started)[0].qs.length).toBe(12);
    installStorage({ [KEY]: JSON.stringify(started) });
    expect(load().level).toBe(5);
    expect(load().track).toBe("level");
  });
});
