import type { Chapter } from "@/lib/story/types";

// Shared geography (approximate sea lanes, drawn as simple polylines).
export const PLACES = {
  suez: [32.35, 30.6],
  bab: [43.4, 12.6],
  hormuz: [56.4, 26.6],
  malacca: [100.3, 3.2],
  gibraltar: [-5.6, 35.95],
  cape: [18.47, -34.35],
  bosphorus: [29.05, 41.12],
} as const;

const RED_SEA_ROUTE: [number, number][] = [
  [103.8, 1.3], [95, 6], [80, 5.5], [60, 12], [51, 12.5], [43.4, 12.6], [39, 19], [34.5, 27.5], [32.55, 29.9], [32.3, 31.3], [25, 33.5], [12, 37.3], [-5.6, 35.95], [-9.5, 38], [-9.8, 43], [-5, 48.5], [4.1, 52],
];
const CAPE_ROUTE: [number, number][] = [
  [103.8, 1.3], [95, -2], [75, -10], [55, -25], [35, -35], [18.5, -35.4], [10, -25], [-2, -5], [-18, 12], [-18, 28], [-11, 37], [-9.8, 43], [-5, 48.5], [4.1, 52],
];

// ---------------------------------------------------------------- 1. The Canal Goes Quiet

const canal: Chapter = {
  id: "canal",
  act: 1,
  n: 1,
  title: "The Canal Goes Quiet",
  hook: "Ships are vanishing from the Suez Canal, and with them Egypt's dollars.",
  role: "Egypt's finance minister",
  setting: "real",
  settingNote: "Real country and real background. Your decisions and their results are simulated.",
  goals: [1, 2, 4, 5],
  region: "Middle East & North Africa",
  minutes: "15 min",
  requires: [],
  situation: [
    "Attacks on merchant ships in the Red Sea have pushed the big shipping lines to send their vessels the long way, around the southern tip of Africa.",
    "Canal traffic is collapsing. The canal is one of Egypt's biggest earners of foreign currency, and you need those dollars to pay for imported wheat and fuel.",
    "The president wants your recommendation by morning.",
  ],
  map: {
    frame: [[-20, -38], [106, 55]],
    you: "EGY",
    pins: [
      { id: "suez", label: "Suez Canal", at: [32.35, 30.6], kind: "chokepoint" },
      { id: "bab", label: "Bab el-Mandeb", at: [43.4, 12.6], kind: "chokepoint" },
      { id: "cape", label: "Cape of Good Hope", at: [18.47, -34.35], kind: "city" },
      { id: "gibraltar", label: "Strait of Gibraltar", at: [-5.6, 35.95], kind: "chokepoint" },
      { id: "hormuz", label: "Strait of Hormuz", at: [56.4, 26.6], kind: "chokepoint" },
      { id: "cairo", label: "Cairo", at: [31.24, 30.04], kind: "you", labelSide: "left" },
      { id: "rotterdam", label: "Rotterdam", at: [4.4, 51.9], kind: "port" },
      { id: "singapore", label: "Singapore", at: [103.8, 1.3], kind: "port" },
    ],
    routes: [
      { id: "red", label: "Asia–Europe via Suez", kind: "ship", points: RED_SEA_ROUTE },
      { id: "capeRoute", label: "Around Africa", kind: "ship", points: CAPE_ROUTE },
    ],
    on: ["capeRoute"],
    cut: ["red"],
  },
  warmup: {
    prompt: "60-second warm-up: tap the narrow strait at the southern mouth of the Red Sea, where the attacks are happening.",
    options: ["bab", "hormuz", "gibraltar", "suez"],
    answer: "bab",
    explain: "Bab el-Mandeb, between Yemen and Djibouti, is about 30 km wide at its narrowest. Ships heading for Suez from Asia must pass it first.",
  },
  data: [
    { label: "Suez Canal revenue, 2023", value: "$10.25 billion (record)", source: "Suez Canal Authority via AP", year: "2023" },
    { label: "Suez Canal revenue, 2024", value: "$3.99 billion, down about 61%", source: "Suez Canal Authority via AP", year: "2024" },
    { label: "Ships through the canal", value: "26,000+ in 2023, 13,213 in 2024", source: "Suez Canal Authority via AP", year: "2024" },
  ],
  meters: [
    { id: "reserves", label: "Foreign currency", icon: "💵", start: 40, hint: "Dollars on hand to pay for imports" },
    { id: "bread", label: "Bread prices", icon: "🍞", start: 55, hint: "Higher is worse for families", higherIsWorse: true },
    { id: "mood", label: "Public mood", icon: "🙂", start: 50, hint: "How patient the public feels" },
    { id: "ties", label: "Regional ties", icon: "🤝", start: 55, hint: "Relations with neighbours and Gulf partners" },
  ],
  advisors: [
    { name: "Dr. Nour Hassan", title: "Central bank liaison", persona: "Cautious", face: "👩🏽‍💼", says: "We have weeks of import cover, not months. Take the emergency money now and argue about conditions later.", backs: "loan" },
    { name: "Gen. (ret.) Tarek Saleh", title: "Security adviser", persona: "Hawkish", face: "👨🏽‍✈️", says: "Money will not bring ships back. Only a safe route will. Join the naval mission and be part of the solution.", backs: "navy" },
    { name: "Mona Fawzy", title: "Trade envoy", persona: "Pragmatic", face: "🧕🏽", says: "Shipping lines respond to prices. Cut tolls and some captains will come back. Stay out of the fighting.", backs: "tolls" },
  ],
  intel: [
    { id: "routes", title: "Shipping routes and insurers", body: "Going around Africa adds roughly 10 to 14 days to an Asia–Europe trip and burns far more fuel. Insurers have raised war-risk premiums for the Red Sea, and many will not cover ships at all.", pattern: "chokepoint" },
    { id: "budget", title: "Your import bill", body: "Egypt is one of the world's largest wheat importers. Bread is subsidised, so when dollars run short the budget, not just families, takes the hit.", pattern: "ripple" },
    { id: "neighbours", title: "Neighbours' views", body: "Some Arab governments oppose a Western-led naval mission and worry about being seen to side against the attackers' backers. Others quietly welcome it." },
  ],
  rounds: [
    {
      id: "r1",
      setup: "The latest figures land on your desk: canal transits are down by half compared with last year.",
      question: "What do you recommend?",
      choices: [
        { id: "tolls", label: "Cut canal tolls to win ships back", upside: "Some traffic may return", cost: "Lower income per ship; does nothing about the attacks", tools: ["economic"], effects: { reserves: -3, bread: 2, mood: 1, ties: 0 }, headline: "Egypt slashes Suez tolls in bid to lure back shippers", outcome: "A few smaller lines test the route again, but the biggest carriers say the danger, not the price, is the problem. Revenue per ship falls, so total income barely moves.", map: { pulse: ["suez"], caption: "A trickle of ships returns; most keep sailing around Africa" } },
        { id: "loan", label: "Seek emergency loans from the IMF or Gulf states", upside: "Fast cash to cover imports", cost: "Lenders attach conditions, such as subsidy cuts, that anger the public", tools: ["economic"], effects: { reserves: 22, bread: 12, mood: -14, ties: 6 }, headline: "Finance minister secures emergency financing; subsidy cuts to follow", outcome: "Dollars arrive within weeks and the wheat ships keep coming. But the lenders want subsidy cuts, and the price of bread rises. Small protests break out in two cities.", map: { pulse: ["cairo"], caption: "Wheat imports secured; bread prices rise in Cairo" } },
        { id: "navy", label: "Join an international naval mission", upside: "Could make the route safe again", cost: "Risk of being drawn into a conflict; tension with neighbours who oppose it", tools: ["military", "alliances"], effects: { reserves: 8, bread: 0, mood: -4, ties: -14 }, headline: "Egypt joins naval patrols in the Red Sea", outcome: "Escorted convoys begin, and some ships return. But attacks continue on unescorted vessels, a patrol ship is targeted, and two neighbours publicly criticise your decision.", map: { on: ["red"], cut: [], pulse: ["bab"], caption: "Escorted convoys use the canal again, but risk remains" } },
        { id: "talks", label: "Stay neutral and push for a diplomatic deal", upside: "Avoids taking sides", cost: "Slow; revenue keeps falling while talks drag on", tools: ["diplomacy"], effects: { reserves: -10, bread: 4, mood: -3, ties: 10 }, headline: "Cairo hosts talks, urges restraint from all sides in the Red Sea", outcome: "Regional capitals praise your even-handedness, and talks begin. Meanwhile the ships stay away for months and the reserves keep draining.", map: { pulse: ["cairo", "bab"], caption: "Talks begin; ships keep sailing around Africa" } },
      ],
    },
  ],
  debrief: {
    concept: "chokepoint",
    named: "What you just felt has a name: a chokepoint. When a narrow passage carries a big share of trade, a few attacks far from Egypt can drain Egypt's treasury, raise freight costs in Europe and push up bread prices in Cairo. That chain is a ripple effect.",
    lenses: {
      realism: "A realist sees a weak point that others can squeeze. Whoever can threaten Bab el-Mandeb gains leverage over Egypt and over world trade, so states will compete to control or protect it.",
      liberalism: "A liberal sees shared losses: shippers, European buyers, Asian exporters and Egypt all lose together. That shared pain creates reasons to cooperate through joint patrols, insurance pools and talks.",
      constructivism: "A constructivist asks who sees whom as friend or enemy. Whether a country joins a naval mission depends on regional loyalties and on how its public sees the attackers and the mission's leaders.",
    },
    otherSide: { capital: "A European port city", view: "For a port manager in Rotterdam the same crisis looks like late deliveries and higher freight bills. Europe wants the route reopened fast, but has little say over Egypt's budget or public mood." },
    ripple: {
      nodes: [
        { id: "attacks", label: "Red Sea attacks", x: 8, y: 50 },
        { id: "reroute", label: "Ships reroute", x: 28, y: 28 },
        { id: "insurance", label: "Insurance costs", x: 28, y: 72 },
        { id: "revenue", label: "Canal revenue", x: 48, y: 50 },
        { id: "dollars", label: "Dollar shortage", x: 66, y: 30 },
        { id: "conditions", label: "Loan conditions", x: 66, y: 72 },
        { id: "bread", label: "Bread prices", x: 84, y: 30 },
        { id: "protests", label: "Public anger", x: 92, y: 62 },
        { id: "ties", label: "Regional ties", x: 48, y: 90 },
      ],
      edges: [["attacks", "reroute"], ["attacks", "insurance"], ["reroute", "revenue"], ["insurance", "revenue"], ["revenue", "dollars"], ["dollars", "bread"], ["dollars", "conditions"], ["conditions", "bread"], ["bread", "protests"], ["attacks", "ties"], ["ties", "revenue"]],
      lit: {
        tolls: ["reroute", "revenue", "dollars"],
        loan: ["dollars", "conditions", "bread", "protests"],
        navy: ["attacks", "reroute", "ties", "revenue"],
        talks: ["attacks", "ties", "revenue", "dollars"],
      },
    },
    cases: [
      { title: "Red Sea shipping crisis", years: "2023–2024", summary: "From late 2023, attacks on merchant ships near Bab el-Mandeb led major lines to reroute around Africa. Suez revenue fell from a record $10.25 billion in 2023 to $3.99 billion in 2024. In 2024 Egypt expanded its IMF programme to $8 billion and signed a $35 billion UAE investment deal.", sources: [{ label: "AP via Africanews: Egypt's Suez revenue plunged in 2024", year: "2025", url: "https://www.africanews.com/2025/04/17/egypts-revenue-from-the-suez-canal-plunged-sharply-in-2024/" }, { label: "IMF: Egypt Extended Fund Facility review", year: "2024" }] },
      { title: "Ever Given blocks the canal", years: "2021", summary: "A giant container ship ran aground and blocked the canal for 6 days (23 to 29 March 2021). Lloyd's List estimated about $9.6 billion of trade was held up each day.", sources: [{ label: "Lloyd's List estimate, reported widely", year: "2021", url: "https://en.wikipedia.org/wiki/2021_Suez_Canal_obstruction" }] },
    ],
    caveat: "Real decisions mixed several of these options at once, and many other forces (inflation, currency policy, tourism, Gulf investment) shaped Egypt's economy. The game isolates one decision so you can see its trade-offs.",
  },
  reflection: { prompt: "Which lens best predicted what happened after your choice?", options: ["Realism", "Liberalism", "Constructivism", "None of them fully"] },
  teaser: "Far to the north, a small country is about to learn what a gas pipeline can do. And at the UN, a vote is coming.",
  concepts: [
    { id: "chokepoint", kind: "intro" },
    { id: "ripple", kind: "intro" },
  ],
};

