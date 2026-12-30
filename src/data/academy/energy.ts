import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const ENERGY: Course = {
  id: "energy-and-resources",
  desk: "energy",
  title: "Energy, Chokepoints and Resources",
  tagline: "Oil, gas, power grids, minerals, water and food: the physical base of power.",
  level: "Core",
  cover: "barrel",
  lessons: [
    {
      id: "en-oil",
      title: "How the Oil Market Works",
      minutes: 8,
      hook: "A meeting in Vienna can move petrol prices in Ohio within days. Meet OPEC+, spare capacity and the benchmarks.",
      sections: [
        {
          heading: "OPEC and OPEC+",
          paras: [
            "The Organization of the Petroleum Exporting Countries (OPEC) was founded in Baghdad in 1960 by Iran, Iraq, Kuwait, Saudi Arabia and Venezuela. Since 2016 it has coordinated with other producers, most importantly Russia, in a wider group called OPEC+. Together they set production targets to influence prices. Members can walk away: the UAE, one of the biggest producers with lots of spare capacity, quit both OPEC and OPEC+ in May 2026 after nearly 60 years so that it could pump as much oil as it wanted.",
            "The 1973 oil embargo by Arab producers against the US and others over support for Israel quadrupled oil prices and taught consumers how exposed they were. It led to the creation of the International Energy Agency (IEA) in 1974 and to strategic petroleum reserves, emergency stockpiles governments can release in a crisis.",
          ],
        },
        {
          heading: "Spare capacity: the market's shock absorber",
          paras: [
            "Spare capacity is oil production that can be switched on quickly but is held back. Most of it sits with Saudi Arabia and the UAE. When supply is lost elsewhere, through war or sanctions, spare capacity can fill the gap. When it's low, even small disruptions cause big price spikes.",
            "The US has been the world's largest oil producer since 2018, thanks to shale drilling, which can respond to prices within months. That has made the US less dependent on imports, though it still lives with world prices.",
          ],
        },
        {
          heading: "Benchmarks and petrostates",
          paras: [
            "Oil is priced against benchmarks: Brent, based on North Sea crude, is the main global reference; West Texas Intermediate (WTI) is the US benchmark. Headlines about \"oil prices\" usually mean Brent.",
            "Many producers depend on oil for most government revenue. Each has a rough fiscal breakeven price: the oil price needed to balance its budget. When prices fall below it, governments cut spending or borrow, which can fuel unrest.",
          ],
        },
        {
          heading: "Cracks in the cartel",
          paras: [
            "A cartel only works if members stick to their quotas, and many don't: some regularly pump more than they promised. The bigger threat is a member walking out. In April 2026 the UAE, which held the group's second-largest spare capacity after Saudi Arabia, announced it would leave OPEC and OPEC+ the following month. Its quota had held it to about 3 to 3.5 million barrels a day after it had invested to produce far more.",
            "Analysts said OPEC lost about 15% of its production capacity in one go. Once tankers can move freely through the Strait of Hormuz again, the UAE is expected to pump much more, which leaves Saudi Arabia with a hard choice: cut its own output to hold prices up, or fight a price war. OPEC also matters less than it did: it supplied about 85% of internationally traded oil in the 1970s and about 50% today.",
          ],
        },
      ],
      caseStudy: {
        title: "The 2020 price war",
        paras: [
          "In March 2020, as the pandemic crushed demand, Saudi Arabia and Russia failed to agree on production cuts. Saudi Arabia responded by flooding the market. In April 2020 the WTI futures contract for May delivery briefly traded below zero: sellers paid buyers to take oil because storage was full.",
          "Within weeks OPEC+ agreed record cuts of nearly 10 million barrels a day. The episode showed how cartel discipline, demand shocks and physical storage limits interact.",
        ],
      },
      keyTerms: [
        { term: "OPEC+", meaning: "OPEC members plus other producers led by Russia, coordinating oil output since 2016." },
        { term: "Spare capacity", meaning: "Oil output that can be brought online quickly, mostly held by Saudi Arabia and the UAE." },
        { term: "Brent", meaning: "The main global oil price benchmark, based on North Sea crude." },
        { term: "Quota", meaning: "The production limit a cartel member agrees to. Pumping above it is called cheating on the quota." },
        { term: "Strategic petroleum reserve", meaning: "A government's emergency oil stockpile for supply crises." },
      ],
      takeaways: ["OPEC+ coordinates output to steer prices.", "Spare capacity cushions shocks; when it's thin, prices spike.", "Petrostates' budgets rise and fall with oil prices."],
      questions: [
        q("recall", "Where and when was OPEC founded?", ["Vienna, 1973", "Baghdad, 1960", "Riyadh, 1945", "Caracas, 1990"], 1, "Founded in Baghdad in September 1960 by 5 producers."),
        q("recall", "Which country has been the world's largest oil producer since 2018?", ["Saudi Arabia", "Russia", "United States", "Iraq"], 2, "US shale made it the top producer."),
        q("inference", "A war knocks 2 million barrels a day off the market while spare capacity is very low. What's most likely?", ["Prices barely move, because other producers can fill a gap of that size within days", "Prices spike sharply", "OPEC disbands", "Demand rises"], 1, "Without a cushion, lost supply drives prices up fast."),
        q("inference", "Why might a country with a high fiscal breakeven price push OPEC+ to cut output?", ["To lower prices", "To raise prices toward the level its budget needs", "To help consumers", "To sell more barrels itself while the other members stop exporting"], 1, "Higher prices help balance a budget that depends on oil."),
        q("critical", "Oil prices fall 30%. Which country's government budget would you expect to come under the most strain?", ["A large importer like Japan, because it pays less for each barrel it buys", "An oil exporter that relies on oil for most of its revenue", "A country with no oil trade", "All equally"], 1, "Exporters dependent on oil revenue are hit hardest."),
      ],
      exercise: {
        prompt: "Pick an energy or Middle East story. Explain how it could affect oil prices, mentioning spare capacity or OPEC+, and who gains or loses from the price change.",
        concepts: [
          { label: "OPEC+ or spare capacity", stems: ["opec", "spare capacity", "output", "production cut"] },
          { label: "price effect", stems: ["price", "brent", "spike", "fall", "rise"] },
          { label: "winners and losers", stems: ["gain", "lose", "import", "export", "budget", "consumer"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "en-chokepoints",
      title: "Chokepoints of World Trade",
      minutes: 8,
      hook: "Around a fifth of the world's oil passes through a strait about 33 kilometres wide at its narrowest. Learn the map that moves markets.",
      sections: [
        {
          heading: "The big 6",
          paras: ["A handful of narrow passages carry a huge share of world trade. Disruption at any one ripples through prices worldwide."],
          bullets: [
            "Strait of Hormuz (between Iran and Oman): about a fifth of world oil consumption, plus much of Qatar's LNG",
            "Strait of Malacca (between Malaysia, Singapore and Indonesia): the busiest oil chokepoint by volume, key for China, Japan and South Korea",
            "Suez Canal (Egypt): links the Mediterranean and Red Sea",
            "Bab el-Mandeb (between Yemen and Djibouti/Eritrea): the Red Sea's southern gate",
            "Turkish Straits (Bosporus and Dardanelles): the Black Sea's only exit",
            "Panama Canal: links Atlantic and Pacific, vital for US trade",
          ],
        },
        {
          heading: "Rules of passage",
          paras: [
            "Under UNCLOS, ships enjoy transit passage through international straits: coastal states can't suspend it. The Turkish Straits run under their own 1936 Montreux Convention, which lets Turkey limit warships' passage in wartime. After Russia's 2022 invasion, Turkey closed the straits to warships of the warring parties.",
          ],
        },
        {
          heading: "Workarounds and their limits",
          paras: [
            "Some chokepoints have bypasses. Saudi Arabia's East-West pipeline to the Red Sea and the UAE's pipeline to Fujairah can move some oil around Hormuz, but nowhere near all of it. Ships can avoid Suez by sailing around Africa, at the cost of time and fuel. Malacca has alternatives through Indonesian straits, but they are longer. China's worry about dependence on Malacca is sometimes called the \"Malacca dilemma\".",
          ],
        },
      ],
      caseStudy: {
        title: "Drought at Panama, 2023",
        paras: [
          "The Panama Canal's locks are filled with fresh water from Gatun Lake. During a severe drought in 2023, linked to El Niño, the canal authority cut daily transits and limited how deeply ships could load. Queues formed and some shippers rerouted.",
          "It was a reminder that chokepoints can be disrupted by climate as well as conflict, and that resilience means planning for both.",
        ],
      },
      keyTerms: [
        { term: "Chokepoint", meaning: "A narrow passage through which a large share of trade must flow." },
        { term: "Strait of Hormuz", meaning: "The strait between Iran and Oman through which about a fifth of world oil consumption passes." },
        { term: "Malacca dilemma", meaning: "China's vulnerability from relying on the Strait of Malacca for energy imports." },
        { term: "Montreux Convention", meaning: "The 1936 treaty that governs passage through the Turkish Straits." },
      ],
      takeaways: ["6 chokepoints carry a huge share of world trade.", "Bypasses exist but rarely replace full capacity.", "Climate, not only conflict, can close a chokepoint."],
      questions: [
        q("recall", "Which 2 countries border the Strait of Hormuz?", ["Iran and Oman", "Yemen and Djibouti", "Egypt and Saudi Arabia", "Turkey and Greece"], 0, "Iran to the north, Oman's Musandam peninsula to the south."),
        q("recall", "Which treaty governs the Turkish Straits?", ["UNCLOS", "Montreux Convention", "Treaty of Lausanne only", "Vienna Convention"], 1, "The 1936 Montreux Convention."),
        q("inference", "Attacks near Bab el-Mandeb make shipping lines avoid the Red Sea. Which canal loses the most traffic?", ["Panama Canal", "Suez Canal", "Kiel Canal", "Corinth Canal"], 1, "Bab el-Mandeb is the Red Sea's southern entrance, so Suez traffic falls."),
        q("inference", "Why does China worry about the Strait of Malacca?", ["It's inside China", "Much of its imported oil passes through it, and others' navies could block it", "It's closed to Chinese ships", "It has no oil traffic"], 1, "The Malacca dilemma is a vulnerability for Chinese energy security."),
        q("critical", "A commentator says Gulf pipelines mean a Hormuz closure wouldn't matter. What's the flaw?", ["Pipelines don't exist", "Bypass pipelines carry only a fraction of the oil that moves through Hormuz", "Hormuz carries no oil", "Pipelines are illegal"], 1, "Bypasses help but can't replace most Hormuz flows."),
      ],
      exercise: {
        prompt: "Pick a story involving shipping or energy routes. Which chokepoint matters, who depends on it, and what would happen to prices and politics if it were disrupted?",
        concepts: [
          { label: "a named chokepoint", stems: ["hormuz", "malacca", "suez", "bab el-mandeb", "bosporus", "panama", "red sea", "strait"] },
          { label: "who depends on it", stems: ["depend", "import", "export", "rely", "china", "europe", "japan"] },
          { label: "consequences", stems: ["price", "reroute", "delay", "cost", "shortage", "insur"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "en-gas",
      title: "Gas, LNG and Pipelines",
      minutes: 7,
      hook: "Before 2022 Europe bought around 40% of its gas from Russia. Within 2 years that share collapsed. Here's how gas became geopolitics.",
      sections: [
        {
          heading: "Pipelines tie buyer and seller together",
          paras: [
            "Natural gas is hard to move. Pipelines are cheap to run but expensive to build and fixed in place, locking buyer and seller into a long relationship. That creates mutual dependence, and leverage for whoever can more easily walk away.",
            "Liquefied natural gas (LNG) is gas cooled to about minus 162°C so it can be shipped by tanker. LNG is more expensive but flexible: cargoes can go wherever prices are highest. The US became the world's largest LNG exporter in 2023, ahead of Qatar and Australia.",
          ],
        },
        {
          heading: "Europe's break with Russian gas",
          paras: [
            "Through the 2010s Europe's reliance on Russian pipeline gas grew, despite warnings. After Russia's 2022 invasion of Ukraine, Moscow cut most pipeline flows, and in September 2022 explosions destroyed most of the Nord Stream pipelines under the Baltic Sea. European gas prices spiked to record levels.",
            "Europe responded by importing far more LNG, building new import terminals at speed, filling storage, and cutting demand. The EU has since set out plans to phase out remaining Russian gas imports by the end of 2027.",
          ],
        },
        {
          heading: "Storage and seasons",
          paras: ["Gas demand peaks in winter for heating. Europe fills underground storage over the summer, so storage levels in autumn are a key signpost for winter prices and political pressure."],
        },
      ],
      caseStudy: {
        title: "Qatar's quiet power",
        paras: [
          "Qatar shares the world's largest gas field with Iran and has used LNG to become one of the richest countries per person. Long-term LNG contracts with Asian and European buyers give it diplomatic weight far beyond its size. It also hosts a major US air base and has mediated in conflicts from Afghanistan to Gaza.",
          "Energy wealth, used carefully, can buy influence and relevance, not just money.",
        ],
      },
      keyTerms: [
        { term: "LNG", meaning: "Liquefied natural gas: gas cooled to about minus 162°C so it can be shipped by tanker." },
        { term: "Nord Stream", meaning: "Gas pipelines from Russia to Germany under the Baltic Sea, mostly destroyed by explosions in September 2022." },
        { term: "Gas storage", meaning: "Underground reserves filled in summer to meet winter demand." },
        { term: "Long-term contract", meaning: "A multi-year agreement to buy gas, giving sellers stable income and buyers secure supply." },
      ],
      takeaways: ["Pipelines create mutual dependence; LNG adds flexibility.", "Europe cut Russian gas fast after 2022, at a high price.", "Watch storage levels before winter."],
      questions: [
        q("recall", "Which country became the world's largest LNG exporter in 2023?", ["Qatar", "Australia", "United States", "Russia"], 2, "US LNG exports overtook Qatar and Australia in 2023."),
        q("recall", "What happened to the Nord Stream pipelines in September 2022?", ["They were expanded", "Explosions destroyed most of them", "They were sold to Germany", "They were moved to the Black Sea"], 1, "Underwater explosions damaged 3 of the 4 lines."),
        q("inference", "Why is LNG more flexible than pipeline gas?", ["It is cheaper to produce, because it never has to be cooled or shipped", "Tankers can deliver cargoes wherever prices are highest", "It doesn't need cooling", "It's only sold to allies"], 1, "Shipping lets LNG reach many markets."),
        q("inference", "Europe's gas storage is only half full in October. What should you expect?", ["Lower winter prices", "Higher winter prices and political worry about shortages", "No effect", "Lower winter prices, because empty storage means people need less gas"], 1, "Low storage before winter signals tight supply."),
        q("critical", "Why can pipeline gas give leverage to both seller and buyer?", ["A pipeline can be moved to a new customer or supplier within weeks, so neither side depends on the other", "The seller needs the revenue and the buyer needs the gas; whoever has alternatives has the upper hand", "Because gas is free", "Pipelines never give leverage"], 1, "Mutual dependence means leverage goes to the side with better alternatives."),
      ],
      exercise: {
        prompt: "Explain how a country's choice between pipeline gas and LNG affects its security. Use a country in the news if you can.",
        concepts: [
          { label: "pipeline dependence", stems: ["pipeline", "depend", "lock", "fixed"] },
          { label: "LNG flexibility", stems: ["lng", "liquefied", "tanker", "flexib", "cargo"] },
          { label: "security or leverage", stems: ["secur", "leverage", "cut off", "supply", "risk", "price"] },
        ],
        minWords: 40,
      },
    },
    {
      id: "en-minerals",
      title: "Critical Minerals",
      minutes: 8,
      hook: "Every electric car, wind turbine and fighter jet needs minerals most countries don't mine. One country refines most of them.",
      sections: [
        {
          heading: "Where they come from",
          paras: ["The energy transition and modern weapons rely on minerals with concentrated supply chains:"],
          bullets: [
            "Lithium (batteries): mined mostly in Australia, Chile and Argentina; refined mostly in China",
            "Cobalt (batteries): the Democratic Republic of Congo produces around 70% of mined supply",
            "Nickel (batteries, steel): Indonesia supplies over half, after banning raw ore exports to build local processing",
            "Rare earths (magnets for motors, turbines, missiles): China mines the largest share and does around 90% of processing",
          ],
        },
        {
          heading: "Processing is the real chokepoint",
          paras: [
            "Mining is spread more widely than processing. Turning ore into usable chemicals and metals is dirty, technical and capital-intensive, and China built that capacity over decades. That gives Beijing leverage even over minerals mined elsewhere.",
            "China has used it. It restricted exports of gallium and germanium (used in chips) in 2023, graphite later that year, and several rare earths in April 2025, with wider controls announced in October 2025 and later partly paused after US–China talks.",
          ],
        },
        {
          heading: "Resource nationalism",
          paras: [
            "Producer countries increasingly want more of the value. Indonesia's 2020 ban on nickel ore exports forced investors to build smelters in Indonesia. Chile and others have tightened state control over lithium. Consumers respond with stockpiles, recycling, new mines and deals with friendly producers.",
          ],
        },
      ],
      caseStudy: {
        title: "Cobalt and the Congo",
        paras: [
          "The DRC's cobalt is essential for many batteries, yet much of the mining is controlled by Chinese companies, and some cobalt comes from informal artisanal mines where child labour and unsafe conditions have been documented.",
          "Western governments and carmakers face a dilemma: diversify away from Chinese-controlled supply, improve labour standards, and keep batteries affordable, all at once. In 2025 the DRC itself paused cobalt exports for months to push prices up, showing that producers can play the leverage game too.",
        ],
      },
      keyTerms: [
        { term: "Critical minerals", meaning: "Minerals essential to the economy or defence whose supply is at risk." },
        { term: "Rare earths", meaning: "17 metals used in powerful magnets for motors, turbines and weapons." },
        { term: "Processing", meaning: "Refining raw ore into usable metals and chemicals, the step China dominates." },
        { term: "Resource nationalism", meaning: "Producer states asserting more control over their natural resources and the profits from them." },
      ],
      takeaways: ["Mining is spread out; processing is concentrated in China.", "Export controls on minerals are now a tool of statecraft.", "Producers increasingly demand more value at home."],
      questions: [
        q("recall", "Which country produces about 70% of the world's mined cobalt?", ["Australia", "Democratic Republic of Congo", "Chile", "China"], 1, "The DRC dominates cobalt mining."),
        q("recall", "What did Indonesia ban in 2020 to build its own industry?", ["Lithium imports", "Raw nickel ore exports", "Rare earth mining", "Foreign cars"], 1, "The ore export ban pushed investors to process nickel in Indonesia."),
        q("inference", "Why does China have leverage over lithium mined in Australia?", ["China owns Australia's mines", "Much of that lithium is refined in China", "Australian law lets only Chinese ships carry the ore", "Lithium is only used in China"], 1, "Control of processing creates leverage over supply chains."),
        q("inference", "Why would China restrict exports of gallium and germanium?", ["They're used mainly in farming, so a ban would raise food prices in rival countries", "They're needed for chips, giving leverage in the tech rivalry", "To help foreign chipmakers", "They're used in oil drilling"], 1, "The controls answered Western chip restrictions with leverage of their own."),
        q("critical", "A government announces a big new rare-earth mine at home. Why might it still depend on China?", ["New mines usually belong to Chinese firms by law, so the ore has to be sold to China", "Without domestic processing, the ore may still need refining in China", "Rare earths aren't used in magnets", "It won't depend on China at all"], 1, "Mining without processing leaves the chokepoint in place."),
      ],
      exercise: {
        prompt: "Pick a mineral or a technology story. Trace its supply chain from mine to product, identify the chokepoint, and suggest how a country could reduce its exposure.",
        concepts: [
          { label: "mining versus processing", stems: ["mine", "mining", "process", "refin", "smelt"] },
          { label: "a chokepoint or dependence", stems: ["chokepoint", "depend", "concentrat", "control", "leverage", "export control"] },
          { label: "a mitigation", stems: ["diversif", "recycl", "stockpil", "friend", "invest", "partner", "alternative"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "en-water-food",
      title: "Water and Food Security",
      minutes: 8,
      hook: "Egypt gets almost all its fresh water from the Nile. Upstream, Ethiopia built Africa's biggest dam. This is what water geopolitics looks like.",
      sections: [
        {
          heading: "Rivers that cross borders",
          paras: [
            "Many great rivers flow through several countries, giving upstream states physical leverage over those downstream. Disputes are usually managed by treaties, but dams, droughts and population growth strain them.",
            "Ethiopia's Grand Ethiopian Renaissance Dam on the Blue Nile, inaugurated in 2025, is the largest hydropower project in Africa. Egypt, which depends on the Nile for the great majority of its fresh water, sees it as an existential risk; Ethiopia sees it as essential to electrify a country of over 100 million people.",
          ],
        },
        {
          heading: "The Indus Waters Treaty",
          paras: [
            "The 1960 Indus Waters Treaty, brokered by the World Bank, divided the Indus river system between India and Pakistan and survived several wars. In April 2025, after a militant attack that killed tourists in Pahalgam in Indian-administered Kashmir, India said it was holding the treaty \"in abeyance\". Pakistan, heavily dependent on Indus water for farming, warned that stopping the flow would be treated as an act of war.",
          ],
        },
        {
          heading: "Food as security",
          paras: [
            "Russia and Ukraine are among the world's largest wheat exporters, and many countries in the Middle East and Africa depend on their grain. After the 2022 invasion, the UN and Turkey brokered the Black Sea Grain Initiative (July 2022 to July 2023) to let Ukrainian grain ship safely. When Russia quit the deal, Ukraine opened its own corridor along the coast.",
            "Food price spikes can fuel unrest. Rising bread prices in 2010 and 2011 are often cited as one of the pressures behind the Arab Spring, though not its sole cause.",
          ],
        },
      ],
      caseStudy: {
        title: "Filling the GERD",
        paras: [
          "Egypt and Sudan wanted a binding agreement on how fast Ethiopia would fill the dam's reservoir, especially during droughts. Years of talks, including attempts at mediation by the US and the African Union, failed to produce one. Ethiopia filled the reservoir in stages from 2020.",
          "The dispute shows how infrastructure creates facts on the ground, and why downstream states push for rules on drought management rather than trying to stop a dam that's already built.",
        ],
      },
      keyTerms: [
        { term: "Upstream leverage", meaning: "The power a country upriver has over water flowing to countries downstream." },
        { term: "GERD", meaning: "The Grand Ethiopian Renaissance Dam on the Blue Nile, Africa's largest hydropower project." },
        { term: "Indus Waters Treaty", meaning: "The 1960 World Bank–brokered deal dividing the Indus river system between India and Pakistan." },
        { term: "Food security", meaning: "Reliable access to enough affordable, nutritious food." },
      ],
      takeaways: ["Upstream states hold physical leverage over shared rivers.", "Water treaties can survive wars but strain under new crises.", "Grain flows and food prices are a security issue."],
      questions: [
        q("recall", "Which river does the GERD dam sit on?", ["White Nile", "Blue Nile", "Congo", "Niger"], 1, "It's on the Blue Nile in Ethiopia."),
        q("recall", "Who brokered the 1960 Indus Waters Treaty?", ["The UN Security Council", "The World Bank", "The US", "The UK"], 1, "The World Bank brokered and is a signatory to it."),
        q("inference", "Why is Egypt more worried than Ethiopia about the dam's filling schedule?", ["Egypt is upstream", "Egypt is downstream and depends on the Nile for most of its water", "Egypt was promised half of the electricity that the dam will produce", "Ethiopia has no rivers"], 1, "Downstream dependence makes Egypt vulnerable to upstream decisions."),
        q("inference", "Why did the Black Sea Grain Initiative matter for countries far from Ukraine?", ["It lowered oil prices", "It kept grain flowing to import-dependent countries and eased world food prices", "It ended the fighting at sea and reopened every Ukrainian port for good", "It created a new currency"], 1, "Ukrainian grain supplies many importers in the Middle East and Africa."),
        q("critical", "Someone says rising bread prices caused the Arab Spring. How would a careful analyst put it?", ["Exactly right", "Food prices were one pressure among several, alongside corruption, unemployment and repression", "Food prices had nothing to do with it", "It was caused only by social media"], 1, "Avoid single-cause explanations; food prices were a contributing factor."),
      ],
      exercise: {
        prompt: "Pick a story about water, drought, food or farming. Explain who depends on whom, what leverage exists, and what agreement or policy could reduce the risk of conflict.",
        concepts: [
          { label: "dependence", stems: ["depend", "rely", "import", "downstream", "upstream"] },
          { label: "leverage or risk", stems: ["leverage", "risk", "conflict", "tension", "shortage", "price"] },
          { label: "an agreement or policy", stems: ["treaty", "agreement", "deal", "mediat", "corridor", "policy", "cooperat"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "en-power-grids",
      timely: "2026-12-26",
      title: "Power Grids: The Target Everyone Depends On",
      minutes: 9,
      hook: "In December 2026 blackouts hit Kyiv after missile strikes and all of Nigeria after power lines failed. Why is the grid so easy to break, and how do you find out who or what broke it?",
      sections: [
        {
          heading: "A machine that must stay in balance",
          paras: [
            "A power grid links power stations to homes and businesses. High-voltage lines carry electricity over long distances, and substations lower the voltage so that it can be used safely.",
            "Large grids store very little electricity, so supply has to match demand at every moment. If a big line or power station suddenly fails, the balance is lost. Safety switches then disconnect equipment to protect it, which puts more strain on the rest. This chain reaction is called a cascading failure, and it can black out a whole country within seconds.",
          ],
        },
        {
          heading: "3 ways a grid goes dark",
          paras: ["A blackout looks the same from your window whatever caused it. The causes are very different:"],
          bullets: [
            "It fails by itself. On 28 April 2025 Spain and Portugal lost power for hours. Spain's government blamed poor planning by the grid operator and failures by power companies to control voltage, and found no evidence of a cyberattack",
            "It is worn out. Nigeria had 2 nationwide blackouts in 2 days on 16 and 17 December 2026. It has power stations that could supply 13,625 megawatts, but in 2024 they produced only 4,223 on average, because of old equipment, poor maintenance and gas shortages",
            "It is attacked. Russian strikes left 360,000 families in Kyiv without power on 23 December 2026",
          ],
        },
        {
          heading: "Attacks without a war",
          paras: [
            "Grids are also attacked in countries at peace. The UK and the EU blame Russia's FSB intelligence service for a cyberattack on Poland's grid in December 2025. The UK says it could have cut off 500,000 people in winter if it had worked. The UK also blames the FSB for an attack on a small British energy target in June 2026. Russia calls the British claim baseless.",
            "But not every attacker is a foreign state. In January 2026 a fire on a cable bridge cut power to about 45,000 homes in Berlin, some for 5 days. A far-left group said it did it. In September 2026 German police arrested a man suspected of firing wires over high-voltage lines to cause short circuits. Letters claiming responsibility were sent in his name.",
          ],
        },
        {
          heading: "How to make a grid harder to break",
          paras: [
            "No country can guard every kilometre of cable. So planners aim for resilience: the ability to take a hit and recover quickly. That means spare lines, so power can take another route. It means spare transformers, because a large new one can take more than a year to build. It means links to neighbours who can send power, and generators for hospitals and water pumps.",
            "Each of these costs money in every quiet year. That is the political problem: voters notice a higher bill, but they do not notice a blackout that never happened.",
          ],
        },
      ],
      caseStudy: {
        title: "The Baltic states change grids",
        paras: [
          "After leaving the Soviet Union, Estonia, Latvia and Lithuania joined the EU and NATO. But their electricity still ran on a shared grid controlled almost entirely from Moscow. They had stopped buying Russian electricity in 2022, yet they still depended on Russia to keep the system stable.",
          "In February 2025 they disconnected. For 1 day they ran alone as an \"energy island\" while engineers tested the system. Then they joined the European grid through Poland. People were told to charge their devices and store food and water in case something went wrong.",
          "Lithuania's energy minister said this removed Russia's ability to use electricity for \"geopolitical blackmail\". The change did not remove every risk. In the 18 months before the switch, at least 11 cables under the Baltic Sea had been damaged, and the new links also run through cables and lines that need protection.",
        ],
      },
      keyTerms: [
        { term: "Power grid", meaning: "The network of lines and substations that carries electricity from power stations to users." },
        { term: "Substation", meaning: "A site where the voltage of electricity is raised or lowered on its way to users." },
        { term: "Cascading failure", meaning: "A chain reaction in which 1 failure overloads other parts of a system until much of it shuts down." },
        { term: "Resilience", meaning: "The ability to absorb damage and recover quickly." },
        { term: "Attribution", meaning: "Working out, with evidence, who was behind an attack." },
      ],
      takeaways: [
        "A grid must balance supply and demand at every moment, so 1 failure can spread within seconds.",
        "A blackout can come from bad planning, old equipment or an attack. Wait for evidence before you name a cause.",
        "Nobody can guard everything. Spare parts, spare routes and links to neighbours matter as much as guards.",
      ],
      questions: [
        q("recall", "What did Spain's government say about the April 2025 blackout?", ["Russia caused it with a cyberattack", "Poor planning and voltage control were to blame, with no evidence of a cyberattack", "Protesters cut the cables", "The country had run out of gas"], 1, "It blamed the grid operator and private power companies."),
        q("recall", "What is a cascading failure?", ["A slow rise in electricity prices", "A chain reaction in which 1 failure overloads other parts of the system", "A flood at a hydropower dam", "A planned power cut at night"], 1, "Each part that shuts down puts more strain on the parts that are left."),
        q("inference", "Nigeria's power stations could supply far more electricity than they do. What does this suggest about fixing its blackouts?", ["Building many more power stations is the only thing that matters, because lines carry whatever is produced", "Repairing lines, maintenance and gas supply may matter as much as building new power stations", "Blackouts there cannot be fixed", "Demand for electricity is too low"], 1, "The country used less than a third of its installed capacity in 2024. Extra stations help little if fuel and lines fail."),
        q("inference", "Why did the Baltic states leave the grid they shared with Russia even though they had already stopped buying Russian electricity?", ["Russian electricity was too cheap", "Moscow still controlled the system that kept their power stable", "The EU banned electricity trade", "They wanted to stop using electricity from Poland"], 1, "Whoever runs the shared system has leverage, even without selling any power."),
        q("critical", "A blackout hits a large city. Within 1 hour, a politician says a foreign state did it. What would a careful analyst say?", ["It must be true, because grids are often attacked and a politician would not say so without seeing secret evidence", "It is possible, but technical faults and local attackers cause blackouts too, so wait for evidence", "It must be false, because politicians always lie", "The cause does not matter once the power is back"], 1, "Spain, Nigeria and Berlin all show other causes. The cause matters because each one needs a different response."),
      ],
      exercise: {
        prompt: "You advise a small country that has money for 1 big step to protect its power grid. Say what you would choose, which danger it protects against, and what danger would remain.",
        concepts: [
          { label: "a protective step", stems: ["spare", "transformer", "link", "neighbour", "neighbor", "generator", "guard", "backup", "batter", "repair", "mainten", "cyber"] },
          { label: "the danger it reduces", stems: ["attack", "sabotage", "missile", "drone", "fail", "storm", "fault", "blackout", "hack", "overload"] },
          { label: "what risk remains", stems: ["still", "remain", "however", "but", "cannot", "can't", "risk", "not protect"] },
        ],
        minWords: 45,
      },
    },
  ],
};
