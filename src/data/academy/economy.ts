import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const ECONOMY: Course = {
  id: "global-economy",
  desk: "economy",
  title: "The Global Economy for Strategists",
  tagline: "Money, trade, sanctions and debt: the economic levers of power.",
  level: "Core",
  cover: "chart",
  lessons: [
    {
      id: "eco-centralbanks",
      title: "Central Banks and Interest Rates",
      minutes: 8,
      hook: "When the US central bank raises rates, governments from Buenos Aires to Cairo feel it. Here's why one number moves the world.",
      sections: [
        {
          heading: "What central banks do",
          paras: [
            "A central bank manages a country's money. Its main tool is the policy interest rate: the rate at which it lends to, or pays, commercial banks. Raising it makes borrowing more expensive across the economy, which cools spending and, over time, inflation. Cutting it does the opposite.",
            "Mandates differ. The US Federal Reserve has a dual mandate: maximum employment and stable prices. The European Central Bank's primary mandate is price stability, defined as 2% inflation over the medium term. Many central banks target about 2% inflation.",
          ],
        },
        {
          heading: "Why independence matters",
          paras: [
            "Most democracies make their central banks independent of day-to-day politics. The reasoning: politicians facing elections are tempted to keep rates low and money flowing, which can fuel inflation later. Markets trust an independent bank's promises more, which itself helps keep inflation down.",
            "That's why pressure on a central bank from a head of government is big news: investors may start demanding higher interest rates to compensate for the risk of future inflation.",
          ],
        },
        {
          heading: "How rates travel abroad",
          paras: [
            "Higher US rates attract investment into dollar assets, which tends to strengthen the dollar. For countries that borrowed in dollars, a stronger dollar makes debts more expensive to repay in their own currency. Their central banks may have to raise rates too, even if their own economy is weak, to stop money leaving.",
          ],
        },
      ],
      caseStudy: {
        title: "The 2022 rate shock",
        paras: [
          "As inflation surged after the pandemic and Russia's invasion of Ukraine, the Fed raised rates rapidly through 2022, from near zero to over 4% by year end. The dollar hit multi-decade highs against several currencies.",
          "Countries with heavy dollar debts and weak reserves came under strain. Sri Lanka defaulted on its foreign debt in 2022, and others including Egypt and Pakistan needed IMF support. A decision made in Washington, for American reasons, spread through the world economy.",
        ],
      },
      keyTerms: [
        { term: "Policy rate", meaning: "The interest rate a central bank sets to steer borrowing costs across the economy." },
        { term: "Inflation target", meaning: "The rate of price rises a central bank aims for, often about 2% a year." },
        { term: "Central bank independence", meaning: "Shielding monetary policy from short-term political pressure." },
        { term: "Dollar-denominated debt", meaning: "Borrowing owed in US dollars, which gets costlier when the dollar strengthens." },
      ],
      takeaways: ["Higher rates cool spending and inflation; lower rates do the opposite.", "Independence makes central bank promises credible.", "US rate rises strengthen the dollar and squeeze dollar borrowers worldwide."],
      questions: [
        q("recall", "What is the Fed's dual mandate?", ["Low taxes and low spending", "Maximum employment and stable prices", "A strong dollar and high exports", "Low rates and high growth"], 1, "The Fed is tasked with maximum employment and stable prices."),
        q("recall", "Why are central banks usually made independent?", ["To stop them printing money", "To shield monetary policy from short-term political pressure", "Because the IMF requires it", "To let them set tax rates"], 1, "Independence makes their commitments to low inflation more credible."),
        q("inference", "The Fed raises rates sharply. What usually happens to a developing country with large dollar debts?", ["Its debts get easier to pay", "Its debts get more expensive in local currency terms", "Nothing changes", "Its exports to the US are banned"], 1, "A stronger dollar raises the local-currency cost of dollar debts."),
        q("inference", "Inflation is 6% and rising. What would a central bank targeting 2% most likely do?", ["Cut rates", "Raise rates", "Print more money", "Ban price rises"], 1, "Raising rates cools demand and inflation."),
        q("critical", "A leader publicly demands rate cuts and threatens to fire the central bank chief. Why might bond investors respond by demanding higher interest rates on government debt?", ["They fear future inflation if the bank loses independence", "Because rates must always rise", "Because the leader is popular", "They don't; rates fall"], 0, "Investors want compensation for the risk that politics will push inflation up."),
      ],
      exercise: {
        prompt: "Pick an economy story in the news. Explain how a change in interest rates (in that country or the US) could affect it, step by step.",
        concepts: [
          { label: "interest rates", stems: ["interest rate", "rate", "borrow", "central bank", "fed"] },
          { label: "inflation or currency", stems: ["inflation", "price", "currenc", "dollar", "exchange"] },
          { label: "a chain of effects", stems: ["which", "leads to", "because", "so ", "then", "as a result"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "eco-trade",
      title: "Trade, Tariffs and the WTO",
      minutes: 8,
      hook: "Who actually pays a tariff? Not the foreign country. Most of the time, it's the importer.",
      sections: [
        {
          heading: "Why countries trade",
          paras: [
            "In 1817 the economist David Ricardo showed that countries gain from trade even if one is better at making everything. What matters is comparative advantage: each country specialising in what it gives up least to make. His example was England's cloth and Portugal's wine.",
            "Trade raises total output, but gains and losses are uneven. Consumers and exporters gain; workers in industries facing new competition can lose jobs, and regions can suffer for years. That uneven impact drives trade politics.",
          ],
        },
        {
          heading: "Tariffs: who pays",
          paras: [
            "A tariff is a tax on imports, paid at the border by the importing company. The company may pass the cost on to its customers, squeeze its own profits, or push the foreign supplier to cut prices. Studies of the US tariffs on China from 2018 found most of the cost fell on US importers and consumers.",
            "Tariffs can protect domestic industries, raise revenue or apply pressure in negotiations. They also invite retaliation, raise costs for industries that use imported parts, and can shift trade to third countries rather than home.",
          ],
        },
        {
          heading: "The WTO's rules",
          paras: [
            "The World Trade Organization began in 1995, building on the 1947 General Agreement on Tariffs and Trade (GATT). Its core principles are most-favoured-nation treatment (don't discriminate between trading partners) and national treatment (treat imported goods like local ones once inside). Exceptions exist for free-trade agreements and national security.",
            "The WTO's Appellate Body, its top court for trade disputes, has been unable to hear appeals since December 2019 because the US blocked new appointments, weakening enforcement.",
          ],
        },
      ],
      caseStudy: {
        title: "Smoot-Hawley, 1930",
        paras: [
          "In June 1930 the US raised tariffs on thousands of imports through the Smoot-Hawley Tariff Act. Trading partners retaliated, and world trade shrank sharply in the early 1930s. Economists still debate how much the tariff deepened the Great Depression, but it became the classic warning about tit-for-tat trade wars, and helped inspire the post-war GATT system.",
        ],
      },
      keyTerms: [
        { term: "Comparative advantage", meaning: "Specialising in what a country gives up least to produce, so that trade benefits both sides." },
        { term: "Tariff", meaning: "A tax on imported goods, paid by the importer at the border." },
        { term: "Most-favoured-nation", meaning: "The WTO principle that a country must treat all trading partners equally." },
        { term: "Retaliation", meaning: "A country's counter-tariffs or restrictions in response to another's trade measures." },
      ],
      takeaways: ["Trade grows the pie but spreads gains unevenly.", "Importers pay tariffs; costs often reach consumers.", "WTO rules rest on non-discrimination, but enforcement is weakened."],
      questions: [
        q("recall", "Who first set out the theory of comparative advantage?", ["Adam Smith", "David Ricardo", "John Maynard Keynes", "Karl Marx"], 1, "Ricardo's 1817 wine and cloth example."),
        q("recall", "Why can't the WTO's Appellate Body hear appeals since December 2019?", ["It was dissolved by treaty", "The US blocked appointments of new judges", "China left the WTO", "It moved to Geneva"], 1, "Without enough members, it can't rule on appeals."),
        q("inference", "A country puts a 25% tariff on imported steel. Which group is most likely to be hurt at home?", ["Domestic steelmakers", "Car and appliance makers that buy steel", "Foreign governments' tax offices", "Nobody"], 1, "Industries using steel face higher input costs."),
        q("inference", "Country A gives Country B lower tariffs than everyone else, without a free-trade agreement. Which WTO principle does this break?", ["National treatment", "Most-favoured-nation", "Comparative advantage", "Snapback"], 1, "Treating one partner better than others breaks MFN."),
        q("critical", "A politician says \"our tariffs are paid by foreign countries\". What's the most accurate response?", ["That's correct", "Tariffs are paid by importers; costs are usually shared between importers, consumers and sometimes foreign suppliers", "Tariffs are paid by the WTO", "Tariffs are free"], 1, "Legally importers pay; economically the burden is shared, often mostly at home."),
      ],
      exercise: {
        prompt: "Pick a trade or tariff story. Explain who gains and who loses, and how the other country might retaliate.",
        concepts: [
          { label: "who gains", stems: ["gain", "benefit", "protect", "win"] },
          { label: "who loses or pays", stems: ["lose", "pay", "cost", "consumer", "importer", "hurt"] },
          { label: "retaliation", stems: ["retaliat", "counter", "respond", "tit-for-tat", "escalat"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "eco-sanctions",
      title: "Sanctions: Economic Weapons",
      minutes: 9,
      hook: "In 2022 Western governments froze roughly $300 billion of Russia's central bank reserves. Sanctions had become a weapon of major-power conflict.",
      sections: [
        {
          heading: "The toolkit",
          paras: ["Sanctions restrict economic dealings to change behaviour, punish, or weaken a target. They come in many forms, from narrow to sweeping:"],
          bullets: [
            "Asset freezes and travel bans on specific people and companies",
            "Sectoral sanctions on industries such as energy, finance or defence",
            "Cutting banks off from SWIFT, the messaging network for international payments",
            "Freezing a central bank's foreign reserves",
            "Export controls that deny advanced technology, such as chips",
            "Secondary sanctions that punish third countries' firms for dealing with the target",
          ],
        },
        {
          heading: "Why the dollar matters",
          paras: [
            "Most international trade and finance runs through the US dollar, and dollar payments usually clear through US banks. That gives the US Treasury's Office of Foreign Assets Control (OFAC) enormous reach: a foreign bank that breaks US sanctions can be cut off from the dollar system. This is why US secondary sanctions can deter companies far beyond America.",
          ],
        },
        {
          heading: "Do sanctions work?",
          paras: [
            "It depends on the goal. Large studies, such as work by Gary Hufbauer and colleagues, found sanctions achieved at least partial success in roughly a third of cases. They work better with modest goals, against economically dependent targets, and when many countries join in. They rarely topple regimes, and they can hurt ordinary people more than elites.",
            "Targets adapt. Russia rerouted oil exports to Asia, often using a \"shadow fleet\" of older tankers with opaque ownership and insurance to work around the G7 oil price cap introduced in December 2022.",
          ],
        },
      ],
      caseStudy: {
        title: "The oil price cap",
        paras: [
          "Instead of banning Russian oil outright, which could have spiked world prices, the G7 and EU in December 2022 barred their firms from shipping, insuring or financing Russian crude sold above $60 a barrel. The aim: keep Russian oil flowing but cut Moscow's revenue.",
          "Enforcement proved hard as the shadow fleet grew. In 2025 the EU and UK moved to a lower, adjustable cap and kept adding shadow-fleet tankers to sanctions lists. The cap shows sanctions designers balancing pressure on the target against harm to themselves.",
        ],
      },
      keyTerms: [
        { term: "Secondary sanctions", meaning: "Penalties on third-country firms that deal with a sanctioned target." },
        { term: "SWIFT", meaning: "The Belgium-based messaging network banks use to send international payment instructions." },
        { term: "Export controls", meaning: "Restrictions on selling sensitive goods or technology to certain countries or firms." },
        { term: "Shadow fleet", meaning: "Older tankers with obscure ownership and insurance used to move sanctioned oil." },
      ],
      takeaways: ["Sanctions range from targeted freezes to cutting off whole economies.", "Dollar dominance gives US sanctions global reach.", "They work best with clear, modest goals and broad coalitions."],
      questions: [
        q("recall", "What are secondary sanctions?", ["Sanctions applied a second time", "Penalties on third-country firms dealing with the target", "Sanctions that last 2 years", "Sanctions approved by 2 countries"], 1, "They extend pressure to anyone doing business with the target."),
        q("recall", "What price did the G7 oil price cap first set on Russian crude in December 2022?", ["$30", "$60", "$90", "$120"], 1, "The original cap was $60 a barrel."),
        q("inference", "Why can US sanctions affect a European bank's dealings with Iran?", ["The EU must follow US law", "The bank needs access to the US dollar system", "Iran is in NATO", "SWIFT is American"], 1, "Losing dollar access is a huge threat to any international bank."),
        q("inference", "Why did the G7 choose a price cap instead of a total ban on shipping Russian oil?", ["To help Russia", "To cut Russia's revenue without causing a global oil price spike", "Because bans are illegal", "Because Russia requested it"], 1, "Keeping supply flowing protected the world economy while targeting revenue."),
        q("critical", "Sanctions on a country have run 10 years and its government is still in power. What's the best conclusion?", ["Sanctions always fail", "Judge them against their stated goal: they may have aimed to constrain, not topple", "The sanctions must be lifted", "The government is now weaker for certain"], 1, "Success depends on the goal; regime change is rare, constraint is more common."),
      ],
      exercise: {
        prompt: "Pick a sanctions story. What is the goal, how is the target evading or adapting, and what could make the sanctions more or less effective?",
        concepts: [
          { label: "the goal of sanctions", stems: ["goal", "aim", "pressure", "punish", "change", "deter"] },
          { label: "evasion or adaptation", stems: ["evad", "evasion", "workaround", "shadow", "reroute", "adapt", "third countr"] },
          { label: "effectiveness", stems: ["effective", "work", "coalition", "enforce", "loophole", "success"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "eco-debt",
      title: "Debt, the IMF and the Dollar",
      minutes: 8,
      hook: "Argentina has defaulted on its debts 9 times. Why do countries go broke, and who comes to the rescue?",
      sections: [
        {
          heading: "The Bretton Woods twins",
          paras: [
            "In July 1944, at Bretton Woods in New Hampshire, the Allies designed the post-war economic system. They created the International Monetary Fund (IMF), which lends to countries in balance-of-payments crises, and what became the World Bank, which funds long-term development.",
            "By long-standing convention, the IMF is led by a European and the World Bank by an American. Voting power depends on each country's quota, roughly its economic weight, which gives the US enough votes to block major decisions that need an 85% supermajority.",
          ],
        },
        {
          heading: "How countries get into trouble",
          paras: [
            "Countries borrow, often in foreign currency. Trouble starts when export earnings or reserves can't cover payments, for example after a commodity price crash, a currency collapse or a sharp rise in global interest rates. Investors flee, borrowing costs soar, and the government may default: miss payments it owes.",
            "The IMF lends in exchange for conditions, such as cutting deficits or letting the currency float. Supporters say conditions fix the root problem; critics say austerity hits the poor hardest.",
          ],
        },
        {
          heading: "The dollar's privilege",
          paras: [
            "The US dollar makes up well over half of the world's official foreign-exchange reserves. In the 1960s French minister Valéry Giscard d'Estaing called this America's \"exorbitant privilege\": the US can borrow cheaply in its own currency, and global demand for dollars supports its finances. Rivals such as China have tried to expand use of their own currencies, but the dollar remains dominant.",
          ],
        },
      ],
      caseStudy: {
        title: "Sri Lanka, 2022",
        paras: [
          "In April 2022 Sri Lanka suspended payments on its foreign debt. Tax cuts in 2019, the pandemic's hit to tourism and a shortage of dollars had drained reserves; shortages of fuel, food and medicine followed. Mass protests forced the president to flee in July 2022.",
          "Sri Lanka secured an IMF programme in 2023 and restructured its debts with creditors including China, India and private bondholders. The case shows how economic crisis becomes political crisis, and how creditors from rival powers must coordinate to settle a default.",
        ],
      },
      keyTerms: [
        { term: "IMF", meaning: "The International Monetary Fund, which lends to countries in financial crises, usually with conditions." },
        { term: "Sovereign default", meaning: "When a government fails to make payments it owes on its debt." },
        { term: "Conditionality", meaning: "Policy changes a lender requires in return for a loan." },
        { term: "Reserve currency", meaning: "A currency that central banks hold in large amounts, led by the US dollar." },
      ],
      takeaways: ["The IMF fights crises; the World Bank funds development.", "Defaults follow when foreign earnings can't cover foreign debts.", "Dollar dominance gives the US cheap borrowing and financial leverage."],
      questions: [
        q("recall", "Where were the IMF and World Bank designed?", ["Geneva", "Bretton Woods, New Hampshire", "San Francisco", "Paris"], 1, "At the 1944 Bretton Woods conference."),
        q("recall", "What did Giscard d'Estaing call the dollar's global role?", ["A burden", "An exorbitant privilege", "A temporary arrangement", "A gold standard"], 1, "\"Exorbitant privilege\" captures the US advantage from dollar dominance."),
        q("inference", "A country's main export price collapses and it has large dollar debts. What's the main risk?", ["Its currency strengthens", "It can't earn enough dollars to pay debts, risking default", "Its debts disappear", "It joins the IMF board"], 1, "Falling export income shrinks the dollars needed to service debt."),
        q("inference", "Why can the US block major IMF decisions?", ["It hosts the IMF", "Its voting share exceeds 15%, and big decisions need 85%", "It appoints the managing director", "The IMF only lends in dollars"], 1, "With more than 15% of votes, the US can block 85% supermajority decisions."),
        q("critical", "Critics say an IMF programme causes hardship. Supporters say the crisis would be worse without it. What would help judge them?", ["Who shouts loudest", "Comparing outcomes with similar countries that went without IMF support, and checking how conditions affected the poorest", "The IMF's own press release only", "The country's sports results"], 1, "Fair evaluation needs a comparison case and attention to who bears costs."),
      ],
      exercise: {
        prompt: "Pick a country in the news facing economic stress. Explain how debt, currency and politics interact, and what an IMF programme might require.",
        concepts: [
          { label: "debt or default", stems: ["debt", "default", "borrow", "creditor", "repay"] },
          { label: "currency or reserves", stems: ["currenc", "reserve", "dollar", "exchange rate"] },
          { label: "IMF conditions or politics", stems: ["imf", "condition", "austerity", "protest", "reform", "politic"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "eco-supplychains",
      title: "Supply Chains and Economic Security",
      minutes: 7,
      hook: "In March 2021 one ship stuck sideways in the Suez Canal held up billions of dollars of trade a day. Supply chains are now a security issue.",
      sections: [
        {
          heading: "Just in time, then just in case",
          paras: [
            "For decades companies built supply chains for efficiency: \"just in time\" production with little inventory, sourcing each part wherever it was cheapest. That made goods cheaper but fragile. The pandemic, the 2021 Suez blockage and the war in Ukraine showed how a single disruption can cascade.",
            "Governments and firms have shifted toward \"just in case\": more inventory, more suppliers, and production closer to home or in friendly countries.",
          ],
        },
        {
          heading: "Friend-shoring and de-risking",
          paras: [
            "Friend-shoring means moving supply chains to allied or trusted countries. De-risking, a term promoted by EU Commission President Ursula von der Leyen in 2023, means reducing dangerous dependencies on China in critical areas without cutting trade entirely, as opposed to full \"decoupling\".",
            "Industrial policy is back. The US CHIPS and Science Act (2022) subsidises chip factories at home, and the EU and Japan have their own programmes. Critics warn of subsidy races and higher costs.",
          ],
        },
        {
          heading: "Weaponised interdependence",
          paras: [
            "Scholars Henry Farrell and Abraham Newman coined \"weaponised interdependence\" for how states that control hubs in global networks, such as finance, the internet or key components, can use them for leverage. China's controls on exports of rare earths and other minerals in 2023 to 2025 showed that the tool works in more than one direction.",
          ],
        },
      ],
      caseStudy: {
        title: "The Red Sea detour",
        paras: [
          "From November 2023, Yemen's Houthi movement attacked ships in the Red Sea, saying it was acting in solidarity with Palestinians in Gaza. Many shipping lines diverted around Africa's Cape of Good Hope, adding roughly 10 days or more to Asia–Europe voyages and raising freight costs.",
          "Traffic through the Suez Canal fell sharply, costing Egypt billions in canal revenue. A militia in one of the world's poorest countries had changed global shipping routes, a vivid example of how chokepoints turn local conflicts into global economic shocks.",
        ],
      },
      keyTerms: [
        { term: "Just in time", meaning: "Production with minimal inventory, with parts arriving only as needed." },
        { term: "Friend-shoring", meaning: "Moving supply chains to allied or trusted countries." },
        { term: "De-risking", meaning: "Reducing dangerous dependencies on a rival in critical sectors without ending trade." },
        { term: "Weaponised interdependence", meaning: "Using control over hubs in global networks as leverage over others." },
      ],
      takeaways: ["Efficiency made supply chains cheap but fragile.", "De-risking targets critical dependencies; decoupling cuts ties broadly.", "Whoever controls a network hub holds leverage."],
      questions: [
        q("recall", "Who popularised the term \"de-risking\" in 2023?", ["Jerome Powell", "Ursula von der Leyen", "Xi Jinping", "Kristalina Georgieva"], 1, "The EU Commission President promoted de-risking over decoupling."),
        q("recall", "Where did many ships divert after Houthi attacks in the Red Sea?", ["Through the Panama Canal", "Around Africa's Cape of Good Hope", "Through the Arctic", "Through the Strait of Hormuz"], 1, "The Cape route added time and cost to Asia–Europe shipping."),
        q("inference", "A company that keeps almost no inventory relies on 1 supplier abroad. What's its main risk?", ["Too many warehouses", "A single disruption can halt its production", "Lower efficiency", "Higher stock prices"], 1, "Lean, single-source chains are efficient but fragile."),
        q("inference", "Why is de-risking different from decoupling?", ["It's a synonym", "It targets critical dependencies while keeping most trade", "It bans all trade with a rival", "It only applies to food"], 1, "De-risking is selective; decoupling is broad separation."),
        q("critical", "A government subsidises domestic chip factories to reduce dependence on imports. What trade-off should an analyst note?", ["None: it's free", "More security, but higher costs and possible subsidy races with allies", "It guarantees cheaper chips", "It violates the NPT"], 1, "Resilience costs money and can trigger competing subsidies."),
      ],
      exercise: {
        prompt: "Pick a supply chain story (chips, minerals, shipping, food). Identify the dependency, the risk, and one policy that could reduce it, with its downside.",
        concepts: [
          { label: "a dependency", stems: ["depend", "relian", "single", "concentrat", "import"] },
          { label: "a disruption risk", stems: ["risk", "disrupt", "shock", "block", "cut off", "vulnerab"] },
          { label: "a policy and its trade-off", stems: ["subsid", "diversif", "friend-shor", "stockpil", "cost", "trade-off", "downside"] },
        ],
        minWords: 45,
      },
    },
  ],
};
