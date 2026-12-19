import type { LevelId } from "./levels";

export const PROGRESS_KEY = "teas7-progress-v1";

export type LevelRecord = {
  completed: boolean;
  bestPct: number;
  stars: number;
  attempts: number;
  bouquet: boolean;
};

export type VoucherId = "candy" | "energy" | "coffee";

export type VoucherOffer = {
  id: VoucherId;
  name: string;
  cost: number;
};

export type RedeemedVoucher = {
  id: string;
  voucherId: VoucherId;
  item: string;
  cost: number;
  date: string;
  code: string;
};

export type Progress = {
  xp: number;
  streak: number;
  bestStreak: number;
  answered: number;
  correct: number;
  points: number;
  pointsAwarded: Record<LevelId, boolean>;
  vouchers: RedeemedVoucher[];
  levels: Record<LevelId, LevelRecord>;
};

export const LEVEL_POINTS: Record<LevelId, number> = { 1: 25, 2: 50, 3: 75, 4: 100, 5: 125 };
export const TOTAL_LEVEL_POINTS = 375;

export const VOUCHERS: VoucherOffer[] = [
  { id: "candy", name: "Bag of Candy", cost: 75 },
  { id: "energy", name: "Energy Drink", cost: 100 },
  { id: "coffee", name: "Specialty Coffee", cost: 150 },
];

export type Rank = { name: string; min: number; next: number | null };

const RANKS: Rank[] = [
  { name: "Seedling", min: 0, next: 120 },
  { name: "Sprout", min: 120, next: 320 },
  { name: "Bud", min: 320, next: 640 },
  { name: "Bloom", min: 640, next: 1100 },
  { name: "Florist", min: 1100, next: 1700 },
  { name: "Botanist", min: 1700, next: 2500 },
  { name: "Grandmaster Florist", min: 2500, next: null },
];

const emptyLevel = (): LevelRecord => ({ completed: false, bestPct: 0, stars: 0, attempts: 0, bouquet: false });
const emptyAwarded = (): Record<LevelId, boolean> => ({ 1: false, 2: false, 3: false, 4: false, 5: false });

