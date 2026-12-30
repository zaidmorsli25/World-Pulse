import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const TRADECRAFT: Course = {
  id: "analyst-mindset",
  desk: "tradecraft",
  title: "Thinking Like an Analyst",
  tagline: "The habits intelligence analysts use to turn news into judgment.",
  level: "Foundations",
  cover: "compass",
  lessons: [
    {
      id: "tc-bluf",
      title: "Bottom Line Up Front",
      minutes: 6,
      hook: "Every morning a handful of analysts brief one of the busiest people on Earth. They get minutes, not hours. Here is how they write.",
      sections: [
        {
          heading: "The busiest reader in the room",
          paras: [
            "Intelligence writing is built for readers with no time: presidents, ministers, generals, chief executives. The US President's Daily Brief, delivered most mornings, condenses the world into a few short items. Each one has to land its point in the first sentence, because the reader may stop there.",
            "That rule has a name: BLUF, short for Bottom Line Up Front. It comes from military writing, and it means you lead with your conclusion, not with the story of how you got there. School essays build up to a conclusion; analysis starts with it.",
          ],
        },
        {
          heading: "What a good bottom line contains",
          paras: [
            "A strong bottom line is 1 sentence that answers the reader's real question: so what? It names the actor, says what is happening or will happen, and hints at why it matters. \"Talks happened in Geneva\" is a fact. \"Iran and the US are closer to a deal than at any point this year, which could ease oil prices\" is a bottom line.",
            "After the bottom line come the key judgments (the 2 or 3 things you believe and why), the evidence for them, what to watch next, and the implications for the reader. Analysts call this structure an inverted pyramid: the most important material at the top, detail below.",
          ],
          bullets: ["Bottom line: 1 sentence, the conclusion", "Key judgments: 2 or 3 claims you stand behind", "Evidence: the facts that support each judgment", "Outlook: what happens next and how confident you are", "Implications: why your reader should care"],
        },
        {
          heading: "Description versus analysis",
          paras: [
            "The most common mistake is to describe instead of analyse. Description says what happened. Analysis says what it means, why it happened, and what it changes. A reader can get description from any headline. They come to an analyst for judgment.",
            "A useful test: if a sentence could appear unchanged in a news report, it is description. If it contains a judgment that someone could disagree with, such as a cause, a consequence, or a forecast, it is analysis.",
          ],
        },
      ],
      caseStudy: {
        title: "1 event, 2 openings",
        paras: [
          "Opening A: \"On Tuesday, ministers from 12 countries met for the third day of talks on fishing quotas in the North Atlantic, discussing several proposals.\" Nothing is wrong with it, but the reader still doesn't know why they should care.",
          "Opening B: \"Talks on North Atlantic fishing quotas are likely to fail this week, because Norway and the EU remain far apart on mackerel catches, which could trigger a new round of trade retaliation.\" It names the actors, makes a judgment, states a cause and flags a consequence, in 1 sentence.",
        ],
      },
      keyTerms: [
        { term: "BLUF", meaning: "Bottom Line Up Front: leading a brief with its main conclusion so a busy reader gets the point first." },
        { term: "Key judgment", meaning: "A central conclusion an analyst stands behind, supported by evidence and stated with a confidence level." },
        { term: "Inverted pyramid", meaning: "A writing structure that puts the most important information first and supporting detail after." },
        { term: "President's Daily Brief", meaning: "The short, highly classified intelligence summary prepared for the US president most mornings." },
      ],
      takeaways: ["Lead with the conclusion, not the background.", "A bottom line answers \"so what?\" in 1 sentence.", "Description reports events; analysis judges what they mean."],
      questions: [
        q("recall", "What does BLUF stand for?", ["Brief Leaders Using Facts", "Bottom Line Up Front", "Background, Logic, Update, Forecast", "Best Likely Understanding First"], 1, "BLUF means Bottom Line Up Front: put the conclusion first."),
        q("recall", "In the inverted pyramid, what comes first?", ["The historical background to the event", "A list of sources", "The most important conclusion", "Quotes from officials"], 2, "The pyramid is inverted so the most important point sits at the top."),
        q("inference", "Which sentence is analysis rather than description?", ["The summit took place in Brussels on Monday.", "27 leaders attended the summit.", "The summit's failure to agree on funding makes a spring budget crisis likely.", "The summit lasted 2 days, and leaders met in 3 sessions before a joint press conference."], 2, "Only that option contains a judgment about consequences that someone could dispute."),
        q("inference", "Why do intelligence briefs avoid building up to the conclusion?", ["Conclusions are classified", "Readers may stop after the first sentence", "The evidence usually turns out to be unreliable", "It is a legal requirement"], 1, "Senior readers have little time; if they stop early they must still get the point."),
        q("critical", "A draft opens: \"Many things happened in the region this week, and experts have different views.\" What is the best fix?", ["Add more background history", "Replace it with a specific conclusion naming the actor and consequence", "Add more experts' names", "Make it longer to show effort"], 1, "The opening gives the reader nothing to act on. A bottom line should be specific and judgmental."),
      ],
      exercise: {
        prompt: "Pick any story on today's map. Write a bottom line for it (1 sentence), then 2 or 3 sentences explaining your key judgment and why the reader should care.",
        concepts: [
          { label: "a clear bottom line or conclusion", stems: ["bottom line", "conclu", "judg", "likely", "will ", "means"] },
          { label: "why it matters (implications)", stems: ["matter", "implicat", "consequen", "impact", "affect", "so what"] },
          { label: "naming a specific actor", stems: ["government", "president", "minister", "country", "leader", "state", "party"] },
        ],
        minWords: 40,
      },
    },
    {
      id: "tc-sources",
      title: "Weighing Sources and Claims",
      minutes: 7,
      hook: "In 2003 one unreliable source helped convince governments that Iraq had mobile weapons labs. It didn't. Learn to weigh what you read.",
      sections: [
        {
          heading: "Not all statements are equal",
          paras: [
            "Every news story mixes different kinds of statements. Some are confirmed facts. Some are allegations: claims one side makes that have not been verified. Some are disputed, with credible sources contradicting each other. Some are opinions, and some are predictions. WorldPulse labels each claim in a briefing for exactly this reason.",
            "Analysts are trained to notice who is speaking. A casualty figure from a government at war, a statement from a rebel group, or a figure from an independent monitor are different kinds of evidence even when they sound equally precise.",
          ],
        },
        {
          heading: "Tests every analyst runs",
          paras: ["Before trusting a claim, ask a short set of questions. They take seconds and catch most errors."],
          bullets: [
            "Access: could this source actually know this?",
            "Track record: has this source been right or wrong before?",
            "Motive: does the source gain if you believe it?",
            "Corroboration: do independent sources confirm it, or do they all trace back to 1 origin?",
            "Specificity: is it concrete and checkable, or vague?",
          ],
        },
        {
          heading: "The trap of circular reporting",
          paras: [
            "Corroboration only counts if sources are independent. When 5 outlets repeat 1 original report, you have 1 source, not 5. This is called circular reporting, and it can make a rumour look like a consensus.",
            "Careful newsrooms signal this with attribution: \"according to\", \"officials said\", \"could not be independently verified\". Those phrases are not filler. They tell you how much weight the claim can bear.",
          ],
        },
      ],
      caseStudy: {
        title: "Curveball and the Iraq WMD failure",
        paras: [
          "Before the 2003 invasion of Iraq, a key part of the US case about mobile biological weapons labs rested on a single Iraqi informant, codenamed Curveball, who was handled by German intelligence and never interviewed by US analysts before the war. German officials had doubts about him.",
          "After the war, no such labs were found. A US presidential commission in 2005 concluded the intelligence community had been \"dead wrong\" on Iraq's weapons. A single, uncorroborated source with a motive to exaggerate had been treated as solid evidence.",
        ],
      },
      keyTerms: [
        { term: "Allegation", meaning: "A claim one party makes that has not been independently verified." },
        { term: "Corroboration", meaning: "Confirmation of a claim by a separate, independent source." },
        { term: "Circular reporting", meaning: "When several reports appear to confirm a claim but all trace back to the same original source." },
        { term: "Attribution", meaning: "Stating who made a claim (\"officials said\"), which signals how much weight it can bear." },
      ],
      takeaways: ["Separate facts, allegations, disputed claims, opinions and predictions.", "Ask about access, track record, motive and corroboration.", "5 reports of 1 source is still 1 source."],
      questions: [
        q("recall", "What is circular reporting?", ["Reporting that repeats every 24 hours", "Several reports that all trace back to one source", "News from countries in a circle of alliances", "A report that contradicts itself between its first and last page"], 1, "Circular reporting makes one source look like many."),
        q("recall", "In the Iraq case, why was Curveball's information so weak?", ["He was a journalist who refused to name his source", "He was a single, uncorroborated source", "He spoke only in public", "He worked for the UN"], 1, "One informant, never interviewed by US analysts and doubted by his handlers, carried far too much weight."),
        q("inference", "A ministry at war announces the enemy lost 5,000 soldiers last week. How should an analyst label this until it is confirmed?", ["Fact", "Opinion", "Allegation", "Prediction"], 2, "It's a claim from a party with a motive, not independently verified: an allegation."),
        q("critical", "3 websites report the same new statistic. All 3 link to one anonymous social media post. What do you have?", ["Strong corroboration", "1 unverified source", "A confirmed fact", "An expert consensus"], 1, "The reports aren't independent, so they add no confirmation."),
        q("critical", "Which detail most increases your confidence in a claim?", ["It's repeated loudly", "It's very precise", "An independent monitor with on-the-ground access confirms it", "It fits what you already believed and is repeated by people you trust"], 2, "Independent confirmation by a source with access is the strongest test. Precision and fit with your beliefs prove nothing."),
      ],
      exercise: {
        prompt: "Find a claim in a briefing labelled as an allegation or disputed. Explain who is making it, what motive they might have, and what evidence would confirm or refute it.",
        concepts: [
          { label: "who the source is", stems: ["source", "according", "claim", "said", "government", "official"] },
          { label: "motive or interest", stems: ["motive", "interest", "benefit", "gain", "incentive", "want"] },
          { label: "corroboration or verification", stems: ["corroborat", "verif", "confirm", "independ", "evidence", "check"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "tc-probability",
      title: "Speaking in Probabilities",
      minutes: 7,
      hook: "When an analyst writes \"likely\", what number do they mean? For decades nobody agreed, and it caused real failures.",
      sections: [
        {
          heading: "Words that hide numbers",
          paras: [
            "In 1964 the CIA analyst Sherman Kent published an essay called \"Words of Estimative Probability\". He had found that colleagues reading the phrase \"serious possibility\" in an estimate understood it to mean anything from about 20% to 80%. The same words were carrying wildly different meanings.",
            "Kent's fix was to tie each word to a range of probabilities. Today US intelligence analytic standards (Intelligence Community Directive 203) use a fixed scale, so readers know that \"likely\" means roughly 55 to 80%, not a vague hunch.",
          ],
          bullets: ["Almost no chance: 1 to 5%", "Very unlikely: 5 to 20%", "Unlikely: 20 to 45%", "Roughly even chance: 45 to 55%", "Likely: 55 to 80%", "Very likely: 80 to 95%", "Almost certain: 95 to 99%"],
        },
        {
          heading: "Calibration: being right at the right rate",
          paras: [
            "A forecaster is well calibrated if events they call 70% likely happen about 70% of the time. Calibration is measurable. The Brier score, invented by a weather scientist in 1950, scores forecasts by squaring the gap between the probability you gave and what happened: lower is better.",
            "In a large forecasting tournament run by the US research agency IARPA from 2011, the psychologist Philip Tetlock's Good Judgment Project found a group of \"superforecasters\" who beat other teams, including, by some reports, professional analysts with classified information. Their edge came from habits, not secrets.",
          ],
        },
        {
          heading: "Habits of good forecasters",
          paras: ["Superforecasters start with base rates (how often does this kind of thing happen?), then adjust for specifics. They update in small steps as news arrives, think in percentages rather than yes or no, and keep score of their own errors."],
          bullets: ["Start with the outside view: the base rate", "Adjust with the inside view: this case's specifics", "Update often, in small steps", "Name signposts that would change your mind"],
        },
      ],
      caseStudy: {
        title: "The base rate for coups",
        paras: [
          "Suppose a country's army is grumbling about unpaid wages. Will there be a coup within a year? The inside view, focused on angry officers, can make it feel likely. The outside view asks: of countries with similar unrest, how many had a coup within a year? Usually only a small share.",
          "A good forecaster might start low, say 10%, then raise the estimate if specific signposts appear: senior officers resigning, foreign backers shifting, or troops seizing broadcasters.",
        ],
      },
      keyTerms: [
        { term: "Estimative language", meaning: "Words like \"likely\" or \"almost certain\" tied to agreed probability ranges." },
        { term: "Calibration", meaning: "How closely a forecaster's stated probabilities match how often events actually happen." },
        { term: "Base rate", meaning: "How often a type of event happens in general; the starting point for a forecast." },
        { term: "Signpost", meaning: "An observable development that would make an analyst change their forecast." },
      ],
      takeaways: ["Vague words hide numbers; use an agreed scale.", "Start from the base rate, then adjust.", "Good forecasters update often and keep score."],
      questions: [
        q("recall", "On the US analytic scale, roughly what probability does \"likely\" mean?", ["5 to 20%", "45 to 55%", "55 to 80%", "95 to 99%"], 2, "\"Likely\" sits at about 55 to 80% on the ICD 203 scale."),
        q("recall", "What did Sherman Kent discover about the phrase \"serious possibility\"?", ["Everyone read it as 50%", "Readers interpreted it as anything from about 20% to 80%", "Most readers took it to mean a chance of almost exactly 50%, as he intended", "It always meant certainty"], 1, "The phrase meant wildly different things to different readers, which is why he proposed fixed ranges."),
        q("inference", "A forecaster calls 100 different events \"70% likely\". About how many should happen if they are well calibrated?", ["About 30", "About 50", "About 70", "All 100"], 2, "Calibration means 70% forecasts come true about 70% of the time."),
        q("inference", "Why start a forecast with the base rate?", ["It gives you the final answer, so the details of the case no longer need to be studied", "It anchors you to how often such events really happen before details sway you", "It avoids having to read the news", "It guarantees accuracy"], 1, "The outside view guards against being carried away by a vivid story."),
        q("critical", "You said a ceasefire was \"very likely\" to hold, then both sides recall negotiators and shelling resumes. What should you do?", ["Keep the forecast as it is, because changing it would show that the first one was wrong", "Lower your probability: a signpost has moved against you", "Delete your forecast", "Raise your probability"], 1, "Good forecasters update when signposts move. Consistency for its own sake is a bias."),
      ],
      exercise: {
        prompt: "Make a forecast about a story on the map: state what will happen, by when, and your probability using the scale. Then name the base rate you started from and a signpost that would change your mind.",
        concepts: [
          { label: "a probability or confidence level", stems: ["likely", "unlikely", "percent", "%", "chance", "almost certain"] },
          { label: "a base rate or comparison", stems: ["base rate", "usually", "historically", "in the past", "often", "rarely", "typically"] },
          { label: "a signpost", stems: ["signpost", "if ", "would change", "watch", "sign", "indicator"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "tc-bias",
      title: "Traps in Your Own Head",
      minutes: 8,
      hook: "In October 1973 Israel's intelligence chiefs had warnings of an attack. Their own assumptions explained them away.",
      sections: [
        {
          heading: "Biases analysts fight every day",
          paras: [
            "In 1999 the CIA published Richards Heuer's \"Psychology of Intelligence Analysis\", still a standard text. Heuer argued that the main danger is not missing information but the mental shortcuts we use to process it. You can't switch them off, but you can design your work to catch them.",
          ],
          bullets: [
            "Confirmation bias: noticing evidence that fits your view and discounting what doesn't",
            "Mirror imaging: assuming others think and value things the way you do",
            "Anchoring: sticking too close to the first number or story you heard",
            "Groupthink: a team converging on a view to avoid conflict",
          ],
        },
        {
          heading: "Analysis of Competing Hypotheses",
          paras: [
            "Heuer's best-known tool is Analysis of Competing Hypotheses, or ACH. Instead of picking the most plausible story and finding support for it, you list every reasonable explanation, then test each piece of evidence against all of them.",
            "The key move is to look for evidence that is inconsistent with a hypothesis. Evidence that fits every explanation tells you nothing. The hypothesis that survives with the fewest inconsistencies is usually the strongest, and you keep tracking the others in case new evidence revives them.",
          ],
        },
        {
          heading: "Structured habits that help",
          paras: ["Teams use simple techniques: a devil's advocate who argues the opposite, a red team that thinks like the adversary, and a pre-mortem, where you imagine your forecast has failed and ask why."],
        },
      ],
      caseStudy: {
        title: "\"The Concept\" and the 1973 war",
        paras: [
          "Before the Yom Kippur War, Israeli military intelligence held a set of assumptions later known as \"the concept\": Egypt would not launch a war until it could challenge Israel's air superiority, and Syria would not attack alone. When Egyptian and Syrian forces massed, the warnings were read through that concept as exercises.",
          "On 6 October 1973, Egypt and Syria attacked. Israel's official inquiry, the Agranat Commission, criticised the intelligence chiefs' attachment to their assumptions. The failure was not a lack of data; it was a mindset that explained away the data.",
        ],
      },
      keyTerms: [
        { term: "Confirmation bias", meaning: "The tendency to favour evidence that supports what you already believe." },
        { term: "Mirror imaging", meaning: "Assuming another actor will think and decide the way you would." },
        { term: "Analysis of Competing Hypotheses", meaning: "A method that tests evidence against several explanations at once, focusing on what disproves each." },
        { term: "Red team", meaning: "A group that deliberately thinks like an adversary to challenge a plan or assessment." },
      ],
      takeaways: ["Most analytic failures are failures of mindset, not data.", "Look for evidence that disproves, not just evidence that fits.", "Build in challenge: devil's advocates, red teams, pre-mortems."],
      questions: [
        q("recall", "Who wrote \"Psychology of Intelligence Analysis\"?", ["Sherman Kent", "Richards Heuer", "Thomas Schelling", "Philip Tetlock"], 1, "Richards Heuer's book, published by the CIA in 1999, introduced ACH to many analysts."),
        q("recall", "What was \"the concept\" in Israel before the 1973 war?", ["A peace plan", "A belief that Egypt wouldn't attack without challenging Israeli air superiority", "A new tank design", "A UN resolution"], 1, "That assumption led analysts to read real warnings as exercises."),
        q("inference", "In ACH, which evidence is most useful?", ["Evidence consistent with every hypothesis", "Evidence that rules out one or more hypotheses", "The most recent evidence", "Evidence from the most senior official"], 1, "Evidence that fits all explanations can't distinguish between them. Disconfirming evidence does the work."),
        q("inference", "An analyst assumes a rival leader won't risk war because \"no rational leader would accept such costs\". What bias may be at work?", ["Anchoring", "Mirror imaging", "Circular reporting", "Base-rate neglect"], 1, "The analyst may be projecting their own cost calculation onto a leader with different values and pressures."),
        q("critical", "Your team agrees within minutes on an assessment. What's the best next step?", ["Publish it quickly", "Run a pre-mortem or assign a devil's advocate", "Remove dissenting data", "Ask the most senior person to confirm"], 1, "Fast unanimity is a warning sign for groupthink. Structured challenge tests it."),
      ],
      exercise: {
        prompt: "Pick a story with an uncertain cause. List 2 competing explanations for it, and name 1 piece of evidence that would be inconsistent with each.",
        concepts: [
          { label: "competing hypotheses", stems: ["hypothes", "explanation", "alternative", "either", "another possib", "second"] },
          { label: "inconsistent or disproving evidence", stems: ["inconsistent", "disprove", "rule out", "contradict", "would not", "undermine", "refute"] },
          { label: "a named bias or check", stems: ["bias", "assum", "mirror", "confirm", "groupthink", "devil"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "tc-lenses",
      title: "3 Lenses on World Politics",
      minutes: 8,
      hook: "Why did NATO expand east? Ask 3 scholars and you'll get 3 different answers. Each one teaches you to see something.",
      sections: [
        {
          heading: "Realism: power and survival",
          paras: [
            "Realists see a world with no government above states, a condition they call anarchy. In it, each state must look after its own security, and power, especially military power, is what counts. Thinkers in this tradition include Hans Morgenthau and Kenneth Waltz.",
            "A central realist idea is the security dilemma: when one state arms to feel safer, its neighbours feel less safe and arm too, so everyone can end up less secure. Realists expect states to balance against rising powers and to distrust promises.",
          ],
        },
        {
          heading: "Liberalism: institutions and interdependence",
          paras: [
            "Liberals agree there's no world government but think cooperation is still possible and common. Institutions like the WTO or the UN lower the cost of cooperating, trade ties make war costly, and democracies rarely if ever fight each other, an observation known as the democratic peace.",
            "Liberals pay attention to what's inside states: elections, interest groups, courts and media all shape foreign policy.",
          ],
        },
        {
          heading: "Constructivism: ideas and identity",
          paras: [
            "Constructivists argue that what states want depends on ideas, identities and norms. In a famous 1992 article, Alexander Wendt wrote that \"anarchy is what states make of it\": 500 British nuclear weapons worry the US far less than 5 North Korean ones, because of how the 2 countries see each other.",
            "This lens explains why norms, such as the taboo on using nuclear weapons or the norm against conquering territory, can shape behaviour even without enforcement.",
          ],
        },
      ],
      caseStudy: {
        title: "NATO enlargement, 3 ways",
        paras: [
          "A realist like John Mearsheimer argues that NATO's growth toward Russia's border triggered a predictable security response from Moscow. A liberal answers that countries such as Poland and the Baltic states freely chose to join for protection, and that institutions spread stability. A constructivist looks at identity: how Russia's elite views its historical sphere and how Central Europeans view their history with Moscow.",
          "No lens is simply right. Analysts use all 3 to ask better questions: what does each side fear, what do institutions allow, and what do the actors believe about themselves?",
        ],
      },
      keyTerms: [
        { term: "Anarchy (international)", meaning: "The absence of any authority above sovereign states; not chaos, just no world government." },
        { term: "Security dilemma", meaning: "When one state's efforts to feel safer make others feel less safe, often leading to an arms race." },
        { term: "Democratic peace", meaning: "The observation that established democracies rarely if ever go to war with each other." },
        { term: "Norm", meaning: "A shared expectation about proper behaviour, such as the taboo on using nuclear weapons." },
      ],
      takeaways: ["Realism: power and security drive states.", "Liberalism: institutions, trade and domestic politics enable cooperation.", "Constructivism: ideas and identities shape what states want."],
      questions: [
        q("recall", "What do international relations scholars mean by \"anarchy\"?", ["Constant chaos and violence between states", "No authority above sovereign states", "Countries without governments", "Rule by protesters"], 1, "Anarchy means there's no world government, not that there's disorder everywhere."),
        q("recall", "Who wrote that \"anarchy is what states make of it\"?", ["Kenneth Waltz", "Alexander Wendt", "Hans Morgenthau", "Sherman Kent"], 1, "Alexander Wendt, a leading constructivist, in a 1992 article."),
        q("inference", "Country A builds new missile defences to feel safe; Country B responds by building more missiles. Which idea is this?", ["Democratic peace", "The security dilemma", "Comparative advantage", "Mirror imaging"], 1, "A's defensive move made B feel less safe: the security dilemma."),
        q("inference", "Which lens best explains why the UK's nuclear weapons don't alarm the US?", ["Realism, because the UK has far fewer weapons than the US", "Constructivism, because of shared identity and friendship", "Liberalism, because of trade deficits", "None: they do alarm the US"], 1, "Capabilities alone don't explain threat; how states see each other does. That's the constructivist point."),
        q("critical", "Why would an analyst use more than one lens?", ["To avoid making any judgment", "Each lens highlights different causes, reducing blind spots", "Only one lens is ever correct", "Lenses are required by law"], 1, "Using several lenses surfaces factors a single theory might miss."),
      ],
      exercise: {
        prompt: "Choose a story on the map. Explain it in 2 or 3 sentences through a realist lens, then in 2 or 3 sentences through a liberal or constructivist lens.",
        concepts: [
          { label: "realist reasoning (power, security)", stems: ["realis", "power", "security", "balance", "military", "threat"] },
          { label: "liberal or constructivist reasoning", stems: ["liberal", "institution", "trade", "interdependen", "construct", "identit", "norm", "idea"] },
          { label: "comparison of the lenses", stems: ["however", "whereas", "while", "on the other hand", "differ", "both"] },
        ],
        minWords: 60,
      },
    },
  ],
};
