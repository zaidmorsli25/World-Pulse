import type { Concept, GoalId, ToolId } from "@/lib/story/types";

/** The 8 learning goals from the design pack (section 1). */
export const GOALS: Record<GoalId, { short: string; text: string }> = {
  1: { short: "Geography", text: "How geography shapes a country's options: chokepoints, borders, terrain, ports and resources." },
  2: { short: "Ripple effects", text: "How one shock ripples through energy, food, prices and politics." },
  3: { short: "Three lenses", text: "Reading a crisis through realism, liberalism and constructivism." },
  4: { short: "Statecraft", text: "Weighing diplomacy, sanctions, aid, alliances, military signals and information campaigns." },
  5: { short: "Domestic politics", text: "How elections, public opinion, budgets and interest groups limit foreign policy." },
  6: { short: "Data", text: "Using real data (trade, energy imports, defence spending, GDP) to size up strengths and weak spots." },
  7: { short: "Institutions", text: "What international institutions can and can't do." },
  8: { short: "Other capitals", text: "Seeing a crisis from more than one capital, and why each side thinks it is reasonable." },
};

/** Concepts light up on the concept map: 1 point when first met, more each time they come back. */
export const CONCEPTS: Concept[] = [
  { id: "chokepoint", name: "Chokepoints", icon: "⚓", goal: 1, short: "Narrow passages that a large share of trade must pass through. Whoever can block or protect them holds leverage." },
  { id: "ripple", name: "Ripple effects", icon: "🌊", goal: 2, short: "A shock in one place moves through shipping, prices, budgets and politics far away, often with a delay." },
  { id: "leverage", name: "Economic leverage", icon: "🪝", goal: 4, short: "When one side needs a trade tie more than the other, the tie can be used as a weapon. Scholars call this weaponised interdependence." },
  { id: "diversify", name: "Diversification", icon: "🧺", goal: 6, short: "Spreading purchases across suppliers and routes so no single cutoff can cripple you. It usually costs more in calm times." },
  { id: "domestic", name: "Domestic constraints", icon: "🗳️", goal: 5, short: "Leaders bargain abroad and at home at once (the two-level game). A deal that voters, budgets or lobbies reject is no deal." },
  { id: "veto", name: "The veto", icon: "✋", goal: 7, short: "Any of the 5 permanent Security Council members can block a substantive resolution, so the Council often cannot act on crises they care about." },
  { id: "hedging", name: "Hedging", icon: "⚖️", goal: 8, short: "Middle powers often avoid fully siding with any great power, keeping security ties with one and trade ties with another." },
  { id: "lenses", name: "Three lenses", icon: "🔭", goal: 3, short: "Realism looks at power and security, liberalism at trade and institutions, constructivism at identity and ideas. Each predicts different things." },
  { id: "brokers", name: "Institutions as brokers", icon: "🤝", goal: 7, short: "Institutions rarely force anyone, but they can host talks, verify deals and give rivals a face-saving way to cooperate." },
  { id: "audit", name: "Dependence audit", icon: "📊", goal: 6, short: "Sizing up a country with data: who it buys from, what share one supplier holds, and how long its reserves last." },
  { id: "deterrence", name: "Signals and deterrence", icon: "🛡️", goal: 4, short: "Military moves send messages. A signal can deter an attack, or be read as a threat and start an escalation spiral." },
  { id: "reputation", name: "Reputation and credibility", icon: "🪙", goal: 4, short: "How you act today sets what others expect tomorrow. Leverage used once can push customers and partners away for good." },
  { id: "infrastructure", name: "Infrastructure as influence", icon: "🏗️", goal: 1, short: "Ports, pipelines and cables tie countries together for decades, so who builds and runs them is a strategic question." },
];
export const CONCEPT_BY_ID = new Map(CONCEPTS.map((c) => [c.id, c]));

/** Points needed for each concept-map level: met, practised, mastered. */
export const CONCEPT_LEVELS = [1, 2, 3] as const;
export const conceptLevel = (points: number) => (points >= 3 ? 3 : points >= 2 ? 2 : points >= 1 ? 1 : 0);
export const CONCEPT_LEVEL_NAMES = ["Unknown", "Met", "Practised", "Mastered"];

