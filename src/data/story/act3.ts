import type { Chapter } from "@/lib/story/types";

// ---------------------------------------------------------------- 7. The Machine Makers

const chips: Chapter = {
  id: "chips",
  act: 3,
  n: 7,
  title: "The Machine Makers",
  hook: "Only your companies can build these machines. Two great powers want a say in who gets them.",
  role: "Trade and technology minister of Seren",
  setting: "fictional",
  settingNote: "Seren and both great powers are fictional. The real cases are the 2022–2023 chip export controls and China's metal export controls.",
  goals: [4, 5, 6, 8],
  region: "Global technology",
  minutes: "20 min",
  requires: ["supplier"],
  situation: [
    "Seren is a prosperous island state. One of its companies is the only firm in the world that makes a machine needed to produce the most advanced chips.",
    "Seren's security ally has banned its own firms from selling advanced chip tools to its rival, and now asks Seren to do the same.",
    "That rival is Seren's biggest export market for machines. 40,000 Serenese jobs depend on the industry.",
  ],
  echo: {
    chapter: "vote",
    byChoice: {
      yes: "Your ally reminds you, warmly, of how Marenta stood with it at the Security Council. Middle powers who vote with it get listened to.",
      no: "Your ally's envoy brings up the UN vote where Marenta sided with the trading partner. 'We hope Seren will be different.'",
      abstain: "Both great powers' envoys mention, separately, that 'fence-sitting' at the UN did not win Marenta many friends.",
      soften: "Both envoys praise Marenta's bridge-building at the UN, and both expect Seren to choose this time.",
    },
  },
  map: {
    frame: [[-130, -20], [150, 62]],
    pins: [
      { id: "seren", label: "Seren", at: [-28, 47], kind: "you", fictional: true },
      { id: "ally", label: "Security ally", at: [-98, 39], kind: "ally", fictional: true },
      { id: "market", label: "Biggest market", at: [106, 33], kind: "rival", fictional: true },
      { id: "veldhoven", label: "Veldhoven", at: [5.4, 51.42], kind: "city" },
      { id: "hsinchu", label: "Hsinchu", at: [120.97, 24.8], kind: "city" },
      { id: "valley", label: "Silicon Valley", at: [-122.0, 37.4], kind: "city" },
      { id: "shenzhen", label: "Shenzhen", at: [114.06, 22.54], kind: "city" },
    ],
    routes: [
      { id: "toMarket", label: "Machine exports", kind: "trade", points: [[-28, 47], [0, 50], [40, 48], [80, 42], [106, 33]] },
      { id: "toAlly", label: "Security ties", kind: "link", points: [[-28, 47], [-60, 45], [-98, 39]] },
      { id: "metals", label: "Rare metals for chips", kind: "trade", points: [[106, 33], [80, 40], [40, 46], [0, 49], [-28, 47]] },
    ],
    on: ["toMarket", "toAlly", "metals"],
  },
  warmup: {
    prompt: "60-second warm-up: the world's only maker of EUV lithography machines (used for the most advanced chips) is based in one of these places. Tap it.",
    options: ["veldhoven", "hsinchu", "valley", "shenzhen"],
    answer: "veldhoven",
    explain: "ASML, in Veldhoven in the Netherlands, is the only company that makes extreme ultraviolet (EUV) lithography machines. Hsinchu in Taiwan is home to TSMC, the biggest contract chipmaker. Some chokepoints are not straits but companies.",
  },
  data: [
    { label: "Seren's machine exports to the rival", value: "about 30% of the industry's sales", source: "Fictional scenario data", year: "—", fictional: true },
    { label: "U.S. advanced-chip export controls", value: "took effect 7 October 2022", source: "U.S. Bureau of Industry and Security", year: "2022" },
    { label: "China's gallium and germanium export controls", value: "took effect 1 August 2023", source: "China Ministry of Commerce", year: "2023" },
  ],
  meters: [
    { id: "jobs", label: "Industry jobs", icon: "🏭", start: 65, hint: "Health of Seren's chip-tool industry" },
    { id: "ally", label: "Ally ties", icon: "🛡️", start: 60, hint: "Security ally's confidence" },
    { id: "market", label: "Market access", icon: "🌏", start: 60, hint: "Access to the rival's market and metals" },
    { id: "edge", label: "Tech edge", icon: "🔬", start: 70, hint: "How far ahead Seren's technology stays" },
  ],
  advisors: [
    { name: "Lotte de Vries", title: "Defence ministry", persona: "Alliance-first", face: "👩🏼‍💼", says: "Our security depends on the ally. Its request is serious, and our machines can help build weapons we may one day face.", backs: "join" },
    { name: "Ravi Menon", title: "Industry federation", persona: "Business voice", face: "👨🏾‍💼", says: "If we stop selling, our customer will spend billions building its own machines, and in 10 years we will have a competitor. Keep selling.", backs: "refuse" },
    { name: "Ana Ribeiro", title: "Foreign ministry", persona: "Hedger", face: "👩🏽‍💼", says: "Narrow it. Block only the newest machines, keep selling older ones, and negotiate the line with the ally.", backs: "partial" },
  ],
  intel: [
    { id: "unique", title: "How replaceable are we?", body: "No other company can make the newest machine. The ally makes many of the parts inside it, which gives the ally its own leverage over Seren.", pattern: "chokepoint" },
    { id: "retaliation", title: "What could the rival do back?", body: "The rival supplies most of the world's gallium and germanium, metals used in chips and electronics. It has hinted at export limits.", pattern: "leverage" },
    { id: "unions", title: "Unions and parliament", body: "The machine-makers' union backs selling. Parliament's security committee backs the ally. An election is 18 months away." },
  ],
  rounds: [
    {
      id: "r1",
      setup: "The ally's trade envoy arrives with a list of machines it wants restricted. The rival's ambassador asks for a meeting the same afternoon.",
      question: "What is Seren's answer?",
      choices: [
        { id: "join", label: "Join the controls fully", upside: "Locks in the alliance", cost: "Big sales losses; the rival may retaliate", tools: ["sanctions", "alliances"], effects: { jobs: -16, ally: 20, market: -22, edge: 6 }, headline: "Seren joins ally's chip-tool export controls", outcome: "The ally is delighted. The rival calls it 'technological bullying', its orders vanish, and within weeks it announces export limits on 2 metals Seren's factories need.", map: { cut: ["toMarket", "metals"], pulse: ["market"], caption: "Machine sales stop; the rival answers with metal limits" } },
        { id: "partial", label: "Restrict only the most advanced machines", upside: "Keeps most sales and most of the ally's trust", cost: "Both sides may push for more", tools: ["sanctions", "diplomacy"], effects: { jobs: -4, ally: 8, market: -8, edge: 2 }, headline: "Seren curbs sales of top-end chip machines only", outcome: "The ally says it's a start and asks for more next year. The rival protests but keeps buying older machines and doubles its own research budget.", map: { pulse: ["seren"], caption: "Top machines blocked; older ones still sold" } },
        { id: "refuse", label: "Refuse and keep selling", upside: "Jobs and market access protected", cost: "The ally may limit the parts Seren needs, and question the alliance", tools: ["economic"], effects: { jobs: 8, ally: -22, market: 10, edge: -6 }, headline: "Seren rejects ally's request: 'Our trade policy is made in Seren'", outcome: "Sales hold up, but the ally restricts exports of the parts inside Seren's machines and postpones a defence agreement.", map: { cut: ["toAlly"], pulse: ["ally"], caption: "The ally squeezes Seren's parts supply" } },
        { id: "delay", label: "Delay: commission a 6-month review", upside: "Buys time to see what others do", cost: "Both sides see stalling", tools: ["diplomacy"], effects: { jobs: 0, ally: -8, market: -2, edge: 0 }, headline: "Seren orders review of chip-tool exports", outcome: "Nobody is satisfied. The rival rushes to buy as many machines as it can before any ban, and the ally starts briefing journalists about Seren's 'hesitation'.", map: { pulse: ["seren"], caption: "A rush of orders before any ban" } },
      ],
    },
    {
      id: "r2",
      setup: "6 months on, the rival has announced export limits on 2 rare metals used in chips. Seren's factories have 3 months of stock.",
      byPrev: {
        join: "6 months on, the rival's metal limits bite. Seren's factories have 3 months of stock, and the ally asks Seren to also stop servicing machines already sold.",
        partial: "6 months on, the rival has limited exports of 2 rare metals 'for national security'. Seren gets some licences but not all. The ally asks Seren to widen its controls.",
        refuse: "6 months on, the ally's parts restrictions are slowing Seren's production lines, and the rival has limited exports of 2 rare metals to everyone, including Seren.",
        delay: "6 months on, the review is still open, and the rival has limited exports of 2 rare metals to all buyers. Seren's factories have 3 months of stock.",
      },
      question: "How do you respond to the squeeze?",
      choices: [
        { id: "stockpile", label: "Stockpile and fund other metal sources", upside: "Less exposure to any one supplier", cost: "Costly; new mines take years", tools: ["economic", "alliances"], effects: { jobs: -3, ally: 6, market: -2, edge: 4 }, headline: "Seren funds new metal refineries with partners", outcome: "Partners co-invest in new refining capacity and Seren builds a year's stockpile. Metal costs rise, but no single country can switch Seren off.", map: { pulse: ["seren"], caption: "Building new supply lines" } },
        { id: "bargain", label: "Quietly trade licences for licences", upside: "Restores metal supply fast", cost: "The ally may see a side deal", tools: ["diplomacy", "economic"], effects: { jobs: 8, ally: -12, market: 12, edge: -2 }, headline: "Seren and rival agree 'technical arrangement' on exports", outcome: "Metals flow again and some older machines are licensed. The ally is not told everything, and when it finds out, trust drops.", map: { on: ["metals", "toMarket"], cut: [], caption: "A quiet swap restores trade" } },
        { id: "coordinate", label: "Coordinate a joint response with the ally and others", upside: "Shared pressure and shared supply", cost: "You follow the ally's lead; the rival sees a bloc", tools: ["alliances", "information"], effects: { jobs: 2, ally: 14, market: -10, edge: 4 }, headline: "Seren joins allied 'critical minerals club'", outcome: "Allies share stockpiles and plan new mines together. The rival calls it a technology bloc and tightens its controls further.", map: { pulse: ["ally", "seren"], caption: "A minerals club forms" } },
      ],
    },
  ],
  debrief: {
    concept: "hedging",
    named: "A chokepoint does not have to be a strait: one company making one machine can be one too. Seren tried to stay friends with both sides, which is hedging, while each great power used its own chokepoint (parts, metals) as leverage.",
    lenses: {
      realism: "A realist sees a contest for technological power. Advanced chips feed weapons and economies, so great powers will pull allies into controls, and small states must pick a side or pay.",
      liberalism: "A liberal sees costs on all sides: lost sales, slower innovation, duplicated factories. Trade rules and negotiated limits are better than an open tech war.",
      constructivism: "A constructivist asks how Seren sees itself: a loyal member of an alliance of democracies, a neutral trading nation, or a tech power in its own right. Its answer shapes which bargain feels acceptable.",
    },
    otherSide: { capital: "The rival's capital", view: "It sees the controls as an attempt to keep it permanently behind, and its metal limits as a fair answer. Its leaders argue every country restricts exports for security, so why shouldn't it?" },
    ripple: {
      nodes: [
        { id: "ask", label: "Ally's request", x: 8, y: 50 },
        { id: "controls", label: "Export controls", x: 28, y: 30 },
        { id: "sales", label: "Lost sales", x: 28, y: 74 },
        { id: "metals", label: "Metal limits", x: 50, y: 30 },
        { id: "jobs", label: "Jobs & election", x: 50, y: 78 },
        { id: "research", label: "Rival's own R&D", x: 72, y: 74 },
        { id: "supply", label: "New metal sources", x: 72, y: 26 },
        { id: "future", label: "Future edge", x: 92, y: 50 },
      ],
      edges: [["ask", "controls"], ["controls", "sales"], ["controls", "metals"], ["sales", "jobs"], ["sales", "research"], ["metals", "supply"], ["research", "future"], ["supply", "future"]],
      lit: { stockpile: ["metals", "supply", "future"], bargain: ["metals", "sales", "jobs"], coordinate: ["ask", "controls", "metals", "supply"] },
    },
    cases: [
      { title: "Chip export controls", years: "2022–2023", summary: "On 7 October 2022 the U.S. restricted exports of advanced chips and chipmaking tools to China. In 2023 the Netherlands and Japan added their own controls on chipmaking equipment. China announced controls on gallium and germanium exports, which took effect on 1 August 2023.", sources: [{ label: "U.S. export controls on advanced computing (overview)", year: "2022", url: "https://en.wikipedia.org/wiki/United_States_New_Export_Controls_on_Advanced_Computing_and_Semiconductors_to_China" }, { label: "CNBC: China imposes export curbs on chipmaking metals", year: "2023", url: "https://www.cnbc.com/2023/07/04/china-imposes-export-curbs-on-chipmaking-metals-in-tech-war-with-the-us.html" }] },
    ],
    caveat: "Seren merges features of several real countries. Real export controls are negotiated item by item, over years, with many companies involved.",
  },
  reflection: { prompt: "Is it possible for a middle power to stay neutral in a tech rivalry?", options: ["Yes, with skill", "Only for a while", "No, it must choose", "It depends on what it makes"] },
  teaser: "Back at the UN, the roles are reversed. This time you are the great power counting votes.",
  concepts: [
    { id: "hedging", kind: "again" },
    { id: "chokepoint", kind: "again" },
    { id: "leverage", kind: "again" },
    { id: "diversify", kind: "again" },
    { id: "domestic", kind: "again" },
    { id: "lenses", kind: "again" },
    { id: "reputation", kind: "again" },
  ],
};

