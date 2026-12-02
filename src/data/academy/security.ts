import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const SECURITY: Course = {
  id: "war-and-deterrence",
  desk: "security",
  title: "War, Deterrence and Security",
  tagline: "Why wars start, how they're prevented, and how they end.",
  level: "Core",
  cover: "shield",
  lessons: [
    {
      id: "sec-deterrence",
      title: "Deterrence: Making Threats Work",
      minutes: 8,
      hook: "For 13 days in October 1962 the world stood closer to nuclear war than ever before. Deterrence theory explains why it didn't happen.",
      sections: [
        {
          heading: "Punishment and denial",
          paras: [
            "Deterrence means stopping someone from doing something by convincing them the costs will outweigh the gains. Scholars distinguish 2 kinds. Deterrence by punishment threatens painful retaliation after an attack. Deterrence by denial makes the attack itself unlikely to succeed, for example with strong defences on a border.",
            "Denial is often more credible because it doesn't depend on a leader choosing to retaliate later. Punishment can be cheaper, and nuclear deterrence is mostly about punishment.",
          ],
        },
        {
          heading: "The 3 Cs: capability, credibility, communication",
          paras: [
            "A deterrent threat only works if the other side believes you can carry it out (capability), believes you would (credibility), and understands exactly what you are warning against (communication). Fail any 1 and deterrence can collapse.",
            "Credibility is the hardest. Would a country really risk its own cities to defend an ally far away? That question, about extended deterrence, has shaped NATO and US alliances in Asia since the 1950s.",
          ],
        },
        {
          heading: "Deterrence versus compellence",
          paras: [
            "The economist Thomas Schelling, in \"Arms and Influence\" (1966), separated deterrence, which tells someone not to start something, from compellence, which tells them to stop or undo something they've already done. Compellence is usually harder, because backing down in public looks like defeat.",
          ],
        },
      ],
      caseStudy: {
        title: "The Cuban Missile Crisis, 1962",
        paras: [
          "In October 1962 US spy planes found Soviet nuclear missile sites under construction in Cuba. President Kennedy rejected an immediate air strike and announced a naval \"quarantine\", a blockade by another name, while preparing for escalation. That combined a clear signal with room for Moscow to retreat.",
          "The crisis ended when Soviet leader Nikita Khrushchev agreed to remove the missiles in exchange for a public US pledge not to invade Cuba and a secret promise to remove US Jupiter missiles from Turkey. Both sides kept a face-saving exit, a lesson negotiators still study.",
        ],
      },
      keyTerms: [
        { term: "Deterrence by punishment", meaning: "Preventing an attack by threatening painful retaliation afterwards." },
        { term: "Deterrence by denial", meaning: "Preventing an attack by making it unlikely to succeed in the first place." },
        { term: "Extended deterrence", meaning: "A country's promise to defend allies, including with its own nuclear forces." },
        { term: "Compellence", meaning: "Using threats to force an adversary to stop or reverse something it has already started." },
      ],
      takeaways: ["Deterrence needs capability, credibility and clear communication.", "Denial defends; punishment retaliates.", "Compelling someone to back down is harder than deterring a first move."],
      questions: [
        q("recall", "What is deterrence by denial?", ["Threatening retaliation after an attack", "Making an attack unlikely to succeed", "Denying a war is happening", "Refusing to negotiate"], 1, "Denial works by defeating the attack, not punishing it afterwards."),
        q("recall", "How did the Cuban Missile Crisis end?", ["A US invasion of Cuba", "Soviet missiles were removed in exchange for a no-invasion pledge and a secret deal on missiles in Turkey", "A UN peacekeeping force took over Cuba", "The Soviet Union kept the missiles"], 1, "Both sides got something, including the secret removal of US Jupiter missiles from Turkey."),
        q("inference", "A country deploys thousands of troops and air defences along a border it fears will be invaded. What kind of deterrence is this mainly?", ["Punishment", "Denial", "Compellence", "Extended deterrence"], 1, "Strong frontline defences aim to make an invasion fail: denial."),
        q("inference", "Why is compellence usually harder than deterrence?", ["It needs nuclear weapons", "Backing down from something already done looks like a public defeat", "It is illegal", "It only works on allies"], 1, "Reversing a step already taken costs face, so leaders resist."),
        q("critical", "A leader threatens \"serious consequences\" but never says for what, and has cut the army's budget. Which C's are weakest?", ["Only capability", "Communication and capability", "Only credibility", "None; the threat is strong"], 1, "A vague red line fails communication, and budget cuts undermine capability (and credibility)."),
      ],
      exercise: {
        prompt: "Pick a standoff in the news. Is deterrence there based mainly on punishment or denial? Assess its credibility, and say what could make it fail.",
        concepts: [
          { label: "punishment or denial", stems: ["punish", "retaliat", "denial", "deny", "defen"] },
          { label: "credibility", stems: ["credib", "believ", "resolve", "commitment"] },
          { label: "how it could fail", stems: ["fail", "collapse", "miscalculat", "escalat", "break down", "undermin"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "sec-nuclear",
      title: "The Nuclear Order",
      minutes: 8,
      hook: "9 countries have nuclear weapons. A 1968 treaty was supposed to keep that number at 5. What happened?",
      sections: [
        {
          heading: "The Non-Proliferation Treaty",
          paras: [
            "The Treaty on the Non-Proliferation of Nuclear Weapons (NPT) was opened for signature in 1968 and entered into force in 1970. It is a bargain with 3 pillars: states without nuclear weapons promise not to build them; the 5 recognised nuclear-weapon states (the US, Russia, the UK, France and China) promise to pursue disarmament; and all members can use nuclear energy peacefully under inspections by the International Atomic Energy Agency (IAEA).",
            "Almost every country has joined. The exceptions matter: India, Pakistan and Israel never joined, and North Korea announced its withdrawal in 2003 and has since tested nuclear weapons. Israel neither confirms nor denies its arsenal, a policy called nuclear ambiguity.",
          ],
          bullets: ["Recognised by the NPT: United States, Russia, United Kingdom, France, China", "Outside the NPT: India, Pakistan, Israel (undeclared), North Korea"],
        },
        {
          heading: "Second strike and mutual vulnerability",
          paras: [
            "Nuclear stability rests on the ability to strike back after being attacked, called a second-strike capability. If both sides can survive a first strike and retaliate, neither gains from attacking: mutually assured destruction, or MAD.",
            "That's why the US and Russia spread their weapons across a triad of land-based missiles, submarines and bombers. Submarines hidden at sea are the hardest to destroy, so they're the backbone of second-strike forces.",
          ],
        },
        {
          heading: "Arms control",
          paras: [
            "Since the 1970s the US and Soviet Union, later Russia, have used treaties to cap arsenals and add transparency. New START, signed in 2010, limited each side to 1,550 deployed strategic warheads with on-site inspections, and ran until February 2026. Arms control doesn't end rivalry; it makes it more predictable.",
          ],
        },
      ],
      caseStudy: {
        title: "India and Pakistan: deterrence between neighbours",
        paras: [
          "India tested a nuclear device in 1974 and both India and Pakistan carried out tests in May 1998. Since then, several crises between them, including fighting at Kargil in 1999 and clashes after militant attacks in 2019 and 2025, have stayed limited.",
          "Analysts debate why. Some credit nuclear deterrence for capping escalation; others warn that short missile flight times and conventional clashes under the nuclear shadow make miscalculation dangerously possible.",
        ],
      },
      keyTerms: [
        { term: "NPT", meaning: "The 1968 Non-Proliferation Treaty: non-nuclear states forgo weapons, nuclear states pursue disarmament, all may use peaceful nuclear energy." },
        { term: "Second-strike capability", meaning: "The ability to retaliate with nuclear weapons after absorbing a nuclear attack." },
        { term: "Nuclear triad", meaning: "Delivering nuclear weapons by land-based missiles, submarines and bombers." },
        { term: "IAEA", meaning: "The International Atomic Energy Agency, the UN-linked body that inspects nuclear programmes." },
      ],
      takeaways: ["The NPT is a 3-part bargain: non-proliferation, disarmament, peaceful use.", "Stability rests on survivable second-strike forces.", "Arms control makes rivalry predictable rather than ending it."],
      questions: [
        q("recall", "Which countries are recognised as nuclear-weapon states under the NPT?", ["US, Russia, UK, France, China", "US, Russia, India, Pakistan, Israel", "Every country with nuclear power plants", "US, UK, France only"], 0, "The NPT recognises the 5 states that had tested before 1967."),
        q("recall", "Which country announced its withdrawal from the NPT in 2003?", ["Iran", "North Korea", "Israel", "India"], 1, "North Korea announced its withdrawal in 2003 and later tested weapons."),
        q("inference", "Why are submarines so important to nuclear deterrence?", ["They carry the most warheads", "They are hard to find and destroy, so they guarantee a second strike", "They are the cheapest", "They can't be detected by satellites in port"], 1, "Survivability is what makes a second strike credible."),
        q("inference", "What does the IAEA mainly do under the NPT?", ["Builds nuclear weapons", "Inspects nuclear programmes to check they stay peaceful", "Votes on wars", "Sets oil prices"], 1, "IAEA safeguards verify that nuclear material isn't diverted to weapons."),
        q("critical", "A state builds missile defences it says will stop a rival's second strike. Why might this worry arms-control experts?", ["Defences are illegal under the NPT", "If one side thinks it can escape retaliation, mutual vulnerability weakens and a first strike may look tempting", "Defences always work perfectly", "It makes nuclear energy impossible"], 1, "Threatening the other side's second strike undermines the logic of mutual deterrence."),
      ],
      exercise: {
        prompt: "Explain to a friend in your own words why 2 nuclear-armed rivals might both be safer if each can survive the other's first strike.",
        concepts: [
          { label: "second strike or retaliation", stems: ["second strike", "second-strike", "retaliat", "strike back", "survive"] },
          { label: "mutual vulnerability or MAD", stems: ["mutual", "mad", "both sides", "assured destruction"] },
          { label: "incentive to attack first", stems: ["first strike", "incentive", "tempt", "gain", "attack first"] },
        ],
        minWords: 40,
      },
    },
    {
      id: "sec-alliances",
      title: "Alliances and Collective Defence",
      minutes: 7,
      hook: "NATO's famous Article 5 has been invoked exactly once, and not for the reason its founders expected.",
      sections: [
        {
          heading: "NATO and Article 5",
          paras: [
            "The North Atlantic Treaty was signed in Washington in 1949. Its Article 5 says an armed attack against 1 member in Europe or North America is an attack against them all, and each will respond with \"such action as it deems necessary\", wording that leaves each government room to choose how.",
            "Article 5 has been invoked once: after the 11 September 2001 attacks on the United States. Article 4, which lets any member call for consultations when it feels threatened, has been used several times, for example by Poland and the Baltic states after Russia's 2022 invasion of Ukraine.",
          ],
        },
        {
          heading: "Growth and burden-sharing",
          paras: [
            "NATO started with 12 members and now has 32. Finland joined in 2023 and Sweden in 2024, both abandoning long traditions of non-alignment after Russia's full-scale invasion of Ukraine. At the 2014 Wales summit, allies pledged to move toward spending 2% of GDP on defence; at The Hague in 2025 they agreed a new target of 5% by 2035, including 3.5% on core defence.",
          ],
        },
        {
          heading: "Hub and spoke in Asia, and the alliance dilemma",
          paras: [
            "In Asia the US built separate bilateral alliances, with Japan, South Korea, the Philippines, Australia and Thailand, rather than 1 big alliance. This is called hub and spoke. Newer groupings such as AUKUS (Australia, UK, US, 2021) and the Quad (US, Japan, India, Australia) layer on top.",
            "Every alliance faces a dilemma. Allies fear abandonment, being left alone in a crisis, and entrapment, being dragged into a partner's war. Leaders constantly balance reassuring partners against keeping them from taking reckless risks.",
          ],
        },
      ],
      caseStudy: {
        title: "Why Finland changed its mind",
        paras: [
          "Finland fought the Soviet Union in 1939 to 1940 and 1941 to 1944 and then stayed militarily non-aligned through the Cold War, a careful balancing act sometimes called Finlandisation. Public support for NATO membership hovered around 20 to 30% for years.",
          "After Russia's full-scale invasion of Ukraine in February 2022, support jumped to over 70% within months. Finland applied in May 2022 and joined in April 2023, doubling the length of NATO's land border with Russia. A sudden change in threat perception overturned decades of policy.",
        ],
      },
      keyTerms: [
        { term: "Article 5", meaning: "NATO's collective defence clause: an attack on 1 member is treated as an attack on all." },
        { term: "Article 4", meaning: "NATO's consultation clause, which a member can call on when it feels threatened." },
        { term: "Hub and spoke", meaning: "The US system of separate bilateral alliances in Asia, each linked to Washington." },
        { term: "Entrapment", meaning: "An ally's fear of being dragged into a partner's war against its own interests." },
      ],
      takeaways: ["Article 5 has been invoked once, after 9/11.", "NATO grew to 32 after Russia's 2022 invasion pushed Finland and Sweden in.", "Allies balance fear of abandonment against fear of entrapment."],
      questions: [
        q("recall", "When has NATO's Article 5 been invoked?", ["Never", "Once, after the 9/11 attacks", "After Russia's 2014 annexation of Crimea", "Every year in exercises"], 1, "The only invocation came after the 11 September 2001 attacks."),
        q("recall", "Which 2 countries joined NATO after Russia's 2022 invasion of Ukraine?", ["Ukraine and Georgia", "Finland and Sweden", "Austria and Ireland", "Switzerland and Norway"], 1, "Finland joined in 2023 and Sweden in 2024."),
        q("inference", "Why does Article 5's wording (\"such action as it deems necessary\") matter?", ["It forces every ally to send troops", "It gives each government discretion over how to respond", "It only applies to nuclear attacks", "It lets members leave instantly"], 1, "The flexibility made ratification easier but leaves room to doubt how strongly each ally will respond."),
        q("inference", "Japan worries the US might not defend it against a nuclear-armed neighbour. Which alliance fear is this?", ["Entrapment", "Abandonment", "Compellence", "Circular reporting"], 1, "Fearing a partner won't come to your aid is fear of abandonment."),
        q("critical", "A small ally provokes a clash with a large rival, expecting its powerful partner to back it. What risk does the powerful partner face?", ["Abandonment", "Entrapment", "Deterrence by denial", "Sanctions"], 1, "Being dragged into a fight the partner didn't choose is entrapment."),
      ],
      exercise: {
        prompt: "Pick an alliance in today's news (NATO, a US Asian alliance or another). Explain one way it deters adversaries and one tension inside it.",
        concepts: [
          { label: "collective defence or deterrence", stems: ["article 5", "collective", "deter", "defen", "attack on one"] },
          { label: "a tension: burden-sharing, abandonment or entrapment", stems: ["burden", "spend", "abandon", "entrap", "dragged", "tension", "disagree"] },
          { label: "a specific ally or member", stems: ["nato", "japan", "korea", "philippin", "australia", "poland", "finland", "sweden", "germany", "united states", "us "] },
        ],
        minWords: 45,
      },
    },
    {
      id: "sec-grayzone",
      title: "The Gray Zone",
      minutes: 8,
      hook: "No declaration of war, no invasion. Just fishing boats, sand, cut cables and men in green without insignia. Welcome to the gray zone.",
      sections: [
        {
          heading: "Between peace and war",
          paras: [
            "Gray-zone activity is coercion that stays below the threshold that would trigger a full military response. It exploits ambiguity: is it a crime, an accident, or an act of war? By the time the victim decides, the facts on the ground may have changed.",
          ],
          bullets: ["Salami slicing: many small steps, none worth a war on its own", "Proxies: armed groups that act for a state with deniability", "Maritime militias: civilian-looking fishing fleets used for state goals", "Sabotage: damaging cables, pipelines or grids with plausible deniability", "Lawfare and information operations: using legal claims and narratives as weapons"],
        },
        {
          heading: "The South China Sea",
          paras: [
            "From about 2013 to 2016 China turned reefs in the Spratly Islands into artificial islands, several with runways and military facilities. Its coast guard and a maritime militia press rival claimants, such as the Philippines, with water cannon, blocking and ramming rather than missiles.",
            "In July 2016 an arbitral tribunal under the UN Convention on the Law of the Sea, in a case brought by the Philippines, ruled that China's sweeping \"nine-dash line\" claim had no legal basis. China rejected the ruling. The case shows how law and facts on the water can pull in opposite directions.",
          ],
        },
        {
          heading: "Proxies and deniability",
          paras: [
            "States have long fought through others. Iran supports a network it calls the Axis of Resistance, including Hezbollah in Lebanon, the Houthis in Yemen and militias in Iraq. Proxies give a sponsor reach and deniability, but sponsors don't fully control them, and proxies can drag sponsors into fights they didn't choose.",
          ],
        },
      ],
      caseStudy: {
        title: "Crimea, 2014",
        paras: [
          "In February and March 2014, soldiers in unmarked green uniforms, nicknamed \"little green men\", seized government buildings and military bases across Crimea. Moscow initially denied they were Russian troops. Within weeks Russia held a referendum, not recognised internationally, and annexed the peninsula.",
          "President Putin later acknowledged Russian forces had been involved. The ambiguity had done its job: by the time the facts were clear, the annexation was complete and the response was limited to sanctions.",
        ],
      },
      keyTerms: [
        { term: "Gray zone", meaning: "Coercive activity between normal competition and open war, designed to stay below the threshold for a military response." },
        { term: "Salami slicing", meaning: "Advancing through many small steps, none of which alone seems worth a fight." },
        { term: "Proxy", meaning: "An armed group or state that fights on behalf of a sponsor, giving the sponsor deniability." },
        { term: "UNCLOS", meaning: "The 1982 UN Convention on the Law of the Sea, which sets rules for territorial waters and exclusive economic zones." },
      ],
      takeaways: ["Gray-zone tactics exploit ambiguity to change facts without war.", "Small steps add up: watch the trend, not the single incident.", "Proxies offer deniability but are hard for sponsors to control."],
      questions: [
        q("recall", "What did the 2016 arbitral tribunal rule about China's \"nine-dash line\"?", ["It was fully legal", "It had no legal basis under UNCLOS", "It belonged to the Philippines", "It was a matter for NATO"], 1, "The tribunal found no legal basis for China's historic rights claim within the line; China rejected the ruling."),
        q("recall", "Who were the \"little green men\" in Crimea in 2014?", ["UN peacekeepers", "Russian soldiers in unmarked uniforms", "Ukrainian police", "Local volunteers only"], 1, "Moscow first denied it, but they were Russian forces; Putin later acknowledged involvement."),
        q("inference", "A fishing fleet repeatedly anchors around a reef claimed by 2 countries, backed by coast guard ships. What tactic is this?", ["Deterrence by denial", "Maritime militia operations in the gray zone", "Collective defence", "Arms control"], 1, "Civilian-looking fleets backed by state vessels are a classic gray-zone tool."),
        q("inference", "Why do states use proxies?", ["Proxies are always more powerful", "They extend reach while giving the sponsor deniability", "International law requires it", "Proxies never act independently"], 1, "Reach and deniability are the main benefits."),
        q("critical", "An undersea cable is cut by a ship dragging its anchor. What should an analyst do before calling it sabotage?", ["Announce sabotage immediately", "Check the ship's ownership, route, behaviour and any pattern of similar incidents", "Assume an accident and stop looking", "Blame the nearest rival"], 1, "Gray-zone incidents are built to be ambiguous; weigh the evidence and patterns before judging."),
      ],
      exercise: {
        prompt: "Describe a gray-zone tactic you've seen in the news. Why might the actor choose it over open force, and how could the target respond without escalating?",
        concepts: [
          { label: "ambiguity or deniability", stems: ["ambigu", "deni", "unclear", "covert", "threshold", "below"] },
          { label: "why not open force", stems: ["avoid", "cost", "escalat", "war", "response", "risk"] },
          { label: "a response option", stems: ["respond", "sanction", "patrol", "expose", "deter", "coalition", "attribut"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "sec-endings",
      title: "How Wars End",
      minutes: 8,
      hook: "The Korean War has technically never ended. In 1953 the fighting stopped with an armistice, not a peace treaty.",
      sections: [
        {
          heading: "Ceasefire, armistice, peace treaty",
          paras: [
            "These words mean different things. A ceasefire is an agreement to stop fighting, often temporary and local. An armistice is a formal military agreement to end hostilities, usually with lines and monitoring, but it doesn't settle the political dispute. A peace treaty resolves the conflict's political issues, such as borders and recognition.",
            "The Korean Armistice Agreement of 27 July 1953 stopped the fighting and created the Demilitarised Zone, but no peace treaty followed. Formally, the 2 Koreas remain at war.",
          ],
        },
        {
          heading: "Why rational sides still fight",
          paras: [
            "If war is costly, why don't the sides just agree on the deal they'll end up with anyway? The political scientist James Fearon gave 3 classic answers in 1995. Information problems: each side has reasons to bluff about its strength. Commitment problems: a side can't trust the other to keep a deal once the balance of power shifts. Indivisibility: some things, like a holy site, feel impossible to split.",
            "Wars often end when fighting reveals the real balance of power (solving the information problem) and when outside guarantees make commitments believable.",
          ],
        },
        {
          heading: "Frozen conflicts",
          paras: [
            "Some wars stop without settling anything, leaving frozen conflicts: Transnistria in Moldova, and Abkhazia and South Ossetia in Georgia. They can thaw suddenly. Nagorno-Karabakh was frozen for decades after 1994, then Azerbaijan retook territory in a 2020 war and the rest in a September 2023 offensive, after which almost the entire Armenian population of the region fled.",
          ],
        },
      ],
      caseStudy: {
        title: "Dayton, 1995",
        paras: [
          "The Bosnian War ended with talks at a US air base in Dayton, Ohio, in November 1995. Two things had changed: NATO air strikes and battlefield losses had shifted the balance, and the US was willing to guarantee the deal with tens of thousands of NATO troops.",
          "The Dayton Agreement stopped the war but built a complex state divided along ethnic lines, which still struggles to function. It shows a common trade-off: settlements that end killing quickly may lock in divisions.",
        ],
      },
      keyTerms: [
        { term: "Ceasefire", meaning: "An agreement to stop fighting, often temporary or limited, without resolving the dispute." },
        { term: "Armistice", meaning: "A formal military agreement ending hostilities, with lines and monitoring, but no political settlement." },
        { term: "Commitment problem", meaning: "When one side can't trust the other to keep a deal after the balance of power shifts." },
        { term: "Frozen conflict", meaning: "A war that has stopped without a settlement, leaving the dispute unresolved." },
      ],
      takeaways: ["A ceasefire stops shooting; a peace treaty settles the politics.", "Wars persist because of bluffing, distrust and indivisible stakes.", "Guarantees and a clear battlefield balance help wars end."],
      questions: [
        q("recall", "How did the Korean War's fighting end in 1953?", ["A peace treaty", "An armistice", "A UN vote", "A ceasefire that collapsed"], 1, "The 1953 armistice stopped fighting; no peace treaty has been signed."),
        q("recall", "What is a commitment problem?", ["A shortage of soldiers", "Neither side can trust the other to keep a deal as power shifts", "A treaty that hasn't been signed", "Refusing to deploy troops"], 1, "Fearon's commitment problem explains why bargains break down."),
        q("inference", "2 sides agree to stop shelling for 72 hours to let aid in. What is this?", ["A peace treaty", "An armistice", "A ceasefire", "A frozen conflict"], 2, "A short, limited halt is a ceasefire."),
        q("inference", "Why did the Dayton talks succeed in 1995 when earlier efforts failed?", ["Both sides had won", "The military balance had shifted and the US offered to guarantee the deal", "The UN imposed it by vote", "There was no fighting left"], 1, "A clarified balance and credible guarantees addressed both information and commitment problems."),
        q("critical", "A mediator proposes a ceasefire along current front lines with no monitors or guarantees. What's the main risk?", ["It's too generous", "Without guarantees, either side may use the pause to rearm and resume fighting", "It ends the war permanently", "It creates a peace treaty by default"], 1, "Unenforced ceasefires often collapse because of commitment problems."),
      ],
      exercise: {
        prompt: "Pick an ongoing conflict in the news. Which of Fearon's obstacles (information, commitment, indivisibility) best explains why it continues, and what might help it end?",
        concepts: [
          { label: "an obstacle to peace", stems: ["information", "bluff", "commitment", "trust", "indivisib", "guarant"] },
          { label: "ceasefire, armistice or settlement", stems: ["ceasefire", "armistice", "treaty", "settlement", "deal", "negotiat", "talks"] },
          { label: "what could help it end", stems: ["guarant", "mediat", "monitor", "pressure", "balance", "peacekeep"] },
        ],
        minWords: 45,
      },
    },
  ],
};
