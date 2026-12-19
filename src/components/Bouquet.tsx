import { useId } from "react";
import type { LevelId } from "../exam/levels";

function Petal({ x, y, rx, ry, rot, fill, stroke }: { x: number; y: number; rx: number; ry: number; rot: number; fill: string; stroke?: string }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} stroke={stroke} strokeWidth={stroke ? 0.7 : 0} transform={`rotate(${rot} ${x} ${y})`} />;
}

function Daisy({ x, y, s = 1, petal = "#fffdf6", center = "#f0c14a" }: { x: number; y: number; s?: number; petal?: string; center?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 14 }, (_, i) => (
        <Petal key={i} x={0} y={-13} rx={4.6} ry={12} rot={i * (360 / 14)} fill={petal} stroke="#e4c98a" />
      ))}
      <circle r="7" fill={center} />
      <circle r="2.8" fill="#e09a2a" />
    </g>
  );
}

function Tulip({ x, y, s = 1, fill = "#e45b78" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 22 C-18 12 -20 -10 -9 -24 C-4 -12 0 -9 0 -9 C0 -9 4 -12 9 -24 C20 -10 18 12 0 22Z" fill={fill} />
      <path d="M0 20 C-7 8 -6 -10 0 -20 C6 -10 7 8 0 20Z" fill="#f7b7c6" opacity="0.9" />
    </g>
  );
}

function Lavender({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 34 C0 12 0 -8 0 -28" stroke="#6a8f62" strokeWidth="1.8" fill="none" />
      {[-24, -17, -10, -3, 4, 11].map((yy, i) => (
        <g key={i}>
          <ellipse cx={-3.6} cy={yy} rx="2.7" ry="3.8" fill="#8b74c9" />
          <ellipse cx={3.6} cy={yy + 2.2} rx="2.7" ry="3.8" fill="#b39ae0" />
        </g>
      ))}
    </g>
  );
}

function Buttercup({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Petal key={i} x={0} y={-9} rx={6.2} ry={9} rot={i * 72} fill="#f2c53d" />
      ))}
      <circle r="3.8" fill="#e09a12" />
    </g>
  );
}

function Rose({ x, y, s = 1, fill = "#d94b6a", inner = "#f08aa0" }: { x: number; y: number; s?: number; fill?: string; inner?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <Petal key={i} x={0} y={-9} rx={7} ry={10} rot={i * 45} fill={fill} />
      ))}
      <circle r="11" fill={inner} />
      <path d="M-6 2 C-2 -8 8 -8 8 2 C4 9 -4 9 -6 2Z" fill={fill} />
      <circle r="4.2" fill="#b83254" />
    </g>
  );
}

function Peony({ x, y, s = 1, fill = "#f3a0b8" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 12 }, (_, i) => (
        <Petal key={i} x={0} y={-12} rx={8} ry={13} rot={i * 30} fill={fill} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Petal key={"i" + i} x={0} y={-7} rx={5.5} ry={9} rot={i * 45} fill="#f8c4d2" />
      ))}
      <circle r="5.5" fill="#f0d36a" />
    </g>
  );
}

function Ranunculus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 16 }, (_, i) => (
        <Petal key={i} x={0} y={-9} rx={4.8} ry={9.5} rot={i * 22.5} fill={i % 2 ? "#f6b26b" : "#f4c27a"} />
      ))}
      <circle r="4.2" fill="#e0893a" />
    </g>
  );
}

function Lily({ x, y, s = 1, fill = "#f7f1ff" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 6 }, (_, i) => (
        <Petal key={i} x={0} y={-14} rx={5.5} ry={15} rot={i * 60} fill={fill} stroke="#e0c98a" />
      ))}
      <circle r="3.4" fill="#e8c14a" />
    </g>
  );
}

