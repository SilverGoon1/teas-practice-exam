import { describe, expect, it } from "vitest";
import {
  PROGRESS_KEY,
  applyAnswer,
  completeLevel,
  freshProgress,
  loadProgress,
  rankFor,
  saveProgress,
  starsFor,
  xpForAnswer,
} from "./progress";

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

describe("xp, streaks, and persistence", () => {
  it("awards more XP on harder levels and grows a streak multiplier", () => {
    expect(xpForAnswer(1, 1, true)).toBe(12);
    expect(xpForAnswer(5, 1, true)).toBe(28);
    expect(xpForAnswer(5, 4, true)).toBeGreaterThan(xpForAnswer(5, 1, true));
    expect(xpForAnswer(3, 2, false)).toBe(0);
  });

  it("tracks streak, resets on a miss, and records best streak", () => {
    let p = freshProgress();
    p = applyAnswer(p, 2, true).progress;
    p = applyAnswer(p, 2, true).progress;
    expect(p.streak).toBe(2);
    expect(p.bestStreak).toBe(2);
    expect(p.xp).toBeGreaterThan(0);
    p = applyAnswer(p, 2, false).progress;
    expect(p.streak).toBe(0);
    expect(p.bestStreak).toBe(2);
    expect(p.answered).toBe(3);
    expect(p.correct).toBe(2);
  });

  it("unlocks a bouquet only after a full level exam and stores best score and stars", () => {
    let p = completeLevel(freshProgress(), 3, 82, false);
    expect(p.levels[3].bouquet).toBe(false);
    expect(p.levels[3].completed).toBe(false);
    p = completeLevel(p, 3, 82, true);
    expect(p.levels[3].bouquet).toBe(true);
    expect(p.levels[3].completed).toBe(true);
    expect(p.levels[3].bestPct).toBe(82);
    expect(p.levels[3].stars).toBe(2);
    expect(starsFor(91)).toBe(3);
    expect(starsFor(60)).toBe(1);
    expect(rankFor(0).name).toBe("Seedling");
    expect(rankFor(2500).name).toBe("Grandmaster Florist");
  });

  it("persists progress in localStorage and rejects corrupt data", () => {
    installStorage();
    expect(loadProgress()).toEqual(freshProgress());
    const saved = completeLevel(applyAnswer(freshProgress(), 4, true).progress, 4, 90, true);
    saveProgress(saved);
    expect(loadProgress()).toEqual(saved);
    installStorage({ [PROGRESS_KEY]: "{" });
    expect(loadProgress().xp).toBe(0);
  });
});
