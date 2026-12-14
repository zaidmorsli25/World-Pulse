// Original SVG icon set for WorldPulse (category symbols and navigation).
import type { Category } from "@/lib/types";

type P = { size?: number; className?: string; title?: string };

const S = ({ size = 24, className, title, children, vb = "0 0 32 32" }: P & { children: React.ReactNode; vb?: string }) => (
  <svg width={size} height={size} viewBox={vb} className={className} aria-hidden={title ? undefined : true} role={title ? "img" : undefined} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    {title && <title>{title}</title>}
    {children}
  </svg>
);

export const CATEGORY_META: Record<Category, { label: string; color: string; dark: string }> = {
  conflict: { label: "Conflict", color: "#e5484d", dark: "#a8262b" },
  election: { label: "Election", color: "#8e4ec6", dark: "#5f2b8c" },
  diplomacy: { label: "Diplomacy", color: "#12a594", dark: "#0a6e62" },
  economy: { label: "Economy", color: "#e8a31c", dark: "#9c6a07" },
  trade: { label: "Trade", color: "#3e63dd", dark: "#24409f" },
  energy: { label: "Energy", color: "#7c5a3a", dark: "#4d3621" },
  organizations: { label: "Int'l Orgs", color: "#0090ff", dark: "#0059a6" },
  security: { label: "Security", color: "#5b6b7d", dark: "#36414e" },
  technology: { label: "Technology", color: "#6e56cf", dark: "#46339b" },
  sanctions: { label: "Sanctions", color: "#d6409f", dark: "#931d68" },
  humanitarian: { label: "Humanitarian", color: "#ec5d5e", dark: "#b0302f" },
  leadership: { label: "Leadership", color: "#2f9e6e", dark: "#1b6847" },
};

export function CategoryIcon({ category, size = 24, className }: { category: Category } & P) {
  switch (category) {
    case "conflict": // crossed swords
      return (
        <S size={size} className={className}>
          <path d="M6 6l14 14M26 6L12 20" />
          <path d="M6 6l1 5M6 6l5 1M26 6l-1 5M26 6l-5 1" />
          <path d="M17 23l6-6M9 17l6 6" />
          <path d="M21 21l4 4M11 21l-4 4" />
        </S>
      );
    case "election": // ballot box
      return (
        <S size={size} className={className}>
          <rect x="6" y="14" width="20" height="13" rx="2" />
          <path d="M11 14V6h10v8" />
          <path d="M14 10l2 2 4-4" />
          <path d="M11 19h10" />
        </S>
      );
    case "diplomacy": // handshake
      return (
        <S size={size} className={className}>
          <path d="M3 13l5-4 5 2 3-2 4 1 5-1 4 4" />
          <path d="M8 9l-5 5 7 7 2-1" />
          <path d="M29 13l-6 7-3-1" />
          <path d="M13 11l-3 4c1 1 3 1 4 0l2-2 6 6" />
          <path d="M14 22l2 2M17 20l2.5 2.5" />
        </S>
      );
    case "economy": // currency coin
      return (
        <S size={size} className={className}>
          <circle cx="16" cy="16" r="11" />
          <path d="M20 11.5c-1-1-2.3-1.5-4-1.5-2.2 0-4 1.2-4 3s1.6 2.5 4 3 4 1.2 4 3-1.8 3-4 3c-1.7 0-3.2-.6-4-1.6M16 8v2M16 22v2" />
        </S>
      );
    case "trade": // cargo ship
      return (
        <S size={size} className={className}>
          <path d="M4 20h24l-3 6H8z" />
          <path d="M8 20v-5h6v5M14 20v-8h6v8M20 20v-5h4v5" />
          <path d="M3 28c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1 2 1 4 1" strokeWidth={1.8} />
        </S>
      );
    case "energy": // oil barrel
      return (
        <S size={size} className={className}>
          <ellipse cx="16" cy="7" rx="8" ry="3" />
          <path d="M8 7v18c0 1.7 3.6 3 8 3s8-1.3 8-3V7" />
          <path d="M8 13c0 1.7 3.6 3 8 3s8-1.3 8-3M8 19c0 1.7 3.6 3 8 3s8-1.3 8-3" />
          <path d="M16 11.5c-1.4 1.6-2 2.6-2 3.4a2 2 0 004 0c0-.8-.6-1.8-2-3.4z" fill="currentColor" strokeWidth={1} />
        </S>
      );
    case "organizations": // globe
      return (
        <S size={size} className={className}>
          <circle cx="16" cy="16" r="11" />
          <path d="M5 16h22M16 5c3 3 4.5 7 4.5 11S19 24 16 27c-3-3-4.5-7-4.5-11S13 8 16 5z" />
        </S>
      );
    case "security": // shield
      return (
        <S size={size} className={className}>
          <path d="M16 4l10 4v7c0 6.5-4.3 11-10 13-5.7-2-10-6.5-10-13V8z" />
          <path d="M11.5 16l3 3 6-6" />
        </S>
      );
    case "technology": // chip
      return (
        <S size={size} className={className}>
          <rect x="9" y="9" width="14" height="14" rx="2" />
          <rect x="13" y="13" width="6" height="6" rx="1" />
          <path d="M13 4v5M19 4v5M13 23v5M19 23v5M4 13h5M4 19h5M23 13h5M23 19h5" />
        </S>
      );
    case "sanctions": // padlock
      return (
        <S size={size} className={className}>
          <rect x="7" y="14" width="18" height="13" rx="3" />
          <path d="M11 14v-3a5 5 0 0110 0v3" />
          <path d="M16 19v3" />
        </S>
      );
    case "humanitarian": // aid cross in heart
      return (
        <S size={size} className={className}>
          <path d="M16 27S5 20.5 5 12.5A5.5 5.5 0 0116 9.3a5.5 5.5 0 0111 3.2C27 20.5 16 27 16 27z" />
          <path d="M16 12.5v7M12.5 16h7" />
        </S>
      );
    case "leadership": // podium / capitol
      return (
        <S size={size} className={className}>
          <path d="M5 27h22M7 27V14M12 27V14M20 27V14M25 27V14M4 14h24L16 5z" />
        </S>
      );
  }
}

