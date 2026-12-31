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
        q("inference", "Why are submarines so important to nuclear deterrence?", ["They carry more warheads than all the missiles based on land", "They are hard to find and destroy, so they guarantee a second strike", "They are the cheapest", "They can't be detected by satellites in port"], 1, "Survivability is what makes a second strike credible."),
        q("inference", "What does the IAEA mainly do under the NPT?", ["Builds nuclear weapons", "Inspects nuclear programmes to check they stay peaceful", "Decides which countries may own nuclear weapons", "Sets oil prices"], 1, "IAEA safeguards verify that nuclear material isn't diverted to weapons."),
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
        q("recall", "Who were the \"little green men\" in Crimea in 2014?", ["UN peacekeepers", "Russian soldiers in unmarked uniforms", "Ukrainian soldiers who had changed sides and joined Russia", "Local volunteers only"], 1, "Moscow first denied it, but they were Russian forces; Putin later acknowledged involvement."),
        q("inference", "A fishing fleet repeatedly anchors around a reef claimed by 2 countries, backed by coast guard ships. What tactic is this?", ["Deterrence by denial", "Maritime militia operations in the gray zone", "Freedom of navigation patrols under the law of the sea", "Arms control"], 1, "Civilian-looking fleets backed by state vessels are a classic gray-zone tool."),
        q("inference", "Why do states use proxies?", ["Proxies are always more powerful", "They extend reach while giving the sponsor deniability", "International law requires it", "Proxies never act independently"], 1, "Reach and deniability are the main benefits."),
        q("critical", "An undersea cable is cut by a ship dragging its anchor. What should an analyst do before calling it sabotage?", ["Announce sabotage immediately", "Check the ship's ownership, route, behaviour and any pattern of similar incidents", "Assume it was an accident, because most cable cuts are caused by anchors and fishing nets", "Blame the nearest rival"], 1, "Gray-zone incidents are built to be ambiguous; weigh the evidence and patterns before judging."),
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
          "The Bosnian War ended with talks at a US air base in Dayton, Ohio, in November 1995. 2 things had changed: NATO air strikes and battlefield losses had shifted the balance, and the US was willing to guarantee the deal with tens of thousands of NATO troops.",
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
    {
      id: "sec-japan-defence",
      timely: "2026-12-18",
      title: "Japan Rearms: The End of a Low-Defence Era",
      minutes: 9,
      hook: "On 18 December 2026 Japan approved its biggest defence plan since World War 2: 66.3 trillion yen over 5 years, and a goal of spending 3% of its economy on security by 2031. For a country whose constitution renounces war, that is a turning point.",
      sections: [
        {
          heading: "A constitution that renounces war",
          paras: [
            "After its defeat in 1945, Japan adopted a new constitution in 1947, written under US occupation. Its Article 9 says the Japanese people forever renounce war as a sovereign right and the threat or use of force to settle international disputes. Japan built the Self-Defence Forces instead of a regular army, and for decades it kept defence spending at about 1% of its economy.",
            "Japan's security rested on 2 pillars: its own forces, limited to defending Japanese territory, and its treaty alliance with the United States, which keeps tens of thousands of troops in Japan. This approach is often called exclusively defence-oriented policy.",
            "Japan also keeps the 3 non-nuclear principles, adopted in the late 1960s: it will not possess nuclear weapons, produce them or allow them onto its territory. It relies on the US nuclear umbrella instead.",
          ],
        },
        {
          heading: "Step by step, the limits loosened",
          paras: [
            "In 2015, under Prime Minister Shinzo Abe, Japan reinterpreted its constitution to allow limited collective self-defence: its forces may now help defend an ally under attack, even if Japan itself has not been attacked, when Japan's survival is threatened.",
            "In 2022 a new national security strategy set a goal of 2% of the economy for security, roughly double the earlier level. The plan approved in December 2026 goes much further: 66.3 trillion yen (about £321bn) in military spending over 5 years, a 54% increase on the 2022 plan, rising to 3% of the economy by 2031.",
            "The plan aims for 75% of Japan's weapons to be made at home, puts combat drones and artificial intelligence first, and says the government will discuss acquiring nuclear-powered submarines. Prime Minister Sanae Takaichi said Japan had not changed its basic stance on the 3 non-nuclear principles. Nuclear-powered submarines run on a reactor but do not carry nuclear weapons.",
          ],
        },
        {
          heading: "Why now: China, Taiwan and the neighbourhood",
          paras: [
            "The plan calls China Japan's greatest strategic challenge. China's defence spending is 4 to 5 times larger than Japan's, and the 2 countries dispute islands and waters in the East China Sea. Japan also points to North Korea's missiles, Russian military activity and growing cooperation between the 3.",
            "Taiwan is central. Japan's nearest island to Taiwan, Yonaguni, lies only about 110 km (70 miles) away. In November 2025 Takaichi told parliament that a Chinese attack on Taiwan could count as a threat to Japan's survival, the legal trigger from the 2015 reform, which angered Beijing.",
            "Takaichi said the plan came from a strong sense of crisis and that the lines between wartime and peacetime have become blurry. It also asks the public to prepare for risks such as wartime shortages of fuel and daily necessities.",
          ],
        },
      ],
      caseStudy: {
        title: "How each side tells the story",
        paras: [
          "China's foreign ministry accused Tokyo of trying to revive Japanese militarism, of peddling a so-called China threat and of interfering in China's internal affairs over Taiwan. North Korean state media called Japan a war state and repeated threats that Japanese military sites could be targeted.",
          "Japan's government presents the plan as deterrence by a peace-loving nation that has defended only itself since 1945. Japan's Defence Minister Shinjiro Koizumi has said a stronger Japan is critical to preventing war. An analyst weighs both readings: the history behind China's fears is real, and so is the military build-up Japan is responding to. The money matters too: in the same week the Bank of Japan raised interest rates for the 3rd time in 2026, which makes government borrowing costlier.",
        ],
      },
      keyTerms: [
        { term: "Article 9", meaning: "The clause of Japan's 1947 constitution that renounces war and the use of force to settle disputes." },
        { term: "Self-Defence Forces", meaning: "Japan's military, created in 1954 and limited by the constitution to defence." },
        { term: "Collective self-defence", meaning: "Helping defend an ally under attack. Japan has allowed a limited form since 2015." },
        { term: "Nuclear umbrella", meaning: "A promise by a nuclear power to deter attacks on its allies with its own nuclear weapons." },
        { term: "Defence spending as % of GDP", meaning: "Military budget measured against the size of the economy, the usual way to compare countries." },
      ],
      takeaways: [
        "Japan's postwar constitution renounces war, and for decades it kept defence spending near 1% of its economy.",
        "The December 2026 plan raises security spending to 3% of the economy by 2031 and names China the greatest strategic challenge.",
        "Japan calls it deterrence; China calls it a return to militarism. Analysts weigh both against the region's real military balance.",
      ],
      questions: [
        q("recall", "What does Article 9 of Japan's constitution do?", ["Bans Japan from joining alliances or letting foreign troops stay on its soil", "Renounces war and the use of force to settle international disputes", "Requires Japan to build nuclear weapons", "Makes the emperor the head of the military"], 1, "Article 9 renounces war as a sovereign right, which is why Japan's forces are called Self-Defence Forces."),
        q("recall", "What spending goal does Japan's December 2026 defence plan set?", ["1% of the economy by 2027", "2% of the economy by 2027", "3% of the economy by 2031", "5% of the economy by 2035"], 2, "The plan lifts total security spending from about 2% to 3% of GDP by 2031."),
        q("inference", "Why did Takaichi's 2025 remark that a Chinese attack on Taiwan could threaten Japan's survival matter so much?", ["It is the legal trigger that, since 2015, lets Japan's forces help defend others", "It committed Japan to send troops to Taiwan as soon as any fighting begins there", "It meant Japan would recognise Taiwan as a country", "It cancelled the 3 non-nuclear principles"], 0, "Since the 2015 reinterpretation, a threat to Japan's survival is the condition for limited collective self-defence."),
        q("inference", "The plan says Japan will discuss nuclear-powered submarines, but Takaichi says the non-nuclear principles stand. How can both be true?", ["Nuclear-powered submarines use a reactor for power and need not carry nuclear weapons", "The principles only apply on land", "The submarines would belong to the US", "They can't; one statement must be false"], 0, "Nuclear power for propulsion is different from nuclear weapons, which the 3 principles cover."),
        q("critical", "One report calls Japan's plan pure defence; another calls it a return to militarism. What is the most careful analyst's approach?", ["Accept Japan's view, since it is a democracy", "Accept China's view, since a country that once invaded its neighbours can never have a purely defensive reason to buy weapons", "Weigh both: Japan faces a real build-up by China and North Korea, and China's fears draw on real history", "Ignore both, since budgets never matter"], 2, "Each side's framing serves its interests. An analyst checks the military balance, the history and the actual capabilities being bought."),
      ],
      exercise: {
        prompt: "Explain to a friend why Japan, a country whose constitution renounces war, is now raising defence spending to 3% of its economy. Mention at least 1 cause and how 1 neighbour reacted.",
        concepts: [
          { label: "Japan's pacifist starting point", stems: ["article 9", "constitution", "pacifis", "renounce", "1945", "self-defence", "self defence", "1%"] },
          { label: "a cause of the build-up", stems: ["china", "taiwan", "north korea", "russia", "threat", "missile", "deterr"] },
          { label: "a reaction or consequence", stems: ["militaris", "beijing", "react", "accus", "tension", "warn", "budget", "borrow"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "sec-black-sea",
      timely: "2026-12-18",
      title: "The Black Sea: Shipping Under Fire",
      minutes: 9,
      hook: "On 18 December 2026 drones struck 3 cargo ships in Romania's waters, close to the border with Ukraine. Romania is a NATO member, and its president says there is \"no doubt\" the drones came from Russian-held Crimea. The Black Sea is now reported to be the deadliest shipping route in the world.",
      sections: [
        {
          heading: "A closed sea with 6 coastlines",
          paras: [
            "The Black Sea is bordered by 6 countries: Ukraine, Russia, Georgia, Turkey, Bulgaria and Romania. Its only link to the open ocean runs through the Turkish Straits, the Bosporus and the Dardanelles. Under the 1936 Montreux Convention, Turkey controls these straits and can limit the warships that pass. In 2022, after Russia's full-scale invasion of Ukraine, Turkey used the convention to close the straits to warships of the countries at war.",
            "3 of the 6 coastal states are NATO members: Turkey, Romania and Bulgaria. That means a naval clash in the western Black Sea can quickly touch the alliance's territory.",
            "The sea is Ukraine's economic lifeline. Ukraine is one of the world's biggest grain exporters, and it ships grain and sunflower oil from its own ports and from Danube river ports, along a corridor that runs close to the Romanian coast.",
          ],
        },
        {
          heading: "What happened in December 2026",
          paras: [
            "Romanian officials said the 18 December attack came in 3 waves, 1 in the morning and 2 in the afternoon. The Turkish captain of the worst-hit ship was reported missing after jumping overboard to escape a fire. The next day a Romanian F-16 shot down a drone in Romania's airspace over the Black Sea. Romania, which shares a 614 km (381 mile) land border with Ukraine, began shooting down drones that enter its territory earlier in 2026.",
            "18 commercial ships have been struck in the region recently. An International Maritime Organization report in September 2026 said dozens of sailors had been killed in the Black Sea and the Sea of Azov in 2026, compared with 24 confirmed deaths in the Strait of Hormuz. President Nicușor Dan said attacks have become much more frequent since the summer.",
            "Russia denies targeting merchant shipping. It says it hits vessels carrying weapons and dual-use cargo to Ukraine, and that countries sending military aid have \"lost the right to claim neutrality\". Most of the ships struck in the past 10 weeks were listed as empty. The Kremlin has rejected calls for a naval ceasefire and accuses Ukraine of attacking Russian merchant ships.",
          ],
        },
        {
          heading: "Attribution: why Romania now names Russia",
          paras: [
            "In the past, Romanian authorities hesitated to blame Russia directly. Saying who did it, called attribution, needs evidence, and a wrong accusation against a nuclear power is costly. Since October 2026 NATO has increased its surveillance over the western Black Sea at Romania's request. That surveillance, the drones' flight paths and the analysis of fragments from earlier attacks gave Romania the evidence it needed.",
            "Attribution is only the first step. Romania says it is in permanent contact with NATO. Under Article 4 of NATO's treaty, any member can ask allies to consult when it feels threatened; Article 5, collective defence, applies to an armed attack on a member. Ships in a member's waters are a gray area that allies must judge carefully.",
          ],
        },
        {
          heading: "Hybrid warfare across Europe",
          paras: [
            "Hybrid warfare is a loose term for non-military methods such as cyber-attacks, sabotage and misinformation, used to put pressure on an adversary and destabilise it, often through proxies so the sponsor can deny involvement.",
            "European governments have blamed Russia for a wave of such incidents: Germany for a drone attack at Leipzig airport in August, Estonia for an attempted arson attack on a drone factory in November, and the UK for a cyber-attack on its energy sector in June. Romania's intelligence service said it had thwarted Russian plots against Romanian arms factories and a major NATO airbase. Russia denies involvement in all of them.",
          ],
        },
      ],
      caseStudy: {
        title: "Who says what",
        paras: [
          "Romania, the EU and several European governments call the strikes Russian attacks on civilian shipping in a NATO country's waters. EU Council President António Costa said Russia must agree to safe passage for civilian vessels, and foreign ministers from 8 countries, including the UK, France and Germany, called for an immediate ceasefire for grain shipping.",
          "Russia says it targets military cargo, points to Romania's plans to make weapons jointly with Ukraine, and accuses Ukraine of striking Russian ships too. An analyst checks each claim against evidence: what the ships carried, where the drones came from, and the pattern over time.",
        ],
      },
      keyTerms: [
        { term: "Montreux Convention", meaning: "The 1936 treaty that gives Turkey control of the Bosporus and Dardanelles and lets it limit warships passing through." },
        { term: "Attribution", meaning: "Establishing, with evidence, who carried out an attack. It is hard when attackers use drones, proxies or cyber tools." },
        { term: "Hybrid warfare", meaning: "Pressure on an adversary through non-military means such as sabotage, cyber-attacks and misinformation, usually with deniability." },
        { term: "Dual-use cargo", meaning: "Goods that can serve both civilian and military purposes, such as fuel, electronics or vehicles." },
        { term: "NATO Article 4", meaning: "The clause that lets any NATO member call allies to consult when it feels its security is threatened." },
      ],
      takeaways: [
        "The Black Sea is Ukraine's export lifeline, and 3 of its 6 coastal states are NATO members.",
        "Romania now openly blames Russia for drone strikes on ships in its waters, after NATO surveillance and drone fragments gave it evidence.",
        "Hybrid attacks are built to be deniable, so attribution and careful responses matter as much as the attacks themselves.",
      ],
      questions: [
        q("recall", "Which 3 Black Sea coastal states are NATO members?", ["Turkey, Romania and Bulgaria", "Ukraine, Georgia and Turkey", "Romania, Russia and Bulgaria", "Georgia, Bulgaria and Ukraine"], 0, "Turkey, Romania and Bulgaria are NATO members; Ukraine and Georgia are not."),
        q("recall", "What does the 1936 Montreux Convention do?", ["Splits the Black Sea into equal zones for Russia, Ukraine, Romania and Turkey", "Gives Turkey control of the Bosporus and Dardanelles and lets it limit warships", "Created NATO's Black Sea fleet", "Banned grain exports by sea"], 1, "Turkey used it in 2022 to close the straits to warships of the countries at war."),
        q("inference", "Why did Romania wait before blaming Russia directly for earlier attacks?", ["It had no ships in the Black Sea", "Attribution needs evidence, and wrongly accusing a nuclear power is costly", "NATO rules forbid a member to blame another country without a vote", "Russia had admitted the attacks"], 1, "Romania named Russia once surveillance, flight paths and drone fragments gave it evidence."),
        q("inference", "Russia says it targets ships carrying weapons. Which reported fact most weakens that claim?", ["The ships were in Romanian waters", "Most ships struck in the past 10 weeks were listed as empty", "A Romanian F-16 shot down a drone", "The EU condemned the attacks"], 1, "Empty ships carry no weapons, which undercuts the stated reason for the strikes."),
        q("critical", "A cyber-attack hits a European power grid and a government blames Russia within an hour. What should a careful analyst do?", ["Accept it, since Russia has done this before", "Reject it, since Russia denies it", "Look for the evidence behind the claim, such as technical traces, a known unit or a pattern, before judging", "Ignore it, since hybrid attacks don't matter"], 2, "A pattern makes a claim more likely, but attribution should rest on evidence, not assumption."),
      ],
      exercise: {
        prompt: "Explain to a friend why attacks on cargo ships off Romania worry people far beyond the Black Sea. Mention who is blamed, what they say, and 1 risk for NATO or for world trade.",
        concepts: [
          { label: "who is blamed and their response", stems: ["russia", "crimea", "deni", "military cargo", "weapon", "kremlin"] },
          { label: "why the sea matters", stems: ["grain", "export", "ukrain", "trade", "food", "shipping", "corridor"] },
          { label: "a risk for NATO or the world", stems: ["nato", "romania", "article", "escalat", "member", "price", "ally", "allies"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "sec-lebanon-arms",
      timely: "2026-12-20",
      title: "Lebanon: Who Gets to Hold the Guns?",
      minutes: 9,
      hook: "On 20 December 2026 more than 150,000 Hezbollah supporters rallied in central Beirut, according to AFP, against the government's plan to disarm the group. It is the worst confrontation between Hezbollah and the Lebanese state in almost 2 decades, and it turns on a basic question: should only the state be allowed to have weapons?",
      sections: [
        {
          heading: "The state's monopoly on force",
          paras: [
            "Political scientists often define a state as the body that holds a monopoly on the legitimate use of force inside its territory: only its army and police may use weapons, under its laws. When an armed group inside a country can fight wars on its own, the state cannot fully control its borders, its security or its foreign policy.",
            "Lebanon is a sharp test of this idea. Its political system shares power between religious communities: by long-standing agreement the president is a Maronite Christian, the prime minister a Sunni Muslim and the speaker of parliament a Shia Muslim. The 1989 Taif Agreement, which ended the 1975 to 1990 civil war, led most militias to give up their weapons. Hezbollah kept its arms, saying it needed them to fight Israel's occupation of southern Lebanon.",
          ],
        },
        {
          heading: "What Hezbollah is",
          paras: [
            "Hezbollah, Arabic for \"Party of God\", was created in the 1980s during Israel's occupation of Lebanon in the civil war. Iran is its main supporter. It is designated a terrorist organisation by countries including the US and the UK. Before the recent wars it was considered more powerful than Lebanon's chronically underfunded national army.",
            "Hezbollah is also a political party with seats in parliament and in the government, and a social movement that runs schools and hospitals. For many Shia Lebanese it is part of the identity of a community that was long marginalised. Its supporters call it \"the resistance\" and see it as their only protection against Israel.",
            "2 wars with Israel have left the group weakened and increasingly isolated. Its long-time leader Hassan Nasrallah was killed in an Israeli air strike in 2024 and was succeeded by Naim Qassem.",
          ],
        },
        {
          heading: "2026: from war to a standoff in Beirut",
          paras: [
            "In March 2026 Hezbollah fired rockets into Israel at the start of the US-Israeli war against Iran, pulling Lebanon into another deadly conflict. Lebanon's government responded by banning Hezbollah's military activities and demanding that it surrender its weapons, though it has not been able to enforce the ban. Israel invaded and now occupies parts of southern Lebanon, where 60 villages have been destroyed and 200,000 people remain displaced. Israel says it will only withdraw once Hezbollah is disarmed, and talks between the 2 governments have stalled.",
            "The current protests began around the start of December 2026, after the cabinet sent a case about half a tonne of explosives being smuggled to Hezbollah to a special court for national security crimes. Prosecutors charged 13 people, including Hezbollah members. Hezbollah says the explosives were meant for use against Israel; the government says only the state has the authority to defend the country. Prime Minister Nawaf Salam put it this way: \"the authority to declare war or peace must rest solely with the state's institutions\". More than 150 members of the security forces have been wounded in clashes.",
            "President Joseph Aoun calls his policy a \"state monopoly on arms\", but he has ruled out disarming Hezbollah by force, fearing that could lead to violence between Lebanese. Qassem says the group has no intention of clashing with the army, but calls the campaign against it a threat to its existence.",
          ],
        },
        {
          heading: "UN peacekeepers on the way out",
          paras: [
            "A UN peacekeeping force, UNIFIL, has served in southern Lebanon since 1978. It has about 7,500 peacekeepers from 45 countries. In 2025 the UN Security Council voted to end its mandate on 31 December 2026. On 18 December 2026 the council adopted a French-drafted resolution for a phased withdrawal over 1 year, during which the force can still carry out tasks such as clearing mines.",
            "Lebanon's government had wanted the force to stay, fearing a security vacuum, while the US and Israel opposed an extension. Aoun has called for a multinational force to help Lebanon's army deploy along the border instead.",
          ],
        },
      ],
      caseStudy: {
        title: "What Lebanese people think",
        paras: [
          "A Gallup poll in December 2025 suggested that nearly 4 in 5 Lebanese wanted only the national army to be allowed to keep weapons. Support was overwhelming among Christians, Druze and Sunnis, while more than 2 thirds of Shia disagreed.",
          "Both sides make serious arguments. Critics say Hezbollah has dragged Lebanon into wars it did not choose and serves the interests of Iran. Supporters say Lebanon's army cannot defend the country, so Hezbollah's weapons protect them from Israel, and they accuse the government of acting under US and Israeli pressure. An analyst notes that the split follows religious lines, which is exactly why leaders fear that forcing the issue could reopen old wounds.",
        ],
      },
      keyTerms: [
        { term: "Monopoly on force", meaning: "The idea that only the state's army and police may legitimately use weapons inside a country." },
        { term: "Confessional system", meaning: "A political system that shares out top offices and seats between religious communities, as in Lebanon." },
        { term: "Taif Agreement", meaning: "The 1989 deal that ended Lebanon's civil war and led most militias to disarm; Hezbollah kept its weapons." },
        { term: "Non-state armed group", meaning: "An armed organisation that is not part of a country's official forces, such as a militia or rebel group." },
        { term: "UNIFIL", meaning: "The UN Interim Force in Lebanon, a peacekeeping mission in the south since 1978, now being phased out." },
      ],
      takeaways: [
        "A state that does not control all the weapons on its territory cannot fully control its own war and peace decisions.",
        "Hezbollah is an armed group, a political party and a social movement at once, which makes disarming it a political problem, not only a military one.",
        "Israel links its withdrawal from southern Lebanon to Hezbollah's disarmament, while the UN peacekeepers who watched the border are leaving.",
      ],
      questions: [
        q("recall", "Why did Hezbollah keep its weapons when most Lebanese militias disarmed after the civil war?", ["The UN gave it permission", "It said it needed them to fight Israel's occupation of southern Lebanon", "It joined the national army", "The Taif Agreement did not apply to Beirut"], 1, "After the 1989 Taif Agreement most militias disarmed, but Hezbollah kept its arms, citing Israel's occupation of the south."),
        q("recall", "What did Lebanon's government do in March 2026, after Hezbollah fired rockets into Israel?", ["Declared war on Israel", "Banned Hezbollah's military activities and demanded it surrender its weapons", "Asked Hezbollah to join the national army and offered its fighters posts as officers", "Asked UNIFIL to leave"], 1, "The ban has not been enforced, but it set up today's standoff."),
        q("inference", "Israel says it will withdraw from southern Lebanon only once Hezbollah is disarmed. Why does that raise the stakes of the Beirut standoff?", ["It means the occupation's end depends partly on a dispute inside Lebanon", "It means Israel will leave immediately", "It means UNIFIL must disarm Hezbollah", "It means that Israel's withdrawal is now certain, because Hezbollah has agreed to disarm"], 0, "Lebanon's government needs progress on disarmament to recover its territory, while Hezbollah sees disarmament as a threat to its existence."),
        q("inference", "President Aoun wants a state monopoly on arms but has ruled out using force against Hezbollah. What best explains that choice?", ["He wants Hezbollah to keep its weapons, because the army is not able to defend the south by itself", "Using force could set Lebanese against each other along religious lines and lead to violence", "The constitution forbids the army from acting", "The UN banned it"], 1, "Aoun has said he fears violence; polls show the question splits Lebanon by religious community."),
        q("critical", "A headline says \"Lebanese reject Hezbollah's weapons\". Based on the December 2025 Gallup poll, what is the most accurate way to put it?", ["All Lebanese reject Hezbollah's weapons", "Most Lebanese want only the army to hold weapons, but most Shia disagree", "Most Lebanese support Hezbollah's weapons", "The poll found no clear view"], 1, "Nearly 4 in 5 backed an army monopoly overall, but more than 2 thirds of Shia disagreed, so the headline hides a deep split."),
      ],
      exercise: {
        prompt: "Explain to a friend why disarming Hezbollah is so hard for Lebanon's government. Mention what the government wants, why Hezbollah and its supporters refuse, and 1 outside factor that makes it harder.",
        concepts: [
          { label: "what the government wants", stems: ["monopoly", "state", "army", "disarm", "war or peace", "weapon"] },
          { label: "why Hezbollah refuses", stems: ["israel", "protect", "defen", "resist", "shia", "existence", "occupation"] },
          { label: "an outside factor", stems: ["iran", "israel", "occup", "unifil", "peacekeep", "us ", "united states", "withdraw"] },
        ],
        minWords: 45,
      },
    },
  ],
};
