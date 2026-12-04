import type { Chapter } from "@/lib/story/types";

// ---------------------------------------------------------------- 4. Bread and the Black Sea

const grain: Chapter = {
  id: "grain",
  act: 2,
  n: 4,
  title: "Bread and the Black Sea",
  hook: "A war closes the sea lanes your wheat comes through. The bakeries have 6 weeks of flour.",
  role: "Trade minister of Almira",
  setting: "fictional",
  settingNote: "Almira is fictional. The real case is the 2022–2023 Black Sea Grain Initiative.",
  goals: [1, 2, 6, 7],
  region: "Mediterranean & Black Sea",
  minutes: "20 min",
  requires: ["gas", "vote"],
  situation: [
    "Almira, a North African country of 40 million people, imports most of its wheat, and most of that comes across the Black Sea.",
    "War has broken out between the two big Black Sea grain exporters. Ports are blockaded and insurers have stopped covering ships.",
    "World wheat prices are climbing by the day, and bread is the centre of every family's budget.",
  ],
  echo: {
    chapter: "canal",
    byChoice: {
      loan: "Your officials remember how Egypt's subsidy cuts played on the streets. Nobody wants to touch the bread subsidy.",
      tolls: "Your shipping desk notes that price cuts did little to tempt ships through a danger zone last time.",
      navy: "Someone recalls the Red Sea convoys: escorts can reopen a route, but only if the big powers agree.",
      talks: "Your team recalls that patient diplomacy kept friends but cost months of income.",
    },
  },
  map: {
    frame: [[-12, 24], [45, 52]],
    pins: [
      { id: "almira", label: "Almira", at: [6.5, 33.5], kind: "you", fictional: true },
      { id: "odesa", label: "Odesa", at: [30.73, 46.48], kind: "port" },
      { id: "bosphorus", label: "Bosphorus", at: [29.05, 41.12], kind: "chokepoint" },
      { id: "istanbul", label: "Istanbul talks", at: [28.98, 41.0], kind: "hq", labelSide: "left" },
      { id: "gibraltar", label: "Strait of Gibraltar", at: [-5.6, 35.95], kind: "chokepoint" },
      { id: "suez", label: "Suez Canal", at: [32.35, 30.6], kind: "chokepoint" },
    ],
    routes: [
      { id: "black", label: "Black Sea grain lane", kind: "ship", points: [[30.73, 46.48], [31, 44], [29.2, 41.3], [26.4, 40.1], [25, 37.5], [17, 35.5], [9, 36.8]] },
      { id: "atlantic", label: "Grain from farther suppliers", kind: "ship", points: [[-12, 38], [-6, 36], [0, 36.6], [8, 37]] },
    ],
    on: [],
    cut: ["black"],
  },
  warmup: {
    prompt: "60-second warm-up: every grain ship leaving the Black Sea must pass one narrow strait. Tap it.",
    options: ["bosphorus", "gibraltar", "suez", "odesa"],
    answer: "bosphorus",
    explain: "The Bosphorus, through Istanbul, is the only way out of the Black Sea. Under the 1936 Montreux Convention, Turkey controls passage for warships in wartime.",
  },
  data: [
    { label: "Almira's wheat from the Black Sea", value: "about 70% of imports", source: "Fictional scenario data", year: "—", fictional: true },
    { label: "Exported under the real grain deal", value: "32.8 million tonnes of grain and food", source: "UN Joint Coordination Centre", year: "2023" },
    { label: "Wheat the World Food Programme shipped under it", value: "725,167 tonnes", source: "UN Joint Coordination Centre", year: "2023" },
  ],
  meters: [
    { id: "flour", label: "Flour stocks", icon: "🌾", start: 35, hint: "Weeks of bread left" },
    { id: "bread", label: "Bread prices", icon: "🍞", start: 60, hint: "Higher is worse", higherIsWorse: true },
    { id: "budget", label: "Budget room", icon: "🏦", start: 50, hint: "Money left for everything else" },
    { id: "calm", label: "Street calm", icon: "🏙️", start: 55, hint: "Risk of bread protests" },
  ],
  advisors: [
    { name: "Yasmina Belkacem", title: "Grain agency chief", persona: "Urgent", face: "👩🏽‍🌾", says: "Buy now from anyone who will sell, whatever the price. Empty bakeries topple governments.", backs: "buy" },
    { name: "Karim Ziani", title: "Foreign ministry", persona: "Diplomat", face: "👨🏽‍💼", says: "The sea lane is the problem. Back the UN and Turkey's effort to open a protected corridor. We are not the only hungry country.", backs: "corridor" },
    { name: "Leila Haddad", title: "Finance ministry", persona: "Fiscal hawk", face: "👩🏻‍💼", says: "We cannot outbid rich countries forever. Ration subsidies to the poorest and let prices rise for the rest.", backs: "target" },
  ],
  intel: [
    { id: "lanes", title: "Shipping lanes", body: "All Black Sea grain exits through the Bosphorus and the Dardanelles, both inside Turkey. Any reopening will run through Istanbul.", pattern: "chokepoint" },
    { id: "suppliers", title: "Supplier map", body: "Before the war, the two Black Sea exporters supplied about 70% of Almira's wheat. Other exporters (in the Americas, the EU and Australia) are farther away and already booked by richer buyers.", pattern: "diversify" },
    { id: "un", title: "UN talks", body: "The UN Secretary-General and Turkey are trying to broker a deal that would let grain ships sail under inspection. Neither warring side trusts the other to inspect." },
  ],
  rounds: [
    {
      id: "r1",
      setup: "Your grain agency reports 6 weeks of flour left. A tender for 300,000 tonnes drew bids 40% above last month's price.",
      question: "First move?",
      choices: [
        { id: "buy", label: "Buy from anyone, at any price", upside: "Flour keeps flowing", cost: "Drains the budget; pushes world prices higher for poorer importers too", tools: ["economic"], effects: { flour: 22, bread: 4, budget: -22, calm: 6 }, headline: "Almira outbids rivals in emergency wheat tender", outcome: "You secure 3 months of wheat from distant suppliers. Your purchase pushes world prices up further, and a poorer neighbour's tender fails the same week.", map: { on: ["atlantic"], pulse: ["almira"], caption: "Expensive wheat arrives from farther away" } },
        { id: "corridor", label: "Back a UN-brokered grain corridor", upside: "Could reopen the cheapest route for everyone", cost: "Slow; depends on the warring sides agreeing", tools: ["diplomacy", "alliances"], effects: { flour: 0, bread: 0, budget: -2, calm: -6 }, headline: "Almira joins call for Black Sea grain corridor", outcome: "You join a coalition of importing countries backing the UN and Turkey's talks in Istanbul. Diplomats are hopeful, but bakeries are not: no ships move yet.", map: { pulse: ["istanbul", "bosphorus"], caption: "Talks in Istanbul; the sea lane is still shut" } },
        { id: "target", label: "Target subsidies to the poorest", upside: "Saves money and protects the most vulnerable", cost: "Middle-class anger as prices rise", tools: ["economic", "information"], effects: { flour: 4, bread: 14, budget: 12, calm: -16 }, headline: "Almira limits bread subsidy to low-income cards", outcome: "The budget breathes, and poor families are protected. Middle-class families see prices jump, and the unions call a strike.", map: { pulse: ["almira"], caption: "Subsidy reform sparks protests" } },
      ],
    },
    {
      id: "r2",
      setup: "Weeks later, the UN and Turkey announce a deal: inspected grain ships can leave Black Sea ports through a safe corridor. One of the warring sides warns it may pull out if its own exports keep facing obstacles.",
      byPrev: {
        buy: "Weeks later, your expensive cargoes are arriving, but the budget is nearly gone. Then the UN and Turkey announce a deal: inspected grain ships can leave the Black Sea through a safe corridor. One warring side warns it may pull out if its own exports keep facing obstacles.",
        corridor: "Your patience pays off: the UN and Turkey announce a deal, and as a backer you are offered early cargoes. One warring side warns it may pull out if its own exports keep facing obstacles.",
        target: "Strikes have eased, just. Then the UN and Turkey announce a deal: inspected grain ships can leave the Black Sea through a safe corridor. One warring side warns it may pull out if its own exports keep facing obstacles.",
      },
      question: "The corridor is open, but fragile. How do you plan ahead?",
      choices: [
        { id: "longterm", label: "Sign long-term contracts with distant suppliers", upside: "Insures against the deal collapsing", cost: "Locks in higher prices for years", tools: ["economic"], effects: { flour: 14, bread: 6, budget: -10, calm: 4 }, headline: "Almira signs 5-year wheat deals with Atlantic exporters", outcome: "Your supply is now spread across 4 regions. It costs more every year, but when the corridor wobbles, your bakeries barely notice.", map: { on: ["atlantic", "black"], cut: [], caption: "Two routes now feed Almira" } },
        { id: "cheap", label: "Buy cheap corridor grain while it lasts", upside: "Prices fall fast", cost: "Back to depending on one fragile route", tools: ["economic"], effects: { flour: -6, bread: -10, budget: 8, calm: 10 }, headline: "Bread prices ease as Black Sea grain returns", outcome: "Bread gets cheaper within weeks and the streets calm. A year later, one side quits the deal. Your stores were never rebuilt, and you are back to a single fragile route.", map: { on: ["black"], cut: [], caption: "Cheap grain flows, for now" } },
        { id: "silos", label: "Build strategic grain reserves", upside: "A buffer for the next shock", cost: "Silos take years and money; nothing changes this month", tools: ["economic"], effects: { flour: 8, bread: 0, budget: -14, calm: 2 }, headline: "Almira launches national grain reserve plan", outcome: "Construction begins on silos to hold 6 months of wheat. Critics say it is money spent for tomorrow while families pay today.", map: { on: ["black"], cut: [], pulse: ["almira"], caption: "Silos under construction" } },
        { id: "farms", label: "Push to grow more wheat at home", upside: "Less dependence on any sea lane", cost: "Water is scarce; yields are low; takes years", tools: ["economic", "information"], effects: { flour: 2, bread: 2, budget: -8, calm: 6 }, headline: "'Bread from our own fields' campaign launched", outcome: "Farmers welcome support and the slogan is popular. But Almira's dry climate means home wheat can cover only a small share of demand.", map: { on: ["black"], cut: [], pulse: ["almira"], caption: "Home farms expand, slowly" } },
      ],
    },
  ],
  debrief: {
    concept: "brokers",
    named: "Neither warring side trusted the other, so a third party had to stand in the middle. That is an institution acting as a broker: it cannot force anyone, but it can host talks, inspect ships and give rivals a face-saving way to cooperate. Your supplier map was a dependence audit.",
    lenses: {
      realism: "A realist notes the deal lasted only while both warring sides gained from it. When one side's interests changed, the institution could not hold it.",
      liberalism: "A liberal points to what institutions made possible: a joint inspection centre, rules that both sides accepted and millions of tonnes of grain shipped during a war.",
      constructivism: "A constructivist notices how each side framed the deal (feeding the hungry, or helping the enemy's economy) and how that framing decided how long it could last at home.",
    },
    otherSide: { capital: "Both exporting capitals", view: "One exporter sees the corridor as a lifeline for its economy and for poor importers. The other agreed partly to ease its own food and fertiliser exports, and argued those promises were not kept. Each blames the other for the deal's end." },
    ripple: {
      nodes: [
        { id: "war", label: "War at sea", x: 8, y: 50 },
        { id: "ports", label: "Ports blockaded", x: 26, y: 28 },
        { id: "insure", label: "No insurance", x: 26, y: 72 },
        { id: "price", label: "World wheat price", x: 46, y: 50 },
        { id: "budget", label: "Import bill", x: 66, y: 28 },
        { id: "bread", label: "Bread price", x: 66, y: 72 },
        { id: "streets", label: "Street protests", x: 90, y: 72 },
        { id: "deal", label: "UN–Turkey deal", x: 46, y: 90 },
        { id: "reserves", label: "Reserves & suppliers", x: 90, y: 28 },
      ],
      edges: [["war", "ports"], ["war", "insure"], ["ports", "price"], ["insure", "price"], ["price", "budget"], ["price", "bread"], ["bread", "streets"], ["deal", "ports"], ["budget", "reserves"], ["reserves", "bread"]],
      lit: { longterm: ["reserves", "budget", "bread"], cheap: ["deal", "ports", "price", "bread"], silos: ["reserves", "budget"], farms: ["reserves", "bread", "streets"] },
    },
    cases: [
      { title: "Black Sea Grain Initiative", years: "2022–2023", summary: "Signed in Istanbul on 22 July 2022 by Russia, Ukraine, Turkey and the UN, it let inspected ships carry Ukrainian grain through the Black Sea. About 32.8 million tonnes left 3 Ukrainian ports before Russia ended its participation on 17 July 2023.", sources: [{ label: "UN Joint Coordination Centre operational update", year: "2023", url: "https://www.ungeneva.org/en/news-media/press-release/2023/07/operational-update-office-un-coordinator-black-sea-grain" }, { label: "Black Sea Grain Initiative (overview)", year: "2023", url: "https://en.wikipedia.org/wiki/Black_Sea_Grain_Initiative" }] },
    ],
    caveat: "Real wheat markets include futures trading, export bans by other countries and fertiliser prices. Almira's numbers are invented to make the trade-offs visible.",
  },
  reflection: { prompt: "Who should pay for food security: today's families or tomorrow's budget?", options: ["Today's families", "Tomorrow's budget", "Rich countries and institutions", "It depends on the shock"] },
  teaser: "Far to the east, an island that imports nearly all its oil watches a different strait.",
  concepts: [
    { id: "brokers", kind: "intro" },
    { id: "audit", kind: "intro" },
    { id: "chokepoint", kind: "again" },
    { id: "ripple", kind: "again" },
    { id: "domestic", kind: "again" },
    { id: "veto", kind: "again" },
  ],
};

