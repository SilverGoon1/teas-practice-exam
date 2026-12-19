import type { LevelId } from "./levels";

export type Celebration = {
  level: LevelId;
  title: string;
  kicker: string;
  message: string;
  bouquetName: string;
};

export const CELEBRATIONS: Record<LevelId, Celebration> = {
  1: {
    level: 1,
    title: "Congratulations, Sarah!",
    kicker: "Level 1 · Foundations",
    message: "You finished the warm-up garden. These first daisies are for a calm, careful start.",
    bouquetName: "Daisy morning posy",
  },
  2: {
    level: 2,
    title: "Congratulations, Sarah!",
    kicker: "Level 2 · Standard TEAS",
    message: "Exam-level work, done. A brighter garden bouquet for a steady, exam-ready run.",
    bouquetName: "Tulip and lavender wrap",
  },
  3: {
    level: 3,
    title: "Congratulations, Sarah!",
    kicker: "Level 3 · Challenging",
    message: "You stayed with the harder stems. A lush florist bouquet for applied, multi-step thinking.",
    bouquetName: "Peony and rose arrangement",
  },
  4: {
    level: 4,
    title: "Congratulations, Sarah!",
    kicker: "Level 4 · Advanced Honors",
    message: "Honors-level focus. An opulent bouquet for mastery across every TEAS domain.",
    bouquetName: "Golden luxury cascade",
  },
  5: {
    level: 5,
    title: "Congratulations, Sarah!",
    kicker: "Level 5 · Grandmaster",
    message: "Grandmaster finish. A royal floral extravaganza for the toughest TEAS rehearsal in this garden.",
    bouquetName: "Royal grandmaster extravaganza",
  },
};

export function celebrationFor(level: number): Celebration {
  if (level === 1 || level === 2 || level === 3 || level === 4 || level === 5) return CELEBRATIONS[level];
  return CELEBRATIONS[1];
}
