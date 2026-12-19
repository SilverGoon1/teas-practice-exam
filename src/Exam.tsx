import { useEffect, useRef, useState, type ReactNode } from "react";
import { Calculator } from "./components/Calculator";
import { Celebrate } from "./components/Celebrate";
import { DataTable, HBars, Metrics, VBars } from "./components/Bits";
import { Home } from "./components/Home";
import { DISP, P, SUBN, levelById, type LevelId } from "./exam/levels";
import type { Kind, Q, Sec } from "./exam/model";
import {
  KEY,
  L,
  answered,
  ansText,
  endBreak,
  freshSt,
  isCorrect,
  keyText,
  level as prepLevel,
  load,
  mmss,
  pauseExam,
  pct,
  resumeExam,
  scoreExam,
  sectionsOf,
  startExam,
  submitSection,
  type Ans,
  type St,
} from "./exam/logic";
import { applyAnswer, completeLevel, freshProgress, isLevelUnlocked, LEVEL_POINTS, loadProgress, passedLevel, rankFor, redeemVoucher, saveProgress, type Progress } from "./exam/progress";

const HINT: Record<Kind, string> = {
  mc: "Select one answer.",
  ms: "Select all that apply.",
  fill: "Type your answer. Decimals and fractions are accepted.",
  ord: "Use the arrows to put the items in order.",
  hot: "Select the correct area of the image.",
};

const TIPS: string[][] = [
  [
    "Read the question before the passage so you know what to hunt for.",
    "On a chart or table, read the title and the column labels before the numbers.",
    "A main-idea answer has to cover the whole passage, not one sentence.",
  ],
  [
    "Open the calculator when the arithmetic is the easy part and the setup is the hard part.",
    "Write the units beside the numbers. Most misses are a conversion, not the math.",
    "Budget about 1:30 per question, and leave a few minutes for flagged items.",
  ],
  [
    "Anatomy and physiology is the largest share. Keep a steady pace through it.",
    "Break an unfamiliar word into prefix, root, and suffix before you guess.",
    "On an experiment, name what the researcher changed and what she measured.",
  ],
  [
    "Read the whole sentence, including the words after the blank.",
    "A comma or semicolon is legal only when you know what each side is doing.",
    "If it sounds wrong when you say it, it is usually wrong on the page.",
  ],
];

function budget(sec: Sec): string {
  return mmss(Math.round((sec.min * 60) / Math.max(1, sec.qs.length)));
}

function Passage({ id }: { id: string }) {
  const p = P[id];
  if (!p) return null;
  return (
    <article className="passage">
      <h3>{p.title}</h3>
      {p.text.split("|").map((t, i) => (
        <p key={i}>{t}</p>
      ))}
      {p.tb ? <DataTable columns={p.tb.h} rows={p.tb.r} /> : null}
      {p.ch ? <VBars bars={p.ch.map(([label, value]) => ({ label, value }))} /> : null}
    </article>
  );
}

function optClass(sel: boolean, mark: string): string {
  return ["opt", sel ? "sel" : "", mark].filter(Boolean).join(" ");
}

