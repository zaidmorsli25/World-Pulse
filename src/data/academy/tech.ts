import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const TECH: Course = {
  id: "technology-and-power",
  desk: "tech",
  title: "Technology and Power",
  tagline: "Chips, cyber, AI, satellites and cables: the new terrain of rivalry.",
  level: "Core",
  cover: "chip",
  lessons: [
    {
      id: "tech-chips",
      title: "The Chip Supply Chain",
      minutes: 9,
      hook: "Only 1 company in the world makes the machines needed to print the most advanced chips. It's Dutch.",
      sections: [
        {
          heading: "A chain no country controls alone",
          paras: ["Making advanced semiconductors takes many steps, each dominated by a few firms in a few countries:"],
          bullets: [
            "Design: US firms like Nvidia, AMD, Apple and Qualcomm",
            "Design software (EDA): mainly US firms Synopsys and Cadence",
            "Lithography machines: ASML of the Netherlands is the only maker of extreme ultraviolet (EUV) machines",
            "Manufacturing: Taiwan's TSMC makes the large majority of the world's most advanced chips; Samsung and Intel compete",
            "Memory: South Korea's Samsung and SK Hynix lead",
            "Assembly and packaging: spread across Taiwan, China and Southeast Asia",
          ],
        },
        {
          heading: "Export controls",
          paras: [
            "In October 2022 the US imposed sweeping controls to stop China obtaining advanced AI chips and the tools to make them, and has expanded them several times since. The Netherlands and Japan, home to key equipment makers, added their own restrictions. The aim: keep China several generations behind at the cutting edge.",
            "China has poured money into catching up. In 2023 Huawei released a phone with a 7-nanometre chip made by China's SMIC without EUV machines, surprising many analysts, though producing such chips at scale and low cost remains hard.",
          ],
        },
        {
          heading: "Taiwan's \"silicon shield\"",
          paras: [
            "Because the world depends on TSMC, some argue Taiwan's chip industry is a \"silicon shield\": a war would wreck the global economy, deterring attack. Others warn it could make Taiwan a bigger prize, and note TSMC is building plants in the US, Japan and Germany, which could weaken the shield over time.",
          ],
        },
      ],
      caseStudy: {
        title: "Why a 2-nanometre race matters",
        paras: [
          "Chip generations are named by \"nodes\" (like 3 nm or 2 nm). Smaller nodes pack more transistors, making chips faster and more efficient. AI models are trained on huge clusters of top-end chips, so access to the latest nodes shapes which countries lead in AI.",
          "That's why chip export controls are among the most consequential economic measures of this decade: they target the base layer of future military and economic power.",
        ],
      },
      keyTerms: [
        { term: "EUV lithography", meaning: "Extreme ultraviolet machines that print the finest chip features; only ASML makes them." },
        { term: "TSMC", meaning: "Taiwan Semiconductor Manufacturing Company, the world's leading maker of advanced chips." },
        { term: "Export controls", meaning: "Government rules restricting sales of sensitive technology to certain countries or firms." },
        { term: "Silicon shield", meaning: "The idea that Taiwan's chip industry deters attack because the world depends on it." },
      ],
      takeaways: ["No single country controls the whole chip supply chain.", "Chokepoints: ASML's EUV machines and TSMC's fabs.", "Export controls aim to keep rivals behind at the frontier."],
      questions: [
        q("recall", "Which company is the only maker of EUV lithography machines?", ["TSMC", "Intel", "ASML", "Samsung"], 2, "ASML of the Netherlands."),
        q("recall", "When did the US impose its sweeping chip export controls on China?", ["October 2022", "January 2015", "September 2020", "June 2018"], 0, "The October 2022 rules, since expanded."),
        q("inference", "Why did the US ask the Netherlands and Japan to join its chip controls?", ["They make key chip-making equipment", "They are the largest buyers of American chips", "They are NATO's largest members", "They own TSMC"], 0, "Without them, China could buy equipment elsewhere."),
        q("inference", "TSMC builds advanced plants in Arizona. How might this affect the \"silicon shield\" argument?", ["It strengthens it, because the US army will guard the plants in Taiwan", "It may weaken it by reducing the world's dependence on Taiwan", "It has no effect", "It makes TSMC Chinese"], 1, "Spreading production reduces the unique dependence on Taiwan."),
        q("critical", "China produces a 7 nm chip without EUV. What should an analyst check before saying controls have failed?", ["Nothing: they failed", "Volume, cost and yield, and how far behind the global frontier it still is", "Only the phone's sales", "Whether the chip has a logo"], 1, "Making a few chips differs from producing them cheaply at scale at the frontier."),
      ],
      exercise: {
        prompt: "Pick a technology story. Which step of the chip or AI supply chain does it touch, who controls that step, and what leverage does that create?",
        concepts: [
          { label: "a supply chain step", stems: ["design", "lithograph", "manufactur", "fab", "foundry", "packag", "memory", "euv"] },
          { label: "who controls it", stems: ["tsmc", "asml", "nvidia", "taiwan", "netherlands", "china", "united states", "korea"] },
          { label: "leverage or control", stems: ["leverage", "control", "export", "restrict", "depend", "chokepoint"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "tech-cyber",
      title: "Cyber Conflict",
      minutes: 8,
      hook: "A piece of code physically destroyed centrifuges in an Iranian nuclear plant. Cyber conflict had crossed into the real world.",
      sections: [
        {
          heading: "3 kinds of cyber operation",
          paras: ["Most state cyber activity falls into 3 buckets:"],
          bullets: [
            "Espionage: stealing secrets, the most common by far",
            "Disruption and sabotage: breaking systems, from wiping data to damaging machines",
            "Influence: hacking and leaking, or spreading content to shape opinion",
          ],
        },
        {
          heading: "Landmark cases",
          paras: [
            "Stuxnet, discovered in 2010 and widely attributed to the US and Israel, sabotaged centrifuges at Iran's Natanz enrichment plant by making them spin out of control while showing normal readings. NotPetya, in 2017, disguised as ransomware but designed to destroy data, spread from Ukrainian accounting software to companies worldwide; the US and UK attributed it to Russia's military intelligence, and the White House estimated around $10 billion in damage.",
            "More recently, US agencies warned that a Chinese group called Volt Typhoon had pre-positioned in American infrastructure, such as water and power systems, possibly to disrupt them in a crisis over Taiwan.",
          ],
        },
        {
          heading: "The attribution problem",
          paras: [
            "Cyber attacks can be routed through other countries, use criminal tools and mimic others' techniques. Attribution, deciding who did it, takes time and often relies on intelligence that governments won't reveal. That ambiguity makes cyber a natural gray-zone tool, and makes deterrence harder: you can't easily punish what you can't prove.",
          ],
        },
      ],
      caseStudy: {
        title: "Colonial Pipeline, 2021",
        paras: [
          "In May 2021 a ransomware gang called DarkSide hit Colonial Pipeline, which carries a large share of the fuel used on the US East Coast. The company shut the pipeline for several days as a precaution; panic buying caused shortages at petrol stations. Colonial paid a ransom of about $4.4 million, part of which the FBI later recovered.",
          "The attackers were criminals, not a government, but the case showed how criminal hacking can become a national security crisis, and raised questions about states that tolerate such groups on their soil.",
        ],
      },
      keyTerms: [
        { term: "Attribution", meaning: "Determining who carried out a cyber attack, often slow and uncertain." },
        { term: "Ransomware", meaning: "Malicious software that locks or steals data until a ransom is paid." },
        { term: "Pre-positioning", meaning: "Quietly placing access inside an adversary's systems to use later in a crisis." },
        { term: "Stuxnet", meaning: "Malware discovered in 2010 that sabotaged Iranian nuclear centrifuges." },
      ],
      takeaways: ["Espionage is common; destructive attacks are rarer but rising.", "Attribution is slow and contested.", "Criminal hacks can become national security crises."],
      questions: [
        q("recall", "What did Stuxnet target?", ["US banks", "Iranian nuclear centrifuges", "Russian pipelines", "Chinese satellites"], 1, "It sabotaged centrifuges at Natanz."),
        q("recall", "To whom did the US and UK attribute NotPetya?", ["North Korea", "Russian military intelligence", "Iran", "A criminal gang in Brazil"], 1, "They attributed it to Russia's GRU."),
        q("inference", "Why does slow attribution weaken cyber deterrence?", ["It gives defenders more time to repair their systems, so attackers gain less", "It's hard to credibly punish attackers you can't quickly identify", "Attribution is always instant", "It doesn't affect deterrence"], 1, "Punishment needs a clear target."),
        q("inference", "Volt Typhoon hid in US water and power systems without causing damage. What was the likely aim?", ["Ransom payments", "Pre-positioning to disrupt them in a future crisis", "Improving their security", "Stealing customers' names and bank details to sell to criminal gangs"], 1, "Pre-positioning prepares disruption options."),
        q("critical", "A government blames a rival for a cyber attack within an hour. How should you treat the claim?", ["As a fact, because governments have secret tools that identify an attacker at once", "As an allegation until evidence or independent analysis supports it", "As an opinion", "As a prediction"], 1, "Fast attribution is possible but should be treated as an allegation until supported."),
      ],
      exercise: {
        prompt: "Pick a cyber or tech-security story. Classify the operation (espionage, disruption, influence), assess how confident the attribution is, and suggest a response.",
        concepts: [
          { label: "type of operation", stems: ["espionage", "spy", "disrupt", "sabotag", "influence", "leak", "ransom"] },
          { label: "attribution and confidence", stems: ["attribut", "blame", "confiden", "evidence", "allegation", "uncertain"] },
          { label: "a response", stems: ["respond", "sanction", "indict", "defen", "patch", "deter", "expose"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "tech-ai",
      title: "AI and National Power",
      minutes: 8,
      hook: "In January 2025 a Chinese lab released an AI model that rivalled top US systems, and Nvidia's stock lost about $600 billion in a day.",
      sections: [
        {
          heading: "The ingredients of AI power",
          paras: [
            "Building frontier AI needs 4 things: compute (huge clusters of advanced chips), data, talent, and energy to run it all. Leading AI labs are concentrated in the US and China, and the most capable chips come from a narrow supply chain, which is why chip export controls sit at the centre of AI geopolitics.",
            "Governments care because AI could boost economic productivity, scientific discovery, cyber operations, intelligence analysis and military systems at once: a general-purpose technology like electricity.",
          ],
        },
        {
          heading: "The DeepSeek shock",
          paras: [
            "In January 2025 the Chinese company DeepSeek released a reasoning model that performed close to top US models and said it had been trained far more cheaply. Markets panicked about whether huge chip spending was needed; Nvidia lost around $600 billion in market value in one day, a record.",
            "Analysts debated the lessons: that export controls had pushed Chinese labs to be more efficient, that cost claims were incomplete, or that open-weight models would spread advanced capabilities faster than controls could stop.",
          ],
        },
        {
          heading: "Governing AI",
          paras: [
            "Approaches differ. The EU's AI Act, in force since August 2024 with obligations phased in, sorts systems by risk and bans some uses. The US has relied more on voluntary commitments, export controls and executive action, which have shifted between administrations. China regulates specific uses such as generative AI services and recommendation algorithms, with an emphasis on content control. International talks, such as the AI safety summits that began at Bletchley Park in 2023, have produced statements rather than binding rules.",
          ],
        },
      ],
      caseStudy: {
        title: "Data centres and electricity",
        paras: [
          "Large AI data centres can use as much electricity as a small city. Tech firms have signed deals for nuclear, gas and renewable power, and some governments now treat data-centre siting and grid capacity as strategic questions. Countries with cheap, abundant energy, such as some Gulf states, are pitching themselves as AI hubs.",
          "AI power, in other words, runs on physical things: chips, power plants, water for cooling and land.",
        ],
      },
      keyTerms: [
        { term: "Compute", meaning: "The computing power, mostly advanced chips in data centres, used to train and run AI models." },
        { term: "Frontier model", meaning: "One of the most capable AI systems at a given time." },
        { term: "Open-weight model", meaning: "An AI model whose trained parameters are published so anyone can run or modify it." },
        { term: "EU AI Act", meaning: "The EU's risk-based law regulating artificial intelligence, in force since August 2024." },
      ],
      takeaways: ["AI power rests on compute, data, talent and energy.", "Export controls shape who gets frontier compute.", "Governance is fragmented: EU rules, US executive action, Chinese content rules."],
      questions: [
        q("recall", "What happened to Nvidia's market value on the day DeepSeek's model rattled markets in January 2025?", ["It doubled", "It fell by around $600 billion", "It was unchanged", "Trading was halted for a week"], 1, "It was the largest one-day loss of market value for any company at the time."),
        q("recall", "How does the EU AI Act regulate AI?", ["It bans all AI", "It sorts AI systems by risk level", "It only taxes AI companies", "It applies only to chatbots"], 1, "It's a risk-based framework with bans on some uses."),
        q("inference", "Why do AI ambitions push governments to think about power grids?", ["AI is solar powered", "Data centres need huge, reliable supplies of electricity", "AI models are stored inside power grids, so a blackout would erase them", "They don't"], 1, "Compute needs energy at large scale."),
        q("inference", "One argument after DeepSeek was that export controls backfired. What's the reasoning?", ["Controls made US chips cheaper in China, so its labs bought more of them", "Scarce compute pushed Chinese labs to innovate on efficiency", "The US stopped making chips", "DeepSeek was American"], 1, "Constraints can drive efficiency innovation."),
        q("critical", "A company claims it trained a top model for a tiny cost. What should a careful analyst ask?", ["Nothing; accept it", "What costs are included (earlier research, hardware owned, failed runs) and whether others can reproduce it", "Whether many people have downloaded the model, since a popular model must have been as cheap to train as claimed", "Whether the company is listed on a stock exchange"], 1, "Headline training costs often exclude big parts of the real cost."),
      ],
      exercise: {
        prompt: "Pick an AI or technology story. Which ingredient of AI power (compute, data, talent, energy) does it involve, and how does it shift the balance between countries or companies?",
        concepts: [
          { label: "an ingredient of AI power", stems: ["compute", "chip", "data", "talent", "energy", "electric", "researcher"] },
          { label: "competition or balance", stems: ["compet", "rival", "lead", "behind", "balance", "race", "advantage"] },
          { label: "policy or regulation", stems: ["export", "regulat", "rule", "law", "control", "subsid", "polic"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "tech-space-cables",
      title: "Satellites and Undersea Cables",
      minutes: 7,
      hook: "Almost all intercontinental internet traffic runs through cables on the seabed, about as thick as a garden hose.",
      sections: [
        {
          heading: "The internet's physical backbone",
          paras: [
            "Around 1.4 million kilometres of submarine cables carry the vast majority of intercontinental data, by most estimates around 99%. Satellites carry only a small share. Cables are owned by consortia of telecom and tech companies and cluster at landing points, which makes them efficient and vulnerable.",
            "Most cable faults are accidents caused by fishing gear and ship anchors. But a series of incidents in the Baltic Sea since 2023, where ships dragged anchors across cables and pipelines, raised suspicions of sabotage and pushed NATO to increase patrols.",
          ],
        },
        {
          heading: "Space as a war-fighting domain",
          paras: [
            "Modern militaries rely on satellites for communication, navigation (GPS and its rivals: Europe's Galileo, China's BeiDou, Russia's GLONASS), missile warning and spying. That makes satellites targets. China (2007), the US (2008), India (2019) and Russia (2021) have destroyed their own satellites with missiles in tests; the Chinese and Russian tests created thousands of pieces of debris that threaten everyone's spacecraft.",
            "Jamming and spoofing of GPS signals has become common near conflict zones, disrupting civilian flights and shipping.",
          ],
        },
        {
          heading: "Commercial space goes to war",
          paras: ["SpaceX's Starlink network has given Ukraine resilient communications since 2022. It also showed a new dependency: a private company, and its owner, can shape a war by deciding where service works.",
            "In October 2026 SpaceX slowed Starlink in Ukraine, saying drone use had broken the terms of its contract with the US government. Ukraine said it had understood that use was allowed and had received no warning. SpaceX later lifted the limits, except in Russian-occupied areas, and a US senator opened an inquiry into how much the government depends on the company."],
        },
      ],
      caseStudy: {
        title: "Anchors in the Baltic",
        paras: [
          "In late 2024 the tanker Eagle S, which Finnish authorities linked to Russia's shadow fleet, was suspected of damaging the Estlink 2 power cable and several data cables between Finland and Estonia by dragging its anchor. Finnish police boarded the ship.",
          "Proving intent is difficult: anchors drag by accident too. NATO responded with a mission called Baltic Sentry to watch the seabed. The case shows how gray-zone ambiguity reaches the ocean floor.",
        ],
      },
      keyTerms: [
        { term: "Submarine cable", meaning: "A seabed cable carrying data or power between countries; most global internet traffic uses them." },
        { term: "ASAT", meaning: "An anti-satellite weapon designed to destroy or disable satellites." },
        { term: "GPS jamming", meaning: "Blocking or spoofing satellite navigation signals, often near conflict zones." },
        { term: "Space debris", meaning: "Fragments in orbit, such as from ASAT tests, that endanger other spacecraft." },
      ],
      takeaways: ["Cables, not satellites, carry most global data.", "Space is now contested: ASATs, jamming, commercial networks.", "Seabed sabotage is hard to prove and easy to deny."],
      questions: [
        q("recall", "Roughly what share of intercontinental data travels by undersea cable?", ["About 10%", "About 50%", "About 99%", "None; it's all satellite"], 2, "Cables carry the vast majority."),
        q("recall", "Which 4 countries have destroyed their own satellites in missile tests?", ["US, Russia, China, India", "UK, France, Japan, Israel", "Iran, North Korea, Pakistan, Turkey", "Only the US"], 0, "China 2007, US 2008, India 2019, Russia 2021."),
        q("inference", "Why are cable landing points strategically sensitive?", ["They're where cables come ashore, so many links cluster there", "They're always military bases", "They store data", "They control satellites"], 0, "Clustering makes them efficient and vulnerable."),
        q("inference", "Why are ASAT tests that create debris widely criticised?", ["They're too cheap", "Debris endangers everyone's satellites, including the tester's", "They're invisible", "They are required by treaty"], 1, "Debris is indiscriminate and long-lasting."),
        q("critical", "A cable is cut and a nearby ship was dragging its anchor. What would strengthen the case for deliberate sabotage?", ["The ship was nearby", "The ship's track shows it dragging its anchor for long distances across several cables, with links to a state actor", "Cables break often", "The weather was calm"], 1, "A pattern of behaviour plus links to a state make intent more likely; proximity alone doesn't."),
      ],
      exercise: {
        prompt: "Explain why both undersea cables and satellites are strategic targets, and how a country could make its communications more resilient.",
        concepts: [
          { label: "cables", stems: ["cable", "seabed", "undersea", "submarine"] },
          { label: "satellites or space", stems: ["satellit", "space", "gps", "orbit", "starlink"] },
          { label: "resilience", stems: ["resilien", "redundan", "backup", "repair", "patrol", "diversif", "protect"] },
        ],
        minWords: 40,
      },
    },
    {
      id: "tech-chip-law",
      timely: "2026-12-28",
      title: "Chips for Rare Earths: The Standoff of December 2026",
      minutes: 9,
      hook: "On 21 December 2026 the US Congress voted to tighten limits on AI chips for China. 2 days later the US and China extended their trade truce. How can both happen in 1 week?",
      sections: [
        {
          heading: "What Congress passed",
          paras: [
            "The Senate passed the bill unanimously and the House followed by 331 votes to 0. In a divided Washington that is rare. It came after US prosecutors charged 3 men with secretly sending servers containing Nvidia chips to China, worth more than $2.5 billion, and after Nvidia's own chief executive told Congress he believes chips are being smuggled there.",
            "Selling the most advanced AI chips to China has been banned since 2022. The new bill goes after the gaps in that ban:",
          ],
          bullets: [
            "Companies must track their chips, to make smuggling harder",
            "Penalties for breaking export rules go up",
            "Allies are pressed to limit sales of chipmaking machines to China, including older models and their repair",
          ],
        },
        {
          heading: "Why allies are angry",
          paras: [
            "The last point hits ASML, the Dutch company that makes the world's most advanced chipmaking machines. Its top models were never sold to China, but older ones were. ASML says the law could disrupt supply chains, and the EU says it will take \"necessary steps\" to protect its economy.",
            "This is called extraterritorial reach: 1 country's law shaping what companies in other countries may do. It works because so much of the chip industry depends on American technology. It also costs goodwill with friends.",
          ],
        },
        {
          heading: "China's card: rare earths",
          paras: [
            "China refines about 90% of the world's rare earths, metals used in electric cars, phones, fighter jets and missiles. In 2025 it restricted exports of them during the tariff fight, when US tariffs on Chinese goods reached 145%. The truce agreed in South Korea in October 2025 lowered tariffs and suspended those limits.",
            "On 23 December 2026 the truce, due to end on 10 January, was extended to 10 July 2027. So each side holds something the other needs. The US controls top AI chips; China controls refined rare earths. Analysts call this mutual dependence: hurting the other side also invites pain at home.",
          ],
        },
      ],
      caseStudy: {
        title: "Can the rules be enforced?",
        paras: [
          "Malaysia and Singapore are at the centre of the smuggling cases. Lawyers and researchers there told BBC News that enforcement will be very hard. Chips travel inside pre-assembled server racks as heavy as a car, customs officers rely on what the sender declares, and checks are random or follow tip-offs. Malaysian customs twice seized advanced chips labelled as computer spare parts. On 28 December 2026 Singapore became the first country to bring criminal charges against Megaspeed, the company at the centre of the case, over 576 servers worth about $162 million.",
          "There is a second gap. A company does not need to own a chip to use it: it can rent computing power from a data centre abroad. A US rule from November 2026 limits that for Chinese companies, but it is hard to check which customer is using which chip.",
          "The bill also needed 1 more step. A president can sign a bill or veto it, and Congress can override a veto with a two-thirds vote in both chambers. There is also a third way: if the president does nothing for 10 days (Sundays not counted) while Congress is in session, the bill becomes law without a signature. On 24 December 2026 President Trump said he would sign it. On 27 December he changed his mind: he called the bill \"hostile and insulting\" to China and said he would let it become law unsigned. The Associated Press reported that it takes effect on 1 January 2027.",
        ],
      },
      keyTerms: [
        { term: "Rare earths", meaning: "A group of 17 metals used in magnets, electronics and weapons. China refines most of the world's supply." },
        { term: "Extraterritorial reach", meaning: "When a country's law affects what people or companies in other countries can do." },
        { term: "Veto override", meaning: "A two-thirds vote in both chambers of the US Congress that turns a bill into law despite the president's veto." },
        { term: "Law without signature", meaning: "A US bill the president neither signs nor vetoes. It normally becomes law after 10 days, not counting Sundays." },
        { term: "Loophole", meaning: "A gap in a rule that lets people avoid it without openly breaking it." },
        { term: "Mutual dependence", meaning: "When 2 rivals each rely on something the other supplies, which gives both of them leverage." },
      ],
      takeaways: [
        "Export controls are only as strong as their weakest gap: smuggling, rented computing power or an ally that does not join.",
        "The US has leverage through chips and China has leverage through rare earths, which is a reason for both to keep a truce.",
        "A trade truce pauses a conflict. It does not settle what the 2 sides disagree about.",
      ],
      questions: [
        q("recall", "What does China have that gives it leverage in the chip dispute?", ["Most of the world's oil", "About 90% of the world's rare earth refining", "Control of ASML", "Most of the world's advanced chip factories"], 1, "Rare earths go into cars, phones and weapons, and China refines about 90% of them."),
        q("recall", "Until when was the US-China trade truce extended?", ["10 January 2027", "10 July 2027", "The end of 2028", "It has no end date"], 1, "The truce was due to end on 10 January 2027 and now runs to 10 July 2027."),
        q("inference", "Why does a US law matter so much to a Dutch company like ASML?", ["ASML is owned by the US government", "The law presses allies to limit machine sales to China, a market for ASML's older models", "ASML makes Nvidia's chips in the Netherlands, so it needs a US licence for each 1 that it sells", "The Netherlands has no trade laws of its own"], 1, "ASML's most advanced machines were never sold to China. The new rules would reach older machines and their servicing as well."),
        q("inference", "A Chinese company rents computing power from a data centre in another country. Why does this worry US officials?", ["It makes electricity cheaper in China", "The company gains the power of banned chips without ever importing them", "It proves the chips were smuggled", "It breaks the trade truce"], 1, "A ban on buying chips means less if the same computing power can be rented abroad. That is the gap the November 2026 rule tries to close."),
        q("critical", "A headline says \"Trade truce extended: US-China tech rivalry is over\". What is the best response?", ["Agree, because both governments confirmed the truce", "Disagree: the truce covers tariffs and rare earths, while Congress was tightening chip limits the same week", "Agree, because truces are permanent", "Disagree, because no truce was signed"], 1, "The truce is real, but it is temporary and leaves the technology dispute open. China threatened countermeasures over the chip bill."),
      ],
      exercise: {
        prompt: "You advise the government of Malaysia, which wants investment from both the US and China. Should it strictly enforce US chip rules? Give 1 benefit, 1 risk and 1 practical step.",
        concepts: [
          { label: "a benefit of enforcing", stems: ["access", "trust", "nvidia", "invest", "relation", "avoid", "washington", "united states"] },
          { label: "a risk", stems: ["china", "beijing", "retaliat", "lose", "cost", "contract", "depend", "sovereign"] },
          { label: "a practical step", stems: ["customs", "inspect", "track", "check", "licen", "audit", "report", "monitor", "train"] },
        ],
        minWords: 45,
      },
    },
  ],
};
