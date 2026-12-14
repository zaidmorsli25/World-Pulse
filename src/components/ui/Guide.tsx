// Atlas, the game's guide: a small globe with a field cap who walks the player through missions.
// Original artwork drawn in SVG. `mood` changes the face and arms; "calm" is for serious news.
export type GuideMood = "happy" | "cheer" | "think" | "calm" | "wave";

export const GUIDE_NAME = "Atlas";

export function Guide({ mood = "happy", size = 96, className = "" }: { mood?: GuideMood; size?: number; className?: string }) {
  const cheer = mood === "cheer";
  const calm = mood === "calm";
  const think = mood === "think";
  const wave = mood === "wave";
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label={`${GUIDE_NAME}, your guide`}>
      <defs>
        <radialGradient id="atlas-sea" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#6cc3f5" />
          <stop offset="0.65" stopColor="#2d86cc" />
          <stop offset="1" stopColor="#1a5c96" />
        </radialGradient>
        <clipPath id="atlas-clip">
          <circle cx="60" cy="66" r="38" />
        </clipPath>
      </defs>
      {/* shadow */}
      <ellipse cx="60" cy="112" rx="26" ry="4.5" fill="#0d1a2e" opacity="0.14" />
      {/* feet */}
      <ellipse cx="47" cy="106" rx="9" ry="5.5" fill="#12305a" />
      <ellipse cx="73" cy="106" rx="9" ry="5.5" fill="#12305a" />
      {/* arms */}
      {cheer ? (
        <>
          <path d="M25 56 Q13 44 15 30" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M95 56 Q107 44 105 30" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="15" cy="29" r="5.5" fill="#6cc3f5" />
          <circle cx="105" cy="29" r="5.5" fill="#6cc3f5" />
        </>
      ) : wave ? (
        <>
          <path d="M24 72 Q14 78 14 88" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="89" r="5.5" fill="#6cc3f5" />
          <path d="M95 58 Q108 48 106 33" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" className="wp-wave" />
          <circle cx="106" cy="32" r="5.5" fill="#6cc3f5" className="wp-wave" />
        </>
      ) : think ? (
        <>
          <path d="M24 72 Q14 78 14 88" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="89" r="5.5" fill="#6cc3f5" />
          <path d="M96 76 Q104 88 84 92" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="82" cy="92" r="5.5" fill="#6cc3f5" />
        </>
      ) : (
        <>
          <path d="M24 72 Q14 78 14 88" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M96 72 Q106 78 106 88" stroke="#1a5c96" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="89" r="5.5" fill="#6cc3f5" />
          <circle cx="106" cy="89" r="5.5" fill="#6cc3f5" />
        </>
      )}
      {/* body */}
      <circle cx="60" cy="66" r="38" fill="url(#atlas-sea)" />
      <g clipPath="url(#atlas-clip)" fill="#7dba67">
        <path d="M22 52 q10 -12 22 -8 q6 4 0 10 q-8 2 -10 10 q-8 4 -14 -2z" />
        <path d="M84 40 q12 2 16 14 q0 10 -8 12 q-8 -4 -10 -12 q-4 -8 2 -14z" />
        <path d="M30 92 q8 -6 16 0 q4 8 -2 14 h-14z" />
        <path d="M82 88 q10 -4 16 4 q-2 10 -12 12 q-8 -6 -4 -16z" />
      </g>
      <circle cx="60" cy="66" r="38" fill="none" stroke="#12305a" strokeWidth="2.5" />
      <path d="M36 44 q8 -10 20 -12" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.5" />
      {/* face plate */}
      <ellipse cx="60" cy="70" rx="25" ry="20" fill="#f3fbff" opacity="0.94" />
      {/* eyes */}
      {cheer ? (
        <>
          <path d="M44 68 q6 -8 12 0" stroke="#12305a" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path d="M64 68 q6 -8 12 0" stroke="#12305a" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <g className="wp-blink">
          <ellipse cx="50" cy={think ? 65 : 66} rx="4.6" ry={calm ? 4.4 : 5.6} fill="#12305a" />
          <ellipse cx="70" cy={think ? 65 : 66} rx="4.6" ry={calm ? 4.4 : 5.6} fill="#12305a" />
          <circle cx="51.6" cy="64" r="1.6" fill="#fff" />
          <circle cx="71.6" cy="64" r="1.6" fill="#fff" />
        </g>
      )}
      {think && <path d="M64 56 l12 -3" stroke="#12305a" strokeWidth="2.6" strokeLinecap="round" />}
      {/* cheeks */}
      {!calm && (
        <>
          <circle cx="42" cy="76" r="4" fill="#ff9d8a" opacity="0.55" />
          <circle cx="78" cy="76" r="4" fill="#ff9d8a" opacity="0.55" />
        </>
      )}
      {/* mouth */}
      {cheer ? (
        <path d="M51 75 q9 12 18 0z" fill="#12305a" />
      ) : calm ? (
        <path d="M54 79 h12" stroke="#12305a" strokeWidth="2.8" strokeLinecap="round" />
      ) : think ? (
        <path d="M55 80 q5 -3 9 0" stroke="#12305a" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M52 76 q8 8 16 0" stroke="#12305a" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {/* field cap */}
      <path d="M33 39 q27 -30 54 0 q-27 -9 -54 0z" fill="#f2b134" stroke="#8a5200" strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 41 q30 -11 60 0 q2 5 -3 5 q-27 -8 -54 0 q-5 0 -3 -5z" fill="#f7c552" stroke="#8a5200" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="60" cy="27" r="4" fill="#fff6d9" stroke="#8a5200" strokeWidth="1.6" />
      {cheer && (
        <g fill="#f7c552">
          <path d="M28 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
          <path d="M94 10 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" />
        </g>
      )}
    </svg>
  );
}

/** Atlas with a speech bubble, for tips and empty states. */
export function GuideSays({ children, mood = "happy", size = 72, tone = "light" }: { children: React.ReactNode; mood?: GuideMood; size?: number; tone?: "light" | "dark" }) {
  return (
    <div className="flex items-end gap-2">
      <Guide mood={mood} size={size} className="shrink-0" />
      <div className={`relative mb-3 rounded-2xl rounded-bl-md px-4 py-2.5 text-[15px] leading-snug ${tone === "dark" ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-white text-navy-800 shadow-sm ring-1 ring-parchment-200"}`}>{children}</div>
    </div>
  );
}
