// Aibit, Spark and the doodle icons, redrawn from the Kids AI designs.

import { useId } from "react";

// Hover (or tap) Aibit or Spark anywhere in the app and they say hello.
function Hello({ tip, children }: { tip: string; children: React.ReactNode }) {
  return (
    <span className="buddy" data-tip={tip}>
      {children}
    </span>
  );
}

export function Aibit({ size = 120 }: { size?: number }) {
  return (
    <Hello tip="Hi, I'm Aibit!">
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
    </Hello>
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
    <Hello tip="Hi, I'm Spark!">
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
    </Hello>
  );
}

export type DoodleKind = "compass" | "sparkle" | "star" | "flag" | "telescope" | "magnifier" | "lock" | "check" | "mic" | "play" | "speaker" | "mute";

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
      {kind === "speaker" && (
        <g>
          <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z" />
          <path d="M16.5 9 C18 10.5 18 13.5 16.5 15 M19 6.5 C22 9.5 22 14.5 19 17.5" />
        </g>
      )}
      {kind === "mute" && (
        <g>
          <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z" />
          <path d="M16.5 9.5 L21 14.5 M21 9.5 L16.5 14.5" />
        </g>
      )}
    </svg>
  );
}

// Soft contour lines in the background, like the designs' map paper.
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
        <circle cx="240" cy="30" r="16" fill="#FFE48A" opacity="0.7" />
        <path d="M0 40 C60 30 120 50 180 38 C230 28 270 44 300 36" stroke="#D3C6A8" strokeWidth="6" opacity="0.6" fill="none" />
        <rect x="0" y="78" width="300" height="32" fill="#F3FAD9" />
        <path d="M20 96 H280" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 6" />
        <rect x="34" y="44" width="70" height="34" rx="3" fill="#EFE9FF" stroke="#222222" strokeWidth="1.4" />
        <path d="M30 46 L69 28 L108 46" fill="#FFBF00" stroke="#222222" strokeWidth="1.4" />
        <rect x="190" y="40" width="40" height="64" rx="7" fill="#222222" />
        <rect x="194" y="46" width="32" height="50" rx="3" fill="#FDE8F2" />
        <circle cx="210" cy="62" r="8" fill="#FF8B75" />
        <rect x="200" y="76" width="20" height="4" rx="2" fill="#9C3A27" />
        <rect x="203" y="84" width="14" height="3" rx="1.5" fill="#C9A49B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 300 110" width="100%" height="110" role="img" aria-label="Two phones on a sofa, each showing a different cartoon">
      <rect x="0" y="0" width="300" height="110" fill="#F2F2EF" />
      <rect x="30" y="58" width="240" height="40" rx="14" fill="#FDE8F2" stroke="#222222" strokeWidth="1.4" />
      <rect x="18" y="46" width="34" height="52" rx="12" fill="#F9C9DF" stroke="#222222" strokeWidth="1.4" />
      <rect x="248" y="46" width="34" height="52" rx="12" fill="#F9C9DF" stroke="#222222" strokeWidth="1.4" />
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

// Electric Pink explorer doodles for the case-study pages. Small, hand-drawn,
// decorative only (hidden from screen readers).
export type PinkKind =
  | "x" | "footsteps" | "squiggle" | "arrow" | "plane" | "mountain" | "burst" | "loop" | "flagdot"
  // AI Foundations
  | "brain" | "bulb" | "stars" | "question"
  // Prompting
  | "speech" | "pencil" | "wand"
  // Creative AI
  | "camera" | "brush" | "frame" | "sparkles"
  // Data Discovery
  | "lens" | "chart" | "dots";