// ---------------------------------------------------------------- 8. Swing Votes (other side of "The Vote")

const swing: Chapter = {
  id: "swing",
  act: 3,
  n: 8,
  title: "Swing Votes",
  hook: "You hold a veto, but you want to win without using it.",
  role: "UN ambassador of Arkand, a permanent member",
  setting: "fictional",
  settingNote: "Arkand and the other members are fictional. The debrief links to real Security Council and General Assembly votes.",
  goals: [3, 4, 7, 8],
  region: "United Nations",
  minutes: "20 min",
  requires: ["chips"],
  switchSideOf: "vote",
  situation: [
    "Arkand is a great power with a permanent Security Council seat. You want the Council to authorise a peacekeeping mission in a conflict near your borders.",
    "A rival permanent member says it will veto unless the text changes. Even without a veto, you need 9 yes votes.",
    "You count 6 sure votes. 5 elected members, mid-sized countries like Marenta once was, are undecided.",
  ],
  echo: {
    chapter: "vote",
    byChoice: {
      yes: "One undecided ambassador is Marenta's successor. She tells you: 'Last time we voted with the West's side and paid for it in our harvest. What do we get this time?'",
      no: "Marenta's successor reminds you that her country once voted no to protect trade, and was called 'bought'. She will not be pushed around again.",
      abstain: "Marenta's successor explains that abstaining kept her country out of trouble last time. She is inclined to do it again.",
      soften: "Marenta's successor is a known bridge-builder. She offers to help redraft the text, for a price.",
    },
  },
  map: {
    frame: [[-130, 20], [20, 60]],
    pins: [
      { id: "sf", label: "San Francisco", at: [-122.42, 37.77], kind: "city" },
      { id: "nyc", label: "New York", at: [-73.97, 40.75], kind: "hq" },
      { id: "london", label: "London", at: [-0.13, 51.51], kind: "city" },
      { id: "geneva", label: "Geneva", at: [6.14, 46.2], kind: "city" },
    ],
    routes: [],
    on: [],
  },
  warmup: {
    prompt: "60-second warm-up: tap the city where the UN Charter was signed in 1945.",
    options: ["sf", "nyc", "london", "geneva"],
    answer: "sf",
    explain: "50 countries signed the UN Charter in San Francisco on 26 June 1945. The first General Assembly met in London in 1946; the UN later settled in New York.",
  },
  data: [
    { label: "Votes needed", value: "9 of 15, and no veto", source: "UN Charter, Art. 27", year: "1965 amendment" },
    { label: "Uniting for Peace", value: "lets the General Assembly meet when the Council is deadlocked", source: "UN General Assembly resolution 377 (V)", year: "1950" },
    { label: "Arkand's sure votes", value: "6 of 15", source: "Fictional scenario data", year: "—", fictional: true },
  ],
  meters: [
    { id: "votes", label: "Vote count", icon: "🗳️", start: 40, hint: "How close you are to 9 yes votes" },
    { id: "goodwill", label: "Goodwill", icon: "💐", start: 55, hint: "How small states feel about Arkand" },
    { id: "budget", label: "Aid budget", icon: "💰", start: 60, hint: "Money left for promises" },
    { id: "rival", label: "Rival relations", icon: "🧊", start: 40, hint: "Ties with the rival permanent member" },
    { id: "home", label: "Support at home", icon: "🏠", start: 55, hint: "How Arkand's parliament and press see your strategy" },
  ],
  advisors: [
    { name: "Col. Mark Ashdown", title: "Military attaché", persona: "Blunt", face: "👨🏼‍✈️", says: "Remind the swing states who protects their sea lanes. A few phone calls from our capital will do it.", backs: "pressure" },
    { name: "Fatima Diallo", title: "Development agency", persona: "Generous", face: "👩🏿‍💼", says: "Offer real help: disaster funds, scholarships, a seat at the table. Small states remember who treats them as partners.", backs: "aid" },
    { name: "Tomas Lind", title: "Legal counsel", persona: "Compromiser", face: "🧑🏼‍⚖️", says: "Change the text so the rival can abstain instead of veto. A weaker mission that exists beats a strong one that doesn't.", backs: "compromise" },
  ],
  intel: [
    { id: "veto", title: "Can the rival block it?", body: "Yes. One negative vote from any permanent member kills the text, but an abstention by a permanent member does not count as a veto. The rival has abstained on similar texts before when its concerns were met.", pattern: "veto" },
    { id: "needs", title: "What do the swing states want?", body: "2 want disaster aid, 1 wants trade access, 1 wants the mission led by regional troops, and 1 will follow whatever its biggest trading partner does.", pattern: "hedging" },
    { id: "gaplan", title: "Plan B", body: "If the Council is blocked, the General Assembly could debate the crisis under the Uniting for Peace procedure. Its resolutions are recommendations, not binding orders.", pattern: "brokers" },
  ],
  rounds: [
    {
      id: "r1",
      setup: "The vote is in 3 days. Your capital wants 9 yes votes and no veto.",
      question: "How do you win the swing votes?",
      choices: [
        { id: "pressure", label: "Lean on them: hint at consequences", upside: "Fast and cheap", cost: "Breeds resentment; may push them toward the rival", tools: ["information", "alliances"], effects: { votes: 10, goodwill: -20, budget: 0, rival: -6, home: 4 }, headline: "Arkand 'reminds' Council members of their commitments", outcome: "2 swing states fall into line. 2 others complain publicly of bullying, and the rival invites them to a summit.", map: { pulse: ["nyc"], caption: "8 likely yes votes; resentment building" } },
        { id: "aid", label: "Offer aid and attention", upside: "Builds lasting goodwill", cost: "Expensive; looks like buying votes", tools: ["aid", "diplomacy"], effects: { votes: 14, goodwill: 12, budget: -20, rival: 0, home: -8 }, headline: "Arkand announces disaster fund for small island states", outcome: "3 swing states lean yes, and one calls Arkand 'a real partner'. Opposition politicians at home ask why aid is being handed out 'for votes'.", map: { pulse: ["nyc"], caption: "9 likely yes votes" } },
        { id: "compromise", label: "Rewrite the text so the rival can abstain", upside: "Avoids the veto", cost: "A weaker mission; hawks at home call it surrender", tools: ["diplomacy"], effects: { votes: 16, goodwill: 8, budget: 0, rival: 14, home: -14 }, headline: "Arkand softens peacekeeping text after rival's objections", outcome: "The rival signals it may abstain. The mission's mandate is narrower, and your defence ministry is furious.", map: { pulse: ["nyc"], caption: "Veto threat fading; mandate narrower" } },
        { id: "ga", label: "Skip the Council and go to the General Assembly", upside: "No veto there", cost: "Assembly resolutions are only recommendations", tools: ["diplomacy", "information"], effects: { votes: 4, goodwill: 6, budget: 0, rival: -10, home: 2 }, headline: "Arkand takes crisis to General Assembly", outcome: "The Assembly passes a resolution by a large margin, a moral win. But it cannot authorise a binding mission, and the rival calls it grandstanding.", needsIntel: "gaplan", map: { pulse: ["nyc"], caption: "A big Assembly majority, but no binding mission" } },
      ],
    },
    {
      id: "r2",
      setup: "The night before the vote, the count is close.",
      byPrev: {
        pressure: "The night before the vote you have 8 yes votes. 2 swing states you pressured are wavering, and the rival is offering them trade deals.",
        aid: "The night before the vote you have 9 likely yes votes. But the rival still threatens a veto unless the mission excludes troops from Arkand.",
        compromise: "The night before the vote you have 10 likely yes votes and the rival says it will abstain, if the mission's term is cut from 2 years to 6 months.",
        ga: "The Assembly vote is done. Back at the Council, the rival offers to discuss a smaller observer mission instead.",
      },
      question: "Final move?",
      choices: [
        { id: "call", label: "Call the vote now", upside: "Forces everyone to show their hand", cost: "May end in a veto, or a loss", tools: ["diplomacy"], effects: { votes: 6, goodwill: 0, budget: 0, rival: -8, home: 4 }, headline: "Council votes on Arkand's peacekeeping resolution", outcome: "10 members vote yes, but the rival votes no, and its veto kills the text. Every member's position is now on the record, including the rival's, and the Assembly will have to debate the veto.", map: { pulse: ["nyc"], caption: "10 yes, 1 no (veto), 4 abstain: not adopted" }, vote: { yes: 10, no: 1, abstain: 4, veto: true, adopted: false } },
        { id: "accept", label: "Accept the rival's last condition", upside: "A mission that actually happens", cost: "Smaller and shorter than you wanted", tools: ["diplomacy"], effects: { votes: 14, goodwill: 6, budget: 0, rival: 10, home: -10 }, headline: "Council approves scaled-back mission; rival abstains", outcome: "The resolution passes with the rival abstaining. Peacekeepers deploy within weeks, with a short mandate. Hawks at home call it a half-measure; aid groups call it a start.", map: { pulse: ["nyc"], caption: "11 yes, 0 no, 4 abstain: adopted" }, vote: { yes: 11, no: 0, abstain: 4, veto: false, adopted: true } },
        { id: "wait", label: "Postpone and keep building support", upside: "Avoids a public defeat", cost: "The conflict goes on while you wait", tools: ["diplomacy", "aid"], effects: { votes: 4, goodwill: 4, budget: -8, rival: 0, home: -4 }, headline: "Council vote postponed as talks continue", outcome: "No defeat, no mission. Reports from the conflict zone grow worse while diplomats talk.", map: { pulse: ["nyc"], caption: "Vote postponed" } },
      ],
    },
  ],
  debrief: {
    concept: "veto",
    named: "From the great power's seat, the veto looks like a wall you must get around, not just a tool you hold. You learned to count votes, and that small states hedge for good reasons: the same ones you had as Marenta.",
    lenses: {
      realism: "A realist sees the Council as a mirror of great-power interests. Arkand wins only what the rival can tolerate, because the veto protects every permanent member's core interests.",
      liberalism: "A liberal sees the Council, flaws and all, as a place where rivals can still agree on limited joint action, and where small states' votes matter.",
      constructivism: "A constructivist notices how Arkand and the swing states talk about 'partnership' and 'responsibility', and how a reputation for bullying or generosity changes votes for years.",
    },
    otherSide: { capital: "A swing state", view: "To the elected members, Arkand's mission might bring stability, or foreign troops near their region. Their votes are bargaining chips in a game where they have few others, so making Arkand wait is reasonable, not disloyal." },
    ripple: {
      nodes: [
        { id: "crisis", label: "Conflict", x: 8, y: 50 },
        { id: "draft", label: "Draft text", x: 28, y: 50 },
        { id: "rival", label: "Rival's veto threat", x: 48, y: 24 },
        { id: "swing", label: "Swing votes", x: 48, y: 76 },
        { id: "aid", label: "Aid & pressure", x: 68, y: 86 },
        { id: "result", label: "Council result", x: 72, y: 46 },
        { id: "mission", label: "Peacekeepers", x: 92, y: 30 },
        { id: "rep", label: "Arkand's reputation", x: 92, y: 74 },
      ],
      edges: [["crisis", "draft"], ["draft", "rival"], ["draft", "swing"], ["aid", "swing"], ["rival", "result"], ["swing", "result"], ["result", "mission"], ["aid", "rep"], ["result", "rep"]],
      lit: { call: ["rival", "swing", "result", "rep"], accept: ["draft", "rival", "result", "mission"], wait: ["swing", "aid", "rep"] },
    },
    cases: [
      { title: "When the Council is blocked", years: "1950 & 2022", summary: "In 1950 the General Assembly adopted 'Uniting for Peace' so it could meet when the Council was deadlocked. In 2022, after a Russian veto in the Council, the Assembly passed resolution ES-11/1 by 141 votes to 5, with 35 abstentions. Assembly resolutions are recommendations, not binding orders.", sources: [{ label: "UN General Assembly resolution ES-11/1", year: "2022", url: "https://en.wikipedia.org/wiki/United_Nations_General_Assembly_Resolution_ES-11/1" }, { label: "UN Security Council veto power (overview)", year: "2026", url: "https://en.wikipedia.org/wiki/United_Nations_Security_Council_veto_power" }] },
    ],
    caveat: "Real peacekeeping mandates are negotiated over weeks and depend on troop contributors and budgets. The game keeps only the vote politics.",
  },
  reflection: { prompt: "Does the veto help keep the peace, or stop the UN from acting?", options: ["Keeps great powers inside the UN", "Stops the UN from acting", "Both", "I'm not sure yet"] },
  teaser: "One last cable: a small island state needs a port, and two powers are offering to build it.",
  concepts: [
    { id: "veto", kind: "again" },
    { id: "hedging", kind: "again" },
    { id: "brokers", kind: "again" },
    { id: "lenses", kind: "again" },
    { id: "reputation", kind: "again" },
  ],
};

