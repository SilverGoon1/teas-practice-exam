export function TrailScene() {
  return (
    <div className="trail-scene" data-testid="trail-scene" aria-hidden="true">
      <div className="trail-sky" />
      <div className="trail-sun" />
      <div className="trail-clouds">
        <span className="trail-cloud c1" />
        <span className="trail-cloud c2" />
        <span className="trail-cloud c3" />
      </div>
      <svg className="trail-hills" viewBox="0 0 800 720" preserveAspectRatio="none">
        <defs>
          <linearGradient id="scene-hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--scene-hill-far)" />
            <stop offset="100%" stopColor="var(--scene-hill-mid)" />
          </linearGradient>
          <linearGradient id="scene-hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--scene-hill-near)" />
            <stop offset="100%" stopColor="var(--scene-meadow)" />
          </linearGradient>
        </defs>
        <path d="M0 168 C90 92 210 188 340 128 C490 62 620 176 800 108 L800 720 L0 720 Z" fill="url(#scene-hill-far)" />
        <path d="M0 250 C140 190 250 300 390 235 C540 168 650 280 800 220 L800 720 L0 720 Z" fill="var(--scene-hill-mid)" />
        <path d="M0 390 C160 320 280 450 430 370 C590 286 680 420 800 350 L800 720 L0 720 Z" fill="url(#scene-hill-near)" />
        <path d="M0 540 C180 490 320 600 500 530 C640 478 730 560 800 520 L800 720 L0 720 Z" fill="var(--scene-meadow)" />
      </svg>
      <div className="trail-flora">
        {[
          ["6%", "18%", "a"],
          ["14%", "28%", "b"],
          ["24%", "16%", "d"],
          ["38%", "24%", "b"],
          ["52%", "18%", "a"],
          ["67%", "27%", "d"],
          ["79%", "17%", "b"],
          ["91%", "26%", "a"],
          ["8%", "40%", "d"],
          ["31%", "38%", "a"],
          ["58%", "36%", "b"],
          ["86%", "41%", "d"],
          ["18%", "48%", "b"],
          ["73%", "47%", "a"],
        ].map(([left, bottom, tone]) => (
          <span key={left + bottom} className={"trail-bloom tone-" + tone} style={{ left, bottom }} />
        ))}
        {["10%", "21%", "35%", "49%", "64%", "77%", "90%"].map((left, i) => (
          <span key={left} className="trail-grass" style={{ left, bottom: 16 + (i % 3) * 7 + "%" }} />
        ))}
      </div>
    </div>
  );
}
