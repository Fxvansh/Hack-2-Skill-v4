import { cn } from "@/lib/utils";
import { deriveScene, type Motif } from "@/lib/illustration";

function MotifShape({ motif, color }: { motif: Motif; color: string }) {
  switch (motif) {
    case "dome":
      return (
        <g fill={color}>
          <rect x="182" y="96" width="36" height="24" />
          <path d="M182 96a18 18 0 0 1 36 0z" />
          <rect x="198" y="80" width="4" height="16" />
          <circle cx="200" cy="78" r="3" />
        </g>
      );
    case "spire":
      return (
        <g fill={color}>
          <path d="M200 66 211 118 189 118z" />
          <rect x="196" y="112" width="8" height="10" />
        </g>
      );
    case "roofs":
      return (
        <g fill={color}>
          <path d="M150 118 168 102 186 118z" />
          <path d="M184 118 202 100 220 118z" />
          <path d="M218 118 236 104 254 118z" />
        </g>
      );
    case "lanterns":
      return (
        <g>
          <line x1="150" y1="70" x2="250" y2="70" stroke={color} strokeWidth="1.5" />
          <g fill={color}>
            <ellipse cx="170" cy="82" rx="6" ry="8" />
            <ellipse cx="200" cy="88" rx="6" ry="8" />
            <ellipse cx="230" cy="82" rx="6" ry="8" />
            <circle cx="158" cy="74" r="1.6" />
            <circle cx="214" cy="76" r="1.6" />
            <circle cx="242" cy="72" r="1.6" />
          </g>
        </g>
      );
    case "path":
      return (
        <path
          d="M120 150 Q 190 120 210 132 T 300 118"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="1 7"
          opacity="0.9"
        />
      );
    default:
      return null;
  }
}

export function PlaceIllustration({
  seed,
  category = "",
  className,
}: {
  seed: string;
  category?: string;
  className?: string;
}) {
  const { palette: p, id, sunX, sunY, farLift, midLift, motif } = deriveScene(seed, category);

  return (
    <svg
      viewBox="0 0 400 160"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Illustration of ${seed}`}
      className={cn("h-full w-full", className)}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="100%" stopColor={p.skyBottom} />
        </linearGradient>
      </defs>

      <rect width="400" height="160" fill={`url(#${id}-sky)`} />
      <circle cx={sunX} cy={sunY} r="22" fill={p.sun} opacity="0.9" />

      <path
        d={`M0 ${118 - farLift} Q 100 ${96 - farLift} 200 ${112 - farLift} T 400 ${104 - farLift} V160 H0 Z`}
        fill={p.far}
        opacity="0.85"
      />
      <path
        d={`M0 ${134 - midLift} Q 130 ${112 - midLift} 240 ${128 - midLift} T 400 ${120 - midLift} V160 H0 Z`}
        fill={p.mid}
      />

      <MotifShape motif={motif} color={p.motif} />

      <path d="M0 148 Q 150 132 260 146 T 400 140 V160 H0 Z" fill={p.near} />
    </svg>
  );
}