function Orchid({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-12" cy="-2" rx="9" ry="5.5" fill="#d9b3f0" transform="rotate(-30 -12 -2)" />
      <ellipse cx="12" cy="-2" rx="9" ry="5.5" fill="#d9b3f0" transform="rotate(30 12 -2)" />
      <ellipse cx="0" cy="-12" rx="7" ry="9" fill="#c48be0" />
      <ellipse cx="0" cy="7" rx="8" ry="7" fill="#f0d4ff" />
      <circle r="2.6" fill="#f0c14a" />
    </g>
  );
}

function Hydrangea({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const dots = [
    [-10, -7],
    [0, -10],
    [10, -6],
    [-12, 2],
    [-3, 1],
    [7, 3],
    [-6, 10],
    [5, 11],
    [0, 4],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {dots.map(([dx, dy], i) => (
        <g key={i} transform={`translate(${dx} ${dy})`}>
          <circle r="5.6" fill={i % 2 ? "#9eb7f0" : "#c3d0f7"} />
          <circle r="1.7" fill="#f4efe2" />
        </g>
      ))}
    </g>
  );
}

function Leaf({ x, y, rot, fill = "#5f8f62", s = 1 }: { x: number; y: number; rot: number; fill?: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C10 -12 22 -10 28 0 C22 10 10 12 0 0Z" fill={fill} />
      <path d="M3 0 C12 -2 20 -1 25 0" stroke="#3f6b45" strokeWidth="0.8" fill="none" />
    </g>
  );
}

function BabyBreath({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[
        [0, 0],
        [7, -5],
        [-6, -6],
        [4, 7],
        [-8, 5],
        [9, 4],
        [-2, -11],
        [11, -2],
      ].map(([dx, dy], i) => (
        <circle key={i} cx={dx} cy={dy} r="2.3" fill="#fff8e8" stroke="#d9c49a" strokeWidth="0.6" />
      ))}
    </g>
  );
}

function Eucalyptus({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M0 0 C0 -20 0 -42 0 -62" stroke="#6f8f78" strokeWidth="1.5" fill="none" />
      {[-10, -22, -34, -46, -58].map((yy, i) => (
        <ellipse key={i} cx={i % 2 ? 7 : -7} cy={yy} rx="7" ry="3.8" fill="#8eae90" transform={`rotate(${i % 2 ? 25 : -25} ${i % 2 ? 7 : -7} ${yy})`} />
      ))}
    </g>
  );
}

function Stems({ n, color = "#4f7a52" }: { n: number; color?: string }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = 100 + (i - (n - 1) / 2) * 6;
        return <path key={i} d={`M${x} 172 C${x} 142 ${100 + (i - n / 2) * 3} 118 100 104`} stroke={color} strokeWidth="2.4" fill="none" />;
      })}
    </g>
  );
}

function Ribbon({ y, color }: { y: number; color: string }) {
  return (
    <g>
      <path d={`M74 ${y} C88 ${y + 10} 112 ${y + 10} 126 ${y}`} stroke={color} strokeWidth="8" fill="none" strokeLinecap="round" />
      <ellipse cx="88" cy={y + 2} rx="12" ry="7" fill={color} />
      <ellipse cx="112" cy={y + 2} rx="12" ry="7" fill={color} />
      <circle cx="100" cy={y + 3} r="3.8" fill="#fff6ea" />
      <path d={`M96 ${y + 8} L90 ${y + 28}`} stroke={color} strokeWidth="4" />
      <path d={`M104 ${y + 8} L112 ${y + 28}`} stroke={color} strokeWidth="4" />
    </g>
  );
}

