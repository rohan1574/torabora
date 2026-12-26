import type { ClockVariant } from "@/data/products";

type ClockVisualProps = {
  variant: ClockVariant;
  dialColor: string;
  frameColor: string;
  handColor: string;
  className?: string;
};

const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

function DialTicks({ color, rOuter = 44, rInner = 38 }: { color: string; rOuter?: number; rInner?: number }) {
  return (
    <g>
      {ticks.map((deg) => (
        <line
          key={deg}
          x1="60"
          y1={60 - rOuter}
          x2="60"
          y2={60 - rInner}
          stroke={color}
          strokeWidth={deg % 90 === 0 ? 3 : 1.6}
          strokeLinecap="round"
          transform={`rotate(${deg} 60 60)`}
        />
      ))}
    </g>
  );
}

function Hands({ color, cx = 60, cy = 60, scale = 1 }: { color: string; cx?: number; cy?: number; scale?: number }) {
  return (
    <g strokeLinecap="round">
      <line x1={cx} y1={cy} x2={cx - 12 * scale} y2={cy - 18 * scale} stroke={color} strokeWidth={3.4 * scale} />
      <line x1={cx} y1={cy} x2={cx + 22 * scale} y2={cy - 14 * scale} stroke={color} strokeWidth={2.3 * scale} />
      <line x1={cx} y1={cy + 8 * scale} x2={cx - 8 * scale} y2={cy + 28 * scale} stroke="#b8860b" strokeWidth={1.1 * scale} opacity="0.9" />
      <circle cx={cx} cy={cy} r={3.2 * scale} fill={color} />
    </g>
  );
}

