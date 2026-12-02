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
        q("recall", "When did the US impose its sweeping chip export controls on China?", ["October 2022", "January 2015", "March 2020", "June 2018"], 0, "The October 2022 rules, since expanded."),
        q("inference", "Why did the US ask the Netherlands and Japan to join its chip controls?", ["They make key chip-making equipment", "They are the largest chip buyers", "They are NATO's largest members", "They own TSMC"], 0, "Without them, China could buy equipment elsewhere."),
        q("inference", "TSMC builds advanced plants in Arizona. How might this affect the \"silicon shield\" argument?", ["It strengthens it", "It may weaken it by reducing the world's dependence on Taiwan", "It has no effect", "It makes TSMC Chinese"], 1, "Spreading production reduces the unique dependence on Taiwan."),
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
        q("inference", "Why does slow attribution weaken cyber deterrence?", ["It makes attacks cheaper to defend", "It's hard to credibly punish attackers you can't quickly identify", "Attribution is always instant", "It doesn't affect deterrence"], 1, "Punishment needs a clear target."),
        q("inference", "Volt Typhoon hid in US water and power systems without causing damage. What was the likely aim?", ["Ransom payments", "Pre-positioning to disrupt them in a future crisis", "Improving their security", "Stealing customer data for sale"], 1, "Pre-positioning prepares disruption options."),
        q("critical", "A government blames a rival for a cyber attack within an hour. How should you treat the claim?", ["As certain fact", "As an allegation until evidence or independent analysis supports it", "As an opinion", "As a prediction"], 1, "Fast attribution is possible but should be treated as an allegation until supported."),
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
        q("inference", "Why do AI ambitions push governments to think about power grids?", ["AI is solar powered", "Data centres need huge, reliable supplies of electricity", "Grids store AI models", "They don't"], 1, "Compute needs energy at large scale."),
        q("inference", "One argument after DeepSeek was that export controls backfired. What's the reasoning?", ["Controls made Chinese chips cheaper", "Scarce compute pushed Chinese labs to innovate on efficiency", "The US stopped making chips", "DeepSeek was American"], 1, "Constraints can drive efficiency innovation."),
        q("critical", "A company claims it trained a top model for a tiny cost. What should a careful analyst ask?", ["Nothing; accept it", "What costs are included (earlier research, hardware owned, failed runs) and whether others can reproduce it", "Only whether the model is popular", "Whether the company is listed on a stock exchange"], 1, "Headline training costs often exclude big parts of the real cost."),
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
          paras: ["SpaceX's Starlink network has given Ukraine resilient communications since 2022. It also showed a new dependency: a private company, and its owner, can shape a war by deciding where service works."],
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
  ],
};