export function Exam() {
  const [st, setSt] = useState<St>(() => load());
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [now, setNow] = useState(() => Date.now());
  const [showNav, setShowNav] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [filt, setFilt] = useState<"all" | "wrong" | "flag">("all");
  const [fsec, setFsec] = useState("all");
  const [fsub, setFsub] = useState("all");
  const [celebrate, setCelebrate] = useState<LevelId | null>(null);
  const [celebrateGain, setCelebrateGain] = useState(0);
  const [combo, setCombo] = useState<string | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const tallyLock = useRef(false);
  const timed = !st.practice;
  const SECS = sectionsOf(st);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch {
      /* ignore quota / private mode */
    }
  }, [st]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 1000);
    const onVis = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    setSt((s) => {
      if (s.practice || s.paused) return s;
      if ((s.phase === "q" || s.phase === "review") && s.deadline > 0 && now >= s.deadline) return submitSection(s, now);
      if (s.phase === "break" && s.deadline > 0 && now >= s.deadline) return endBreak(s);
      return s;
    });
  }, [now]);

  useEffect(() => {
    if (st.phase !== "start") window.scrollTo(0, 0);
  }, [st.idx, st.phase, st.sec]);

  useEffect(() => {
    if (!confirmExit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmExit(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmExit]);

  useEffect(() => {
    if (st.phase !== "results") {
      tallyLock.current = false;
      return;
    }
    if (st.tallied || tallyLock.current) return;
    tallyLock.current = true;
    const scored = scoreExam(st);
    const awardQs = (st.scope === "section" ? SECS[st.sec].qs : SECS.flatMap((s) => s.qs)).filter((q) => !st.awarded[q.id]);
    setProgress((p) => {
      let next = p;
      for (const q of awardQs) next = applyAnswer(next, st.track === "level" ? st.level : 2, isCorrect(q, st.ans[q.id])).progress;
      if (st.track === "level") next = completeLevel(next, st.level, scored.pct, st.scope === "full");
      return next;
    });
    if (st.track === "level" && st.scope === "full" && passedLevel(scored.pct)) {
      setCelebrate(st.level);
      setCelebrateGain(progress.pointsAwarded[st.level] ? 0 : LEVEL_POINTS[st.level]);
    }
    setSt((s) => {
      if (s.tallied) return s;
      const ids = (s.scope === "section" ? sectionsOf(s)[s.sec].qs : sectionsOf(s).flatMap((sec) => sec.qs)).map((q) => q.id);
      const awarded = { ...s.awarded };
      ids.forEach((id) => {
        awarded[id] = true;
      });
      return { ...s, awarded, tallied: true };
    });
    // Results scoring should run once per arrival at the report.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.phase, st.tallied]);

  const sec = SECS[st.sec] ?? SECS[0];
  const remain = Math.max(0, Math.round((st.deadline - now) / 1000));
  const setAns = (id: string, v: Ans) => setSt((s) => ({ ...s, ans: { ...s.ans, [id]: v } }));
  const go = (i: number) => setSt((s) => ({ ...s, idx: i, phase: "q" }));
  const startSection = () => {
    const t = Date.now();
    setNow(t);
    setShowNav(false);
    setShowCalc(false);
    setSt((s) => ({ ...s, phase: "q", idx: 0, deadline: t + sectionsOf(s)[s.sec].min * 60000 }));
  };

  const awardOne = (q: Q, answer: Ans | undefined) => {
    if (st.awarded[q.id]) return;
    const ok = isCorrect(q, answer);
    const result = applyAnswer(progress, st.track === "level" ? st.level : 2, ok);
    setSt((s) => {
      if (s.awarded[q.id]) return s;
      return { ...s, awarded: { ...s.awarded, [q.id]: true }, chk: { ...s.chk, [q.id]: true } };
    });
    setProgress(result.progress);
    if (ok && result.progress.streak >= 2) setCombo("+" + result.gained + " XP · " + result.progress.streak + " streak");
    else if (ok) setCombo("+" + result.gained + " XP");
    else setCombo("Streak reset");
    window.setTimeout(() => setCombo(null), 1400);
  };

  const requestExit = () => setConfirmExit(true);
  const saveAndExit = () => {
    setConfirmExit(false);
    setSt((s) => pauseExam(s));
  };

  const navGrid = (s: Sec, onPick: (i: number) => void, cur: number) => (
    <div className="navgrid">
      {s.qs.map((q, i) => {
        const on = answered(st.ans[q.id]);
        const flagged = !!st.flag[q.id];
        return (
          <button
            key={q.id}
            type="button"
            className={["qbtn", on ? "on" : "", i === cur ? "cur" : ""].filter(Boolean).join(" ")}
            aria-label={`Question ${i + 1}${on ? ", answered" : ""}${flagged ? ", flagged" : ""}`}
            aria-current={i === cur ? "true" : undefined}
            onClick={() => onPick(i)}
          >
            {i + 1}
            {flagged ? <span className="flagmark">F</span> : null}
          </button>
        );
      })}
    </div>
  );

  const response = (q: Q, locked: boolean) => {
    const a = st.ans[q.id];
    const d = DISP[q.id] ?? q.o.map((_, i) => i);
    if (q.t === "mc") {
      return d.map((oi, di) => {
        const sel = a === oi;
        const mark = locked ? (oi === 0 ? "ok" : sel ? "bad" : "") : "";
        return (
          <button key={oi} type="button" className={optClass(sel, mark)} data-oi={oi} disabled={locked} onClick={() => setAns(q.id, oi)}>
            <span className="badge">{L[di]}</span>
            <span>{q.o[oi]}</span>
          </button>
        );
      });
    }
    if (q.t === "ms") {
      const cur = Array.isArray(a) ? a : [];
      return d.map((oi, di) => {
        const sel = cur.includes(oi);
        const mark = locked ? (q.a.includes(oi) ? "ok" : sel ? "bad" : "") : "";
        return (
          <button
            key={oi}
            type="button"
            className={optClass(sel, mark)}
            data-oi={oi}
            aria-pressed={sel}
            disabled={locked}
            onClick={() => setAns(q.id, sel ? cur.filter((x) => x !== oi) : [...cur, oi])}
          >
            <span className="badge sq">{sel ? "✓" : L[di]}</span>
            <span>{q.o[oi]}</span>
          </button>
        );
      });
    }
    if (q.t === "ord") {
      const cur = Array.isArray(a) ? a : d;
      const move = (i: number, dir: number) => {
        const j = i + dir;
        if (locked || j < 0 || j >= cur.length) return;
        const n = cur.slice();
        const tmp = n[i];
        n[i] = n[j];
        n[j] = tmp;
        setAns(q.id, n);
      };
      return (
        <div>
          {cur.map((oi, i) => (
            <div key={oi} className={optClass(false, locked ? (oi === i ? "ok" : "bad") : "") + " ord"} data-oi={oi}>
              <span className="badge">{i + 1}</span>
              <span className="grow">{q.o[oi]}</span>
              <span className="arrows">
                <button type="button" className="btn tiny" aria-label="Move up" disabled={locked || i === 0} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button type="button" className="btn tiny" aria-label="Move down" disabled={locked || i === cur.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </button>
              </span>
            </div>
          ))}
          {!Array.isArray(a) ? <p className="muted">The order counts as answered once you move an item.</p> : null}
        </div>
      );
    }
    if (q.t === "hot" && q.g) {
      const g = q.g;
      return (
        <div>
          {g.note ? <p className="muted">{g.note}</p> : null}
          <div className="hot-scroll">
            <div className={g.cols > 4 ? "hot dense" : "hot"} style={{ gridTemplateColumns: `repeat(${g.cols}, minmax(0, 1fr))` }}>
              {g.cells.map((c, i) => {
                const sel = a === i;
                const mark = locked ? (i === q.a[0] ? "ok" : sel ? "bad" : "") : "";
                return (
                  <button key={i} type="button" className={["hotcell", sel ? "sel" : "", mark].filter(Boolean).join(" ")} data-oi={i} disabled={locked} onClick={() => setAns(q.id, i)}>
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }
    return (
      <label className="field answer-input">
        <span>{"Your answer" + (q.u ? " (" + q.u + ")" : "")}</span>
        <input
          value={typeof a === "string" ? a : ""}
          placeholder="Type a number or fraction"
          readOnly={locked}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => {
            if (!locked) setAns(q.id, e.target.value);
          }}
        />
      </label>
    );
  };

  const onHome = st.phase === "start" || st.paused;
  let body: ReactNode = null;
  if (onHome) {
    body = (
      <Home
        progress={progress}
        practice={st.practice}
        resume={st.paused ? { track: st.track, level: st.level } : null}
        onPractice={(v) => setSt((s) => ({ ...s, practice: v }))}
        onStartLevel={(lv) => {
          if (!isLevelUnlocked(progress, lv)) return;
          setSt(startExam(st.practice, "level", lv, "full"));
        }}
        onStartSection={(lv, section) => {
          if (!isLevelUnlocked(progress, lv)) return;
          setSt(startExam(st.practice, "level", lv, "section", section));
        }}
        onStartClassic={() => setSt(startExam(st.practice, "classic", 1, "full"))}
        onReplay={(lv) => {
          if (progress.levels[lv].bouquet) {
            setCelebrateGain(0);
            setCelebrate(lv);
          }
        }}
        onResume={() => setSt((s) => resumeExam(s))}
        onReset={() => {
          setCelebrate(null);
          setProgress(freshProgress());
          setSt(freshSt(st.practice));
        }}
        onRedeem={(id) => {
          const result = redeemVoucher(progress, id);
          if (!result.ok) return null;
          setProgress(result.progress);
          return result.progress.vouchers[result.progress.vouchers.length - 1] ?? null;
        }}
      />
    );
  } else if (st.phase === "intro") {
    const lv = st.track === "level" ? levelById(st.level) : null;
    body = (
      <section className="card" data-testid="section-intro">
        <h2>
          {lv ? "Level " + lv.id + " · " + lv.name + " · " : ""}
          {st.scope === "section" ? sec.name : "Section " + (st.sec + 1) + " of 4: " + sec.name}
        </h2>
        <p>{sec.qs.length + " questions · " + (timed ? sec.min + " minutes" : "untimed practice") + ". " + sec.note}</p>
        <p>{"Covers: " + sec.subs.map(([, v]) => v).join(", ") + "."}</p>
        <div className="coach">
          <p className="coach-title">{timed ? `Plan on about ${budget(sec)} per question.` : "Check each answer and read the explanation before you move on."}</p>
          <ul className="tips">
            {TIPS[st.sec].map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
        {timed ? <p>The timer starts when you press Start. When it reaches 0:00, the section is submitted automatically.</p> : null}
        <div className="actions">
          <button type="button" className="btn primary" onClick={startSection}>
            Start section
          </button>
          <button type="button" className="btn" onClick={requestExit}>
            Save & Exit
          </button>
        </div>
      </section>
    );
  } else if (st.phase === "break") {
    body = (
      <section className="card" data-testid="break-screen">
        <h2>Optional 10-minute break</h2>
        <p>Math is complete. Science is next.</p>
        {timed ? (
          <p className="clock" data-testid="timer">
            {mmss(remain)}
          </p>
        ) : null}
        <div className="coach">
          <p className="coach-title">Use the break on purpose</p>
          <ul className="tips">
            <li>Stand up, drink water, and look at something far away.</li>
            <li>Leave Math behind. Science starts clean, and you cannot go back.</li>
            <li>Anatomy and physiology is the bulk of the next section. Start it rested.</li>
          </ul>
        </div>
        {timed ? <p>When the break timer ends, you will move to the Science introduction automatically.</p> : null}
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setSt((s) => endBreak(s))}>
            Continue to Science
          </button>
          <button type="button" className="btn" onClick={requestExit}>
            Save & Exit
          </button>
        </div>
      </section>
    );
  } else if (st.phase === "review") {
    const un = sec.qs.filter((q) => !answered(st.ans[q.id])).length;
    const fl = sec.qs.filter((q) => st.flag[q.id]).length;
    body = (
      <section className="card" data-testid="section-review">
        <h2>{sec.name + ": review before submitting"}</h2>
        <p>
          {sec.qs.length - un + " of " + sec.qs.length + " answered · " + un + " unanswered · " + fl + " flagged" + (timed ? " · " + mmss(remain) + " left" : "")}
        </p>
        {un > 0 ? (
          <p className="coach-inline">
            {un} {un === 1 ? "question is" : "questions are"} still blank. Fill {un === 1 ? "it" : "them"} in before you submit. An empty answer earns nothing.
          </p>
        ) : null}
        <p className="muted">Tap a number to return to that question. Shaded squares are answered; F marks a flag.</p>
        {navGrid(sec, go, -1)}
        <p>After you submit, you cannot return to this section.</p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setSt((s) => submitSection(s))}>
            Submit section
          </button>
          <button type="button" className="btn" onClick={() => go(st.idx)}>
            Back to questions
          </button>
          <button type="button" className="btn" onClick={requestExit}>
            Save & Exit
          </button>
        </div>
      </section>
    );
  } else if (st.phase === "q") {
    const q = sec.qs[st.idx];
    const locked = st.practice && !!st.chk[q.id];
    const done = sec.qs.filter((x) => answered(st.ans[x.id])).length;
    const left = sec.qs.length - st.idx;
    const each = left > 0 ? Math.max(0, Math.round(remain / left)) : 0;
    const correct = locked && isCorrect(q, st.ans[q.id]);
    const rank = rankFor(progress.xp);
    body = (
      <article data-testid="question" data-qid={q.id} data-qtype={q.t}>
        <div className="gamebar" data-testid="game-hud">
          <span>
            {st.track === "level" ? "Level " + st.level + " · " : "Classic · "}
            {rank.name} · {progress.xp} XP
          </span>
          <span className="streak-pill" data-testid="streak-badge">
            Streak {progress.streak}
          </span>
        </div>
        {combo ? (
          <p className="combo" data-testid="combo-feedback" role="status">
            {combo}
          </p>
        ) : null}
        <div className="qhead">
          <span>
            {sec.name} · Question {st.idx + 1} of {sec.qs.length}
          </span>
          <span className={timed && remain < 300 ? "danger tabular" : "tabular"} data-testid="timer">
            {timed ? "Time left " + mmss(remain) : "Practice mode · untimed"}
          </span>
        </div>
        <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={sec.qs.length} aria-valuenow={done} aria-label="Questions answered">
          <span style={{ width: `${(100 * done) / sec.qs.length}%` }} />
        </div>
        {timed ? (
          <p className="pace">
            {remain < 300
              ? "Under 5 minutes. Put an answer on anything still blank, then submit."
              : `About ${mmss(each)} for each of the ${left} question${left === 1 ? "" : "s"} left, including this one.`}
          </p>
        ) : null}
        <div className="actions tight">
          <button type="button" className="btn" onClick={() => setShowNav((v) => !v)}>
            {showNav ? "Hide question list" : "Question list"}
          </button>
          {st.sec === 1 ? (
            <button type="button" className="btn" onClick={() => setShowCalc((v) => !v)}>
              {showCalc ? "Hide calculator" : "Calculator"}
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            aria-pressed={!!st.flag[q.id]}
            onClick={() => setSt((s) => ({ ...s, flag: { ...s.flag, [q.id]: !s.flag[q.id] } }))}
          >
            {st.flag[q.id] ? "Unflag" : "Flag for review"}
          </button>
          <button type="button" className="btn" data-testid="save-exit" onClick={requestExit}>
            Save & Exit
          </button>
        </div>
        {showNav ? navGrid(sec, go, st.idx) : null}
        {showCalc && st.sec === 1 ? (
          <>
            <Calculator />
            <p className="muted">Write the setup on scratch paper first. Use the calculator for the arithmetic.</p>
          </>
        ) : null}
        {q.p ? <Passage id={q.p} /> : null}
        {q.tb ? <DataTable columns={q.tb.h} rows={q.tb.r} /> : null}
        <h2 className="stem">{q.q}</h2>
        <p className="muted">{HINT[q.t]}</p>
        {response(q, locked)}
        {st.practice && !locked ? (
          <div className="actions">
            <button
              type="button"
              className="btn primary"
              disabled={!answered(st.ans[q.id])}
              onClick={() => awardOne(q, st.ans[q.id])}
            >
              Check answer
            </button>
          </div>
        ) : null}
        {locked ? (
          <div className={correct ? "feedback ok" : "feedback bad"} role="status">
            <div className={correct ? "good" : "danger"}>{correct ? "Correct" : "Incorrect"}</div>
            <p>{"Answer: " + keyText(q)}</p>
            <p className="muted">{q.e}</p>
            <p className="muted">Before you move on, say why the other choices fail. That is the part that sticks.</p>
          </div>
        ) : null}
      </article>
    );
  } else {
    const activeSecs = st.scope === "section" ? [sec] : SECS;
    const rs = activeSecs.map((s) => {
      const c = s.qs.filter((q) => isCorrect(q, st.ans[q.id])).length;
      return { s, c, n: s.qs.length };
    });
    const tc = rs.reduce((n, r) => n + r.c, 0);
    const tot = rs.reduce((n, r) => n + r.n, 0);
    const op = tot ? (100 * tc) / tot : 0;
    const subRows = activeSecs.flatMap((s) =>
      s.subs.map(([k, v]) => {
        const qs = s.qs.filter((q) => q.sub === k);
        return {
          si: s.qs[0]?.sec ?? 0,
          key: k,
          sec: s.name,
          sub: v,
          c: qs.filter((q) => isCorrect(q, st.ans[q.id])).length,
          n: qs.length,
        };
      }),
    ).filter((r) => r.n > 0);
    const answeredN = activeSecs.reduce((n, s) => n + s.qs.filter((q) => answered(st.ans[q.id])).length, 0);
    const ranked = subRows.slice().sort((a, b) => a.c / a.n - b.c / b.n || b.n - a.n);
    const weak = ranked.filter((r) => r.c < r.n).slice(0, 2);
    const strong = subRows.slice().sort((a, b) => b.c / b.n - a.c / a.n || b.n - a.n)[0];
    let coach: string;
    if (tc === tot) coach = "That is a clean sweep. The best next rehearsal is a timed retake on another day.";
    else if (answeredN === 0) coach = "This run is still blank. Work one section in practice mode, read every explanation, then take the timed exam.";
    else if (answeredN < 8) coach = "Only a few items have answers, so these percents are too thin to steer a study plan. Finish at least one section, then trust the two lowest categories.";
    else if (weak.length === 0) coach = "That is a clean sweep. The best next rehearsal is a timed retake on another day.";
    else {
      const bits = weak.map((r) => `${r.sub} (${pct(r.c, r.n)})`);
      const list = bits.length === 1 ? bits[0] : `${bits[0]} and ${bits[1]}`;
      coach = `Your strongest area on this run was ${strong.sub} (${pct(strong.c, strong.n)}). Review ${list} next. The buttons below open those missed questions.`;
    }
    const list = activeSecs.flatMap((s) => s.qs.map((q, i) => ({ q, i, si: q.sec }))).filter(
      (x) =>
        (fsec === "all" || String(x.si) === fsec) &&
        (fsub === "all" || x.q.sub === fsub) &&
        (filt === "all" || (filt === "wrong" && !isCorrect(x.q, st.ans[x.q.id])) || (filt === "flag" && !!st.flag[x.q.id])),
    );
    const wrongN = activeSecs.reduce((n, s) => n + s.qs.filter((q) => !isCorrect(q, st.ans[q.id])).length, 0);
    const flagN = Object.values(st.flag).filter(Boolean).length;
    const subOptions =
      fsec === "all"
        ? activeSecs.flatMap((s) => s.subs.map(([k, v]) => ({ value: k, label: v })))
        : (SECS[Number(fsec)] ?? sec).subs.map(([k, v]) => ({ value: k, label: v }));
    body = (
      <div data-testid="score-report">
        <section className="card">
          <h2>Score report</h2>
          <p>
            {"You answered " + tc + " of " + tot + " questions correctly (" + pct(tc, tot) + "). Approximate ATI academic preparedness level: " + prepLevel(op) + "."}
          </p>
          <Metrics
            metrics={[
              { value: pct(tc, tot), label: "Overall", detail: prepLevel(op) },
              ...rs.map((r) => ({ value: pct(r.c, r.n), label: r.s.name, detail: r.c + " of " + r.n + " correct" })),
            ]}
          />
          <div className="coach">
            <p>{coach}</p>
            {weak.length > 0 && answeredN >= 8 && tc !== tot ? (
              <div className="actions">
                {weak.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    className="btn"
                    onClick={() => {
                      setFilt("wrong");
                      setFsec(String(r.si));
                      setFsub(r.key);
                      document.getElementById("review")?.scrollIntoView({ block: "start" });
                    }}
                  >
                    Review {r.sub}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <p>
            The level is approximate: ATI&apos;s official score adjusts for question difficulty and unscored pretest items, so a raw percent here is only a guide. Cutoffs used: Developmental below 41.3%, Basic 41.3–58.6%, Proficient 58.7–79.9%, Advanced 80–90.6%, Exemplary 90.7–100%.
          </p>
          {timed ? (
            <DataTable
              columns={["Section", "Correct", "Percent", "Time used"]}
              rows={rs.map((r) => [r.s.name, r.c + " / " + r.n, pct(r.c, r.n), mmss(st.used[r.s.qs[0]?.sec ?? 0] || 0) + " of " + r.s.min + ":00"])}
            />
          ) : null}
          <div className="actions">
            {st.track === "level" && st.scope === "full" && progress.levels[st.level].bouquet ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setCelebrateGain(0);
                  setCelebrate(st.level);
                }}
              >
                Replay bouquet
              </button>
            ) : null}
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFilt("all");
                setFsec("all");
                setFsub("all");
                setCelebrate(null);
                setSt({ ...freshSt(st.practice), phase: "start" });
              }}
            >
              Back to levels
            </button>
          </div>
        </section>
        <section className="card">
          <h2>By subcategory</h2>
          <HBars bars={subRows.map((r) => ({ label: r.sub, value: r.n ? (100 * r.c) / r.n : 0, display: pct(r.c, r.n), meta: r.c + "/" + r.n }))} />
          <DataTable columns={["Section", "Subcategory", "Correct", "Percent"]} rows={subRows.map((r) => [r.sec, r.sub, r.c + " / " + r.n, pct(r.c, r.n)])} />
        </section>
        <section className="card" id="review">
          <h2>Question review</h2>
          <div className="seg" role="radiogroup" aria-label="Review filter">
            {(
              [
                ["all", "All", tot],
                ["wrong", "Missed", wrongN],
                ["flag", "Flagged", flagN],
              ] as const
            ).map(([value, label, count]) => (
              <button key={value} type="button" role="radio" aria-checked={filt === value} className="btn" onClick={() => setFilt(value)}>
                {label} ({count})
              </button>
            ))}
          </div>
          <div className="filters">
            <label className="field">
              <span>Section</span>
              <select
                value={fsec}
                onChange={(e) => {
                  setFsec(e.target.value);
                  setFsub("all");
                }}
              >
                <option value="all">All sections</option>
                {activeSecs.map((s) => (
                  <option key={s.name} value={String(s.qs[0]?.sec ?? 0)}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Subcategory</span>
              <select value={fsub} onChange={(e) => setFsub(e.target.value)}>
                <option value="all">All subcategories</option>
                {subOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {list.length === 0 ? <p className="muted">Nothing in this view.</p> : null}
          {list.map((x) => {
            const ok = isCorrect(x.q, st.ans[x.q.id]);
            const status = ok ? "Correct" : answered(st.ans[x.q.id]) ? "Incorrect" : "Unanswered";
            return (
              <div key={x.q.id} className="ritem">
                <p className="muted">
                  {SECS[x.si].name + " · Q" + (x.i + 1) + " · " + SUBN[x.q.sub] + " · "}
                  <span className={ok ? "good" : "danger"}>{status}</span>
                  {st.flag[x.q.id] ? " · Flagged" : ""}
                </p>
                {x.q.p ? <p className="muted">{"Passage: " + P[x.q.p].title}</p> : null}
                <p className="stem small">{x.q.q}</p>
                {x.q.t === "mc" || x.q.t === "ms" ? (
                  <p className="muted choices">{(DISP[x.q.id] ?? []).map((oi, di) => L[di] + ". " + x.q.o[oi]).join("   ")}</p>
                ) : null}
                <p>{"Your answer: " + ansText(x.q, st.ans[x.q.id])}</p>
                <p>{"Correct answer: " + keyText(x.q)}</p>
                <p className="muted">{x.q.e}</p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  const q = st.phase === "q" ? sec.qs[st.idx] : null;
  return (
    <>
      <main id="content" className={onHome ? "start-main" : q ? "wrap page has-dock" : "wrap page"}>
        {body}
      </main>
      {q ? (
        <div className="dock">
          <div className="dock-inner">
            <button type="button" className="btn" disabled={st.idx === 0} onClick={() => go(st.idx - 1)}>
              Back
            </button>
            <span className={timed && remain < 300 ? "danger tabular" : "tabular muted"}>
              {timed ? mmss(remain) : st.idx + 1 + "/" + sec.qs.length}
            </span>
            {st.idx < sec.qs.length - 1 ? (
              <button type="button" className="btn primary" onClick={() => go(st.idx + 1)}>
                Next
              </button>
            ) : (
              <button type="button" className="btn primary" onClick={() => setSt((s) => ({ ...s, phase: "review" }))}>
                Review section
              </button>
            )}
          </div>
        </div>
      ) : null}
      {celebrate ? (
        <Celebrate
          level={celebrate}
          points={progress.points}
          pointsEarned={celebrateGain}
          replay={st.phase !== "results"}
          onClose={() => setCelebrate(null)}
        />
      ) : null}
      {confirmExit ? (
        <div className="sheet-scrim" role="presentation" onClick={() => setConfirmExit(false)}>
          <div className="node-sheet" role="dialog" aria-modal="true" aria-labelledby="exit-title" data-testid="exit-confirm" onClick={(e) => e.stopPropagation()}>
            <h2 id="exit-title">Save and exit?</h2>
            <p>Your answers stay saved. You can resume this attempt from the level path.</p>
            <div className="actions">
              <button type="button" className="btn primary" onClick={saveAndExit}>
                Save & Exit
              </button>
              <button type="button" className="btn" onClick={() => setConfirmExit(false)}>
                Keep working
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
