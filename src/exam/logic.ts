import { DISP, SECS, type Q } from "./content";

export type Ans = number | number[] | string;
export type Phase = "start" | "intro" | "q" | "review" | "break" | "results";
export type St = {
  phase: Phase;
  practice: boolean;
  sec: number;
  idx: number;
  ans: Record<string, Ans>;
  flag: Record<string, boolean>;
  chk: Record<string, boolean>;
  deadline: number;
  used: number[];
};

export const KEY = "teas7-practice-exam-v1";
const PHASES: Phase[] = ["start", "intro", "q", "review", "break", "results"];

export const freshSt = (practice: boolean): St => ({
  phase: "start",
  practice,
  sec: 0,
  idx: 0,
  ans: {},
  flag: {},
  chk: {},
  deadline: 0,
  used: [0, 0, 0, 0],
});

export function load(): St {
  try {
    if (typeof localStorage === "undefined") return freshSt(false);
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSt(false);
    const v = JSON.parse(raw) as Partial<St>;
    if (!v || typeof v.phase !== "string" || !PHASES.includes(v.phase as Phase)) return freshSt(false);
    if (!v.ans || typeof v.ans !== "object" || Array.isArray(v.ans) || !Array.isArray(v.used)) return freshSt(false);
    const sec = typeof v.sec === "number" && v.sec >= 0 && v.sec < SECS.length ? Math.floor(v.sec) : 0;
    const maxIdx = Math.max(0, SECS[sec].qs.length - 1);
    const idx = typeof v.idx === "number" ? Math.min(maxIdx, Math.max(0, Math.floor(v.idx))) : 0;
    return {
      phase: v.phase as Phase,
      practice: !!v.practice,
      sec,
      idx,
      ans: v.ans,
      flag: v.flag && typeof v.flag === "object" ? v.flag : {},
      chk: v.chk && typeof v.chk === "object" ? v.chk : {},
      deadline: typeof v.deadline === "number" ? v.deadline : 0,
      used: [0, 1, 2, 3].map((i) => (typeof v.used?.[i] === "number" ? v.used[i] : 0)),
    };
  } catch {
    return freshSt(false);
  }
}

export function parseNum(s: string): number {
  const t = s.replace(/[$,%]/g, "").replace(/[a-zA-Z°]+/g, "").trim();
  const mx = t.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
  if (mx) {
    const v = Number(mx[2]) + Number(mx[3]) / Number(mx[4]);
    return mx[1] ? -v : v;
  }
  const fr = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/);
  if (fr) return Number(fr[1]) / Number(fr[2]);
  return t === "" ? NaN : Number(t);
}

export function answered(a: Ans | undefined): boolean {
  if (a === undefined) return false;
  if (typeof a === "string") return a.trim() !== "";
  if (Array.isArray(a)) return a.length > 0;
  return true;
}

export function isCorrect(q: Q, a: Ans | undefined): boolean {
  if (a === undefined) return false;
  if (q.t === "mc" || q.t === "hot") return a === q.a[0];
  if (q.t === "ms") {
    if (!Array.isArray(a)) return false;
    const x = a.slice().sort((m: number, n: number) => m - n);
    const c = q.a.slice().sort((m: number, n: number) => m - n);
    return x.length === c.length && x.every((v: number, i: number) => v === c[i]);
  }
  if (q.t === "ord") return Array.isArray(a) && a.length === q.o.length && a.every((v: number, i: number) => v === i);
  if (typeof a !== "string") return false;
  const v = parseNum(a);
  const n = q.n ?? NaN;
  return !isNaN(v) && Math.abs(v - n) <= Math.max(1e-6, Math.abs(n) * 0.0005);
}

export const L = "ABCDEFGH";

const unitStr = (q: Q): string => (q.u === "%" ? "%" : q.u ? " " + q.u : "");

export function ansText(q: Q, a: Ans | undefined): string {
  if (!answered(a) || a === undefined) return "No answer";
  const d = DISP[q.id];
  if (q.t === "mc" && typeof a === "number") return L[d.indexOf(a)] + ". " + q.o[a];
  if (q.t === "hot" && typeof a === "number") return q.o[a];
  if (q.t === "ms" && Array.isArray(a)) {
    return a
      .slice()
      .sort((x: number, y: number) => d.indexOf(x) - d.indexOf(y))
      .map((i: number) => L[d.indexOf(i)] + ". " + q.o[i])
      .join("; ");
  }
  if (q.t === "ord" && Array.isArray(a)) return a.map((i: number) => q.o[i]).join(" → ");
  return String(a).trim() + (q.u && q.u !== "%" ? " " + q.u : "");
}

export function keyText(q: Q): string {
  const d = DISP[q.id];
  if (q.t === "mc") return L[d.indexOf(0)] + ". " + q.o[0];
  if (q.t === "hot") return q.o[q.a[0]];
  if (q.t === "ms") {
    return q.a
      .slice()
      .sort((x: number, y: number) => d.indexOf(x) - d.indexOf(y))
      .map((i: number) => L[d.indexOf(i)] + ". " + q.o[i])
      .join("; ");
  }
  if (q.t === "ord") return q.o.join(" → ");
  return String(q.n) + unitStr(q);
}

export const level = (p: number): string =>
  p >= 90.7 ? "Exemplary" : p >= 80 ? "Advanced" : p >= 58.7 ? "Proficient" : p >= 41.3 ? "Basic" : "Developmental";

export const mmss = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
};

export const pct = (c: number, n: number): string => (n ? Math.round((1000 * c) / n) / 10 : 0) + "%";

export function submitSection(s: St, now = Date.now()): St {
  if (s.phase !== "q" && s.phase !== "review") return s;
  const used = s.used.slice();
  const lim = SECS[s.sec].min * 60;
  used[s.sec] = Math.max(0, Math.min(lim, lim - Math.round((s.deadline - now) / 1000)));
  if (s.sec === 1) return { ...s, used, phase: "break", deadline: now + 600000 };
  if (s.sec < 3) return { ...s, used, phase: "intro", sec: s.sec + 1, idx: 0 };
  return { ...s, used, phase: "results" };
}

export function endBreak(s: St): St {
  if (s.phase !== "break") return s;
  return { ...s, phase: "intro", sec: 2, idx: 0 };
}
