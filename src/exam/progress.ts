import type { LevelId } from "./levels";

export const PROGRESS_KEY = "teas7-progress-v1";

export type LevelRecord = {
  completed: boolean;
  bestPct: number;
  stars: number;
  attempts: number;
  bouquet: boolean;
};

export type Progress = {
  xp: number;
  streak: number;
  bestStreak: number;
  answered: number;
  correct: number;
  levels: Record<LevelId, LevelRecord>;
};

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

export function freshProgress(): Progress {
  return {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    answered: 0,
    correct: 0,
    levels: { 1: emptyLevel(), 2: emptyLevel(), 3: emptyLevel(), 4: emptyLevel(), 5: emptyLevel() },
  };
}

function asLevel(v: unknown): LevelRecord {
  const r = v && typeof v === "object" ? (v as Partial<LevelRecord>) : {};
  return {
    completed: !!r.completed,
    bestPct: typeof r.bestPct === "number" ? Math.max(0, Math.min(100, r.bestPct)) : 0,
    stars: typeof r.stars === "number" ? Math.max(0, Math.min(3, Math.floor(r.stars))) : 0,
    attempts: typeof r.attempts === "number" ? Math.max(0, Math.floor(r.attempts)) : 0,
    bouquet: !!r.bouquet,
  };
}

export function loadProgress(): Progress {
  try {
    if (typeof localStorage === "undefined") return freshProgress();
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return freshProgress();
    const v = JSON.parse(raw) as Partial<Progress>;
    return {
      xp: typeof v.xp === "number" ? Math.max(0, Math.floor(v.xp)) : 0,
      streak: typeof v.streak === "number" ? Math.max(0, Math.floor(v.streak)) : 0,
      bestStreak: typeof v.bestStreak === "number" ? Math.max(0, Math.floor(v.bestStreak)) : 0,
      answered: typeof v.answered === "number" ? Math.max(0, Math.floor(v.answered)) : 0,
      correct: typeof v.correct === "number" ? Math.max(0, Math.floor(v.correct)) : 0,
      levels: {
        1: asLevel(v.levels?.[1]),
        2: asLevel(v.levels?.[2]),
        3: asLevel(v.levels?.[3]),
        4: asLevel(v.levels?.[4]),
        5: asLevel(v.levels?.[5]),
      },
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

export function completeLevel(p: Progress, level: LevelId, pct: number, fullExam: boolean): Progress {
  const rec = p.levels[level];
  const stars = starsFor(pct);
  const bonus = fullExam ? 40 * level + stars * 15 : 0;
  return {
    ...p,
    xp: p.xp + bonus,
    levels: {
      ...p.levels,
      [level]: {
        completed: rec.completed || fullExam,
        bestPct: Math.max(rec.bestPct, pct),
        stars: Math.max(rec.stars, stars),
        attempts: rec.attempts + 1,
        bouquet: rec.bouquet || fullExam,
      },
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