export const NavIcon = {
  story: (p: P) => (
    <S {...p}>
      <path d="M16 8c-3-2-7-2.5-11-2v18c4-.5 8 0 11 2 3-2 7-2.5 11-2V6c-4-.5-8 0-11 2z" />
      <path d="M16 8v18" />
      <path d="M20 13l3-1.5M20 17l3-1" />
      <circle cx="10.5" cy="14.5" r="2.6" />
      <path d="M10.5 11.9v-1.4M10.5 18.5v-1.4" />
    </S>
  ),
  academy: (p: P) => (
    <S {...p}>
      <path d="M3 12l13-6 13 6-13 6z" />
      <path d="M9 15v6c0 2 3 4 7 4s7-2 7-4v-6" />
      <path d="M27 13v7" />
    </S>
  ),
  map: (p: P) => (
    <S {...p}>
      <path d="M4 8l7-3 10 3 7-3v19l-7 3-10-3-7 3z" />
      <path d="M11 5v19M21 8v19" />
    </S>
  ),
  briefing: (p: P) => (
    <S {...p}>
      <rect x="5" y="5" width="22" height="22" rx="3" />
      <path d="M10 11h12M10 16h12M10 21h7" />
    </S>
  ),
  figures: (p: P) => (
    <S {...p}>
      <circle cx="12" cy="11" r="4" />
      <path d="M4 26c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      <circle cx="23" cy="12" r="3" />
      <path d="M22 18c3.4 0 6 2.7 6 6" />
    </S>
  ),
  hq: (p: P) => (
    <S {...p}>
      <path d="M4 14L16 5l12 9" />
      <path d="M7 12v15h18V12" />
      <rect x="13" y="18" width="6" height="9" />
    </S>
  ),
  shop: (p: P) => (
    <S {...p}>
      <path d="M5 11h22l-2 15H7z" />
      <path d="M11 11V9a5 5 0 0110 0v2" />
    </S>
  ),
  achievements: (p: P) => (
    <S {...p}>
      <path d="M10 5h12v6a6 6 0 01-12 0z" />
      <path d="M10 7H5c0 4 2 6 5 6M22 7h5c0 4-2 6-5 6M16 17v5M11 27h10M12 22h8v5h-8z" />
    </S>
  ),
  profile: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="12" r="5" />
      <path d="M6 27c0-5.5 4.5-9 10-9s10 3.5 10 9" />
    </S>
  ),
  reading: (p: P) => (
    <S {...p}>
      <path d="M4 7c4-1.5 8-1.5 12 1v18c-4-2.5-8-2.5-12-1z" />
      <path d="M28 7c-4-1.5-8-1.5-12 1v18c4-2.5 8-2.5 12-1z" />
    </S>
  ),
  settings: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="4" />
      <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" />
    </S>
  ),
  search: (p: P) => (
    <S {...p}>
      <circle cx="14" cy="14" r="8" />
      <path d="M20 20l7 7" />
    </S>
  ),
  close: (p: P) => (
    <S {...p}>
      <path d="M8 8l16 16M24 8L8 24" />
    </S>
  ),
  filter: (p: P) => (
    <S {...p}>
      <path d="M5 7h22l-8 10v8l-6 3V17z" />
    </S>
  ),
  plus: (p: P) => (
    <S {...p}>
      <path d="M16 7v18M7 16h18" />
    </S>
  ),
  minus: (p: P) => (
    <S {...p}>
      <path d="M7 16h18" />
    </S>
  ),
  home: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="11" />
      <path d="M5 16h22M16 5c3 3 4.5 7 4.5 11S19 24 16 27c-3-3-4.5-7-4.5-11S13 8 16 5z" />
    </S>
  ),
  trends: (p: P) => (
    <S {...p}>
      <path d="M8 22Q12 10 16 13T25 8" strokeDasharray="0" />
      <circle cx="7" cy="23" r="3" />
      <circle cx="16" cy="13" r="3" />
      <circle cx="25" cy="8" r="3" />
    </S>
  ),
  book: (p: P) => (
    <S {...p}>
      <path d="M6 6.5A2.5 2.5 0 018.5 4H26v20H8.5A2.5 2.5 0 006 26.5z" />
      <path d="M6 26.5A2.5 2.5 0 008.5 29H26v-5M11 9h10M11 13h7" />
    </S>
  ),
  check: (p: P) => (
    <S {...p}>
      <path d="M7 17l6 6L25 9" />
    </S>
  ),
  link: (p: P) => (
    <S {...p}>
      <path d="M13 19l6-6M11 14l-3 3a4.2 4.2 0 006 6l3-3M21 18l3-3a4.2 4.2 0 00-6-6l-3 3" />
    </S>
  ),
  lock: (p: P) => (
    <S {...p}>
      <rect x="7" y="14" width="18" height="13" rx="3" />
      <path d="M11 14v-3a5 5 0 0110 0v3" />
    </S>
  ),
  eye: (p: P) => (
    <S {...p}>
      <path d="M3 16s5-9 13-9 13 9 13 9-5 9-13 9S3 16 3 16z" />
      <circle cx="16" cy="16" r="4" />
    </S>
  ),
  eyeOff: (p: P) => (
    <S {...p}>
      <path d="M13 7.4A13 13 0 0116 7c8 0 13 9 13 9a22 22 0 01-3.4 4.4M8.6 9.6C5 12 3 16 3 16s5 9 13 9c2.4 0 4.5-.8 6.3-2" />
      <path d="M13.2 13.2a4 4 0 005.6 5.6" />
      <path d="M4 4l24 24" />
    </S>
  ),
  // ---- 2.0 interface family: one line weight, one corner style, used wherever an emoji used to stand in
  explore: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="11.5" />
      <path d="M20.5 11.5l-2.4 6.6-6.6 2.4 2.4-6.6z" />
    </S>
  ),
  today: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="5.2" />
      <path d="M16 4.5v3M16 24.5v3M4.5 16h3M24.5 16h3M7.9 7.9l2.1 2.1M22 22l2.1 2.1M7.9 24.1L10 22M22 10l2.1-2.1" />
    </S>
  ),
  play: (p: P) => (
    <S {...p}>
      <path d="M9.5 10h13a6 6 0 016 6.6l-.7 5a3.4 3.4 0 01-6 1.6L19.5 20h-7l-2.3 3.2a3.4 3.4 0 01-6-1.6l-.7-5A6 6 0 019.5 10z" />
      <path d="M10.5 13.5v4M8.5 15.5h4" />
      <circle cx="21" cy="14.2" r=".6" fill="currentColor" />
      <circle cx="23.4" cy="16.8" r=".6" fill="currentColor" />
    </S>
  ),
  target: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="11.5" />
      <circle cx="16" cy="16" r="6.5" />
      <circle cx="16" cy="16" r="1.4" fill="currentColor" />
    </S>
  ),
  clock: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="11.5" />
      <path d="M16 9.5V16l4.2 2.6" />
    </S>
  ),
  bolt: (p: P) => (
    <S {...p}>
      <path d="M17.5 4L7 18h7.5L13 28l11-14.5h-7.5z" />
    </S>
  ),
  arrowRight: (p: P) => (
    <S {...p}>
      <path d="M6 16h20M18 8l8 8-8 8" />
    </S>
  ),
  arrowLeft: (p: P) => (
    <S {...p}>
      <path d="M26 16H6M14 8l-8 8 8 8" />
    </S>
  ),
  chevron: (p: P) => (
    <S {...p}>
      <path d="M12 6l10 10-10 10" />
    </S>
  ),
  shield: (p: P) => (
    <S {...p}>
      <path d="M16 4l10 3.6v7.6c0 6-4.2 10.4-10 12.8C10.2 25.6 6 21.2 6 15.200V7.600z" />
    </S>
  ),
  star: (p: P) => (
    <S {...p}>
      <path d="M16 4.5l3.5 7.2 7.9 1.1-5.7 5.6 1.4 7.900L16 22.500l-7.1 3.8 1.4-7.9-5.7-5.6 7.9-1.100z" />
    </S>
  ),
  pin: (p: P) => (
    <S {...p}>
      <path d="M16 28s9-8.2 9-15a9 9 0 10-18 0c0 6.8 9 15 9 15z" />
      <circle cx="16" cy="13" r="3.2" />
    </S>
  ),
  bulb: (p: P) => (
    <S {...p}>
      <path d="M11.5 20.500C9 18.8 7.5 16.2 7.5 13a8.5 8.5 0 0117 0c0 3.2-1.5 5.8-4 7.500V23h-9z" />
      <path d="M12.5 27h7" />
    </S>
  ),
  scale: (p: P) => (
    <S {...p}>
      <path d="M16 5v22M9 27h14M6 9h20" />
      <path d="M6 9l-3.5 8a3.8 3.8 0 007 0zM26 9l-3.5 8a3.8 3.8 0 007 0z" />
    </S>
  ),
  timeline: (p: P) => (
    <S {...p}>
      <path d="M8 5v22" />
      <circle cx="8" cy="9" r="2.2" fill="currentColor" />
      <circle cx="8" cy="16" r="2.2" fill="currentColor" />
      <circle cx="8" cy="23" r="2.2" fill="currentColor" />
      <path d="M14 9h12M14 16h9M14 23h11" />
    </S>
  ),
  telescope: (p: P) => (
    <S {...p}>
      <path d="M4.5 15.500l15-7 2.8 6-15 7zM19.5 8.500l4-1.9 2.8 6-4 1.9" />
      <path d="M13 19.500L10 28M14.5 18.800L18 28" />
    </S>
  ),
  globe: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="11.5" />
      <path d="M4.5 16h23M16 4.500c3.6 3.3 5.4 7.1 5.4 11.500s-1.8 8.2-5.4 11.500c-3.6-3.3-5.4-7.1-5.4-11.500S12.4 7.8 16 4.500z" />
    </S>
  ),
  scroll: (p: P) => (
    <S {...p}>
      <path d="M9 6h14a3 3 0 013 3v1h-5" />
      <path d="M21 9v14a3 3 0 01-3 3H8a3 3 0 01-3-3v-1h13v1a3 3 0 003 3" />
      <path d="M9 6a3 3 0 00-3 3v13M11 12h6M11 16.500h6" />
    </S>
  ),
  users: (p: P) => (
    <S {...p}>
      <circle cx="11" cy="12" r="4" />
      <circle cx="22" cy="13" r="3.2" />
      <path d="M3.5 26c0-4.1 3.4-7.5 7.5-7.500s7.5 3.4 7.5 7.500M21 19c3.9 0 7 2.8 7 6.5" />
    </S>
  ),
  cards: (p: P) => (
    <S {...p}>
      <rect x="9" y="8" width="15" height="19" rx="2.5" />
      <path d="M6.5 23.500l-1.9-13a2.5 2.5 0 012.1-2.800L9 7.4" />
      <path d="M13.5 14h6M13.5 18.500h4" />
    </S>
  ),
  chest: (p: P) => (
    <S {...p}>
      <path d="M5 14v11h22V14M5 14a7 7 0 017-7h8a7 7 0 017 7z" />
      <path d="M5 14h22M16 12.500v5" />
    </S>
  ),
  pencil: (p: P) => (
    <S {...p}>
      <path d="M6 26l1.5-6L21 6.500l4.5 4.500L12 24.500zM18 9.500l4.5 4.5" />
    </S>
  ),
  share: (p: P) => (
    <S {...p}>
      <path d="M16 20V5M10.5 10.500L16 5l5.5 5.500M7 16v9a2 2 0 002 2h14a2 2 0 002-2v-9" />
    </S>
  ),
  refresh: (p: P) => (
    <S {...p}>
      <path d="M26 16a10 10 0 11-3-7.100M26 5v5h-5" />
    </S>
  ),
  info: (p: P) => (
    <S {...p}>
      <circle cx="16" cy="16" r="11.5" />
      <path d="M16 15v7" />
      <circle cx="16" cy="10.5" r=".800" fill="currentColor" />
    </S>
  ),
  layers: (p: P) => (
    <S {...p}>
      <path d="M16 5l12 6-12 6-12-6zM4 16l12 6 12-6M4 21l12 6 12-6" />
    </S>
  ),
  swords: (p: P) => (
    <S {...p}>
      <path d="M6 6l14 14M26 6L12 20M9 23l-3 3M23 23l3 3M8 19l5 5M24 19l-5 5" />
    </S>
  ),
  calendar: (p: P) => (
    <S {...p}>
      <rect x="5" y="7" width="22" height="20" rx="3" />
      <path d="M5 13h22M11 4.500V9M21 4.500V9" />
    </S>
  ),
  menu: (p: P) => (
    <S {...p}>
      <path d="M6 9h20M6 16h20M6 23h20" />
    </S>
  ),
  logout: (p: P) => (
    <S {...p}>
      <path d="M13 5H8a2 2 0 00-2 2v18a2 2 0 002 2h5M20 10l6 6-6 6M26 16H13" />
    </S>
  ),
  sound: (p: P) => (
    <S {...p}>
      <path d="M5 12.500v7h5l7 5.500V7l-7 5.500zM22 11.500a6.5 6.5 0 010 9M25 8a11.5 11.5 0 010 16" />
    </S>
  ),
  flame: (p: P) => (
    <S {...p}>
      <path d="M16 28c5 0 8-3.5 8-8 0-6-6-8-5-15-4 2-7 6-7 10-1.5-1-2-3-2-4-2 2-2 5.5-2 9 0 4.5 3 8 8 8z" fill="currentColor" stroke="none" />
    </S>
  ),
};