function asFinite(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function freshProgress(): Progress {
  return {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    answered: 0,
    correct: 0,
    points: 0,
    pointsAwarded: emptyAwarded(),
    vouchers: [],
    levels: { 1: emptyLevel(), 2: emptyLevel(), 3: emptyLevel(), 4: emptyLevel(), 5: emptyLevel() },
  };
}

function asLevel(v: unknown): LevelRecord {
  const r = v && typeof v === "object" ? (v as Partial<LevelRecord>) : {};
  return {
    completed: !!r.completed,
    bestPct: typeof r.bestPct === "number" && Number.isFinite(r.bestPct) ? Math.max(0, Math.min(100, r.bestPct)) : 0,
    stars: typeof r.stars === "number" && Number.isFinite(r.stars) ? Math.max(0, Math.min(3, Math.floor(r.stars))) : 0,
    attempts: typeof r.attempts === "number" && Number.isFinite(r.attempts) ? Math.max(0, Math.floor(r.attempts)) : 0,
    bouquet: !!r.bouquet,
  };
}

function asAwarded(v: unknown, levels: Record<LevelId, LevelRecord>): Record<LevelId, boolean> {
  const raw = v && typeof v === "object" ? (v as Partial<Record<LevelId, boolean>>) : {};
  const awarded = emptyAwarded();
  ([1, 2, 3, 4, 5] as LevelId[]).forEach((id) => {
    awarded[id] = !!raw[id] || levels[id].completed;
  });
  return awarded;
}

function asVoucher(v: unknown): RedeemedVoucher | null {
  if (!v || typeof v !== "object") return null;
  const r = v as Partial<RedeemedVoucher>;
  if (r.voucherId !== "candy" && r.voucherId !== "energy" && r.voucherId !== "coffee") return null;
  if (typeof r.item !== "string" || typeof r.code !== "string" || typeof r.date !== "string") return null;
  return {
    id: typeof r.id === "string" ? r.id : r.code,
    voucherId: r.voucherId,
    item: r.item,
    cost: typeof r.cost === "number" && Number.isFinite(r.cost) ? Math.max(0, Math.floor(r.cost)) : 0,
    date: r.date,
    code: r.code,
  };
}

export function loadProgress(): Progress {
  try {
    if (typeof localStorage === "undefined") return freshProgress();
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return freshProgress();
    const v = JSON.parse(raw) as Partial<Progress>;
    const levels = {
      1: asLevel(v.levels?.[1]),
      2: asLevel(v.levels?.[2]),
      3: asLevel(v.levels?.[3]),
      4: asLevel(v.levels?.[4]),
      5: asLevel(v.levels?.[5]),
    };
    const pointsAwarded = asAwarded(v.pointsAwarded, levels);
    const earned = ([1, 2, 3, 4, 5] as LevelId[]).reduce((n, id) => n + (pointsAwarded[id] ? LEVEL_POINTS[id] : 0), 0);
    const spent = Array.isArray(v.vouchers) ? v.vouchers.reduce((n, item) => n + (asVoucher(item)?.cost ?? 0), 0) : 0;
    const storedPoints = typeof v.points === "number" && Number.isFinite(v.points) ? Math.max(0, Math.floor(v.points)) : earned - spent;
    return {
      xp: Math.max(0, Math.floor(asFinite(v.xp, 0))),
      streak: Math.max(0, Math.floor(asFinite(v.streak, 0))),
      bestStreak: Math.max(0, Math.floor(asFinite(v.bestStreak, 0))),
      answered: Math.max(0, Math.floor(asFinite(v.answered, 0))),
      correct: Math.max(0, Math.floor(asFinite(v.correct, 0))),
      points: storedPoints,
      pointsAwarded,
      vouchers: Array.isArray(v.vouchers) ? v.vouchers.map(asVoucher).filter((item): item is RedeemedVoucher => !!item) : [],
      levels,
    };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* private mode */
  }
}

export function rankFor(xp: number): Rank {
  let cur = RANKS[0];
  for (const r of RANKS) if (xp >= r.min) cur = r;
  return cur;
}

export function starsFor(pct: number): number {
  if (pct >= 90) return 3;
  if (pct >= 75) return 2;
  if (pct >= 60) return 1;
  return 0;
}

export function xpForAnswer(level: number, streakAfter: number, correct: boolean): number {
  if (!correct) return 0;
  const base = 8 + level * 4;
  const mult = Math.min(2, 1 + Math.floor(Math.max(0, streakAfter - 1) / 3) * 0.25);
  return Math.round(base * mult);
}

export function applyAnswer(p: Progress, level: number, correct: boolean): { progress: Progress; gained: number } {
  const streak = correct ? p.streak + 1 : 0;
  const gained = xpForAnswer(level, streak, correct);
  return {
    gained,
    progress: {
      ...p,
      xp: p.xp + gained,
      streak,
      bestStreak: Math.max(p.bestStreak, streak),
      answered: p.answered + 1,
      correct: p.correct + (correct ? 1 : 0),
    },
  };
}

export const PASS_PCT = 60;

export function passedLevel(pct: number): boolean {
  return pct >= PASS_PCT;
}

export function completeLevel(p: Progress, level: LevelId, pct: number, fullExam: boolean): Progress {
  const rec = p.levels[level];
  if (!fullExam) {
    return {
      ...p,
      levels: {
        ...p.levels,
        [level]: { ...rec, attempts: rec.attempts + 1 },
      },
    };
  }
  const stars = starsFor(pct);
  const passed = passedLevel(pct);
  const bonus = passed ? 40 * level + stars * 15 : 0;
  const firstClear = passed && !p.pointsAwarded[level];
  return {
    ...p,
    xp: p.xp + bonus,
    points: p.points + (firstClear ? LEVEL_POINTS[level] : 0),
    pointsAwarded: { ...p.pointsAwarded, [level]: p.pointsAwarded[level] || firstClear },
    levels: {
      ...p.levels,
      [level]: {
        completed: rec.completed || passed,
        bestPct: Math.max(rec.bestPct, pct),
        stars: Math.max(rec.stars, stars),
        attempts: rec.attempts + 1,
        bouquet: rec.bouquet || passed,
      },
    },
  };
}

export function voucherById(id: VoucherId): VoucherOffer {
  return VOUCHERS.find((v) => v.id === id) ?? VOUCHERS[0];
}

export function pointsNeeded(p: Progress, cost: number): number {
  return Math.max(0, cost - p.points);
}

function voucherCode(id: VoucherId): string {
  const tag = id === "candy" ? "CANDY" : id === "energy" ? "ENERGY" : "COFFEE";
  const n = Math.random().toString(36).slice(2, 6).toUpperCase();
  return "SARAH-" + tag + "-" + n;
}

function uniqueVoucherId(offerId: VoucherId, now: Date, existing: RedeemedVoucher[]): string {
  const stamp = now.getTime();
  let id = offerId + "-" + stamp + "-" + Math.random().toString(36).slice(2, 8);
  let n = 0;
  while (existing.some((v) => v.id === id)) {
    n += 1;
    id = offerId + "-" + stamp + "-" + n + "-" + Math.random().toString(36).slice(2, 8);
  }
  return id;
}

export function redeemVoucher(p: Progress, id: VoucherId, now = new Date()): { progress: Progress; ok: boolean; needed: number } {
  const offer = voucherById(id);
  const needed = pointsNeeded(p, offer.cost);
  if (needed > 0) return { progress: p, ok: false, needed };
  const redeemed: RedeemedVoucher = {
    id: uniqueVoucherId(offer.id, now, p.vouchers),
    voucherId: offer.id,
    item: offer.name,
    cost: offer.cost,
    date: now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    code: voucherCode(offer.id),
  };
  return {
    ok: true,
    needed: 0,
    progress: {
      ...p,
      points: p.points - offer.cost,
      vouchers: [...p.vouchers, redeemed],
    },
  };
}

export function starText(n: number): string {
  return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n);
}

const LEVEL_IDS: LevelId[] = [1, 2, 3, 4, 5];

export function completedCount(p: Progress): number {
  return LEVEL_IDS.filter((id) => p.levels[id].completed).length;
}

export function isLevelUnlocked(p: Progress, id: LevelId): boolean {
  if (id === 1 || p.levels[id].completed) return true;
  return p.levels[(id - 1) as LevelId].completed;
}

export function currentLevelId(p: Progress): LevelId {
  for (const id of LEVEL_IDS) {
    if (isLevelUnlocked(p, id) && !p.levels[id].completed) return id;
  }
  return 5;
}

export function unlockedRewardIds(p: Progress): LevelId[] {
  return LEVEL_IDS.filter((id) => p.levels[id].bouquet);
}
