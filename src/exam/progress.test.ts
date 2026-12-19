import { describe, expect, it } from "vitest";
import {
  PROGRESS_KEY,
  applyAnswer,
  LEVEL_POINTS,
  TOTAL_LEVEL_POINTS,
  VOUCHERS,
  PASS_PCT,
  completeLevel,
  completedCount,
  currentLevelId,
  freshProgress,
  isLevelUnlocked,
  loadProgress,
  pointsNeeded,
  rankFor,
  redeemVoucher,
  saveProgress,
  passedLevel,
  starsFor,
  unlockedRewardIds,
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

  it("unlocks levels in order and hides rewards until a full exam is finished", () => {
    const fresh = freshProgress();
    expect(isLevelUnlocked(fresh, 1)).toBe(true);
    expect(isLevelUnlocked(fresh, 2)).toBe(false);
    expect(currentLevelId(fresh)).toBe(1);
    expect(completedCount(fresh)).toBe(0);
    expect(unlockedRewardIds(fresh)).toEqual([]);

    const afterOne = completeLevel(fresh, 1, 80, true);
    expect(isLevelUnlocked(afterOne, 2)).toBe(true);
    expect(isLevelUnlocked(afterOne, 3)).toBe(false);
    expect(currentLevelId(afterOne)).toBe(2);
    expect(unlockedRewardIds(afterOne)).toEqual([1]);

    const afterTwo = completeLevel(afterOne, 2, 76, true);
    expect(currentLevelId(afterTwo)).toBe(3);
    expect(isLevelUnlocked(afterTwo, 4)).toBe(false);
    expect(unlockedRewardIds(afterTwo)).toEqual([1, 2]);
  });

  it("requires 60% on a full exam to complete, unlock, award points, and open the bouquet", () => {
    expect(PASS_PCT).toBe(60);
    expect(passedLevel(59.9)).toBe(false);
    expect(passedLevel(60)).toBe(true);
    const failed = completeLevel(freshProgress(), 1, 0, true);
    expect(failed.levels[1].completed).toBe(false);
    expect(failed.levels[1].bouquet).toBe(false);
    expect(failed.points).toBe(0);
    expect(failed.levels[1].bestPct).toBe(0);
    const drilled = completeLevel(completeLevel(freshProgress(), 1, 88, true), 1, 100, false);
    expect(drilled.levels[1].bestPct).toBe(88);
    expect(drilled.levels[1].stars).toBe(2);
    expect(drilled.levels[1].attempts).toBe(2);
    expect(drilled.points).toBe(25);
    const retry = completeLevel(failed, 1, 60, true);
    expect(retry.levels[1].completed).toBe(true);
    expect(retry.points).toBe(25);
  });
});

describe("level points and voucher redemption", () => {
  it("awards 25/50/75/100/125 points once per completed level", () => {
    expect(LEVEL_POINTS).toEqual({ 1: 25, 2: 50, 3: 75, 4: 100, 5: 125 });
    expect(TOTAL_LEVEL_POINTS).toBe(375);
    let p = freshProgress();
    ([1, 2, 3, 4, 5] as const).forEach((level) => {
      p = completeLevel(p, level, 80, true);
    });
    expect(p.points).toBe(375);
    p = completeLevel(p, 1, 90, true);
    expect(p.points).toBe(375);
    expect(completeLevel(freshProgress(), 2, 80, false).points).toBe(0);
  });

  it("redeems 75 + 100 + 150 and leaves 50 points", () => {
    let p = freshProgress();
    ([1, 2, 3, 4, 5] as const).forEach((level) => {
      p = completeLevel(p, level, 80, true);
    });
    expect(VOUCHERS.map((v) => v.cost)).toEqual([75, 100, 150]);
    const candy = redeemVoucher(p, "candy", new Date("2026-12-19T12:00:00Z"));
    expect(candy.ok).toBe(true);
    expect(candy.progress.points).toBe(300);
    const energy = redeemVoucher(candy.progress, "energy", new Date("2026-12-19T12:00:00Z"));
    expect(energy.progress.points).toBe(200);
    const coffee = redeemVoucher(energy.progress, "coffee", new Date("2026-12-19T12:00:00Z"));
    expect(coffee.ok).toBe(true);
    expect(coffee.progress.points).toBe(50);
    expect(coffee.progress.vouchers).toHaveLength(3);
    expect(coffee.progress.vouchers[0].item).toBe("Bag of Candy");
    expect(coffee.progress.vouchers[2].code.startsWith("SARAH-COFFEE-")).toBe(true);
  });

  it("blocks redemption when points are insufficient and reports how many more are needed", () => {
    const p = completeLevel(freshProgress(), 1, 80, true);
    expect(p.points).toBe(25);
    expect(pointsNeeded(p, 75)).toBe(50);
    const denied = redeemVoucher(p, "candy");
    expect(denied.ok).toBe(false);
    expect(denied.needed).toBe(50);
    expect(denied.progress.points).toBe(25);
    expect(denied.progress.vouchers).toHaveLength(0);
  });

  it("rejects non-finite persisted numbers and keeps voucher ids unique in the same millisecond", () => {
    installStorage({
      [PROGRESS_KEY]: JSON.stringify({
        xp: Number.NaN,
        streak: Number.POSITIVE_INFINITY,
        bestStreak: Number.NEGATIVE_INFINITY,
        answered: Number.NaN,
        correct: Number.POSITIVE_INFINITY,
        points: Number.NaN,
        levels: { 1: { completed: true, bestPct: Number.NaN, stars: Number.POSITIVE_INFINITY, attempts: Number.NaN, bouquet: true } },
        vouchers: [{ id: "candy-1", voucherId: "candy", item: "Bag of Candy", cost: Number.NaN, date: "Dec 19, 2026", code: "SARAH-CANDY-TEST" }],
      }),
    });
    const loaded = loadProgress();
    expect(loaded.xp).toBe(0);
    expect(loaded.streak).toBe(0);
    expect(loaded.bestStreak).toBe(0);
    expect(loaded.answered).toBe(0);
    expect(loaded.correct).toBe(0);
    expect(Number.isFinite(loaded.points)).toBe(true);
    expect(loaded.levels[1].bestPct).toBe(0);
    expect(loaded.levels[1].stars).toBe(0);
    expect(loaded.levels[1].attempts).toBe(0);
    expect(loaded.vouchers[0].cost).toBe(0);

    let p = freshProgress();
    ([1, 2, 3, 4, 5] as const).forEach((level) => {
      p = completeLevel(p, level, 80, true);
    });
    const now = new Date("2026-12-19T12:00:00.000Z");
    const first = redeemVoucher(p, "candy", now);
    const second = redeemVoucher(first.progress, "candy", now);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(first.progress.vouchers[0].id).not.toBe(second.progress.vouchers[1].id);
  });

  it("persists points and redeemed vouchers in localStorage", () => {
    installStorage();
    let p = completeLevel(freshProgress(), 1, 80, true);
    p = completeLevel(p, 2, 80, true);
    p = completeLevel(p, 3, 80, true);
    p = redeemVoucher(p, "candy", new Date("2026-12-19T12:00:00Z")).progress;
    saveProgress(p);
    const loaded = loadProgress();
    expect(loaded.points).toBe(75);
    expect(loaded.vouchers).toHaveLength(1);
    expect(loaded.vouchers[0].item).toBe("Bag of Candy");
    expect(loaded.pointsAwarded[3]).toBe(true);
  });
});