function Wrap({ kind }: { kind: "paper" | "silk" | "gold" | "royal" }) {
  if (kind === "paper") {
    return (
      <g>
        <path d="M62 146 L100 204 L138 146 Z" fill="#f3e2c8" stroke="#d7c09a" />
        <path d="M72 152 L100 196 L128 152 Z" fill="#f8ecda" />
      </g>
    );
  }
  if (kind === "silk") {
    return (
      <g>
        <path d="M56 142 L100 208 L144 142 Z" fill="#f7d7e2" />
        <path d="M68 148 L100 198 L132 148 Z" fill="#fbe7ee" />
      </g>
    );
  }
  if (kind === "gold") {
    return (
      <g>
        <path d="M50 138 L100 212 L150 138 Z" fill="#f0d48a" />
        <path d="M64 146 L100 202 L136 146 Z" fill="#f7e3b0" />
        <path d="M82 148 L100 194 L118 148" stroke="#c9a227" strokeWidth="1.6" fill="none" />
      </g>
    );
  }
  return (
    <g>
      <path d="M42 130 L100 216 L158 130 Z" fill="#6b2d5b" />
      <path d="M56 138 L100 206 L144 138 Z" fill="#8a3d74" />
      <path d="M74 146 L100 196 L126 146" stroke="#f0d48a" strokeWidth="1.8" fill="none" />
      <path d="M64 156 Q100 172 136 156" stroke="#f0d48a" strokeWidth="1.3" fill="none" />
    </g>
  );
}

function Crown() {
  return (
    <g transform="translate(100 26)">
      <path d="M-26 12 L-18 -10 L-7 5 L0 -14 L7 5 L18 -10 L26 12 Z" fill="#f0d48a" stroke="#c9a227" />
      <circle cx="-18" cy="-10" r="2.4" fill="#fff4c8" />
      <circle cx="0" cy="-14" r="2.6" fill="#fff4c8" />
      <circle cx="18" cy="-10" r="2.4" fill="#fff4c8" />
    </g>
  );
}

function Butterfly({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-6" cy="0" rx="6" ry="4" fill={fill} />
      <ellipse cx="6" cy="0" rx="6" ry="4" fill={fill} />
      <rect x="-0.8" y="-5" width="1.6" height="10" rx="0.8" fill="#5a4632" />
    </g>
  );
}