export function Coin({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="inline-block shrink-0 align-[-0.18em]">
      <circle cx="16" cy="17" r="13" fill="#b9801a" />
      <circle cx="16" cy="15" r="13" fill="#f7c552" />
      <circle cx="16" cy="15" r="9.5" fill="none" stroke="#d99a22" strokeWidth="2" />
      <path d="M12 15.5l3 3 5.5-6.5" fill="none" stroke="#b9801a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="11" cy="9" rx="3" ry="1.6" fill="#fff" opacity=".55" />
    </svg>
  );
}

/** XP badge: a gold-rimmed blue star gem with "XP" on it, the partner of the coin icon. */
export function XpIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="inline-block shrink-0 align-[-0.18em]">
      <path d="M16 3.2l3.6 5.2 6.1 1.2-1.5 6.1 2.6 5.7-5.9 2-2.9 5.6L16 26.4 13 29l-2.9-5.6-5.9-2 2.6-5.7-1.5-6.1 6.1-1.2z" fill="#1a4f86" transform="translate(0 1.4)" />
      <path d="M16 3.2l3.6 5.2 6.1 1.2-1.5 6.1 2.6 5.7-5.9 2-2.9 5.6L16 26.4 13 29l-2.9-5.6-5.9-2 2.6-5.7-1.5-6.1 6.1-1.2z" fill="#4da3e0" stroke="#f7c552" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 6.6l2.6 3.8 4.4.9-1.1 4.4" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".55" strokeLinecap="round" />
      <text x="16" y="20.2" textAnchor="middle" fontFamily="Fredoka, system-ui, sans-serif" fontWeight="700" fontSize="9.5" fill="#fff" stroke="#123a63" strokeWidth=".6" paintOrder="stroke">XP</text>
    </svg>
  );
}