export function PinkDoodle({ kind, size = 30, style, className = "" }: { kind: PinkKind; size?: number; style?: React.CSSProperties; className?: string }) {
  const p = { fill: "none", stroke: "#E83E8C", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className={`pink ${className}`} style={style} {...p}>
      {kind === "x" && (
        <g>
          <path d="M11 11 C15 15 22 22 29 29" />
          <path d="M29 11 C24 16 17 23 11 29" />
          <path d="M6 34 C10 33 14 35 18 34" strokeDasharray="1 4" />
        </g>
      )}
      {kind === "footsteps" && (
        <g>
          <ellipse cx="13" cy="28" rx="3.2" ry="5" transform="rotate(-12 13 28)" />
          <ellipse cx="24" cy="15" rx="3.2" ry="5" transform="rotate(14 24 15)" />
          <path d="M11 20.5 h0.1 M14 20 h0.1 M22.5 7.5 h0.1 M25.5 7.8 h0.1" strokeWidth="2.6" />
        </g>
      )}
      {kind === "squiggle" && <path d="M4 22 C8 14 12 30 17 21 C22 12 25 29 30 20 C33 15 35 18 37 17" />}
      {kind === "arrow" && (
        <g>
          <path d="M5 30 C9 16 22 10 33 12" />
          <path d="M27 7 L34 12 L27 17" />
        </g>
      )}
      {kind === "plane" && (
        <g>
          <path d="M5 21 L34 8 L25 33 L19 23 Z" />
          <path d="M19 23 L34 8" />
          <path d="M4 33 C7 31 9 33 12 31" strokeDasharray="1 3" />
        </g>
      )}
      {kind === "mountain" && (
        <g>
          <path d="M3 32 L14 14 L20 23 L25 16 L37 32" />
          <path d="M12 17.5 L14 14 L16.4 17.8" />
          <path d="M29 9 h0.1 M33 6 h0.1" strokeWidth="2.6" />
        </g>
      )}
      {kind === "burst" && (
        <g>
          <path d="M20 4 V11 M20 29 V36 M4 20 H11 M29 20 H36 M8.5 8.5 L13 13 M27 27 L31.5 31.5 M31.5 8.5 L27 13 M13 27 L8.5 31.5" />
        </g>
      )}
      {kind === "loop" && <path d="M4 26 C10 26 12 12 20 12 C27 12 27 22 21 22 C15 22 17 10 26 9 C31 8.5 34 11 36 13" />}
      {kind === "brain" && (
        <g>
          <path d="M19.5 8 C15 6 10 9 10.5 13.5 C6.5 15 6 21 9.5 23.5 C8 28 12 32 16.5 31 C18 33 19.5 33 19.5 31 Z" />
          <path d="M20.5 8 C25 6 30 9 29.5 13.5 C33.5 15 34 21 30.5 23.5 C32 28 28 32 23.5 31 C22 33 20.5 33 20.5 31 Z" />
          <path d="M13 16 C15 17 15 19 13.5 20.5 M27 16 C25 17 25 19 26.5 20.5 M14 26 C16 25 17 26 17.5 27.5 M26 26 C24 25 23 26 22.5 27.5" />
        </g>
      )}
      {kind === "bulb" && (
        <g>
          <path d="M20 7 C13.5 7 10.5 12.5 12.5 17.5 C13.8 20.5 16 22 16.2 26 H23.8 C24 22 26.2 20.5 27.5 17.5 C29.5 12.5 26.5 7 20 7 Z" />
          <path d="M16.5 29 H23.5 M17.5 32.5 H22.5 M18.5 26 V20.5 C18.5 19 21.5 19 21.5 20.5 V26" />
          <path d="M20 2.5 V4 M8 8 L9.2 9.2 M32 8 L30.8 9.2 M5 18 H6.6 M35 18 H33.4" />
        </g>
      )}
      {kind === "stars" && (
        <g>
          <path d="M13 9 L14.4 13.6 L19 15 L14.4 16.4 L13 21 L11.6 16.4 L7 15 L11.6 13.6 Z" />
          <path d="M28 21 L29 24 L32 25 L29 26 L28 29 L27 26 L24 25 L27 24 Z" />
          <path d="M28 8 h0.1 M10 30 h0.1" strokeWidth="2.8" />
        </g>
      )}
      {kind === "question" && (
        <g>
          <path d="M13.5 13 C13.5 6.5 27 6.5 26.5 14 C26 19 20.5 19 20.5 24.5" />
          <path d="M20.5 31 h0.1" strokeWidth="3.2" />
        </g>
      )}
      {kind === "speech" && (
        <g>
          <path d="M8 8 H32 C34 8 35 9 35 11 V23 C35 25 34 26 32 26 H17 L10.5 32 L11.5 26 H8 C6 26 5 25 5 23 V11 C5 9 6 8 8 8 Z" />
          <path d="M11 14 H29 M11 20 H23" />
        </g>
      )}
      {kind === "pencil" && (
        <g>
          <path d="M8.5 31.5 L10.5 24.5 L26 9 C27.5 7.5 29.5 7.5 31 9 C32.5 10.5 32.5 12.5 31 14 L15.5 29.5 Z" />
          <path d="M23.5 11.5 L28.5 16.5 M10.5 24.5 L15.5 29.5" />
        </g>
      )}
      {kind === "wand" && (
        <g>
          <path d="M7 33 L24 16" strokeWidth="2.4" />
          <path d="M28 5 L29.5 9.5 L34 11 L29.5 12.5 L28 17 L26.5 12.5 L22 11 L26.5 9.5 Z" />
          <path d="M33 22 h0.1 M17 7 h0.1" strokeWidth="2.6" />
        </g>
      )}
      {kind === "camera" && (
        <g>
          <path d="M6 13 H13 L15.5 9 H24.5 L27 13 H34 C35 13 35.5 13.5 35.5 14.5 V29 C35.5 30 35 30.5 34 30.5 H6 C5 30.5 4.5 30 4.5 29 V14.5 C4.5 13.5 5 13 6 13 Z" />
          <circle cx="20" cy="21.5" r="5.5" />
          <path d="M30 17 h0.1" strokeWidth="2.6" />
        </g>
      )}
      {kind === "brush" && (
        <g>
          <path d="M33 6 L19 22" strokeWidth="2.2" />
          <path d="M19 22 C15 20 10.5 23 11.5 28 C12 31 9 33 6.5 33 C12 35 19.5 33.5 20.5 28 C21 25.5 20.5 23.5 19 22 Z" />
        </g>
      )}
      {kind === "frame" && (
        <g>
          <rect x="5" y="8" width="30" height="24" rx="1.5" />
          <rect x="9" y="12" width="22" height="16" rx="1" />
          <path d="M10 27 L16 20 L20 24 L24 19 L30 27" />
          <path d="M25.5 15.5 h0.1" strokeWidth="2.6" />
        </g>
      )}
      {kind === "sparkles" && (
        <g>
          <path d="M14 6 L15.6 12.4 L22 14 L15.6 15.6 L14 22 L12.4 15.6 L6 14 L12.4 12.4 Z" />
          <path d="M28 18 L29.1 21.9 L33 23 L29.1 24.1 L28 28 L26.9 24.1 L23 23 L26.9 21.9 Z" />
          <path d="M14 28 L14.7 30.3 L17 31 L14.7 31.7 L14 34 L13.3 31.7 L11 31 L13.3 30.3 Z" />
        </g>
      )}
      {kind === "lens" && (
        <g>
          <circle cx="16.5" cy="16.5" r="9.5" />
          <path d="M23.5 23.5 L33.5 33.5" strokeWidth="2.6" />
          <path d="M11.5 14 C12.5 11.5 14.5 10.5 16.5 10.5" />
        </g>
      )}
      {kind === "chart" && (
        <g>
          <path d="M6 6 V33 H35" />
          <path d="M11 33 V24 H15.5 V33 M18.5 33 V17 H23 V33 M26 33 V11 H30.5 V33" />
        </g>
      )}
      {kind === "dots" && (
        <g>
          <path d="M8 29 L16 15 L25 24 L32 9" strokeDasharray="2 3" />
          <path d="M8 29 h0.1 M16 15 h0.1 M25 24 h0.1 M32 9 h0.1" strokeWidth="4.5" />
        </g>
      )}
      {kind === "flagdot" && (
        <g>
          <path d="M12 34 V7" />
          <path d="M12 8 C17 6 20 11 27 9 L27 18 C20 20 17 15 12 17" />
          <path d="M5 35 C10 34 16 36 22 34" strokeDasharray="1 4" />
        </g>
      )}
    </svg>
  );
}


// Doodle sets per learning module (Electric Pink, sprinkled on the map and case files).
export const MODULE_DOODLES: Record<string, PinkKind[]> = {
  foundations: ["brain", "bulb", "stars", "question"],
  prompting: ["speech", "pencil", "wand", "question"],
  creative: ["camera", "brush", "frame", "sparkles"],
  data: ["lens", "chart", "dots", "lens"],
};

// A light row of margin sketches between sections.
export function DoodleStrip({ kinds, size = 24 }: { kinds: PinkKind[]; size?: number }) {
  const tilt = [-8, 6, -4, 9, -6];
  return (
    <div className="doodle-strip" aria-hidden="true">
      {kinds.map((k, i) => (
        <PinkDoodle key={i} kind={k} size={size} style={{ transform: `rotate(${tilt[i % tilt.length]}deg)` }} />
      ))}
    </div>
  );
}