// ---------------------------------------------------------------- 9. The Harbour Offer

const port: Chapter = {
  id: "port",
  act: 3,
  n: 9,
  title: "The Harbour Offer",
  hook: "A deep-water port could make your island rich, or make it someone else's base.",
  role: "Prime minister's chief adviser in Maravelle",
  setting: "fictional",
  settingNote: "Maravelle is a fictional island state. The real case is Sri Lanka's Hambantota port, and the debate over it is presented from both sides.",
  goals: [1, 4, 5, 6, 8],
  region: "Indian Ocean",
  minutes: "25 min",
  requires: ["swing"],
  situation: [
    "Maravelle is a small island state beside one of the busiest shipping lanes in the Indian Ocean. It has no deep-water port.",
    "Two great powers have offered to fund one: one with a big, fast loan from its state banks, the other with a smaller grant and private investors.",
    "The country already owes a lot abroad, and the opposition says the port is a vanity project.",
  ],
  echo: {
    chapter: "chips",
    byChoice: {
      join: "Both lenders know Seren once sided fully with its ally. The rival lender's envoy asks, pointedly, whether Maravelle will be 'as independent'.",
      partial: "The envoys recall Seren's careful middle path on chip machines. They expect Maravelle to bargain the same way.",
      refuse: "The envoys recall that Seren once told its ally no. The ally's lender is wary; the rival's lender is warm.",
      delay: "The envoys recall Seren's long 'review'. Both set short deadlines this time.",
    },
  },
  map: {
    frame: [[40, -22], [110, 22]],
    pins: [
      { id: "maravelle", label: "Maravelle", at: [84, -10], kind: "you", fictional: true },
      { id: "malacca", label: "Strait of Malacca", at: [100.3, 3.2], kind: "chokepoint" },
      { id: "hormuz", label: "Strait of Hormuz", at: [56.4, 26.0], kind: "chokepoint" },
      { id: "bab", label: "Bab el-Mandeb", at: [43.4, 12.6], kind: "chokepoint" },
      { id: "hambantota", label: "Hambantota", at: [81.1, 6.12], kind: "port" },
    ],
    routes: [
      { id: "lane", label: "East–West shipping lane", kind: "ship", points: [[43.4, 12.6], [52, 12.5], [62, 9], [75, 5.8], [88, 5.8], [96, 5.6], [100.3, 3.2]] },
      { id: "spur", label: "Port link", kind: "ship", points: [[84, -10], [83, -2], [82, 5.8]] },
    ],
    on: ["lane"],
  },
  warmup: {
    prompt: "60-second warm-up: ships on this lane head east into the Pacific through one narrow strait. Tap it.",
    options: ["malacca", "hormuz", "bab", "hambantota"],
    answer: "malacca",
    explain: "The Strait of Malacca, between Malaysia, Singapore and Indonesia, links the Indian Ocean to the South China Sea. A port near a busy lane is valuable for trade, and for navies.",
  },
  data: [
    { label: "Maravelle's foreign debt", value: "about 70% of GDP", source: "Fictional scenario data", year: "—", fictional: true },
    { label: "Hambantota lease", value: "99 years; China Merchants Port took a 70% stake for $1.12 billion", source: "Port agreement records", year: "2017" },
    { label: "Sri Lanka's debt default", value: "suspended foreign debt payments in April 2022", source: "Government of Sri Lanka", year: "2022" },
  ],
  meters: [
    { id: "growth", label: "Growth", icon: "📈", start: 45, hint: "Jobs and trade the port could bring" },
    { id: "debt", label: "Debt burden", icon: "⛓️", start: 60, hint: "Higher is worse", higherIsWorse: true },
    { id: "freedom", label: "Freedom of action", icon: "🧭", start: 60, hint: "How independent Maravelle stays" },
    { id: "trust", label: "Public trust", icon: "🗳️", start: 50, hint: "Support for the government's choice" },
  ],
  advisors: [
    { name: "Ishaan Perera", title: "Finance secretary", persona: "Debt-wary", face: "👨🏽‍💼", says: "We cannot afford another big loan. Take the grant, accept a smaller port, and keep our credit rating.", backs: "grant" },
    { name: "Malia Tupou", title: "Ports authority", persona: "Builder", face: "👩🏽‍🔧", says: "The big loan builds the port we need, in 3 years instead of 8. Every year without it, ships sail past us.", backs: "loan" },
    { name: "Ahmed Rasheed", title: "Foreign ministry", persona: "Balancer", face: "👨🏽‍💼", says: "Split it. Let one power build the port and the other run the terminal, with rules that no navy gets special access.", backs: "split" },
  ],
  intel: [
    { id: "navy", title: "Who could use the harbour?", body: "A deep-water port near a major lane can host warships for supplies and repairs. Both powers' navies would value access, and each fears the other getting it.", pattern: "deterrence" },
    { id: "debt", title: "Debt sustainability", body: "Maravelle's debt payments already take a fifth of government revenue. If port income disappoints, the government may have to renegotiate or hand over assets.", pattern: "audit" },
    { id: "lane", title: "The shipping lane", body: "Ships on this lane pass between 3 chokepoints. A port here could serve as a refuelling and transfer hub, if shipping lines choose to call.", pattern: "chokepoint" },
  ],
  rounds: [
    {
      id: "r1",
      setup: "Both offers expire in 30 days. The prime minister wants a recommendation the cabinet can defend.",
      question: "Which offer?",
      choices: [
        { id: "loan", label: "Take the big, fast loan", upside: "A big port in 3 years", cost: "Heavy debt; the lender gains influence", tools: ["economic"], effects: { growth: 18, debt: 20, freedom: -12, trust: 4 }, headline: "Maravelle signs major port loan", outcome: "Cranes rise fast and the opening is a celebration. But debt payments jump, and the lender's state firm will operate the terminal for 20 years.", map: { on: ["spur"], pulse: ["maravelle"], caption: "A big port, built fast" } },
        { id: "grant", label: "Take the smaller grant and private money", upside: "Little new debt", cost: "Smaller port; slower; the other power is offended", tools: ["economic", "alliances"], effects: { growth: 8, debt: 2, freedom: 2, trust: -4 }, headline: "Maravelle picks grant-backed port plan", outcome: "Construction is slow and the port is modest. Debt stays steady. The other power cools its relations and cancels a scholarship programme.", map: { on: ["spur"], pulse: ["maravelle"], caption: "A smaller port, slowly" } },
        { id: "split", label: "Split it: one builds, the other operates", upside: "Neither power dominates", cost: "Complex; both may walk away", tools: ["diplomacy"], effects: { growth: 10, debt: 8, freedom: 10, trust: 2 }, headline: "Maravelle proposes shared port model", outcome: "After tough talks, one power agrees to build and the other's firm to run a terminal. Contracts are complicated, and both sides watch each other closely.", map: { on: ["spur"], pulse: ["maravelle"], caption: "A shared port, carefully balanced" } },
        { id: "rules", label: "Accept a deal only with a 'no navy' clause", upside: "Keeps the port commercial", cost: "Lenders may offer less", tools: ["diplomacy", "military"], effects: { growth: 6, debt: 6, freedom: 16, trust: 6 }, headline: "Maravelle: port open to all ships, no foreign bases", outcome: "Writing the clause into law reassures neighbours. One lender cuts its offer; the other accepts. (You thought ahead about who could use the harbour.)", needsIntel: "navy", map: { on: ["spur"], pulse: ["maravelle"], caption: "A commercial port with a no-bases law" } },
      ],
    },
    {
      id: "r2",
      setup: "5 years on, the port is open, but traffic is below forecasts. Revenue covers half of the loan payments.",
      byPrev: {
        loan: "5 years on, the port is open but ships are fewer than forecast. Payments to the lender take a quarter of revenue. The lender proposes swapping debt for a 99-year lease.",
        grant: "5 years on, the small port is busy, but too small for the largest ships. The power you turned down offers a big expansion loan.",
        split: "5 years on, the shared port works, but the two operators accuse each other of spying. One asks Maravelle to expel the other.",
        rules: "5 years on, the port is open and growing slowly. A warship asks to dock for 'emergency repairs', a test of your no-navy rule.",
      },
      question: "A hard choice arrives. What do you do?",
      choices: [
        { id: "lease", label: "Swap debt for a long lease", upside: "Debt relief now", cost: "Loss of control for generations; public anger", tools: ["economic"], effects: { growth: 4, debt: -18, freedom: -20, trust: -16 }, headline: "Maravelle leases port in debt swap", outcome: "The debt shrinks. Protesters march on parliament carrying signs reading 'Not for sale', and neighbouring navies watch closely.", map: { pulse: ["maravelle"], caption: "Port leased for 99 years" } },
        { id: "imf", label: "Go to the IMF and restructure all debts", upside: "Treats every lender alike", cost: "Austerity; slow; lenders must agree", tools: ["economic", "diplomacy"], effects: { growth: -6, debt: -12, freedom: 4, trust: -8 }, headline: "Maravelle seeks IMF programme, debt restructuring", outcome: "Talks with all creditors take 2 years. Spending cuts hurt, but no single lender gets the port.", map: { pulse: ["maravelle"], caption: "Debt talks with every lender" } },
        { id: "invite", label: "Invite more shipping lines and partners", upside: "Grows income; more partners mean more balance", cost: "Needs discounts and new investment", tools: ["economic", "diplomacy"], effects: { growth: 12, debt: 2, freedom: 8, trust: 6 }, headline: "Maravelle courts global shipping lines with new free-trade zone", outcome: "3 new lines start calling, and a third country invests in a fuel terminal. Income rises slowly, and no power has the port to itself.", map: { on: ["spur", "lane"], pulse: ["maravelle"], caption: "More ships call at Maravelle" } },
      ],
    },
  ],
  debrief: {
    concept: "infrastructure",
    named: "Like the pipelines and terminals you met before, a port ties countries together for decades: infrastructure as influence. This crisis draws together everything you have met: chokepoints, leverage, hedging, domestic pressure, and the signals that navies send.",
    lenses: {
      realism: "A realist sees a strategic base disguised as a port. Great powers fund ports near shipping lanes to gain access for their navies, so a small state must guard against becoming a pawn.",
      liberalism: "A liberal sees an investment problem: ports bring trade if they are well planned, transparent and open to all, and institutions like the IMF help when debts go wrong.",
      constructivism: "A constructivist looks at the stories told about the port. Is it a 'debt trap', a 'win-win partnership', or 'national pride'? Those labels shape what voters and neighbours accept.",
    },
    otherSide: { capital: "Both lenders", view: "The big lender sees itself as building infrastructure others refused to fund and expects a return. The other power sees a rival gaining a foothold on a vital sea lane. Each calls the other's offer the dangerous one." },
    ripple: {
      nodes: [
        { id: "offer", label: "Port offers", x: 8, y: 50 },
        { id: "loan", label: "Loan size", x: 26, y: 28 },
        { id: "port", label: "Port built", x: 26, y: 74 },
        { id: "traffic", label: "Ship traffic", x: 48, y: 74 },
        { id: "debt", label: "Debt payments", x: 48, y: 28 },
        { id: "lease", label: "Asset leases", x: 70, y: 28 },
        { id: "navies", label: "Navy access", x: 70, y: 74 },
        { id: "politics", label: "Public anger", x: 92, y: 30 },
        { id: "neighbours", label: "Neighbours' alarm", x: 92, y: 74 },
      ],
      edges: [["offer", "loan"], ["offer", "port"], ["port", "traffic"], ["loan", "debt"], ["traffic", "debt"], ["debt", "lease"], ["lease", "politics"], ["lease", "navies"], ["navies", "neighbours"]],
      lit: { lease: ["debt", "lease", "politics", "navies"], imf: ["debt", "loan", "politics"], invite: ["port", "traffic", "debt"] },
    },
    cases: [
      { title: "Hambantota port, Sri Lanka", years: "2017–2022", summary: "Sri Lanka built Hambantota port with Chinese loans. In July 2017, struggling with debt, it leased the port for 99 years to China Merchants Port, which took a 70% stake for $1.12 billion. Sri Lanka suspended foreign debt payments in April 2022.", sources: [{ label: "Hambantota International Port (overview)", year: "2024", url: "https://en.wikipedia.org/wiki/Hambantota_International_Port" }] },
      { title: "The 'debt trap' debate", years: "2018–today", summary: "Some officials and analysts call Hambantota a 'debt trap', where loans are used to gain strategic assets. Other researchers argue the port was Sri Lanka's own idea, most of its debt was owed to other lenders, and the lease money went to repay other debts. Both views are widely held; the game takes no side.", sources: [{ label: "Chatham House: 'Debunking the myth of debt-trap diplomacy'", year: "2020" }, { label: "Hambantota debate summary", year: "2024", url: "https://en.wikipedia.org/wiki/Hambantota_International_Port" }] },
    ],
    caveat: "Maravelle is invented and its numbers are made up. Real port deals involve many lenders, contractors and local interests, and outcomes take decades to judge.",
  },
  reflection: { prompt: "Looking back over the campaign, which lens do you trust most?", options: ["Realism", "Liberalism", "Constructivism", "It depends on the crisis"] },
  teaser: "Your desk is quiet, for now. Replay any crisis from another choice and see how the ripples change.",
  concepts: [
    { id: "infrastructure", kind: "again" },
    { id: "chokepoint", kind: "again" },
    { id: "leverage", kind: "again" },
    { id: "hedging", kind: "again" },
    { id: "domestic", kind: "again" },
    { id: "brokers", kind: "again" },
    { id: "deterrence", kind: "again" },
    { id: "audit", kind: "again" },
    { id: "lenses", kind: "again" },
  ],
};

export const ACT3: Chapter[] = [chips, swing, port];