// ---------------------------------------------------------------- 2. Gas for the Winter

const gas: Chapter = {
  id: "gas",
  act: 1,
  n: 2,
  title: "Gas for the Winter",
  hook: "One pipeline heats your country. Your neighbour just hinted it may run dry.",
  role: "Energy minister of Valdoria",
  setting: "fictional",
  settingNote: "Valdoria and its neighbour are fictional. The real case in the debrief is Europe's 2022 energy crisis.",
  goals: [2, 4, 5, 6],
  region: "Europe",
  minutes: "15 min",
  requires: ["canal"],
  situation: [
    "Valdoria is a landlocked central European country. Most of its natural gas arrives through a single pipeline from a large neighbour.",
    "Relations have soured. The neighbour's energy company says gas 'maintenance' may run long this winter.",
    "An election is 6 months away, and heating bills are the first thing voters ask about.",
  ],
  map: {
    frame: [[-12, 38], [52, 62]],
    pins: [
      { id: "valdoria", label: "Valdoria", at: [17.5, 49.4], kind: "you", fictional: true },
      { id: "station", label: "Neighbour's pipeline", at: [37, 53], kind: "rival", fictional: true, labelSide: "left" },
      { id: "lng", label: "North Sea LNG terminals", at: [8.1, 53.55], kind: "port" },
      { id: "alps", label: "Alpine pass", at: [10.5, 46.8], kind: "city" },
      { id: "danube", label: "Danube river port", at: [19.05, 47.5], kind: "city" },
    ],
    routes: [
      { id: "pipe", label: "Neighbour's pipeline", kind: "pipe", points: [[37, 53], [30, 51.5], [24, 50.5], [17.5, 49.4]] },
      { id: "lngShip", label: "LNG tankers", kind: "ship", points: [[-12, 44], [-6, 48.5], [2, 51.5], [8.1, 53.8]] },
      { id: "lngPipe", label: "Pipe from the coast", kind: "pipe", points: [[8.1, 53.55], [12, 52], [17.5, 49.4]] },
    ],
    on: ["pipe"],
  },
  warmup: {
    prompt: "60-second warm-up: Valdoria has no coast. Tap the place where gas shipped by sea could come ashore for you.",
    options: ["lng", "alps", "danube", "station"],
    answer: "lng",
    explain: "Liquefied natural gas (LNG) arrives by tanker, so it needs a coastal terminal. A landlocked country depends on a neighbour's port and a pipeline from it: geography sets your options.",
  },
  data: [
    { label: "Gas from the neighbour", value: "about 80% of Valdoria's supply", source: "Fictional scenario data", year: "—", fictional: true },
    { label: "Russia's share of EU pipeline gas imports", value: "about 40% in 2021, about 6% in 2025", source: "Council of the EU", year: "2025" },
    { label: "Germany's first LNG terminal", value: "first cargo on 17 Dec 2022, months after the decision to build", source: "Wilhelmshaven LNG terminal records", year: "2022" },
  ],
  meters: [
    { id: "supply", label: "Winter supply", icon: "🔥", start: 45, hint: "How safe the gas supply is this winter" },
    { id: "price", label: "Gas price", icon: "📈", start: 50, hint: "Higher is worse", higherIsWorse: true },
    { id: "budget", label: "Budget room", icon: "🏦", start: 60, hint: "Money left for everything else" },
    { id: "polls", label: "Your party's polls", icon: "🗳️", start: 50, hint: "Support ahead of the election" },
    { id: "allies", label: "Allies' trust", icon: "🔗", start: 55, hint: "How partners in the region see you" },
  ],
  advisors: [
    { name: "Petra Novák", title: "Grid operator", persona: "Technical", face: "👩🏼‍🔧", says: "Physics first. We need a second route for gas, and that means a link to an LNG terminal. Start now; it takes a year or more.", backs: "terminal" },
    { name: "Viktor Hal", title: "Party strategist", persona: "Political", face: "🧔🏻", says: "Voters don't care about pipelines, they care about bills. Sign the cheap long-term deal, keep homes warm, win the election.", backs: "deal" },
    { name: "Ilse Bergmann", title: "EU affairs director", persona: "Coalition-builder", face: "👩🏼‍💼", says: "Alone we are small. Buying together with allies gives us weight in the market and political cover.", backs: "joint" },
  ],
  intel: [
    { id: "flows", title: "Where your gas flows from", body: "One pipeline, one supplier, no storage beyond about 2 months. If the valve closes in January, factories go first, then homes.", pattern: "ripple" },
    { id: "polls", title: "Polling memo", body: "62% of voters rank heating bills as their top concern. Support for 'standing up to the neighbour' is high in principle, but falls fast when the bill doubles." },
    { id: "market", title: "World LNG market", body: "Spot LNG prices jump whenever Europe and Asia compete for cargoes. Long-term contracts are cheaper, but suppliers want commitments of 10 years or more.", pattern: "chokepoint" },
  ],
  rounds: [
    {
      id: "r1",
      setup: "The neighbour's company confirms 'extended maintenance' starting in November. Gas futures jump 30% overnight.",
      question: "What is your plan?",
      choices: [
        { id: "terminal", label: "Build a link to coastal LNG terminals", upside: "Ends dependence on one supplier", cost: "Expensive; takes a year or more; shipped gas costs more", tools: ["economic", "alliances"], effects: { supply: 10, price: 8, budget: -18, polls: -6, allies: 12 }, headline: "Valdoria commits billions to LNG link: 'never again hostage to one pipe'", outcome: "Construction starts, and allies cheer. But it will not be ready this winter, prices for imported LNG are high, and the opposition attacks the cost.", map: { on: ["lngShip", "lngPipe"], pulse: ["lng"], caption: "A second route is under construction" } },
        { id: "deal", label: "Sign a long-term deal with the neighbour", upside: "Cheap, steady gas", cost: "Deepens dependence; allies see it as giving in", tools: ["diplomacy", "economic"], effects: { supply: 18, price: -14, budget: 6, polls: 12, allies: -20 }, headline: "Valdoria signs 15-year gas deal with neighbour; allies 'deeply concerned'", outcome: "The 'maintenance' ends within a week. Bills fall and your polls rise. Allies cool on you, and your dependence is now locked in for 15 years.", map: { pulse: ["station"], caption: "Gas flows again, on the neighbour's terms" } },
        { id: "joint", label: "Buy gas jointly with allied countries", upside: "More bargaining power", cost: "Slow to agree; you give up some control", tools: ["alliances", "diplomacy"], effects: { supply: 8, price: -4, budget: -4, polls: 0, allies: 16 }, headline: "Valdoria joins regional gas-buying club", outcome: "Allies welcome you and the joint tender gets better prices than you could alone. But it takes months to agree, and the first deliveries come late in winter.", map: { on: ["lngShip", "lngPipe"], pulse: ["lng"], caption: "A joint purchase is on its way, slowly" } },
        { id: "subsidy", label: "Subsidise heating bills and ask people to use less", upside: "Protects voters this winter", cost: "Huge budget cost; doesn't fix the underlying problem", tools: ["economic", "information"], effects: { supply: 4, price: 0, budget: -24, polls: 10, allies: 0 }, headline: "Government caps heating bills, launches 'Turn It Down' campaign", outcome: "Families are shielded and demand falls by about a tenth. But the bill for the subsidy is enormous, and next winter the same pipeline is still your only one.", map: { pulse: ["valdoria"], caption: "Homes stay warm; the pipeline is still the only route" } },
      ],
    },
  ],
  debrief: {
    concept: "leverage",
    named: "You just met economic leverage. A trade tie that one side needs much more than the other can be used as a weapon; scholars call this weaponised interdependence. The usual defence is diversification, and the election showed you a domestic constraint: what is safe for the country may be unpopular at home.",
    lenses: {
      realism: "A realist says dependence on a rival is a security risk. Pay the price to diversify now, because a state that cannot heat its homes cannot stand firm on anything else.",
      liberalism: "A liberal notes that trade ties usually make conflict costlier for both sides, and that joint buying through shared institutions spreads risk. The problem is not trade, but trade with only one partner.",
      constructivism: "A constructivist asks what Valdorians believe about the neighbour: a historic partner, or a threat? That identity shapes whether a long-term deal looks sensible or like surrender.",
    },
    otherSide: { capital: "The neighbour's capital", view: "From the supplier's side, gas sales are its biggest source of income. It may see 'maintenance' as reasonable pressure on a country it feels is drifting into a rival bloc, and it also fears losing a loyal customer for good." },
    ripple: {
      nodes: [
        { id: "valve", label: "Supply squeezed", x: 8, y: 50 },
        { id: "price", label: "Gas prices", x: 28, y: 30 },
        { id: "storage", label: "Storage runs low", x: 28, y: 72 },
        { id: "factories", label: "Factories cut shifts", x: 50, y: 78 },
        { id: "bills", label: "Household bills", x: 50, y: 28 },
        { id: "budget", label: "Budget", x: 70, y: 50 },
        { id: "polls", label: "Election", x: 90, y: 30 },
        { id: "allies", label: "Allies' trust", x: 90, y: 74 },
      ],
      edges: [["valve", "price"], ["valve", "storage"], ["storage", "factories"], ["price", "bills"], ["bills", "polls"], ["bills", "budget"], ["factories", "budget"], ["budget", "polls"], ["valve", "allies"]],
      lit: { terminal: ["budget", "allies", "storage"], deal: ["valve", "price", "allies", "polls"], joint: ["allies", "price", "storage"], subsidy: ["bills", "budget", "polls"] },
    },
    cases: [
      { title: "Europe's energy crisis", years: "2022–2025", summary: "After Russia's 2022 invasion of Ukraine, pipeline supplies to Europe were cut sharply. Countries rushed to build LNG terminals and coordinate purchases. Russia's share of EU pipeline gas imports fell from about 40% in 2021 to about 6% in 2025, and transit through Ukraine ended on 1 January 2025.", sources: [{ label: "Council of the EU: Where does the EU's gas come from?", year: "2026", url: "https://www.consilium.europa.eu/en/infographics/eu-gas-supply/" }, { label: "Al Jazeera: Russian gas via Ukraine halted", year: "2025", url: "https://www.aljazeera.com/news/2025/1/1/russian-gas-supply-to-europe-via-ukraine-halted-after-transit-deal-expires" }] },
    ],
    caveat: "Real energy markets involve storage, other fuels, renewables and EU-wide rules. Valdoria has one pipeline so you can see the dependence clearly.",
  },
  reflection: { prompt: "What would you do differently next time?", options: ["Start diversifying sooner", "Protect voters first", "Lean harder on allies", "Nothing: I'd choose the same"] },
  teaser: "The neighbour is watching what Valdoria does. One day you may sit in its chair.",
  concepts: [
    { id: "leverage", kind: "intro" },
    { id: "diversify", kind: "intro" },
    { id: "domestic", kind: "intro" },
    { id: "infrastructure", kind: "intro" },
    { id: "ripple", kind: "again" },
  ],
};