// ---------------------------------------------------------------- 5. Strait Lines (callback to the canal; never says so)

const strait: Chapter = {
  id: "strait",
  act: 2,
  n: 5,
  title: "Strait Lines",
  hook: "Nine of every 10 barrels your island burns come from one direction.",
  role: "Energy security adviser of Kaimara",
  setting: "fictional",
  settingNote: "Kaimara is a fictional island state. The debrief links to the real 1980s Tanker War and the 2026 Hormuz shutdown.",
  goals: [1, 2, 4, 6],
  region: "Middle East & Asia",
  minutes: "20 min",
  requires: ["grain"],
  situation: [
    "Kaimara is a wealthy, crowded island in the western Pacific with almost no oil or gas of its own.",
    "Fighting has broken out around the Persian Gulf. A regional power says it will stop 'hostile' tankers leaving the Gulf.",
    "Oil prices have jumped 25% in 3 days. The prime minister wants options by tonight.",
  ],
  echo: {
    chapter: "gas",
    byChoice: {
      terminal: "Your memo opens with a line you once wrote: 'never again hostage to one pipe'. Kaimara never took that advice.",
      deal: "A note in the file: cheap long-term deals with one supplier look smart until the supplier is the problem.",
      joint: "Your files remind you that buying with partners once got a better price, slowly.",
      subsidy: "Your files remind you that subsidies kept homes warm but changed nothing underneath.",
    },
  },
  map: {
    frame: [[30, -12], [150, 42]],
    pins: [
      { id: "kaimara", label: "Kaimara", at: [134, 21], kind: "you", fictional: true },
      { id: "hormuz", label: "Strait of Hormuz", at: [56.4, 26.6], kind: "chokepoint" },
      { id: "malacca", label: "Strait of Malacca", at: [100.3, 3.2], kind: "chokepoint" },
      { id: "bab", label: "Bab el-Mandeb", at: [43.4, 12.6], kind: "chokepoint" },
      { id: "yanbu", label: "Yanbu", at: [38.06, 24.09], kind: "port", labelSide: "left" },
      { id: "fujairah", label: "Fujairah", at: [56.33, 25.12], kind: "port", labelSide: "below" },
      { id: "gulf", label: "Gulf oil terminals", at: [50.2, 26.6], kind: "port", quiet: true },
    ],
    routes: [
      { id: "gulfRoute", label: "Gulf tanker route", kind: "ship", points: [[50.2, 26.6], [54, 26.4], [56.4, 26.6], [58.6, 24.4], [62, 20], [75, 8], [88, 6], [96, 5.6], [100.3, 3.2], [104, 1.4], [110, 6], [120, 13], [134, 21]] },
      { id: "eastWest", label: "East–West pipeline", kind: "pipe", points: [[50.2, 26.6], [44, 25.2], [38.06, 24.09]] },
      { id: "redRoute", label: "Red Sea tanker route", kind: "ship", points: [[38.06, 24.09], [41.5, 16], [43.4, 12.6], [51, 12.4], [62, 9], [75, 6.5], [88, 6], [96, 5.6], [100.3, 3.2], [104, 1.4], [110, 6], [120, 13], [134, 21]] },
      { id: "fujPipe", label: "Pipeline to Fujairah", kind: "pipe", points: [[53.5, 24.1], [56.33, 25.12]] },
      { id: "fujRoute", label: "From Fujairah", kind: "ship", points: [[56.33, 25.12], [58.6, 24.4], [62, 20]] },
    ],
    on: [],
    cut: ["gulfRoute"],
    legend: "tr",
  },
  warmup: {
    prompt: "60-second warm-up: tap the strait that most Gulf oil must pass to reach the open ocean.",
    options: ["hormuz", "malacca", "bab", "fujairah"],
    answer: "hormuz",
    explain: "The Strait of Hormuz, between Iran and Oman, is the only sea exit from the Persian Gulf. Tankers bound for East Asia then usually pass the Strait of Malacca too.",
  },
  data: [
    { label: "Oil through Hormuz", value: "about 20 million barrels a day, about 20% of world use", source: "U.S. Energy Information Administration", year: "2024" },
    { label: "Share of Hormuz crude going to Asia", value: "84%", source: "U.S. Energy Information Administration", year: "2024" },
    { label: "Pipeline capacity that could bypass Hormuz", value: "about 2.6 million barrels a day", source: "U.S. Energy Information Administration", year: "2024" },
    { label: "Kaimara's oil from the Gulf", value: "about 90% of imports; 120 days of reserves", source: "Fictional scenario data", year: "—", fictional: true },
  ],
  meters: [
    { id: "supply", label: "Oil supply", icon: "🛢️", start: 40, hint: "Days of fuel secured" },
    { id: "price", label: "Fuel prices", icon: "⛽", start: 60, hint: "Higher is worse", higherIsWorse: true },
    { id: "tension", label: "Regional tension", icon: "⚠️", start: 65, hint: "Higher is worse: risk of wider war", higherIsWorse: true },
    { id: "ties", label: "Partner ties", icon: "🔗", start: 55, hint: "Relations with allies and suppliers" },
  ],
  advisors: [
    { name: "Adm. Rei Tanabe", title: "Navy chief of staff", persona: "Hawkish", face: "🧑🏻‍✈️", says: "Send 2 destroyers to escort our tankers. A country that cannot protect its lifeline invites pressure.", backs: "escort" },
    { name: "Mika Sato", title: "Strategic reserve agency", persona: "Methodical", face: "👩🏻‍💼", says: "We built reserves for exactly this. Release some, calm the market, and wait for the shooting to stop.", backs: "reserves" },
    { name: "Daniel Okoye", title: "Ambassador to the Gulf", persona: "Dealmaker", face: "👨🏿‍💼", says: "Talk to everyone, including the power making the threats. A quiet assurance of safe passage for our ships is worth more than a warship.", backs: "assurance" },
  ],
  intel: [
    { id: "routes", title: "Are there other ways out?", body: "Not by sea. But 2 pipelines can carry some oil around the strait: one across Saudi Arabia to the Red Sea port of Yanbu, one in the UAE to Fujairah, outside the strait. Together they have about 2.6 million barrels a day of spare room, far less than normal flows.", pattern: "chokepoint" },
    { id: "buyers", title: "Who else is exposed?", body: "Most oil that passes this strait goes to Asian buyers. Kaimara's biggest neighbours face the same squeeze and are bidding for the same tankers.", pattern: "ripple" },
    { id: "history", title: "Has this happened before?", body: "In the 1980s, both sides of a Gulf war attacked tankers for years. Outside navies escorted ships, and the trade never fully stopped, but costs and insurance soared." },
  ],
  rounds: [
    {
      id: "r1",
      setup: "Two tankers are hit near the strait. Insurers cancel cover for Gulf voyages. 14 tankers bound for Kaimara are waiting at anchor.",
      question: "First move?",
      choices: [
        { id: "escort", label: "Send the navy to escort Kaimara's tankers", upside: "Protects your ships directly", cost: "Raises the risk of being pulled into the fighting", tools: ["military"], effects: { supply: 14, price: -4, tension: 14, ties: 4 }, headline: "Kaimara dispatches destroyers to the Gulf", outcome: "Your tankers move in escorted convoys, but one regional government calls it a provocation and a drone shadows your ships. Allies are glad to share the burden.", map: { on: ["gulfRoute"], cut: [], pulse: ["hormuz"], caption: "Escorted convoys run the strait" } },
        { id: "reserves", label: "Release strategic reserves", upside: "Calms prices fast without taking sides", cost: "Reserves run down; doesn't move a single tanker", tools: ["economic"], effects: { supply: -8, price: -14, tension: 0, ties: 2 }, headline: "Kaimara taps oil reserves to calm market", outcome: "Fuel prices ease at home within days. But every barrel used is one you will not have if the crisis lasts months.", map: { pulse: ["kaimara"], caption: "Reserves flow; the strait is still closed" } },
        { id: "assurance", label: "Seek a quiet safe-passage assurance", upside: "Your ships may be left alone", cost: "Allies may see a side deal with the threatening power", tools: ["diplomacy"], effects: { supply: 6, price: 0, tension: -8, ties: -12 }, headline: "Kaimara envoy holds 'routine' talks in the region", outcome: "Your tankers are quietly waved through, a few at a time. Your allies are not pleased that you made a separate arrangement.", map: { on: ["gulfRoute"], cut: [], caption: "A few Kaimaran tankers slip through" } },
        { id: "bypass", label: "Book pipeline space to load outside the strait", upside: "Moves real oil without crossing the danger zone", cost: "Space is scarce and pricey; others are bidding too", tools: ["economic", "diplomacy"], effects: { supply: 16, price: 4, tension: -2, ties: 6 }, headline: "Kaimara books oil cargoes from Red Sea and Fujairah terminals", outcome: "You lock in cargoes from the Red Sea pipeline port and from Fujairah before rivals do. They cost more, but they move. (Only possible because you checked for other routes.)", needsIntel: "routes", map: { on: ["eastWest", "redRoute", "fujPipe", "fujRoute"], pulse: ["yanbu", "fujairah"], caption: "Oil flows around the strait by pipeline" } },
      ],
    },
    {
      id: "r2",
      setup: "A month in, the strait is still mostly closed. A neighbouring importer proposes a joint naval and buying plan; the regional power offers talks if outsiders keep warships away.",
      byPrev: {
        escort: "A month in, your convoys still run, but a near-miss with a drone has the cabinet nervous. A neighbouring importer proposes a joint naval and buying plan; the regional power offers talks if outsiders pull their warships back.",
        reserves: "A month in, your reserves are a third lower and the strait is still mostly closed. A neighbouring importer proposes a joint naval and buying plan; the regional power offers talks if outsiders keep warships away.",
        assurance: "A month in, your side arrangement holds, but allies have cut you out of their planning meetings. A neighbouring importer proposes a joint plan; the regional power offers wider talks if outsiders keep warships away.",
        bypass: "A month in, your pipeline cargoes keep Kaimara supplied, but the spare space is now sold out. A neighbouring importer proposes a joint naval and buying plan; the regional power offers talks if outsiders keep warships away.",
      },
      question: "The crisis is lasting. What is your long game?",
      choices: [
        { id: "coalition", label: "Join the neighbours' joint plan", upside: "Shared escorts and buying power", cost: "Harder to talk to the regional power; you share control", tools: ["alliances", "military"], effects: { supply: 10, price: -4, tension: 6, ties: 14 }, headline: "Asian importers form joint energy security pact", outcome: "Costs are shared and supplies steadier. The regional power calls the pact hostile, and talks stall.", map: { on: ["gulfRoute"], cut: [], pulse: ["malacca", "hormuz"], caption: "Joint convoys and joint buying" } },
        { id: "talk", label: "Pull back and back the talks", upside: "Could end the crisis for everyone", cost: "Allies may see you as giving in to pressure", tools: ["diplomacy"], effects: { supply: 0, price: -6, tension: -16, ties: -6 }, headline: "Kaimara backs regional talks, pulls ships back", outcome: "Tension eases and talks begin, though nothing is guaranteed. Some allies say you rewarded threats.", map: { pulse: ["hormuz"], caption: "Talks begin; tension falls" } },
        { id: "shift", label: "Shift future imports to other regions and fuels", upside: "Less exposure to this strait for good", cost: "Years of work and higher costs", tools: ["economic"], effects: { supply: 6, price: 6, tension: 0, ties: 4 }, headline: "Kaimara plans to halve Gulf oil share within 10 years", outcome: "New deals with suppliers in the Americas and Africa, more renewables and bigger reserves. Not this winter's answer, but next decade's.", map: { pulse: ["kaimara"], caption: "A long-term shift begins" } },
      ],
    },
  ],
  debrief: {
    concept: "deterrence",
    named: "Did this crisis feel familiar? Another narrow passage, another ripple through prices far away. The new idea is signalling: warships can deter attacks, but the other side can read them as a threat, and a spiral can start.",
    lenses: {
      realism: "A realist sees naval power as the only real guarantee: whoever can protect or close the strait sets the terms, so serious importers need their own navy or a strong ally's.",
      liberalism: "A liberal sees a shared problem among dozens of importers and exporters. Joint escorts, shared reserves (like the International Energy Agency's) and talks spread the cost and lower the temperature.",
      constructivism: "A constructivist asks how each side reads the other's moves. The same destroyer is 'protection' in Kaimara's press and 'aggression' in the regional power's, and those stories drive the next step.",
    },
    otherSide: { capital: "The regional power", view: "Its leaders see foreign warships off their coast during a war as a direct threat. Threatening the strait is one of the few pressure tools they have against stronger enemies, so they see it as defensive." },
    ripple: {
      nodes: [
        { id: "fighting", label: "Gulf fighting", x: 8, y: 50 },
        { id: "insurance", label: "Insurance pulled", x: 26, y: 26 },
        { id: "tankers", label: "Tankers stop", x: 26, y: 74 },
        { id: "price", label: "Oil price", x: 46, y: 50 },
        { id: "fuel", label: "Fuel & power bills", x: 66, y: 26 },
        { id: "factories", label: "Factories & jobs", x: 66, y: 74 },
        { id: "navy", label: "Warships sent", x: 46, y: 90 },
        { id: "spiral", label: "Escalation risk", x: 90, y: 74 },
        { id: "pipes", label: "Pipelines around", x: 90, y: 26 },
      ],
      edges: [["fighting", "insurance"], ["fighting", "tankers"], ["insurance", "price"], ["tankers", "price"], ["price", "fuel"], ["price", "factories"], ["navy", "tankers"], ["navy", "spiral"], ["spiral", "fighting"], ["pipes", "price"]],
      lit: { coalition: ["navy", "tankers", "spiral"], talk: ["fighting", "spiral", "price"], shift: ["price", "fuel", "factories"] },
    },
    cases: [
      { title: "The Tanker War", years: "1984–1988", summary: "During the Iran–Iraq War, both sides attacked oil tankers in the Gulf. In Operation Earnest Will (July 1987 to September 1988) the U.S. Navy escorted reflagged Kuwaiti tankers; the reflagged tanker Bridgeton hit a mine on the first convoy.", sources: [{ label: "Operation Earnest Will (overview)", year: "1988", url: "https://en.wikipedia.org/wiki/Operation_Earnest_Will" }] },
      { title: "Hormuz shutdown", years: "2026", summary: "After U.S. and Israeli strikes on Iran began on 28 February 2026, Iran's Revolutionary Guard declared the strait closed on 2 March. From mid-July to late August, about 5 vessels a day passed, compared with more than 100 before the war. Saudi Arabia leaned on its pipeline to Red Sea ports.", sources: [{ label: "Al Jazeera: How a 95 percent drop in Hormuz traffic changed global shipping", year: "2026", url: "https://www.aljazeera.com/news/2026/08/27/how-a-95-percent-drop-in-hormuz-traffic-changed-global-shipping" }, { label: "EIA: Strait of Hormuz flows", year: "2025", url: "https://www.eia.gov/todayinenergy/detail.php?id=65504" }] },
    ],
    caveat: "The 2026 conflict is ongoing and contested; this summary covers only shipping facts. Kaimara's figures are invented, and real oil markets also respond to producers far from the Gulf.",
  },
  reflection: { prompt: "Did you spot what this crisis had in common with an earlier one?", options: ["Yes, straight away", "Only in the debrief", "Not really", "I'm not sure"] },
  teaser: "In a capital far to the north, a gas company chief is asking a question you once feared: should we turn the valve?",
  concepts: [
    { id: "deterrence", kind: "intro" },
    { id: "chokepoint", kind: "again" },
    { id: "infrastructure", kind: "again" },
    { id: "ripple", kind: "again" },
    { id: "diversify", kind: "again" },
    { id: "audit", kind: "again" },
  ],
};

