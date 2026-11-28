"use client";
// Two-tone concept icons for briefings ("Key ideas"). Drawn for WorldPulse in the game's own
// navy and ocean blues; each comes with a plain-language definition so new readers can decode
// the vocabulary of the news.
import type { Category, NewsEvent } from "@/lib/types";

const D = "#1f3a68"; // dark tone
const L = "#3d8bff"; // light tone

export type ConceptId =
  | "diplomacy"
  | "conflict"
  | "ceasefire"
  | "sanctions"
  | "trade"
  | "tariff"
  | "election"
  | "energy"
  | "economy"
  | "treaty"
  | "border"
  | "summit"
  | "humanitarian"
  | "technology"
  | "security"
  | "alliance"
  | "un"
  | "industry"
  | "sovereignty"
  | "interest";

const ICON: Record<ConceptId, React.ReactNode> = {
  diplomacy: (
    <>
      <path d="M6 22l8-8 7 3 6-4 7 3 8 8-14 12z" fill={L} />
      <path d="M14 14l-8 8 4 4 8-8zM34 14l8 8-4 4-8-8z" fill={D} />
      <path d="M19 26l4 4m-1-7l5 5m-1-8l5 5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  conflict: (
    <>
      <path d="M10 8v32M38 8v32" stroke={D} strokeWidth="3" strokeLinecap="round" />
      <path d="M11 9h13l-3 5 3 5H11z" fill={L} />
      <path d="M37 9H24l3 5-3 5h13z" fill={D} />
      <path d="M20 30l8 8m0-8l-8 8" stroke={L} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  ceasefire: (
    <>
      <circle cx="24" cy="24" r="17" fill="none" stroke={D} strokeWidth="3.5" />
      <path d="M24 7v34M24 24L12 36M24 24l12 12" stroke={L} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  sanctions: (
    <>
      <rect x="9" y="8" width="22" height="9" rx="2" transform="rotate(-35 20 12)" fill={D} />
      <path d="M23 20l13 13" stroke={L} strokeWidth="5" strokeLinecap="round" />
      <rect x="6" y="36" width="22" height="6" rx="2" fill={D} />
      <path d="M40 8l-8 8M32 8l8 8" stroke={L} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  trade: (
    <>
      <path d="M8 16h26l-6-6M8 16l6 0" stroke={D} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M40 32H14l6 6" stroke={L} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="18" y="20" width="12" height="8" rx="1.5" fill={L} opacity=".55" />
    </>
  ),
  tariff: (
    <>
      <path d="M8 30l9-18h14l9 18z" fill={D} />
      <circle cx="24" cy="30" r="10" fill={L} />
      <text x="24" y="35" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="system-ui">%</text>
    </>
  ),
  election: (
    <>
      <rect x="8" y="22" width="32" height="18" rx="3" fill={D} />
      <rect x="15" y="20" width="18" height="4" rx="1" fill="#0f2240" />
      <path d="M17 6h14v16H17z" fill={L} />
      <path d="M20 14l3 3 6-7" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  energy: (
    <>
      <circle cx="24" cy="24" r="17" fill="none" stroke={D} strokeWidth="3.5" />
      <path d="M27 8L15 27h9l-3 13 12-19h-9z" fill={L} />
    </>
  ),
  economy: (
    <>
      <circle cx="20" cy="22" r="14" fill={L} />
      <path d="M8 20h24M20 8c-5 6-5 22 0 28M20 8c5 6 5 22 0 28" stroke="#fff" strokeWidth="1.6" fill="none" />
      <circle cx="35" cy="34" r="9" fill={D} />
      <text x="35" y="38.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="system-ui">$</text>
    </>
  ),
  treaty: (
    <>
      <path d="M10 8h22v30a4 4 0 01-4 4H12" fill={L} />
      <path d="M10 8a4 4 0 00-4 4v2h8v-2a4 4 0 00-4-4z" fill={D} />
      <path d="M15 16h12M15 21h12M15 26h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M30 40l12-12-3-3-12 12-1 4z" fill={D} />
    </>
  ),
  border: (
    <>
      <path d="M10 40V10M38 40V14" stroke={D} strokeWidth="3" strokeLinecap="round" />
      <path d="M11 11h11l-2 4 2 4H11z" fill={L} />
      <path d="M37 15h-9l2 3-2 4h9z" fill={D} />
      <path d="M12 38c8-2 6-10 14-10s6 8 10 10" stroke={L} strokeWidth="2.5" strokeDasharray="3 3" fill="none" />
    </>
  ),
  summit: (
    <>
      <circle cx="24" cy="15" r="8" fill={L} />
      <path d="M16 15h16M24 7c-3 4-3 12 0 16M24 7c3 4 3 12 0 16" stroke="#fff" strokeWidth="1.4" fill="none" />
      {[8, 24, 40].map((x) => (
        <g key={x}>
          <circle cx={x} cy={31} r="4" fill={D} />
          <path d={`M${x - 6} 42a6 6 0 0112 0z`} fill={D} />
        </g>
      ))}
    </>
  ),
  humanitarian: (
    <>
      <path d="M24 22c-6-8-16-2-10 6l10 9 10-9c6-8-4-14-10-6z" fill={L} />
      <path d="M22 18h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#fff" />
      <path d="M4 30l8 10h12M44 30l-8 10H24" stroke={D} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  technology: (
    <>
      <rect x="14" y="14" width="20" height="20" rx="3" fill={D} />
      <rect x="19" y="19" width="10" height="10" rx="1.5" fill={L} />
      {[18, 24, 30].map((v) => (
        <path key={v} d={`M${v} 8v6M${v} 34v6M8 ${v}h6M34 ${v}h6`} stroke={L} strokeWidth="2.5" strokeLinecap="round" />
      ))}
    </>
  ),
  security: (
    <>
      <path d="M24 5l16 6v11c0 10-7 17-16 21C15 39 8 32 8 22V11z" fill={D} />
      <path d="M24 9l12 4.5V22c0 8-5 13-12 16z" fill={L} />
    </>
  ),
  alliance: (
    <>
      <circle cx="17" cy="24" r="11" fill="none" stroke={D} strokeWidth="4" />
      <circle cx="31" cy="24" r="11" fill="none" stroke={L} strokeWidth="4" />
      <path d="M20 24l3 3 6-6" stroke={D} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  un: (
    <>
      <path d="M6 16L24 6l18 10z" fill={D} />
      {[11, 19, 27, 35].map((x) => (
        <rect key={x} x={x} y="18" width="4" height="16" rx="1" fill={L} />
      ))}
      <rect x="6" y="36" width="36" height="5" rx="1.5" fill={D} />
    </>
  ),
  industry: (
    <>
      <path d="M6 40V22l10 6v-6l10 6v-6l10 6V10h6v30z" fill={D} />
      <rect x="11" y="31" width="5" height="4" fill={L} />
      <rect x="21" y="31" width="5" height="4" fill={L} />
      <rect x="31" y="31" width="5" height="4" fill={L} />
      <circle cx="39" cy="6" r="3" fill={L} opacity=".6" />
    </>
  ),
  sovereignty: (
    <>
      <circle cx="20" cy="26" r="14" fill={L} />
      <path d="M8 24c6-2 8 4 14 2s6-8 10-6" stroke="#fff" strokeWidth="2" fill="none" />
      <path d="M34 4v18" stroke={D} strokeWidth="3" strokeLinecap="round" />
      <path d="M35 5h9l-2 4 2 4h-9z" fill={D} />
    </>
  ),
  interest: (
    <>
      <path d="M6 38l10-10 8 6 16-18" stroke={L} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 14h9v9" stroke={L} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="41" width="36" height="3" rx="1.5" fill={D} />
    </>
  ),
};

/** General reference definitions (long-established meanings, not claims about any event). */
export const CONCEPTS: Record<ConceptId, { label: string; meaning: string; words: RegExp }> = {
  diplomacy: { label: "Diplomacy", meaning: "How governments talk and bargain with each other to settle disputes without force.", words: /\b(diplomat|diplomacy|diplomatic|talks|negotiat|envoy|mediat)/i },
  conflict: { label: "Armed conflict", meaning: "Organised fighting between states or armed groups. Reporting often separates confirmed events from each side's claims.", words: /\b(war|fighting|strike[sd]?|attack|invasion|troops|offensive|militar)/i },
  ceasefire: { label: "Ceasefire", meaning: "An agreement to stop fighting, often temporary. It is not the same as a peace deal, which settles the dispute.", words: /\b(ceasefire|truce|armistice|peace (deal|talks|plan))/i },
  sanctions: { label: "Sanctions", meaning: "Penalties one country or bloc puts on another, such as trade bans or frozen assets, to pressure it to change course.", words: /\bsanction/i },
  trade: { label: "Trade", meaning: "Buying and selling goods and services across borders. Exports leave a country; imports come in.", words: /\b(trade|export|import|shipping|supply chain)/i },
  tariff: { label: "Tariff", meaning: "A tax on imported goods. It is usually paid by the importing business, and often passed on to buyers as higher prices.", words: /\btariff/i },
  election: { label: "Election", meaning: "A vote to choose leaders or decide a question. Results can change a country's direction at home and abroad.", words: /\b(election|vote[sd]?|ballot|poll(s|ing)|referendum|parliament)/i },
  energy: { label: "Energy", meaning: "Oil, gas, power and the routes they travel. Energy prices ripple into transport, food and household bills.", words: /\b(oil|gas|energy|opec|pipeline|electricity|nuclear power|fuel)/i },
  economy: { label: "Economy", meaning: "How a country produces, spends and earns. Growth, jobs and prices are the usual signs of its health.", words: /\b(econom|gdp|inflation|growth|recession|budget|debt|market)/i },
  treaty: { label: "Treaty", meaning: "A formal written agreement between countries. Most must be approved at home before they take effect.", words: /\b(treaty|accord|agreement|deal|pact)/i },
  border: { label: "Border and territory", meaning: "The line where one country's control ends. Disputes arise when 2 sides claim the same land or sea.", words: /\b(border|territor|frontier|maritime|annex)/i },
  summit: { label: "Summit", meaning: "A meeting of national leaders. Summits often end with a joint statement listing what was agreed.", words: /\b(summit|g7|g20|forum|heads of state|leaders met)/i },
  humanitarian: { label: "Humanitarian aid", meaning: "Food, water, medicine and shelter for people in crisis, ideally delivered neutrally to whoever needs it.", words: /\b(humanitarian|aid|refugee|displace|famine|relief)/i },
  technology: { label: "Technology", meaning: "Chips, AI and other tools that power economies and armies, which is why governments compete over them.", words: /\b(chip|semiconductor|artificial intelligence|\bai\b|tech|cyber|satellite)/i },
  security: { label: "Security", meaning: "Protecting a country and its people from attack, from armies to cyber threats and terrorism.", words: /\b(security|defen[cs]e|nato|missile|deterr|navy|coast guard)/i },
  alliance: { label: "Alliance", meaning: "A partnership in which countries promise to support each other, often for defence.", words: /\b(alliance|allies|ally|nato|partnership)/i },
  un: { label: "International organisations", meaning: "Bodies like the UN, EU or WTO where many countries set shared rules and debate disputes.", words: /\b(united nations|\bun\b|security council|\beu\b|european union|wto|imf|world bank|african union|asean)/i },
  industry: { label: "Industry", meaning: "Factories and production: making steel, cars, chips and other goods that drive jobs and exports.", words: /\b(industr|factor(y|ies)|manufactur|steel|production)/i },
  sovereignty: { label: "Sovereignty", meaning: "A state's right to govern itself and its territory without outside interference.", words: /\b(sovereign|independence|self-determination|annex)/i },
  interest: { label: "Interest rates", meaning: "The price of borrowing money. Central banks raise rates to cool inflation and cut them to support growth.", words: /\b(interest rate|central bank|rate (cut|hike|rise)|monetary)/i },
};

const CATEGORY_CONCEPT: Record<Category, ConceptId> = {
  conflict: "conflict",
  election: "election",
  diplomacy: "diplomacy",
  economy: "economy",
  trade: "trade",
  energy: "energy",
  organizations: "un",
  security: "security",
  technology: "technology",
  sanctions: "sanctions",
  humanitarian: "humanitarian",
  leadership: "sovereignty",
};

export function ConceptIcon({ id, size = 40 }: { id: ConceptId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      {ICON[id]}
    </svg>
  );
}

/** Up to `max` concepts for an event: its category first, then the ones its text mentions most. */
export function conceptsFor(e: NewsEvent, max = 4): ConceptId[] {
  const b = e.briefing;
  const text = [...b.whatHappened, ...b.background, ...b.whyItMatters, ...b.whatNext].map((c) => c.text).join(" ") + " " + e.title;
  const scored = (Object.keys(CONCEPTS) as ConceptId[])
    .map((id) => ({ id, n: (text.match(new RegExp(CONCEPTS[id].words.source, "gi")) ?? []).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.id);
  const first = CATEGORY_CONCEPT[e.category];
  return [first, ...scored.filter((x) => x !== first)].slice(0, max);
}
