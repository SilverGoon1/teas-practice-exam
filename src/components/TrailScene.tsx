function MeadowBloom({ x, y, s = 1, petal, center }: { x: number; y: number; s?: number; petal: string; center: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 10 C0 4 0 -2 0 -8" stroke="var(--scene-stem)" strokeWidth="1.4" fill="none" />
      {[0, 72, 144, 216, 288].map((rot) => (
        <ellipse key={rot} cx="0" cy="-11" rx="3.1" ry="5.2" fill={petal} transform={`rotate(${rot})`} />
      ))}
      <circle r="2.4" fill={center} />
    </g>
  );
}

function GrassTuft({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="var(--scene-grass)" strokeWidth="1.5" strokeLinecap="round">
      <path d="M0 8 C-2 2 -6 -4 -8 -10" />
      <path d="M0 8 C0 1 1 -6 0 -12" />
      <path d="M0 8 C3 2 7 -3 10 -9" />
    </g>
  );
}

export function TrailScene() {
  return (
    <div className="trail-scene" data-testid="trail-scene" aria-hidden="true">
      <svg className="trail-scene-svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--scene-sky-top)" />
            <stop offset="38%" stopColor="var(--scene-sky-mid)" />
            <stop offset="68%" stopColor="var(--scene-sky-low)" />
            <stop offset="100%" stopColor="var(--scene-horizon)" />
          </linearGradient>
          <radialGradient id="scene-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--scene-sun-core)" stopOpacity="0.95" />
            <stop offset="42%" stopColor="var(--scene-sun)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--scene-sun)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="scene-hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--scene-hill-far)" />
            <stop offset="100%" stopColor="var(--scene-hill-mid)" />
          </linearGradient>
          <linearGradient id="scene-hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--scene-hill-near)" />
            <stop offset="100%" stopColor="var(--scene-meadow)" />
          </linearGradient>
          <linearGradient id="scene-trail" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="var(--scene-trail)" />
            <stop offset="100%" stopColor="var(--scene-trail-far)" />
          </linearGradient>
        </defs>

        <rect width="800" height="1200" fill="url(#scene-sky)" />
        <circle cx="612" cy="168" r="168" fill="url(#scene-sun-glow)" />
        <circle cx="612" cy="168" r="46" fill="var(--scene-sun-core)" />
        <circle cx="612" cy="168" r="58" fill="none" stroke="var(--scene-sun)" strokeWidth="6" opacity="0.45" />

        <g className="trail-clouds">
          <g className="trail-cloud c1" fill="var(--scene-cloud)" opacity="0.78">
            <ellipse cx="150" cy="150" rx="78" ry="24" />
            <ellipse cx="196" cy="140" rx="52" ry="22" />
            <ellipse cx="112" cy="142" rx="40" ry="18" />
          </g>
          <g className="trail-cloud c2" fill="var(--scene-cloud)" opacity="0.62">
            <ellipse cx="430" cy="96" rx="64" ry="18" />
            <ellipse cx="468" cy="88" rx="38" ry="16" />
            <ellipse cx="392" cy="90" rx="30" ry="13" />
          </g>
          <g className="trail-cloud c3" fill="var(--scene-cloud)" opacity="0.7">
            <ellipse cx="690" cy="250" rx="70" ry="20" />
            <ellipse cx="730" cy="242" rx="40" ry="16" />
          </g>
        </g>

        <path d="M0 430 C120 390 210 470 340 430 C470 390 560 450 800 400 L800 1200 L0 1200 Z" fill="url(#scene-hill-far)" />
        <path d="M0 560 C140 500 250 610 390 545 C540 478 650 590 800 530 L800 1200 L0 1200 Z" fill="var(--scene-hill-mid)" />
        <path d="M0 760 C160 690 280 820 430 740 C590 656 680 790 800 720 L800 1200 L0 1200 Z" fill="url(#scene-hill-near)" />
        <path d="M0 980 C180 930 320 1040 500 970 C640 918 730 1000 800 960 L800 1200 L0 1200 Z" fill="var(--scene-meadow)" />

        <path
          d="M168 1120 C210 1040 120 980 250 910 C390 836 470 860 430 760 C390 664 560 640 520 540 C486 456 610 430 590 340 C574 268 640 230 612 188"
          fill="none"
          stroke="url(#scene-trail)"
          strokeWidth="54"
          strokeLinecap="round"
        />
        <path
          d="M168 1120 C210 1040 120 980 250 910 C390 836 470 860 430 760 C390 664 560 640 520 540 C486 456 610 430 590 340 C574 268 640 230 612 188"
          fill="none"
          stroke="var(--scene-trail-edge)"
          strokeWidth="62"
          strokeLinecap="round"
          opacity="0.28"
        />

        <GrassTuft x={70} y={1088} s={1.3} />
        <GrassTuft x={240} y={1110} s={1.1} />
        <GrassTuft x={520} y={1094} s={1.25} />
        <GrassTuft x={730} y={1070} s={1.15} />
        <GrassTuft x={90} y={900} />
        <GrassTuft x={680} y={860} s={1.2} />
        <GrassTuft x={140} y={700} s={0.95} />
        <GrassTuft x={700} y={620} />
        <GrassTuft x={80} y={540} s={0.9} />
        <GrassTuft x={740} y={500} s={0.85} />

        <MeadowBloom x={58} y={1048} s={1.15} petal="var(--scene-bloom-a)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={118} y={1102} s={0.9} petal="var(--scene-bloom-b)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={300} y={1088} petal="var(--scene-bloom-d)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={612} y={1110} s={1.05} petal="var(--scene-bloom-a)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={748} y={1040} s={0.95} petal="var(--scene-bloom-b)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={42} y={860} s={0.85} petal="var(--scene-bloom-d)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={756} y={800} s={1.1} petal="var(--scene-bloom-a)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={64} y={640} s={0.8} petal="var(--scene-bloom-b)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={742} y={560} s={0.9} petal="var(--scene-bloom-d)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={96} y={500} s={0.75} petal="var(--scene-bloom-a)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={710} y={430} s={0.7} petal="var(--scene-bloom-b)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={188} y={980} s={0.8} petal="var(--scene-bloom-b)" center="var(--scene-bloom-c)" />
        <MeadowBloom x={470} y={1020} s={0.85} petal="var(--scene-bloom-d)" center="var(--scene-bloom-c)" />
      </svg>
    </div>
  );
}
