import { useEffect, useState, type ReactNode } from "react";
import { Calculator } from "./components/Calculator";
import { DataTable, HBars, Metrics, VBars } from "./components/Bits";
import { DISP, P, SECS, SUBN, TOTAL, type Kind, type Q, type Sec } from "./exam/content";
import {
  KEY,
  L,
  answered,
  ansText,
  endBreak,
  freshSt,
  isCorrect,
  keyText,
  level,
  load,
  mmss,
  pct,
  submitSection,
  type Ans,
  type St,
} from "./exam/logic";
import { THEMES, useTheme } from "./theme";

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
  return mmss(Math.round((sec.min * 60) / sec.qs.length));
}

function Passage({ id }: { id: string }) {
  const p = P[id];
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
  const { theme, setTheme } = useTheme();
  const [st, setSt] = useState<St>(() => load());
  const [now, setNow] = useState(() => Date.now());
  const [showNav, setShowNav] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [filt, setFilt] = useState<"all" | "wrong" | "flag">("all");
  const [fsec, setFsec] = useState("all");
  const [fsub, setFsub] = useState("all");
  const timed = !st.practice;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch {
      /* ignore quota / private mode */
    }
  }, [st]);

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
      if (s.practice) return s;
      if ((s.phase === "q" || s.phase === "review") && s.deadline > 0 && now >= s.deadline) return submitSection(s, now);
      if (s.phase === "break" && s.deadline > 0 && now >= s.deadline) return endBreak(s);
      return s;
    });
  }, [now]);

  useEffect(() => {
    if (st.phase !== "start") window.scrollTo(0, 0);
  }, [st.idx, st.phase, st.sec]);

  const sec = SECS[st.sec];
  const remain = Math.max(0, Math.round((st.deadline - now) / 1000));
  const setAns = (id: string, v: Ans) => setSt((s) => ({ ...s, ans: { ...s.ans, [id]: v } }));
  const go = (i: number) => setSt((s) => ({ ...s, idx: i, phase: "q" }));
  const startSection = () => {
    const t = Date.now();
    setNow(t);
    setShowNav(false);
    setShowCalc(false);
    setSt((s) => ({ ...s, phase: "q", idx: 0, deadline: t + SECS[s.sec].min * 60000 }));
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
    const d = DISP[q.id];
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

  const models = (
    <section className="block">
      <h2>Choose a look</h2>
      <p className="muted">Four ways to read the same exam. Pick whichever stays comfortable for a few hours. Sarah&apos;s choice is saved on this device.</p>
      <div className="models" role="radiogroup" aria-label="Appearance">
        {THEMES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={theme === t.id} className="model" onClick={() => setTheme(t.id)}>
            <span className="model-preview" style={{ background: t.paper, color: t.ink }}>
              <span className="model-kicker" style={{ color: t.accent }}>
                {t.name}
                {theme === t.id ? " · in use" : ""}
              </span>
              <span className="model-sample" style={{ fontFamily: t.id === "library" ? "Georgia, Palatino, serif" : "inherit" }}>
                Which statement is the main idea?
              </span>
              <span className="model-choice">
                <span className="model-letter" style={{ background: t.accent, color: t.onAccent }}>
                  A
                </span>
                <span>A short answer choice, the way it will look.</span>
              </span>
            </span>
            <span className="model-note">{t.bestFor}</span>
          </button>
        ))}
      </div>
    </section>
  );

  let body: ReactNode = null;
  if (st.phase === "start") {
    body = (
      <div data-testid="start-screen">
        {models}
        <section className="card">
          <h2>Before you begin</h2>
          <p>
            Sarah, this is a full-length rehearsal in TEAS 7 order: Reading, Mathematics, Science, then English and Language Usage. 170 questions. A 10-minute break comes after Math.
          </p>
          <div className="coach">
            <p className="coach-title">Three habits that protect a score</p>
            <ul className="tips">
              <li>Put an answer on every item. A blank and a wrong answer both earn zero, so a best guess still helps.</li>
              <li>Flag anything that stalls you and keep moving. You can go back while that section is still open.</li>
              <li>Use practice mode when you want the explanation immediately. Use the timed exam when you want the real clocks.</li>
            </ul>
          </div>
          <p>
            This test follows the ATI TEAS 7 layout: four sections taken in order, each with its own timer. You can move back and forth and flag questions within a section, but once you submit a section (or its time runs out) you cannot return to it. A 10-minute optional break comes after Math.
          </p>
          <DataTable
            columns={["Section", "Questions", "Time", "Pace"]}
            rows={[
              ...SECS.map((s) => [s.name, String(s.qs.length), s.min + " min", "about " + budget(s)]),
              ["Total", String(TOTAL), "209 min", "plus a 10 min break"],
            ]}
          />
          <p>
            Question types include standard multiple choice, select-all-that-apply, fill-in-the-blank numbers, ordering, and hot-spot (tap the correct area of an image). Math has an on-screen calculator. Progress saves in this browser, so a refresh will not lose your place.
          </p>
          <label className="toggle">
            <input
              type="checkbox"
              checked={st.practice}
              onChange={(e) => setSt((s) => ({ ...s, practice: e.target.checked }))}
            />
            <span className="switch" aria-hidden="true" />
            <span>Practice mode: no timers, and the answer and explanation appear after each question</span>
          </label>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => setSt((s) => ({ ...freshSt(s.practice), phase: "intro" }))}>
              {st.practice ? "Begin practice mode" : "Begin timed exam"}
            </button>
          </div>
          <aside className="callout">
            <strong>Unofficial practice test.</strong> All questions are original and are not ATI material. Scores and the preparedness level are estimates for study purposes only.
          </aside>
        </section>
      </div>
    );
  } else if (st.phase === "intro") {
    body = (
      <section className="card" data-testid="section-intro">
        <h2>{"Section " + (st.sec + 1) + " of 4: " + sec.name}</h2>
        <p>{sec.qs.length + " questions · " + (timed ? sec.min + " minutes" : "untimed practice") + ". " + sec.note}</p>
        <p>{"Covers: " + sec.subs.map(([, v]) => v).join(", ") + "."}</p>
        <div className="coach">
          <p className="coach-title">{timed ? `Sarah, plan on about ${budget(sec)} per question.` : "Sarah, check each answer and read the explanation before you move on."}</p>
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
          <button type="button" className="btn" onClick={() => setSt((s) => freshSt(s.practice))}>
            Restart the whole exam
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
            Sarah, {un} {un === 1 ? "question is" : "questions are"} still blank. Fill {un === 1 ? "it" : "them"} in before you submit. An empty answer earns nothing.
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
    body = (
      <article data-testid="question" data-qid={q.id} data-qtype={q.t}>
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
              onClick={() => setSt((s) => ({ ...s, chk: { ...s.chk, [q.id]: true } }))}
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
    const rs = SECS.map((s) => {
      const c = s.qs.filter((q) => isCorrect(q, st.ans[q.id])).length;
      return { s, c, n: s.qs.length };
    });
    const tc = rs.reduce((n, r) => n + r.c, 0);
    const op = (100 * tc) / TOTAL;
    const subRows = SECS.flatMap((s, si) =>
      s.subs.map(([k, v]) => {
        const qs = s.qs.filter((q) => q.sub === k);
        return {
          si,
          key: k,
          sec: s.name,
          sub: v,
          c: qs.filter((q) => isCorrect(q, st.ans[q.id])).length,
          n: qs.length,
        };
      }),
    );
    const answeredN = SECS.reduce((n, s) => n + s.qs.filter((q) => answered(st.ans[q.id])).length, 0);
    const ranked = subRows.slice().sort((a, b) => a.c / a.n - b.c / b.n || b.n - a.n);
    const weak = ranked.filter((r) => r.c < r.n).slice(0, 2);
    const strong = subRows.slice().sort((a, b) => b.c / b.n - a.c / a.n || b.n - a.n)[0];
    let coach: string;
    if (tc === TOTAL) coach = "Sarah, that is a clean sweep. The best next rehearsal is a timed retake on another day.";
    else if (answeredN === 0) coach = "Sarah, this run is still blank. Work one section in practice mode, read every explanation, then take the timed exam.";
    else if (answeredN < 15) coach = "Sarah, only a few items have answers, so these percents are too thin to steer a study plan. Finish at least one section, then trust the two lowest categories.";
    else if (weak.length === 0) coach = "Sarah, that is a clean sweep. The best next rehearsal is a timed retake on another day.";
    else {
      const bits = weak.map((r) => `${r.sub} (${pct(r.c, r.n)})`);
      const list = bits.length === 1 ? bits[0] : `${bits[0]} and ${bits[1]}`;
      coach = `Sarah, the strongest area on this run was ${strong.sub} (${pct(strong.c, strong.n)}). Review ${list} next. The buttons below open those missed questions.`;
    }
    const list = SECS.flatMap((s, si) => s.qs.map((q, i) => ({ q, i, si }))).filter(
      (x) =>
        (fsec === "all" || String(x.si) === fsec) &&
        (fsub === "all" || x.q.sub === fsub) &&
        (filt === "all" || (filt === "wrong" && !isCorrect(x.q, st.ans[x.q.id])) || (filt === "flag" && !!st.flag[x.q.id])),
    );
    const wrongN = SECS.reduce((n, s) => n + s.qs.filter((q) => !isCorrect(q, st.ans[q.id])).length, 0);
    const flagN = Object.values(st.flag).filter(Boolean).length;
    const subOptions =
      fsec === "all"
        ? SECS.flatMap((s) => s.subs.map(([k, v]) => ({ value: k, label: v })))
        : SECS[Number(fsec)].subs.map(([k, v]) => ({ value: k, label: v }));
    body = (
      <div data-testid="score-report">
        <section className="card">
          <h2>Score report</h2>
          <p>
            {"You answered " + tc + " of " + TOTAL + " questions correctly (" + pct(tc, TOTAL) + "). Approximate ATI academic preparedness level: " + level(op) + "."}
          </p>
          <Metrics
            metrics={[
              { value: pct(tc, TOTAL), label: "Overall", detail: level(op) },
              ...rs.map((r) => ({ value: pct(r.c, r.n), label: r.s.name, detail: r.c + " of " + r.n + " correct" })),
            ]}
          />
          <div className="coach">
            <p>{coach}</p>
            {weak.length > 0 && answeredN >= 15 && tc !== TOTAL ? (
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
              rows={rs.map((r, i) => [r.s.name, r.c + " / " + r.n, pct(r.c, r.n), mmss(st.used[i] || 0) + " of " + r.s.min + ":00"])}
            />
          ) : null}
          <div className="actions">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setFilt("all");
                setFsec("all");
                setFsub("all");
                setSt({ ...freshSt(false), phase: "start" });
              }}
            >
              Retake timed exam
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFilt("all");
                setFsec("all");
                setFsub("all");
                setSt({ ...freshSt(true), phase: "start" });
              }}
            >
              Retake in practice mode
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
                ["all", "All", TOTAL],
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
                {SECS.map((s, i) => (
                  <option key={s.name} value={String(i)}>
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
                  <p className="muted choices">{DISP[x.q.id].map((oi, di) => L[di] + ". " + x.q.o[oi]).join("   ")}</p>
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
      <main id="content" className={q ? "wrap page has-dock" : "wrap page"}>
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
    </>
  );
}
