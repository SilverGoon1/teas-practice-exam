import { Bouquet } from "./Bouquet";
import { DataTable } from "./Bits";
import { LEVELS, type LevelId } from "../exam/levels";
import { rankFor, starText, type Progress } from "../exam/progress";
import { THEMES, useTheme } from "../theme";

export function Home({
  progress,
  practice,
  onPractice,
  onStartLevel,
  onStartSection,
  onStartClassic,
  onReplay,
}: {
  progress: Progress;
  practice: boolean;
  onPractice: (v: boolean) => void;
  onStartLevel: (level: LevelId) => void;
  onStartSection: (level: LevelId, sec: number) => void;
  onStartClassic: () => void;
  onReplay: (level: LevelId) => void;
}) {
  const { theme, setTheme } = useTheme();
  const rank = rankFor(progress.xp);
  const next = rank.next;
  const span = next ? next - rank.min : 1;
  const into = next ? Math.min(100, Math.round((100 * (progress.xp - rank.min)) / span)) : 100;

  return (
    <div data-testid="start-screen">
      <section className="card hud-card" data-testid="progress-hud">
        <div className="hud-top">
          <div>
            <p className="kicker">Garden rank</p>
            <h2>{rank.name}</h2>
            <p className="muted">
              {progress.xp} XP · best streak {progress.bestStreak} · {progress.correct} correct of {progress.answered} checked
            </p>
          </div>
          <div className="streak-pill" data-testid="home-streak">
            Streak {progress.streak}
          </div>
        </div>
        <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={into} aria-label="Progress to next rank">
          <span style={{ width: into + "%" }} />
        </div>
        <p className="muted">{next ? `${next - progress.xp} XP to ${rankFor(next).name}` : "Highest rank reached."}</p>
      </section>

      <section className="block">
        <h2>Choose a level</h2>
        <p className="muted">Any level is open. Jump to a harder garden if the original exam felt easy. Full-exam mode covers all four TEAS domains; section practice lets you drill one area.</p>
        <div className="level-grid" data-testid="level-selector">
          {LEVELS.map((lv) => {
            const rec = progress.levels[lv.id];
            return (
              <article key={lv.id} className={"level-card lv" + lv.id} data-testid={"level-card-" + lv.id}>
                <div className="level-head">
                  <span className="level-num">Level {lv.id}</span>
                  <span className="diff-badge">{lv.badge}</span>
                </div>
                <h3>{lv.name}</h3>
                <p className="muted">{lv.blurb}</p>
                <div className="level-meta">
                  <span>{rec.completed ? "Completed" : "Not yet completed"}</span>
                  <span>{rec.bestPct ? rec.bestPct.toFixed(1) + "% best" : "No score yet"}</span>
                  <span aria-label={rec.stars + " stars"}>{starText(rec.stars)}</span>
                </div>
                <div className="level-bouquet">
                  <Bouquet level={lv.id} locked={!rec.bouquet} size={92} />
                </div>
                <div className="actions">
                  <button type="button" className="btn primary" onClick={() => onStartLevel(lv.id)}>
                    Full exam
                  </button>
                </div>
                <div className="section-picks">
                  {lv.secs.map((s, i) => (
                    <button key={s.name} type="button" className="btn tiny" onClick={() => onStartSection(lv.id, i)}>
                      {s.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="card" data-testid="trophy-case">
        <h2>Bouquet trophy case</h2>
        <p className="muted">Finish a level's full exam to unlock its bouquet. Tap an unlocked bouquet to replay the celebration.</p>
        <div className="trophy-grid">
          {LEVELS.map((lv) => {
            const open = progress.levels[lv.id].bouquet;
            return (
              <button
                key={lv.id}
                type="button"
                className={"trophy" + (open ? " open" : "")}
                data-testid={"trophy-" + lv.id}
                disabled={!open}
                onClick={() => onReplay(lv.id)}
              >
                <Bouquet level={lv.id} locked={!open} size={110} />
                <span>{open ? lv.name : "Locked"}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="block">
        <h2>Choose a look</h2>
        <p className="muted">Four ways to read the same exam. Pick whichever stays comfortable for a few hours. Your choice is saved on this device.</p>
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

      <section className="card">
        <h2>Before you begin</h2>
        <p>
          Each level is a four-section rehearsal in TEAS 7 order: Reading, Mathematics, Science, then English and Language Usage. A short optional break still comes after Math. The classic 170-question exam remains available below.
        </p>
        <label className="toggle">
          <input type="checkbox" checked={practice} onChange={(e) => onPractice(e.target.checked)} />
          <span className="switch" aria-hidden="true" />
          <span>Practice / gamified mode: no timers, explanations after each question, live streak and XP</span>
        </label>
        <DataTable
          columns={["Level exam", "Questions", "Time"]}
          rows={LEVELS.map((lv) => ["Level " + lv.id + " · " + lv.name, String(lv.total), lv.secs.reduce((n, s) => n + s.min, 0) + " min"])}
        />
        <div className="coach">
          <p className="coach-title">Three habits that protect a score</p>
          <ul className="tips">
            <li>Put an answer on every item. A blank and a wrong answer both earn zero, so a best guess still helps.</li>
            <li>Flag anything that stalls you and keep moving. You can go back while that section is still open.</li>
            <li>Use practice mode when you want the explanation immediately. Use the timed exam when you want the real clocks.</li>
          </ul>
        </div>
        <aside className="callout">
          <strong>Unofficial practice test.</strong> All questions are original and are not ATI material. Scores and the preparedness level are estimates for study purposes only.
        </aside>
      </section>

      <section className="card">
        <h2>Classic full exam</h2>
        <p>
          The original 170-question rehearsal is still here: Reading 45 / 55 min, Mathematics 38 / 57, Science 50 / 60, English 37 / 37, plus a 10-minute break after Math.
        </p>
        <div className="actions">
          <button type="button" className="btn" onClick={onStartClassic}>
            {practice ? "Begin classic practice" : "Begin classic timed exam"}
          </button>
        </div>
      </section>
    </div>
  );
}