// ---------------------------------------------------------------- 3. The Vote

const vote: Chapter = {
  id: "vote",
  act: 1,
  n: 3,
  title: "The Vote",
  hook: "Your security ally and your biggest customer want opposite things. You have 1 vote.",
  role: "UN ambassador of Marenta",
  setting: "fictional",
  settingNote: "Marenta and both great powers are fictional. The debrief links to real Security Council votes.",
  goals: [3, 4, 7, 8],
  region: "United Nations",
  minutes: "15 min",
  requires: ["canal"],
  situation: [
    "Marenta, a mid-sized country, holds a 2-year elected seat on the UN Security Council.",
    "A draft resolution would condemn one side in a regional conflict. Your main security ally backs it.",
    "Your biggest trading partner opposes it, and it holds a permanent seat with a veto. The vote is tomorrow.",
  ],
  map: {
    frame: [[-95, 22], [32, 62]],
    pins: [
      { id: "nyc", label: "New York (UN headquarters)", at: [-73.97, 40.75], kind: "hq" },
      { id: "geneva", label: "Geneva", at: [6.14, 46.2], kind: "city" },
      { id: "brussels", label: "Brussels", at: [4.35, 50.85], kind: "city" },
      { id: "hague", label: "The Hague", at: [4.3, 52.07], kind: "city", labelSide: "left" },
    ],
    routes: [],
    on: [],
  },
  warmup: {
    prompt: "60-second warm-up: tap the city where the Security Council meets.",
    options: ["nyc", "geneva", "brussels", "hague"],
    answer: "nyc",
    explain: "The Security Council sits at UN headquarters in New York. Geneva hosts many UN agencies, Brussels hosts NATO and the EU, and The Hague hosts the International Court of Justice.",
  },
  data: [
    { label: "Security Council seats", value: "15: 5 permanent with a veto, 10 elected for 2 years", source: "UN Charter, Art. 23", year: "1965 amendment" },
    { label: "Votes needed to pass", value: "9 yes votes and no veto from the 5 permanent members", source: "UN Charter, Art. 27", year: "1965 amendment" },
    { label: "Marenta's exports to the partner", value: "31% of all exports", source: "Fictional scenario data", year: "—", fictional: true },
  ],
  meters: [
    { id: "alliance", label: "Alliance", icon: "🛡️", start: 60, hint: "Your security ally's confidence in you" },
    { id: "trade", label: "Trade", icon: "🚢", start: 60, hint: "Access to your biggest market" },
    { id: "standing", label: "Standing", icon: "🌐", start: 50, hint: "How other countries at the UN see you" },
    { id: "capital", label: "Political capital", icon: "💼", start: 50, hint: "Favours you can still call in" },
  ],
  advisors: [
    { name: "Amb. Leon Arce", title: "Deputy ambassador", persona: "Loyalist", face: "👨🏻‍💼", says: "Our security comes first. If we waver now, our ally will remember it the day we need them.", backs: "yes" },
    { name: "Hana Okafor", title: "Trade ministry", persona: "Economist", face: "👩🏿‍💼", says: "A third of our exports go to that market. A 'yes' vote could cost thousands of jobs, and the resolution will be vetoed anyway.", backs: "no" },
    { name: "Sami Rahal", title: "Legal adviser", persona: "Bridge-builder", face: "🧑🏽‍⚖️", says: "Push for softer wording first. If the text changes, more members can support it and we avoid choosing sides.", backs: "soften" },
  ],
  intel: [
    { id: "count", title: "Whip count", body: "Your team counts 10 likely yes votes, 1 likely no, and 3 undecided besides you. The trading partner has signalled it will veto the current text.", pattern: "veto" },
    { id: "exports", title: "Trade exposure", body: "Your exports to the trading partner are mostly farm goods and minerals. It has quietly slowed customs checks on other countries after past votes.", pattern: "leverage" },
    { id: "home", title: "Home opinion", body: "Marenta's parliament is split. A diaspora group from the conflict region is lobbying hard for a 'yes' vote." },
  ],
  rounds: [
    {
      id: "r1",
      setup: "The ally's ambassador calls at 7 am. An hour later the trading partner's ambassador asks to 'have coffee'.",
      question: "How does Marenta vote?",
      choices: [
        { id: "yes", label: "Vote yes", upside: "Strengthens the security alliance", cost: "The trading partner may quietly limit imports", tools: ["alliances"], effects: { alliance: 18, trade: -18, standing: 4, capital: 0 }, headline: "Marenta votes yes; resolution vetoed", outcome: "11 vote yes, but the trading partner casts its veto and the resolution fails. A month later, your fruit exports are held at its ports for 'inspection'.", map: { pulse: ["nyc"], caption: "11 yes, 1 no (veto), 3 abstain: not adopted" }, vote: { yes: 11, no: 1, abstain: 3, veto: true, adopted: false } },
        { id: "no", label: "Vote no", upside: "Protects trade", cost: "Your ally questions your loyalty", tools: ["economic"], effects: { alliance: -20, trade: 12, standing: -8, capital: 0 }, headline: "Marenta joins veto power in voting no", outcome: "The resolution fails anyway on the veto. Your exports are safe, but your ally postpones a planned defence agreement and its press calls Marenta 'bought'.", map: { pulse: ["nyc"], caption: "10 yes, 2 no (one a veto), 3 abstain: not adopted" }, vote: { yes: 10, no: 2, abstain: 3, veto: true, adopted: false } },
        { id: "abstain", label: "Abstain", upside: "Keeps both relationships mostly intact", cost: "Both sides may see you as unreliable", tools: ["diplomacy"], effects: { alliance: -6, trade: -2, standing: -2, capital: 4 }, headline: "Marenta abstains, joining 3 other members on the fence", outcome: "The resolution is vetoed. Neither great power punishes you, but neither thanks you. Commentators call your vote 'careful' or 'spineless', depending on who is writing.", map: { pulse: ["nyc"], caption: "10 yes, 1 no (veto), 4 abstain: not adopted" }, vote: { yes: 10, no: 1, abstain: 4, veto: true, adopted: false } },
        { id: "soften", label: "Push for softer wording first", upside: "Could win broad support", cost: "Takes political capital; may fail anyway", tools: ["diplomacy"], effects: { alliance: 4, trade: 4, standing: 10, capital: -18 }, headline: "Marenta brokers revised text; Council vote delayed", outcome: "You spend favours to get 'condemns' changed to 'deplores'. The partner still vetoes, but 2 more members vote yes and both sides see you as a serious broker. Your favours are spent.", map: { pulse: ["nyc"], caption: "13 yes, 1 no (veto), 1 abstain: still not adopted" }, vote: { yes: 13, no: 1, abstain: 1, veto: true, adopted: false } },
      ],
    },
  ],
  debrief: {
    concept: "veto",
    named: "This is the veto: any one of the 5 permanent members can block a resolution, however many others vote yes. And what you were doing has a name too: hedging, the way many middle powers try not to side fully with any great power.",
    lenses: {
      realism: "A realist says small states follow power. Marenta needs its security ally more than any trade deal, so a yes vote, or a careful abstention, protects what matters most.",
      liberalism: "A liberal looks at the institution: the Council is meant to turn conflicts into rules, but the veto means it works only when the great powers agree. Rules and trade ties still shape what each side will risk.",
      constructivism: "A constructivist asks what kind of country Marenta wants to be: loyal ally, neutral broker, or champion of a principle. The vote is also a statement about identity.",
    },
    otherSide: { capital: "Both great powers", view: "The ally sees a vote to protect civilians and international law. The trading partner sees a one-sided text that ignores its security concerns and its ties to the other party. Each thinks it is acting reasonably, and each will remember who stood where." },
    ripple: {
      nodes: [
        { id: "draft", label: "Draft resolution", x: 8, y: 50 },
        { id: "ally", label: "Ally's pressure", x: 28, y: 26 },
        { id: "partner", label: "Partner's pressure", x: 28, y: 74 },
        { id: "vote", label: "Marenta's vote", x: 50, y: 50 },
        { id: "veto", label: "Veto", x: 70, y: 24 },
        { id: "trade", label: "Exports", x: 72, y: 76 },
        { id: "alliance", label: "Defence ties", x: 92, y: 30 },
        { id: "standing", label: "UN standing", x: 92, y: 70 },
      ],
      edges: [["draft", "ally"], ["draft", "partner"], ["ally", "vote"], ["partner", "vote"], ["vote", "veto"], ["vote", "trade"], ["vote", "alliance"], ["vote", "standing"], ["veto", "standing"]],
      lit: { yes: ["ally", "vote", "veto", "trade"], no: ["partner", "vote", "alliance"], abstain: ["vote", "standing", "veto"], soften: ["draft", "vote", "standing"] },
    },
    cases: [
      { title: "Security Council vote on Ukraine", years: "2022", summary: "On 25 February 2022 a draft resolution on Russia's invasion of Ukraine got 11 votes in favour, 1 against (Russia, a veto) and 3 abstentions: China, India and the United Arab Emirates. It was not adopted.", sources: [{ label: "UN press release SC/14808", year: "2022", url: "https://press.un.org/en/2022/sc14808.doc.htm" }] },
      { title: "The General Assembly steps in", years: "2022", summary: "A week later the General Assembly, where there is no veto, passed resolution ES-11/1 by 141 votes to 5 with 35 abstentions. Assembly resolutions are not binding. In April 2022 it also decided to hold a debate whenever a veto is cast.", sources: [{ label: "UN General Assembly resolution ES-11/1", year: "2022", url: "https://en.wikipedia.org/wiki/United_Nations_General_Assembly_Resolution_ES-11/1" }] },
    ],
    caveat: "Real votes involve weeks of drafting, regional groups and capitals sending instructions. The game compresses this into one morning.",
  },
  reflection: { prompt: "Which lens best predicted what happened?", options: ["Realism", "Liberalism", "Constructivism", "None of them fully"] },
  teaser: "The partner's ambassador smiles as she leaves: 'We remember our friends.' Weeks later, Marenta's harvest is due at her ports.",
  concepts: [
    { id: "veto", kind: "intro" },
    { id: "hedging", kind: "intro" },
    { id: "lenses", kind: "intro" },
    { id: "leverage", kind: "again" },
  ],
};

export const ACT1: Chapter[] = [canal, gas, vote];
