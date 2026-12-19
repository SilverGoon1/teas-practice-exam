import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Bouquet } from "./Bouquet";
import { TrailScene } from "./TrailScene";
import { VoucherShop } from "./VoucherShop";
import { CELEBRATIONS } from "../exam/celebrate";
import { LEVELS, type LevelId } from "../exam/levels";
import {
  completedCount,
  currentLevelId,
  isLevelUnlocked,
  starText,
  unlockedRewardIds,
  type Progress,
  type RedeemedVoucher,
  type VoucherId,
} from "../exam/progress";
import { THEMES, useTheme } from "../theme";

type NodeState = "completed" | "current" | "locked";

export type ResumeInfo = { track: "classic" | "level"; level: LevelId } | null;

function nodeState(progress: Progress, id: LevelId, current: LevelId): NodeState {
  if (progress.levels[id].completed) return "completed";
  if (id === current && isLevelUnlocked(progress, id)) return "current";
  return "locked";
}

function curveThrough(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const mid = (a.y + b.y) / 2;
    d += ` C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${b.y}`;
  }
  return d;
}

function LockIcon() {
  return (
    <svg className="lock-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Home({
  progress,
  practice,
  resume,
  onPractice,
  onStartLevel,
  onStartSection,
  onStartClassic,
  onReplay,
  onResume,
  onRedeem,
  onReset,
}: {
  progress: Progress;
  practice: boolean;
  resume: ResumeInfo;
  onPractice: (v: boolean) => void;
  onStartLevel: (level: LevelId) => void;
  onStartSection: (level: LevelId, sec: number) => void;
  onStartClassic: () => void;
  onReplay: (level: LevelId) => void;
  onResume: () => void;
  onRedeem: (id: VoucherId) => RedeemedVoucher | null;
  onReset: () => void;
}) {
  const { theme, setTheme } = useTheme();
  const current = currentLevelId(progress);
  const done = completedCount(progress);
  const rewards = unlockedRewardIds(progress);
  const currentDef = LEVELS[current - 1];
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [picked, setPicked] = useState<LevelId | null>(null);
  const settingsId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [pathBox, setPathBox] = useState({ w: 0, h: 0, d: "" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setRewardsOpen(false);
        setShopOpen(false);
        setPicked(null);
        setResetOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setSettingsOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [settingsOpen]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const box = stage.getBoundingClientRect();
      const points = [...stage.querySelectorAll<HTMLElement>(".path-node")].map((node) => {
        const r = node.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      setPathBox({ w: box.width, h: box.height, d: curveThrough(points) });
    };
    measure();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [progress, resume]);

  const ctaLabel = resume
    ? resume.track === "classic"
      ? "Resume classic exam"
      : "Resume Level " + resume.level
    : done === 5
      ? "Replay Level 5"
      : "Start Level " + current;

  const startCurrent = () => {
    if (resume) onResume();
    else onStartLevel(current);
  };

  const onNode = (id: LevelId) => {
    const state = nodeState(progress, id, current);
    if (state === "locked") return;
    if (state === "current") {
      if (resume && resume.track === "level" && resume.level === id) onResume();
      else onStartLevel(id);
      return;
    }
    setPicked(id);
  };

  return (
    <div className="start-shell" data-testid="start-screen">
      <TrailScene />
      <header className="start-top">
        <div className="start-brand">
          <h1>ATI TEAS 7</h1>
          <p className="start-progress-label" data-testid="level-progress">
            Level {done === 5 ? 5 : current} of 5
          </p>
        </div>
        <div className="stat-pills" data-testid="progress-hud">
          <span className="stat-pill" data-testid="home-xp">
            {progress.xp} XP
          </span>
          <span className="stat-pill streak-pill" data-testid="home-streak">
            Streak {progress.streak}
          </span>
          {rewards.length > 0 ? (
            <button type="button" className="stat-pill rewards-pill" data-testid="rewards-btn" onClick={() => setRewardsOpen(true)}>
              Rewards ({rewards.length})
            </button>
          ) : null}
        </div>
        <div className="top-actions">
          <button
            type="button"
            className="points-badge"
            data-testid="points-btn"
            aria-label={"Point status and vouchers, " + progress.points + " points"}
            onClick={() => {
              setSettingsOpen(false);
              setShopOpen(true);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 7.6v8.8M9.4 9.4c.6-.8 1.5-1.2 2.6-1.2 1.6 0 2.6.8 2.6 2 0 2.6-5.2 1.4-5.2 4 0 1.2 1.1 2 2.7 2 1.1 0 2-.4 2.6-1.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <span>{progress.points}</span>
          </button>
          <div className="settings-wrap" ref={menuRef}>
            <button
              type="button"
              className="icon-btn"
              data-testid="settings-btn"
              aria-expanded={settingsOpen}
              aria-controls={settingsId}
              aria-label="Settings"
              onClick={() => setSettingsOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="3" fill="currentColor" />
                <path
                  d="M12 3.5v2.2M12 18.3v2.2M4.9 6.5l1.6 1.6M17.5 15.9l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.9 17.5l1.6-1.6M17.5 8.1l1.6-1.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            {settingsOpen ? (
              <div className="settings-pop" id={settingsId} role="dialog" aria-label="Settings" data-testid="settings-menu">
                <p className="settings-kicker">Look</p>
                <div className="theme-row" role="radiogroup" aria-label="Appearance">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={theme === t.id}
                      className="theme-chip"
                      onClick={() => setTheme(t.id)}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
                <label className="toggle compact-toggle">
                  <input type="checkbox" checked={practice} onChange={(e) => onPractice(e.target.checked)} />
                  <span className="switch" aria-hidden="true" />
                  <span>{practice ? "Practice mode" : "Timed exam mode"}</span>
                </label>
                <p className="settings-kicker">Section practice · Level {current}</p>
                <div className="section-picks">
                  {currentDef.secs.map((s, i) => (
                    <button
                      key={s.name}
                      type="button"
                      className="btn tiny"
                      onClick={() => {
                        setSettingsOpen(false);
                        onStartSection(current, i);
                      }}
                    >
                      {s.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn"
                  data-testid="classic-exam-btn"
                  onClick={() => {
                    setSettingsOpen(false);
                    onStartClassic();
                  }}
                >
                  Classic 170-question exam
                </button>
                <button
                  type="button"
                  className="btn"
                  data-testid="reset-progress-btn"
                  onClick={() => {
                    setSettingsOpen(false);
                    setResetOpen(true);
                  }}
                >
                  Reset Progress
                </button>
                <p className="settings-note">Unofficial practice. Not affiliated with ATI.</p>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="path-meter" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={done} aria-label="Levels completed">
        <span style={{ width: (done / 5) * 100 + "%" }} />
      </div>

      <div className="path-stage" data-testid="level-selector" ref={stageRef}>
        <svg className="path-curve" viewBox={`0 0 ${Math.max(pathBox.w, 1)} ${Math.max(pathBox.h, 1)}`} aria-hidden="true">
          <path d={pathBox.d} />
        </svg>
        <ol className="path-list">
          {LEVELS.map((lv, i) => {
            const state = nodeState(progress, lv.id, current);
            const rec = progress.levels[lv.id];
            const unlocked = isLevelUnlocked(progress, lv.id);
            const showResume = !!resume && resume.track === "level" && resume.level === lv.id;
            return (
              <li key={lv.id} className={"path-step slot-" + i}>
                <div className="node-wrap">
                  {state === "current" || showResume ? (
                    <span className="start-callout" data-testid="start-callout">
                      {showResume ? "RESUME" : "START"}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className={"path-node " + state}
                    data-testid={"level-card-" + lv.id}
                    data-state={state}
                    disabled={!unlocked}
                    aria-label={
                      state === "locked"
                        ? "Level " + lv.id + " locked"
                        : state === "completed"
                          ? "Level " + lv.id + " completed, " + rec.bestPct.toFixed(0) + " percent best"
                          : "Level " + lv.id + " " + lv.name + ", current"
                    }
                    onClick={() => onNode(lv.id)}
                  >
                    {state === "locked" ? <LockIcon /> : null}
                    {state === "completed" ? <span className="node-check">✓</span> : null}
                    {state === "current" ? <span className="node-num">{lv.id}</span> : null}
                    {state === "locked" ? <span className="node-lv">Lv {lv.id}</span> : null}
                  </button>
                </div>
                {state === "completed" ? (
                  <div className="node-meta">
                    <span>Lv {lv.id}</span>
                    <span aria-label={rec.stars + " stars"}>{starText(rec.stars)}</span>
                    <span>{rec.bestPct.toFixed(0)}%</span>
                    {rec.bouquet ? (
                      <button type="button" className="reward-chip" data-testid={"reward-node-" + lv.id} onClick={() => onReplay(lv.id)}>
                        Reward
                      </button>
                    ) : null}
                  </div>
                ) : state === "current" ? (
                  <div className="node-meta current-meta">
                    <strong>{lv.name}</strong>
                    <span>{lv.badge}</span>
                  </div>
                ) : (
                  <div className="node-meta locked-meta">Locked</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <footer className="start-dock">
        <p className="start-hint">
          {resume
            ? "Your last attempt is saved. Jump back in."
            : done === 5
              ? "All five levels complete. Replay any finished node."
              : "Finish Level " + current + " to unlock the next step."}
        </p>
        <button type="button" className="btn primary start-cta" data-testid="start-cta" onClick={startCurrent}>
          {ctaLabel}
        </button>
      </footer>

      {picked ? (
        <div className="sheet-scrim" role="presentation" onClick={() => setPicked(null)}>
          <div className="node-sheet" role="dialog" aria-label={"Level " + picked} data-testid="completed-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>
              Level {picked} · {LEVELS[picked - 1].name}
            </h2>
            <p className="muted">
              Best {progress.levels[picked].bestPct.toFixed(1)}% · {starText(progress.levels[picked].stars)}
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const id = picked;
                  setPicked(null);
                  onStartLevel(id);
                }}
              >
                Replay level
              </button>
              {progress.levels[picked].bouquet ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const id = picked;
                    setPicked(null);
                    onReplay(id);
                  }}
                >
                  Open reward
                </button>
              ) : null}
              <button type="button" className="btn" onClick={() => setPicked(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {resetOpen ? (
        <div className="sheet-scrim" role="presentation" onClick={() => setResetOpen(false)}>
          <div className="node-sheet" role="dialog" aria-modal="true" aria-labelledby="reset-title" data-testid="reset-confirm" onClick={(e) => e.stopPropagation()}>
            <h2 id="reset-title">Reset progress?</h2>
            <p>This clears XP, streaks, level scores, points, vouchers, and unlocked rewards on this device.</p>
            <div className="actions">
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setResetOpen(false);
                  onReset();
                }}
              >
                Reset everything
              </button>
              <button type="button" className="btn" onClick={() => setResetOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {shopOpen ? <VoucherShop progress={progress} onRedeem={onRedeem} onClose={() => setShopOpen(false)} /> : null}

      {rewardsOpen ? (
        <div className="sheet-scrim" role="presentation" onClick={() => setRewardsOpen(false)}>
          <div
            className="rewards-sheet"
            role="dialog"
            aria-label="Unlocked rewards"
            data-testid="rewards-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Unlocked rewards</h2>
            <p className="muted">Only bouquets you have already earned are shown.</p>
            <div className="rewards-grid">
              {rewards.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="reward-card"
                  data-testid={"reward-card-" + id}
                  onClick={() => {
                    setRewardsOpen(false);
                    onReplay(id);
                  }}
                >
                  <Bouquet level={id} size={88} />
                  <span>{CELEBRATIONS[id].bouquetName}</span>
                </button>
              ))}
            </div>
            <button type="button" className="btn" onClick={() => setRewardsOpen(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