export function Bouquet({ level, locked = false, size = 220 }: { level: LevelId; locked?: boolean; size?: number }) {
  const glowId = "glow-" + useId().replace(/:/g, "");
  return (
    <svg
      className={"bouquet bouquet-" + level + (locked ? " locked" : "")}
      viewBox="0 0 200 230"
      width={size}
      height={size * 1.15}
      role="img"
      aria-label={locked ? `Locked bouquet for level ${level}` : `Level ${level} bouquet`}
      data-testid={"bouquet-" + level}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#fff6d8" stopOpacity={level >= 4 ? 0.95 : 0.4} />
          <stop offset="100%" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {level >= 3 ? <circle cx="100" cy="96" r="84" fill={`url(#${glowId})`} /> : null}
      {level === 1 ? (
        <g>
          <Stems n={7} />
          <Leaf x={70} y={132} rot={-42} s={1.05} />
          <Leaf x={122} y={134} rot={32} s={1.05} />
          <BabyBreath x={62} y={78} />
          <BabyBreath x={136} y={74} />
          <BabyBreath x={100} y={58} s={0.9} />
          <Daisy x={74} y={96} s={0.95} petal="#fff1c9" />
          <Daisy x={100} y={78} s={1.2} petal="#ffe7a8" />
          <Daisy x={126} y={98} s={1} petal="#fff4d2" />
          <Daisy x={88} y={112} s={0.78} petal="#ffe9b8" center="#f2c14e" />
          <Daisy x={114} y={114} s={0.74} petal="#fff6dc" />
          <Wrap kind="paper" />
          <Ribbon y={150} color="#f2b6c6" />
        </g>
      ) : null}
      {level === 2 ? (
        <g>
          <Stems n={9} />
          <Leaf x={62} y={130} rot={-50} s={1.1} />
          <Leaf x={132} y={128} rot={38} s={1.1} />
          <Lavender x={60} y={84} s={1.05} />
          <Lavender x={140} y={82} />
          <Tulip x={80} y={78} fill="#e45b78" s={1.05} />
          <Tulip x={120} y={76} fill="#f0a14a" s={1.05} />
          <Tulip x={100} y={60} s={1.2} fill="#d94b86" />
          <Buttercup x={74} y={112} s={1.05} />
          <Buttercup x={126} y={114} s={1.05} />
          <Buttercup x={100} y={108} s={0.9} />
          <Wrap kind="paper" />
          <Ribbon y={148} color="#e07a8a" />
        </g>
      ) : null}
      {level === 3 ? (
        <g>
          <Stems n={10} color="#4a7350" />
          <Eucalyptus x={54} y={132} rot={-20} />
          <Eucalyptus x={146} y={132} rot={20} />
          <Leaf x={68} y={122} rot={-42} fill="#6f9a72" s={1.1} />
          <Leaf x={130} y={120} rot={34} fill="#6f9a72" s={1.1} />
          <Rose x={72} y={98} s={1.05} />
          <Rose x={128} y={96} s={1} fill="#c93d62" inner="#e87890" />
          <Peony x={100} y={68} s={1.28} />
          <Peony x={86} y={104} s={0.85} fill="#f0b0c4" />
          <Ranunculus x={78} y={122} />
          <Ranunculus x={122} y={124} />
          <Ranunculus x={114} y={112} s={0.85} />
          <Wrap kind="silk" />
          <Ribbon y={146} color="#c45d7a" />
        </g>
      ) : null}
      {level === 4 ? (
        <g>
          <Stems n={11} color="#8a7030" />
          <Leaf x={56} y={124} rot={-52} fill="#c9a227" s={1.15} />
          <Leaf x={142} y={122} rot={42} fill="#d4b44a" s={1.15} />
          <Hydrangea x={62} y={100} s={1.05} />
          <Hydrangea x={138} y={98} />
          <Orchid x={80} y={66} s={1.05} />
          <Orchid x={122} y={64} />
          <Lily x={100} y={52} s={1.15} fill="#fff8ea" />
          <Rose x={74} y={116} s={0.95} fill="#b83254" inner="#e07088" />
          <Rose x={126} y={118} s={0.95} />
          <Peony x={100} y={92} s={1.1} fill="#f0b0c4" />
          <Lily x={88} y={128} s={0.7} fill="#fff4dc" />
          <Lily x={114} y={130} s={0.7} fill="#f7f1ff" />
          <Wrap kind="gold" />
          <Ribbon y={144} color="#c9a227" />
        </g>
      ) : null}
      {level === 5 ? (
        <g>
          <Crown />
          <Stems n={13} color="#8a7030" />
          <Eucalyptus x={46} y={136} rot={-26} />
          <Eucalyptus x={154} y={136} rot={26} />
          <Leaf x={52} y={120} rot={-58} fill="#d4b44a" s={1.2} />
          <Leaf x={146} y={118} rot={46} fill="#e0c15a" s={1.2} />
          <Hydrangea x={56} y={96} s={1.05} />
          <Hydrangea x={144} y={94} />
          <Lily x={74} y={58} fill="#fff7ea" s={1.05} />
          <Lily x={126} y={56} s={1} fill="#f7f1ff" />
          <Orchid x={100} y={46} s={1.15} />
          <Peony x={82} y={86} s={1.15} />
          <Peony x={118} y={84} s={1.1} fill="#f3a8c0" />
          <Rose x={66} y={118} s={1} fill="#b83254" inner="#e07088" />
          <Rose x={134} y={120} s={1} />
          <Rose x={100} y={112} s={1.18} fill="#9e2748" inner="#d45a74" />
          <Ranunculus x={86} y={132} s={0.9} />
          <Ranunculus x={116} y={134} s={0.9} />
          <Butterfly x={40} y={54} fill="#f0d48a" />
          <Butterfly x={160} y={66} fill="#f3a0b8" />
          <Butterfly x={168} y={108} fill="#d9b3f0" />
          <Butterfly x={34} y={100} fill="#f7d7e2" />
          <Wrap kind="royal" />
          <Ribbon y={142} color="#f0d48a" />
        </g>
      ) : null}
    </svg>
  );
}
