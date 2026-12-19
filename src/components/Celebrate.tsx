import { useEffect } from "react";
import { Bouquet } from "./Bouquet";
import { celebrationFor } from "../exam/celebrate";
import type { LevelId } from "../exam/levels";

export function Celebrate({
  level,
  points,
  pointsEarned,
  onClose,
  replay = false,
}: {
  level: LevelId;
  points: number;
  pointsEarned: number;
  onClose: () => void;
  replay?: boolean;
}) {
  const c = celebrationFor(level);
  const petals = level === 1 ? 8 : level === 2 ? 14 : level === 3 ? 20 : level === 4 ? 28 : 40;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className={"celebrate-scrim lv" + level} role="presentation" onClick={onClose}>
      <div
        className={"celebrate-card lv" + level}
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebrate-title"
        data-testid="celebrate-modal"
        data-level={level}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="celebrate-fx" aria-hidden="true">
          {Array.from({ length: petals }, (_, i) => (
            <span key={i} className={"petal p" + (i % 5)} style={{ left: `${(i * 17) % 100}%`, animationDelay: `${(i % 8) * 0.18}s` }} />
          ))}
          {level >= 2
            ? Array.from({ length: level * 4 }, (_, i) => <span key={"s" + i} className="spark" style={{ left: `${(i * 23) % 100}%`, top: `${(i * 13) % 80}%` }} />)
            : null}
          {level >= 5
            ? Array.from({ length: 18 }, (_, i) => <span key={"c" + i} className="confetti" style={{ left: `${(i * 11) % 100}%`, animationDelay: `${(i % 6) * 0.12}s` }} />)
            : null}
        </div>
        <div className="celebrate-body">
          {level >= 5 ? <div className="gm-badge">Grandmaster</div> : null}
          <p className="celebrate-kicker">{c.kicker}</p>
          <h2 id="celebrate-title">{c.title}</h2>
          {pointsEarned > 0 ? (
            <p className="points-burst" data-testid="celebrate-points">
              +{pointsEarned} pts
            </p>
          ) : (
            <p className="points-already" data-testid="celebrate-points">
              Already earned
            </p>
          )}
          <p className="points-total" data-testid="celebrate-balance">
            Balance {points} pts
          </p>
          <Bouquet level={level} size={level >= 4 ? 280 : 250} />
          <p className="bouquet-name">{c.bouquetName}</p>
          <p>{c.message}</p>
          <div className="actions celebrate-actions">
            <button type="button" className="btn primary" onClick={onClose}>
              {replay ? "Close bouquet" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
