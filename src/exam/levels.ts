import { P as CLASSIC_P, DISP as CLASSIC_DISP, SECS as CLASSIC_SECS, SUBN as CLASSIC_SUBN } from "./content";
import { L1, P1 } from "./banks/level1";
import { L2, P2 } from "./banks/level2";
import { L3, P3 } from "./banks/level3";
import { L4, P4 } from "./banks/level4";
import { L5, P5 } from "./banks/level5";
import { buildDisp, makeSecs, type Psg, type RawQ, type Sec } from "./model";

export type LevelId = 1 | 2 | 3 | 4 | 5;

export type LevelDef = {
  id: LevelId;
  name: string;
  badge: string;
  blurb: string;
  secs: Sec[];
  total: number;
};

const MINS = [15, 15, 17, 12];

function pack(id: LevelId, name: string, badge: string, blurb: string, banks: RawQ[][]): LevelDef {
  const secs = makeSecs("L" + id + "-", banks, MINS);
  return { id, name, badge, blurb, secs, total: secs.reduce((n, s) => n + s.qs.length, 0) };
}

export const LEVELS: LevelDef[] = [
  pack(1, "Foundations", "Warm-Up", "Approachable TEAS fundamentals: clear recall and straightforward single-step questions.", L1),
  pack(2, "Standard TEAS", "Exam Level", "Official-exam-level items with moderate reasoning and plausible distractors.", L2),
  pack(3, "Challenging", "Applied", "Multi-step problems, clinical scenarios, denser passages, and trickier mechanics.", L3),
  pack(4, "Advanced Honors", "Mastery", "High-difficulty mastery: conversions, physiology, stoichiometry, and close distractors.", L4),
  pack(5, "Grandmaster", "Nightmare TEAS", "Rigorous synthesis, multi-step calculations, edge-case science, and advanced editing.", L5),
];

export const P: Record<string, Psg> = { ...CLASSIC_P, ...P1, ...P2, ...P3, ...P4, ...P5 };

export const DISP: Record<string, number[]> = { ...CLASSIC_DISP };
LEVELS.forEach((lv) => buildDisp(lv.secs, 9000 + lv.id * 1301, DISP));

export const SUBN: Record<string, string> = { ...CLASSIC_SUBN };

export const CLASSIC = {
  name: "Classic full exam",
  secs: CLASSIC_SECS,
  total: CLASSIC_SECS.reduce((n, s) => n + s.qs.length, 0),
};

export function isLevelId(n: number): n is LevelId {
  return n === 1 || n === 2 || n === 3 || n === 4 || n === 5;
}

export function levelById(id: number): LevelDef {
  return LEVELS.find((lv) => lv.id === id) ?? LEVELS[0];
}