/** Statecraft toolkit cards (learning goal 4). A card unlocks the first time the player uses the tool. Back of each card: a 2-line real-history note. */
export const TOOLS: { id: ToolId; name: string; icon: string; what: string; history: string; source: string }[] = [
  { id: "diplomacy", name: "Diplomacy", icon: "🕊️", what: "Talks, mediation and deals. Cheap and flexible, but slow, and it needs a partner willing to talk.", history: "Turkey and the UN brokered the Black Sea Grain Initiative in Istanbul on 22 July 2022, letting Ukraine ship grain during the war.", source: "UN Black Sea Grain Initiative updates, 2023" },
  { id: "economic", name: "Economic tools", icon: "💱", what: "Prices, loans, tolls, subsidies and investment. Fast and measurable, but costly, and money comes with conditions.", history: "In 2024 Egypt expanded its IMF loan programme to $8 billion and signed a $35 billion investment deal with the UAE as canal income fell.", source: "IMF, 2024; Reuters, 2024" },
  { id: "sanctions", name: "Sanctions and controls", icon: "⛔", what: "Cutting trade, finance or technology to change a target's behaviour or capability. They hurt the sender too, and targets adapt.", history: "On 7 October 2022 the U.S. restricted exports of advanced chips and chipmaking tools to China; China placed export controls on gallium and germanium from 1 August 2023.", source: "U.S. Bureau of Industry and Security, 2022; China Ministry of Commerce, 2023" },
  { id: "aid", name: "Aid", icon: "🎁", what: "Money, food or know-how given to build goodwill or stability. Builds ties slowly; can be seen as buying influence.", history: "Under the grain deal, the World Food Programme shipped 725,167 tonnes of Ukrainian wheat to countries including Afghanistan, Ethiopia, Somalia and Yemen.", source: "UN Joint Coordination Centre, July 2023" },
  { id: "alliances", name: "Alliances and coalitions", icon: "🔗", what: "Acting together multiplies power and spreads costs, but partners must agree, and you give up some control.", history: "In 2023 the EU launched AggregateEU so member states could buy gas jointly instead of bidding against each other.", source: "European Commission, 2023" },
  { id: "military", name: "Military signals", icon: "⚓", what: "Escorts, deployments and exercises. They can deter, or provoke. Hard to walk back once sent.", history: "In Operation Earnest Will (1987 to 1988) the U.S. Navy escorted reflagged Kuwaiti tankers through the Gulf during the Iran–Iraq 'Tanker War'.", source: "U.S. Naval History, 1988" },
  { id: "information", name: "Information campaigns", icon: "📣", what: "Shaping how publics and governments see an issue. Cheap and wide-reaching, but credibility is easy to lose.", history: "During Europe's 2022 gas crunch, governments ran energy-saving campaigns while the EU agreed a voluntary 15% cut in gas demand.", source: "Council of the EU, 2022" },
];
export const TOOL_BY_ID = new Map(TOOLS.map((t) => [t.id, t]));

/** Clearance: the campaign's far goal. Earned from concept points. */
export const CLEARANCE = [
  { name: "Junior Aide", at: 0, perk: "Your first crisis desk." },
  { name: "Desk Officer", at: 5, perk: "Advisors now brief you on every crisis in Act 2." },
  { name: "Senior Adviser", at: 12, perk: "You may be asked to sit on the other side of the table." },
  { name: "Deputy Director", at: 20, perk: "Your concept map shows how ideas connect across crises." },
  { name: "Principal", at: 28, perk: "Trusted with the hardest calls. Every crisis is open for replay from any seat." },
] as const;

export function clearanceOf(points: number) {
  let i = 0;
  for (let k = 0; k < CLEARANCE.length; k++) if (points >= CLEARANCE[k].at) i = k;
  const next = CLEARANCE[i + 1];
  return { index: i, ...CLEARANCE[i], next: next ?? null, progress: next ? (points - CLEARANCE[i].at) / (next.at - CLEARANCE[i].at) : 1 };
}
