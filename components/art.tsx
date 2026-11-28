// Aibit, Spark and the doodle icons, redrawn from the Kids AI mockups.

import { useId } from "react";

export function Aibit({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Aibit, a friendly orange brick">
      <rect x="24" y="8" width="18" height="16" rx="5" fill="#E0A200" />
      <rect x="58" y="8" width="18" height="16" rx="5" fill="#E0A200" />
      <rect x="8" y="18" width="84" height="74" rx="20" fill="#FFBF00" />
      <circle cx="36" cy="48" r="10" fill="#FFFFFF" />
      <circle cx="64" cy="48" r="10" fill="#FFFFFF" />
      <circle cx="38" cy="50" r="5" fill="#172033" />
      <circle cx="66" cy="50" r="5" fill="#172033" />
      <circle cx="22" cy="64" r="6" fill="#FF5C8A" opacity="0.45" />
      <circle cx="78" cy="64" r="6" fill="#FF5C8A" opacity="0.45" />
      <path d="M38 66 Q50 78 62 66" stroke="#172033" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export type Mood = "happy" | "content" | "love" | "wow";

export function Spark({ stage = 1, mood, size = 58 }: { stage?: 0 | 1 | 2 | 3; mood?: Mood; size?: number }) {
  const uid = useId().replace(/:/g, "");
  const m: Mood = mood ?? (["happy", "happy", "love", "content"][stage] as Mood);
  const blob = "M53 16 C72 14 86 28 85 48 C84 68 71 82 51 82 C31 82 16 70 16 50 C16 30 33 18 53 16 Z";
  const heart =
    "M50 82 C30 70 15 57 15 40 C15 27 25 19 36 19 C43 19 47 23 50 28 C53 23 57 19 64 19 C75 19 85 27 85 40 C85 57 70 70 50 82 Z";
  const isHeart = stage === 2;
  const y = isHeart ? 42 : 46;
  const smile = `M43 ${y + 9} Q50 ${y + 15} 57 ${y + 9}`;
  const lidL = `M37 ${y} Q41 ${y - 4} 45 ${y}`;
  const lidR = `M55 ${y} Q59 ${y - 4} 63 ${y}`;
  const names = ["a tiny spark", "a glowing blob", "a heart-shaped blob", "a fully grown explorer"];
  const ink = { stroke: "#222222", strokeWidth: 2.6, fill: "none", strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Spark, ${names[stage]}`}>
      <defs>
        <radialGradient id={`p${uid}`} cx="38%" cy="32%" r="78%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.4" stopColor="#F3EEFF" />
          <stop offset="0.68" stopColor="#D9CEFA" />
          <stop offset="0.88" stopColor="#BDEBDD" />
          <stop offset="1" stopColor="#FFC2B3" />
        </radialGradient>
        <radialGradient id={`l${uid}`} cx="38%" cy="32%" r="78%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.35" stopColor="#E3D9FF" />
          <stop offset="0.62" stopColor="#B8A6F2" />
          <stop offset="0.84" stopColor="#8EDDC0" />
          <stop offset="1" stopColor="#FF8B75" />
        </radialGradient>
        <filter id={`b${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <ellipse cx="50" cy="93" rx={stage === 0 ? 12 : 22} ry="3.5" fill="#CFC6E8" opacity="0.7" />
      <g transform={stage === 0 ? "translate(50 52) scale(0.55) translate(-50 -48)" : undefined}>
        <path d={isHeart ? heart : blob} fill="#E4DCFF" opacity="0.85" filter={`url(#b${uid})`} />
        <path d={isHeart ? heart : blob} fill={stage === 3 ? `url(#l${uid})` : `url(#p${uid})`} />
        <ellipse cx="34" cy="30" rx="9" ry="5" fill="#FFFFFF" opacity="0.8" transform="rotate(-25 34 30)" />
        <ellipse cx="68" cy="66" rx="8" ry="5" fill="#FFB4A3" opacity="0.45" />
        <ellipse cx="28" cy="60" rx="6" ry="8" fill="#A8EBD3" opacity="0.55" />
        {stage === 3 && (
          <g>
            <circle cx="70" cy="34" r="3" fill="#B79CFF" />
            <circle cx="26" cy="44" r="2.5" fill="#7FD6CC" />
            <circle cx="62" cy="74" r="2.5" fill="#FFB3D9" />
            <path d="M50 4 L53 12 L61 15 L53 18 L50 26 L47 18 L39 15 L47 12 Z" fill="#FFBF00" />
          </g>
        )}
        {m === "happy" && (
          <g>
            <ellipse cx="41" cy={y} rx="3.2" ry="4.2" fill="#222222" />
            <ellipse cx="59" cy={y} rx="3.2" ry="4.2" fill="#222222" />
            <path d={smile} {...ink} />
          </g>
        )}
        {(m === "content" || m === "love") && (
          <g>
            <path d={lidL} {...ink} />
            <path d={lidR} {...ink} />
            <path d={smile} {...ink} />
            {m === "love" && (
              <>
                <ellipse cx="33" cy={y + 8} rx="5" ry="3" fill="#FF9EC2" opacity="0.6" />
                <ellipse cx="67" cy={y + 8} rx="5" ry="3" fill="#FF9EC2" opacity="0.6" />
              </>
            )}
          </g>
        )}
        {m === "wow" && (
          <g>
            <ellipse cx="41" cy={y} rx="3.2" ry="4.2" fill="#222222" />
            <ellipse cx="59" cy={y} rx="3.2" ry="4.2" fill="#222222" />
            <ellipse cx="50" cy={y + 12} rx="3" ry="3.6" fill="#222222" />
          </g>
        )}
      </g>
      {(stage === 0 || stage === 3) && (
        <g>
          <path d="M18 22 L20 27 L25 29 L20 31 L18 36 L16 31 L11 29 L16 27 Z" fill="#FFBF00" />
          <path d="M80 64 L82 68 L86 70 L82 72 L80 76 L78 72 L74 70 L78 68 Z" fill="#8B5CF6" />
        </g>
      )}
    </svg>
  );
}

export type DoodleKind = "compass" | "sparkle" | "star" | "flag" | "telescope" | "magnifier" | "lock" | "check" | "mic" | "play";

export function Doodle({
  kind,
  size = 24,
  ink = "#222222",
  accent = "none",
}: {
  kind: DoodleKind;
  size?: number;
  ink?: string;
  accent?: string;
}) {
  const p = { fill: "none", stroke: ink, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...p}>
      {kind === "compass" && (
        <g>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6.5 L14 12 L12 17.5 L10 12 Z" />
          <path d="M12 6.5 L14 12 L10 12 Z" fill={accent} />
          <path d="M12 1.8v1.6M12 20.6v1.6M1.8 12h1.6M20.6 12h1.6" />
        </g>
      )}
      {kind === "sparkle" && (
        <path d="M12 2.8 C12.6 8 14.2 10.4 21 12 C14.2 13.6 12.6 16 12 21.2 C11.4 16 9.8 13.6 3 12 C9.8 10.4 11.4 8 12 2.8 Z" fill={accent} />
      )}
      {kind === "star" && (
        <path d="M12 3.4 L14.5 9.1 L20.4 9.5 L15.9 13.3 L17.4 19.4 L12.1 16 L6.5 19.2 L8.3 13.1 L3.7 9.3 L9.6 9 Z" fill={accent} />
      )}
      {kind === "flag" && (
        <g>
          <path d="M6 21.5V3" />
          <path d="M6 4 C10 2.4 12.2 6.2 18.5 4.6 L18.5 12.2 C12.2 13.8 10 10 6 11.6 Z" fill={accent} />
        </g>
      )}
      {kind === "telescope" && (
        <g>
          <path d="M3.5 13.5 L14.5 8 L16.6 12.2 L5.6 17.7 Z" fill={accent} />
          <path d="M14.5 8 L18.8 5.9 L20.9 10.1 L16.6 12.2" />
          <path d="M10.5 14.8 L7.5 21.5M10.5 14.8 L13.5 21.5" />
        </g>
      )}
      {kind === "magnifier" && (
        <g>
          <circle cx="10" cy="10" r="6" fill={accent} />
          <path d="M14.5 14.5 L20.5 20.5" />
        </g>
      )}
      {kind === "lock" && (
        <g>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </g>
      )}
      {kind === "check" && <path d="M5 12.5 L10 17.5 L19.5 7" />}
      {kind === "mic" && (
        <g strokeWidth={1.8}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </g>
      )}
      {kind === "play" && <path d="M7 4l13 8-13 8z" fill={ink} stroke="none" />}
    </svg>
  );
}

// Soft contour lines in the background, like the mockups' map paper.
export function Contours({ variant = "top" }: { variant?: "top" | "welcome" }) {
  return (
    <svg className="contours" viewBox="0 0 390 460" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" fill="none" stroke="#E9E9E5" strokeWidth="1.2">
      {variant === "welcome" ? (
        <>
          <path d="M220 90 C290 50 400 90 390 170 C380 250 280 250 250 200 C228 164 190 120 220 90 Z" />
          <path d="M240 108 C292 80 372 110 365 170 C358 228 288 230 266 194 C250 168 218 132 240 108 Z" />
        </>
      ) : (
        <>
          <path d="M200 20 C260 -10 380 20 372 90 C364 160 270 170 236 120 C212 86 170 50 200 20 Z" />
          <path d="M218 36 C266 14 356 38 350 92 C344 146 276 152 250 116 C232 90 196 60 218 36 Z" />
          <path d="M238 54 C272 38 334 56 330 94 C326 132 280 136 262 110 C250 92 222 70 238 54 Z" />
          <path d="M-30 210 C60 170 130 240 210 200 C290 160 350 220 420 190" />
        </>
      )}
    </svg>
  );
}

// Story pictures (simple, original drawings).
export function StoryPicture({ kind }: { kind: "phones" | "school" }) {
  if (kind === "school") {
    return (
      <svg viewBox="0 0 300 110" width="100%" height="110" role="img" aria-label="A school sports ground under a hazy sky, with a phone showing an air warning">
        <rect x="0" y="0" width="300" height="110" fill="#F2F2EF" />
        <circle cx="240" cy="30" r="16" fill="#F4D9B0" opacity="0.7" />
        <path d="M0 40 C60 30 120 50 180 38 C230 28 270 44 300 36" stroke="#D3C6A8" strokeWidth="6" opacity="0.6" fill="none" />
        <rect x="0" y="78" width="300" height="32" fill="#E8E7E3" />
        <path d="M20 96 H280" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 6" />
        <rect x="34" y="44" width="70" height="34" rx="3" fill="#FFD9CF" stroke="#222222" strokeWidth="1.4" />
        <path d="M30 46 L69 28 L108 46" fill="#FFBF00" stroke="#222222" strokeWidth="1.4" />
        <rect x="190" y="40" width="40" height="64" rx="7" fill="#222222" />
        <rect x="194" y="46" width="32" height="50" rx="3" fill="#FFEDE8" />
        <circle cx="210" cy="62" r="8" fill="#FF8B75" />
        <rect x="200" y="76" width="20" height="4" rx="2" fill="#9C3A27" />
        <rect x="203" y="84" width="14" height="3" rx="1.5" fill="#C9A49B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 300 110" width="100%" height="110" role="img" aria-label="Two phones on a sofa, each showing a different cartoon">
      <rect x="0" y="0" width="300" height="110" fill="#F2F2EF" />
      <rect x="30" y="58" width="240" height="40" rx="14" fill="#FFD9CF" stroke="#222222" strokeWidth="1.4" />
      <rect x="18" y="46" width="34" height="52" rx="12" fill="#FFC2B3" stroke="#222222" strokeWidth="1.4" />
      <rect x="248" y="46" width="34" height="52" rx="12" fill="#FFC2B3" stroke="#222222" strokeWidth="1.4" />
      <g transform="translate(92 14) rotate(-6)">
        <rect width="44" height="76" rx="8" fill="#222222" />
        <rect x="4" y="7" width="36" height="58" rx="3" fill="#FFF2CC" />
        <circle cx="22" cy="30" r="10" fill="#FFBF00" />
        <path d="M19 25 L27 30 L19 35 Z" fill="#222222" />
        <rect x="9" y="48" width="26" height="4" rx="2" fill="#57534E" />
      </g>
      <g transform="translate(166 12) rotate(6)">
        <rect width="44" height="76" rx="8" fill="#222222" />
        <rect x="4" y="7" width="36" height="58" rx="3" fill="#EDE6FF" />
        <rect x="12" y="20" width="20" height="20" rx="4" fill="#8B5CF6" />
        <path d="M19 25 L27 30 L19 35 Z" fill="#222222" />
        <rect x="9" y="48" width="26" height="4" rx="2" fill="#57534E" />
      </g>
    </svg>
  );
}
