export type Kind = "mc" | "ms" | "fill" | "ord" | "hot";
export type Tb = { h: string[]; r: string[][] };
export type Grid = { cols: number; cells: string[]; note?: string };
export type X = { p?: string; tb?: Tb; u?: string };
export type RawQ = { t: Kind; sub: string; q: string; o: string[]; a: number[]; n?: number; u?: string; e: string; p?: string; tb?: Tb; g?: Grid };
export type Q = RawQ & { id: string; sec: number };
export type Psg = { title: string; text: string; tb?: Tb; ch?: [string, number][] };
export type Sec = { name: string; min: number; qs: Q[]; subs: [string, string][]; note: string };

export const M = (sub: string, q: string, o: string[], e: string, x: X = {}): RawQ => ({ t: "mc", sub, q, o, a: [0], e, ...x });
export const S = (sub: string, q: string, o: string[], a: number[], e: string, x: X = {}): RawQ => ({ t: "ms", sub, q, o, a, e, ...x });
export const F = (sub: string, q: string, n: number, e: string, x: X = {}): RawQ => ({ t: "fill", sub, q, o: [], a: [], n, e, ...x });
export const O = (sub: string, q: string, o: string[], e: string, x: X = {}): RawQ => ({ t: "ord", sub, q, o, a: [], e, ...x });
export const H = (sub: string, q: string, g: Grid, a: number, e: string, x: X = {}): RawQ => ({ t: "hot", sub, q, o: g.cells, a: [a], g, e, ...x });

export const SECTION_META: { name: string; subs: [string, string][]; note: string }[] = [
  { name: "Reading", subs: [["K", "Key Ideas & Details"], ["C", "Craft & Structure"], ["I", "Integration of Knowledge & Ideas"]], note: "Passages, directions, charts, tables, and applied reading." },
  { name: "Mathematics", subs: [["NA", "Numbers & Algebra"], ["MD", "Measurement & Data"]], note: "An on-screen four-function calculator is available in this section." },
  { name: "Science", subs: [["AP", "Human Anatomy & Physiology"], ["BIO", "Biology"], ["CHEM", "Chemistry"], ["SR", "Scientific Reasoning"]], note: "Anatomy & physiology is the largest share, followed by biology, chemistry, and scientific reasoning." },
  { name: "English & Language Usage", subs: [["CSE", "Conventions of Standard English"], ["KL", "Knowledge of Language"], ["VO", "Using Language & Vocabulary"]], note: "Grammar, punctuation, spelling, sentence structure, and vocabulary." },
];

export function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuf<T>(arr: T[], r: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

export function mk(prefix: string, sec: number, raw: RawQ[]): Q[] {
  return raw.map((r, i) => ({ ...r, id: prefix + sec + "-" + i, sec }));
}

export function buildDisp(secs: Sec[], seed: number, into: Record<string, number[]>): void {
  secs.forEach((s, si) => {
    const r = rng(seed + si * 7919);
    const mcs = s.qs.filter((q) => q.t === "mc");
    const pos = shuf(
      mcs.map((_, i) => i % 4),
      r,
    );
    let k = 0;
    s.qs.forEach((q) => {
      if (q.t === "mc") {
        const d = shuf([1, 2, 3], r);
        d.splice(pos[k++], 0, 0);
        into[q.id] = d;
      } else if (q.t === "ms") into[q.id] = shuf(q.o.map((_, i) => i), r);
      else if (q.t === "ord") {
        let p = shuf(
          q.o.map((_, i) => i),
          r,
        );
        if (p.every((v, i) => v === i)) p = p.slice().reverse();
        into[q.id] = p;
      } else into[q.id] = q.o.map((_, i) => i);
    });
  });
}

export function makeSecs(prefix: string, banks: RawQ[][], mins: number[]): Sec[] {
  return SECTION_META.map((meta, i) => ({
    name: meta.name,
    min: mins[i],
    qs: mk(prefix, i, banks[i]),
    subs: meta.subs,
    note: meta.note,
  }));
}