export function ClockVisual({ variant, dialColor, frameColor, handColor, className = "h-full w-full" }: ClockVisualProps) {
  if (variant === "wall-sunburst") {
    const rays = Array.from({ length: 24 }, (_, i) => i * 15);
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        {rays.map((deg, idx) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <line
              x1="60"
              y1="60"
              x2="60"
              y2={idx % 2 === 0 ? 5 : 15}
              stroke={frameColor}
              strokeWidth={idx % 2 === 0 ? 2 : 1.2}
              strokeLinecap="round"
            />
            {idx % 2 === 0 && <circle cx="60" cy="5" r="2.2" fill={handColor} />}
          </g>
        ))}
        <circle cx="60" cy="60" r="27" fill={frameColor} />
        <circle cx="60" cy="60" r="23" fill={dialColor} />
        <DialTicks color={handColor} rOuter={20} rInner={17} />
        <Hands color={handColor} scale={0.58} />
      </svg>
    );
  }

  if (variant === "wooden-square") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <rect x="14" y="14" width="92" height="92" rx="18" fill={frameColor} />
        <rect x="21" y="21" width="78" height="78" rx="13" fill={dialColor} />
        <DialTicks color={handColor} rOuter={32} rInner={27} />
        <Hands color={handColor} scale={0.85} />
      </svg>
    );
  }

  if (variant === "alarm-twin") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <circle cx="30" cy="28" r="14" fill={frameColor} />
        <circle cx="90" cy="28" r="14" fill={frameColor} />
        <line x1="60" y1="16" x2="60" y2="27" stroke={frameColor} strokeWidth="5" strokeLinecap="round" />
        <circle cx="60" cy="14" r="4" fill={frameColor} />
        <line x1="34" y1="98" x2="26" y2="110" stroke={frameColor} strokeWidth="5" strokeLinecap="round" />
        <line x1="86" y1="98" x2="94" y2="110" stroke={frameColor} strokeWidth="5" strokeLinecap="round" />
        <circle cx="60" cy="64" r="40" fill={frameColor} />
        <circle cx="60" cy="64" r="33" fill={dialColor} />
        <g transform="translate(0 4)">
          <DialTicks color={handColor} rOuter={29} rInner={24} />
          <Hands color={handColor} scale={0.78} />
        </g>
      </svg>
    );
  }

  if (variant === "alarm-modern") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <rect x="46" y="13" width="28" height="6" rx="3" fill={handColor} />
        <rect x="26" y="96" width="12" height="7" rx="3" fill={frameColor} />
        <rect x="82" y="96" width="12" height="7" rx="3" fill={frameColor} />
        <circle cx="60" cy="60" r="42" fill={frameColor} stroke={handColor} strokeWidth="2.5" />
        <circle cx="60" cy="60" r="36" fill={dialColor} />
        <DialTicks color={handColor} rOuter={31} rInner={26} />
        <Hands color={handColor} scale={0.82} />
      </svg>
    );
  }

  if (variant === "digital-led") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <rect x="8" y="32" width="104" height="56" rx="8" fill={frameColor} stroke="#334155" strokeWidth="2" />
        <rect x="13" y="37" width="94" height="46" rx="5" fill={dialColor} />
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fill={handColor}
          fontFamily="ui-monospace, monospace"
          fontSize="26"
          fontWeight="700"
          letterSpacing="1.5"
        >
          10:09
        </text>
        <text x="24" y="48" fill={handColor} opacity="0.7" fontSize="6" fontFamily="ui-sans-serif, sans-serif">
          28°C
        </text>
        <text x="96" y="48" textAnchor="end" fill={handColor} opacity="0.7" fontSize="6" fontFamily="ui-sans-serif, sans-serif">
          26 DEC
        </text>
      </svg>
    );
  }

  if (variant === "digital-desk") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <polygon points="18,90 102,90 96,97 24,97" fill={frameColor} opacity="0.7" />
        <rect x="14" y="36" width="92" height="54" rx="10" fill={frameColor} stroke={handColor} strokeWidth="1.5" strokeOpacity="0.45" />
        <rect x="19" y="41" width="82" height="44" rx="7" fill={dialColor} />
        <text
          x="60"
          y="71"
          textAnchor="middle"
          fill={handColor}
          fontFamily="ui-monospace, monospace"
          fontSize="24"
          fontWeight="700"
          letterSpacing="1"
        >
          08:30
        </text>
      </svg>
    );
  }

  if (variant === "vintage-pendulum") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <path d="M36 16 Q60 2 84 16 L88 106 Q60 116 32 106 Z" fill={frameColor} />
        <rect x="42" y="54" width="36" height="45" rx="4" fill="#1C140D" opacity="0.7" />
        <line x1="60" y1="54" x2="60" y2="85" stroke="#D4AF37" strokeWidth="2" />
        <circle cx="60" cy="87" r="7" fill="#D4AF37" />
        <circle cx="60" cy="36" r="21" fill="#C59B27" />
        <circle cx="60" cy="36" r="18" fill={dialColor} />
        <g transform="translate(0 -24)">
          <DialTicks color={handColor} rOuter={15} rInner={12.5} />
          <Hands color={handColor} scale={0.44} />
        </g>
      </svg>
    );
  }

  if (variant === "table-arch") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <rect x="20" y="96" width="80" height="8" rx="3" fill={frameColor} />
        <path d="M26 96 L26 56 A34 34 0 0 1 94 56 L94 96 Z" fill={frameColor} />
        <circle cx="60" cy="60" r="27" fill={dialColor} />
        <DialTicks color={handColor} rOuter={23} rInner={19} />
        <Hands color={handColor} scale={0.62} />
      </svg>
    );
  }

  if (variant === "islamic-azan") {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <rect x="16" y="16" width="88" height="88" rx="12" fill={frameColor} />
        <rect x="21" y="21" width="78" height="78" rx="8" fill={dialColor} />
        <path d="M40 38 Q60 22 80 38" fill="none" stroke={frameColor} strokeWidth="1.8" />
        <text
          x="60"
          y="60"
          textAnchor="middle"
          fill={handColor}
          fontFamily="ui-monospace, monospace"
          fontSize="20"
          fontWeight="700"
        >
          12:45
        </text>
        <g fill="#E5C76B" fontSize="6" fontFamily="ui-sans-serif, sans-serif" textAnchor="middle">
          <text x="37" y="76">FJR</text>
          <text x="60" y="76">ZHR</text>
          <text x="83" y="76">ASR</text>
          <text x="48" y="88">MGB</text>
          <text x="72" y="88">ISH</text>
        </g>
      </svg>
    );
  }

  if (variant === "wall-roman") {
    const romans = [
      { label: "XII", x: 60, y: 31 },
      { label: "III", x: 90, y: 63 },
      { label: "VI", x: 60, y: 95 },
      { label: "IX", x: 30, y: 63 },
    ];
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <circle cx="60" cy="60" r="49" fill={frameColor} />
        <circle cx="60" cy="60" r="43" fill={dialColor} />
        <circle cx="60" cy="60" r="39" fill="none" stroke={handColor} strokeWidth="0.8" opacity="0.5" />
        <DialTicks color={handColor} rOuter={39} rInner={35} />
        {romans.map((r) => (
          <text
            key={r.label}
            x={r.x}
            y={r.y}
            textAnchor="middle"
            fill={handColor}
            fontSize="8.5"
            fontFamily="Georgia, serif"
            fontWeight="700"
          >
            {r.label}
          </text>
        ))}
        <Hands color={handColor} scale={0.95} />
      </svg>
    );
  }

  // Default: wall-minimal / wooden-round
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="49" fill={frameColor} />
      <circle cx="60" cy="60" r="43" fill={dialColor} />
      <DialTicks color={handColor} rOuter={38} rInner={32} />
      <Hands color={handColor} scale={0.98} />
    </svg>
  );
}