// ---------------------------------------------------------------- 6. The Supplier's Turn (other side of "Gas for the Winter")

const supplier: Chapter = {
  id: "supplier",
  act: 2,
  n: 6,
  title: "The Supplier's Turn",
  hook: "This time you own the pipeline. Do you use it?",
  role: "Energy minister of Borovia",
  setting: "fictional",
  settingNote: "Borovia and Valdoria are fictional. The real cases are the 2009 gas cutoff and Europe's 2022 shift away from Russian gas.",
  goals: [2, 4, 5, 8],
  region: "Europe & Eurasia",
  minutes: "20 min",
  requires: ["gas", "strait"],
  switchSideOf: "gas",
  situation: [
    "You are now on the other side of the pipe. Borovia is a large country whose budget leans on gas sales to its smaller neighbours.",
    "One of them, Valdoria, is moving closer to a rival bloc. Your president asks whether gas could 'remind' Valdoria who keeps it warm.",
    "Gas sales pay for a third of Borovia's budget, and your own pensions vote is in the spring.",
  ],
  echo: {
    chapter: "gas",
    byChoice: {
      terminal: "Intelligence reports Valdoria is already building a link to coastal LNG terminals. Your window is closing.",
      deal: "Valdoria signed a 15-year deal with you last winter. It is locked in, and resentful.",
      joint: "Valdoria has joined a regional gas-buying club. Squeezing it now means squeezing its allies too.",
      subsidy: "Valdoria shielded voters with subsidies but has no second pipe. It is still almost entirely dependent on you.",
    },
  },
  map: {
    frame: [[-12, 38], [62, 64]],
    pins: [
      { id: "borovia", label: "Borovia's gas fields", at: [55, 60], kind: "you", fictional: true },
      { id: "valdoria", label: "Valdoria", at: [17.5, 49.4], kind: "capital", fictional: true },
      { id: "lng", label: "North Sea LNG terminals", at: [8.1, 53.55], kind: "port" },
      { id: "east", label: "Eastern buyers", at: [60, 44], kind: "city", fictional: true },
      { id: "transit", label: "Transit country", at: [31, 49.5], kind: "city", fictional: true },
    ],
    routes: [
      { id: "west", label: "Pipeline west", kind: "pipe", points: [[55, 60], [45, 56], [37, 53], [31, 49.5], [24, 50], [17.5, 49.4]] },
      { id: "eastPipe", label: "Pipeline east (planned)", kind: "pipe", points: [[55, 60], [58, 52], [60, 44]] },
      { id: "lngShip", label: "Rivals' LNG", kind: "ship", points: [[-12, 44], [-6, 48.5], [2, 51.5], [8.1, 53.8]] },
      { id: "lngPipe", label: "Pipe from the coast", kind: "pipe", points: [[8.1, 53.55], [12, 52], [17.5, 49.4]] },
    ],
    on: ["west"],
  },
  warmup: {
    prompt: "60-second warm-up: your pipeline crosses another country before reaching Valdoria. Tap that transit country.",
    options: ["transit", "lng", "east", "valdoria"],
    answer: "transit",
    explain: "Transit countries can earn fees, and can become pressure points themselves. In 2009 a dispute between Russia and transit country Ukraine cut gas to much of southeastern Europe for 13 days.",
  },
  data: [
    { label: "Gas share of Borovia's budget", value: "about a third", source: "Fictional scenario data", year: "—", fictional: true },
    { label: "2009 cutoff through Ukraine", value: "13 days (7 to 20 January); Bulgaria, Serbia and others lost all Russian gas", source: "Contemporary reporting", year: "2009" },
    { label: "Russia's share of EU pipeline gas imports", value: "about 40% (2021) to about 6% (2025)", source: "Council of the EU", year: "2025" },
  ],
  meters: [
    { id: "income", label: "Gas income", icon: "💰", start: 60, hint: "Money from exports" },
    { id: "influence", label: "Influence on Valdoria", icon: "🪝", start: 55, hint: "How much Valdoria bends to you" },
    { id: "trust", label: "Customer trust", icon: "🤝", start: 55, hint: "Do buyers see you as reliable?" },
    { id: "home", label: "Home support", icon: "🏠", start: 55, hint: "Public backing for your government" },
  ],
  advisors: [
    { name: "Arkady Voss", title: "Gas company chief", persona: "Commercial", face: "🧔🏼", says: "Customers are money. Cut them off and they will build terminals and never come back. Sell, and sell more.", backs: "sell" },
    { name: "Gen. Irina Volk", title: "Security council", persona: "Hardliner", face: "👩🏼‍✈️", says: "Gas is our strongest card. A cold month will remind Valdoria where its interests lie. Play it while it still works.", backs: "squeeze" },
    { name: "Dmitri Lenz", title: "Foreign ministry", persona: "Strategist", face: "🧑🏻‍💼", says: "Use it as a carrot: a discount if Valdoria stays neutral. Pressure that looks like a gift is pressure they can accept.", backs: "discount" },
  ],
  intel: [
    { id: "options", title: "Valdoria's alternatives", body: "Valdoria can't replace your gas this winter. But terminals and joint buying could replace most of it within 2 to 3 years. Every cutoff speeds that up.", pattern: "diversify" },
    { id: "budget", title: "Your own budget", body: "A month without sales to Valdoria costs about as much as your annual school-building budget. Your eastern pipeline won't be ready for years.", pattern: "audit" },
    { id: "transit", title: "Transit country", body: "The pipeline crosses a transit country that has its own quarrel with you. It could blame you for any shortfall, or be blamed.", pattern: "chokepoint" },
  ],
  rounds: [
    {
      id: "r1",
      setup: "Valdoria's parliament is to vote next month on joining the rival bloc's energy union. Your president wants a recommendation.",
      question: "How do you use the pipeline?",
      choices: [
        { id: "squeeze", label: "Cut flows for 'maintenance' during the cold snap", upside: "Shows Valdoria the cost of drifting away", cost: "Lost income; customers everywhere start looking elsewhere", tools: ["sanctions", "economic"], effects: { income: -16, influence: 14, trust: -24, home: 6 }, headline: "Borovian gas to Valdoria halted for 'urgent repairs'", outcome: "Valdoria's factories shut and its vote is postponed. Within weeks, 3 other customers announce LNG terminals and the rival bloc offers Valdoria emergency supplies.", map: { cut: ["west"], pulse: ["valdoria"], caption: "Flows stop; Valdoria shivers" } },
        { id: "discount", label: "Offer a discount if Valdoria stays neutral", upside: "Influence that looks like a gift", cost: "Less income; Valdoria's rivals call it a bribe", tools: ["economic", "diplomacy"], effects: { income: -8, influence: 10, trust: 6, home: -2 }, headline: "Borovia offers Valdoria 'friendship price' on gas", outcome: "Valdoria's government is tempted and its vote is delayed. Opposition parties call the deal a leash, and the rival bloc sweetens its own offer.", map: { pulse: ["valdoria", "borovia"], caption: "Cheap gas, with strings attached" } },
        { id: "sell", label: "Keep selling normally and stay out of politics", upside: "Income and reputation as a reliable supplier", cost: "Valdoria drifts away anyway", tools: ["economic"], effects: { income: 10, influence: -10, trust: 14, home: -6 }, headline: "Borovia: 'We are a reliable supplier, whatever the politics'", outcome: "Gas money keeps flowing and buyers relax. Valdoria joins the rival bloc's energy union, and hardliners at home call you weak.", map: { pulse: ["borovia"], caption: "Business as usual" } },
        { id: "east", label: "Pivot: fast-track the eastern pipeline", upside: "New customers who don't care about Valdoria's politics", cost: "Years to build; eastern buyers will drive a hard bargain", tools: ["economic", "alliances"], effects: { income: -6, influence: -4, trust: 2, home: 4 }, headline: "Borovia signs pipeline deal with eastern buyers", outcome: "The eastern buyers agree, at a lower price, because they know you need them. It will be years before the gas flows.", map: { on: ["eastPipe"], pulse: ["east"], caption: "A new pipeline east is announced" } },
      ],
    },
    {
      id: "r2",
      setup: "A year later, Valdoria's coastal LNG link is half built.",
      byPrev: {
        squeeze: "A year later, Valdoria's coastal LNG link is nearly finished and 3 other customers are building terminals. Your gas income is down a fifth.",
        discount: "A year later, Valdoria's government took your discount but its LNG link is half built anyway. The rival bloc is paying part of the cost.",
        sell: "A year later, Valdoria has joined the rival bloc's energy union but still buys most of its gas from you, because it is cheapest.",
        east: "A year later, the eastern pipeline is a construction site and Valdoria is half way to an LNG link of its own.",
      },
      question: "The market is shifting. What now?",
      choices: [
        { id: "cut", label: "Cut prices to keep customers from switching", upside: "Makes LNG look expensive", cost: "Lower income for years", tools: ["economic"], effects: { income: -12, influence: 6, trust: 10, home: -4 }, headline: "Borovia cuts gas prices to win back buyers", outcome: "Some customers delay their terminals. Your budget feels the hit and the pensions vote gets harder.", map: { on: ["west"], cut: [], caption: "Cheaper gas, thinner margins" } },
        { id: "contract", label: "Offer long-term contracts with guarantees", upside: "Rebuilds trust", cost: "Ties your hands: you can't use gas as leverage again", tools: ["diplomacy", "economic"], effects: { income: 8, influence: -8, trust: 16, home: 0 }, headline: "Borovia offers binding 10-year supply guarantees", outcome: "Buyers like guarantees, but many still want a second supplier. You trade leverage for steadier income.", map: { on: ["west"], cut: [], caption: "Guaranteed supply, less leverage" } },
        { id: "double", label: "Threaten wider cuts if the LNG link opens", upside: "Might stop the link", cost: "Confirms every fear about you", tools: ["sanctions", "information"], effects: { income: -10, influence: 4, trust: -22, home: 8 }, headline: "Borovia warns of 'consequences' over Valdoria LNG plan", outcome: "Valdoria's allies speed up the LNG link and add a second one. Hardliners cheer at home; abroad, you are now a risk to be managed.", map: { on: ["lngShip", "lngPipe"], pulse: ["valdoria"], caption: "Allies rush to finish the LNG link" } },
      ],
    },
  ],
  debrief: {
    concept: "reputation",
    named: "From this side of the valve, leverage looks different: it works best when it is never used. Each cutoff teaches customers to diversify, so leverage used today is leverage lost tomorrow. That is reputation, or credibility, at work.",
    lenses: {
      realism: "A realist says states use the power they have. If gas is your strongest card, playing it to keep a neighbour out of a rival bloc can be rational, even at a cost.",
      liberalism: "A liberal says the cutoff destroys the thing that gave you power: a profitable, trusted trade relationship. Interdependence binds both sides, and breaking it hurts the supplier too.",
      constructivism: "A constructivist looks at how Borovia sees Valdoria (a lost little brother, or an independent state?) and how Valdoria sees Borovia (a partner, or a threat). Those images decide whether gas is commerce or a weapon.",
    },
    otherSide: { capital: "Valdoria (where you once sat)", view: "To Valdorians, the 'maintenance' was a threat to their homes. To Borovians, it was a reasonable response to a neighbour joining a rival bloc. Both stories feel true to the people telling them." },
    ripple: {
      nodes: [
        { id: "valve", label: "Valve closed", x: 8, y: 50 },
        { id: "shortage", label: "Valdoria shortage", x: 28, y: 28 },
        { id: "fear", label: "Buyers' fear", x: 28, y: 74 },
        { id: "terminals", label: "New LNG terminals", x: 50, y: 74 },
        { id: "income", label: "Borovia's income", x: 72, y: 74 },
        { id: "influence", label: "Short-term influence", x: 50, y: 28 },
        { id: "budget", label: "Pensions & budget", x: 92, y: 50 },
        { id: "leverage", label: "Future leverage", x: 92, y: 88 },
      ],
      edges: [["valve", "shortage"], ["valve", "fear"], ["shortage", "influence"], ["fear", "terminals"], ["terminals", "income"], ["income", "budget"], ["terminals", "leverage"]],
      lit: { cut: ["income", "budget", "fear"], contract: ["fear", "income", "leverage"], double: ["valve", "fear", "terminals", "leverage"] },
    },
    cases: [
      { title: "The 2009 gas cutoff", years: "2009", summary: "In a price dispute between Russia and Ukraine, Russian gas through Ukraine stopped for 13 days (7 to 20 January 2009). Southeastern Europe was hit hardest; Bulgaria and Serbia lost all their Russian supply.", sources: [{ label: "2009 Russia–Ukraine gas dispute (overview)", year: "2009", url: "https://en.wikipedia.org/wiki/2009_Russia%E2%80%93Ukraine_gas_dispute" }] },
      { title: "Europe turns away", years: "2022–2025", summary: "After the 2022 invasion and supply cuts, the EU built LNG capacity and bought jointly. Russia's share of EU gas imports, pipeline and LNG together, fell to about 12% in 2025.", sources: [{ label: "Council of the EU: EU gas supply", year: "2026", url: "https://www.consilium.europa.eu/en/infographics/eu-gas-supply/" }] },
    ],
    caveat: "Borovia is simplified: real supplier states weigh many more interests, and markets for gas, oil and money interact. The game also simplifies how fast customers can switch.",
  },
  reflection: { prompt: "Sitting in the supplier's chair, did Valdoria's fears look reasonable?", options: ["Yes, completely", "Partly", "Not really", "I changed my mind"] },
  teaser: "An urgent cable from an island far away: your security ally wants you to stop selling machines to your biggest customer.",
  concepts: [
    { id: "reputation", kind: "intro" },
    { id: "leverage", kind: "again" },
    { id: "infrastructure", kind: "again" },
    { id: "diversify", kind: "again" },
    { id: "domestic", kind: "again" },
    { id: "audit", kind: "again" },
  ],
};

export const ACT2: Chapter[] = [grain, strait, supplier];
