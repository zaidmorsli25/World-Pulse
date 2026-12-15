import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const POWER: Course = {
  id: "power-and-elections",
  desk: "power",
  title: "Power, Elections and Regimes",
  tagline: "How governments are chosen, how they fall, and who really rules.",
  level: "Foundations",
  cover: "ballot",
  lessons: [
    {
      id: "pow-electoral",
      title: "Electoral Systems",
      minutes: 8,
      hook: "In 2024 the UK's Labour Party won about 63% of the seats with about 34% of the vote. The voting system made the difference.",
      sections: [
        {
          heading: "The main families",
          paras: ["The rules that turn votes into seats shape everything from how many parties exist to how stable governments are."],
          bullets: [
            "First past the post: the candidate with the most votes in each district wins (UK, US, India, Canada)",
            "Proportional representation: parties win seats in proportion to their vote share (Netherlands, Israel, Spain)",
            "Mixed systems: some district seats, some proportional top-up seats (Germany, New Zealand)",
            "2-round systems: a runoff between the top candidates if no one wins a majority (France, many presidential elections)",
            "Ranked choice: voters rank candidates and lower preferences transfer (Australia's lower house)",
          ],
        },
        {
          heading: "What the rules produce",
          paras: [
            "First past the post tends to produce 2 big parties and single-party majorities, often from well under half the vote. The political scientist Maurice Duverger noted this pattern, now called Duverger's law. Proportional systems produce more parties and coalition governments, which are more representative but can be slower to form.",
            "Many proportional systems use a threshold, a minimum share of the vote to win seats: 5% for Germany's party-list seats, 3.25% in Israel. Thresholds keep out tiny parties but can waste large numbers of votes.",
          ],
        },
        {
          heading: "Why analysts care",
          paras: ["Before an election, ask: how are seats allocated, what threshold applies, and what coalitions are mathematically possible? Polls of vote share can mislead if you don't translate them into seats."],
        },
      ],
      caseStudy: {
        title: "UK 2024: a landslide on a third of the vote",
        paras: [
          "In the July 2024 general election, Labour won 411 of 650 seats with about 34% of the vote. Reform UK won about 14% of the vote but only 5 seats, while the Liberal Democrats won 72 seats on about 12%, because their votes were concentrated in winnable districts.",
          "Same country, same night, very different returns on each vote. Under full proportional representation, the result would have been a hung parliament.",
        ],
      },
      keyTerms: [
        { term: "First past the post", meaning: "A system where the candidate with the most votes in each district wins, even without a majority." },
        { term: "Proportional representation", meaning: "A system where parties win seats in proportion to their share of the vote." },
        { term: "Electoral threshold", meaning: "The minimum vote share a party needs to win seats under some proportional systems." },
        { term: "Duverger's law", meaning: "The tendency of first-past-the-post systems to produce 2 dominant parties." },
      ],
      takeaways: ["Electoral rules turn the same votes into very different results.", "First past the post rewards concentrated support; PR rewards total support.", "Always translate vote shares into seats."],
      questions: [
        q("recall", "About what share of the vote did Labour win in the 2024 UK election?", ["About 34%", "About 51%", "About 63%", "About 20%"], 0, "About 34% of votes produced about 63% of seats."),
        q("recall", "Which country uses a mixed system with a 5% threshold for party-list seats?", ["United States", "Germany", "India", "United Kingdom"], 1, "Germany's mixed system uses a 5% threshold."),
        q("inference", "A party wins 15% of the vote everywhere but comes first in no district. Under first past the post, how many seats does it likely win?", ["About 15%", "Very few or none", "A majority", "Exactly 15"], 1, "Spread-out support wins few districts under FPTP."),
        q("inference", "Why do proportional systems usually produce coalition governments?", ["Voters prefer coalitions", "Many parties win seats and one rarely gets a majority alone", "The law requires coalitions", "There are no districts"], 1, "Fragmented seat shares make majorities rare."),
        q("critical", "A poll shows Party A at 30% and Party B at 28% in a first-past-the-post country. What's the best conclusion about seats?", ["A will win more seats", "It depends on where each party's votes are concentrated", "B will win more seats", "They'll tie"], 1, "Geography of support matters more than national share under FPTP."),
      ],
      exercise: {
        prompt: "Pick an election in the news. Explain how its electoral system could shape the result and the government that forms afterwards.",
        concepts: [
          { label: "the electoral system", stems: ["first past", "proportional", "runoff", "threshold", "district", "ranked", "mixed"] },
          { label: "seats versus votes", stems: ["seat", "vote share", "majority", "percent", "%"] },
          { label: "government formation", stems: ["coalition", "government", "majority", "minority", "hung"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "pow-systems",
      title: "Presidents, Parliaments and Coalitions",
      minutes: 8,
      hook: "A US president can't be removed by a lost vote in Congress. A British prime minister can be gone within days. Why?",
      sections: [
        {
          heading: "2 jobs at the top",
          paras: [
            "Every country has a head of state (the symbolic, ceremonial top job) and a head of government (who actually runs things). In presidential systems like the US or Brazil, 1 person holds both. In parliamentary systems like the UK, Japan or India, a monarch or a largely ceremonial president is head of state, while a prime minister runs the government.",
          ],
        },
        {
          heading: "Confidence and survival",
          paras: [
            "In a parliamentary system the government needs the confidence of parliament. If it loses a confidence vote, it falls, and either a new government forms or an election is called. Prime ministers can also be removed by their own party, as happened to several UK prime ministers between 2016 and 2022.",
            "Presidents serve fixed terms and can only be removed early through impeachment or similar processes, which are rare. That makes them more stable but can produce gridlock when the legislature is controlled by opponents.",
          ],
        },
        {
          heading: "Semi-presidential systems and coalitions",
          paras: [
            "France combines both: a directly elected president with real powers and a prime minister accountable to parliament. When the president's opponents control parliament, they must share power, called cohabitation.",
            "In coalition governments, smaller parties can hold outsized leverage: if they walk out, the government can lose its majority. Coalition agreements, sometimes hundreds of pages long, spell out what each partner gets.",
          ],
        },
      ],
      caseStudy: {
        title: "Kingmakers",
        paras: [
          "In Israel's proportional system, governments always rest on coalitions, and small parties, often religious or nationalist ones, regularly decide who becomes prime minister. Their demands, on issues from military service exemptions to settlement policy, can shape national policy far beyond their vote share.",
          "When you read that a small party \"threatens to quit the coalition\", ask how many seats the government would have left and whether anyone else would step in.",
        ],
      },
      keyTerms: [
        { term: "Head of government", meaning: "The leader who runs the government day to day, such as a prime minister." },
        { term: "Confidence vote", meaning: "A parliamentary vote on whether the government keeps majority support; losing it can bring it down." },
        { term: "Cohabitation", meaning: "In France, when the president and the parliamentary majority come from opposing camps." },
        { term: "Kingmaker", meaning: "A small party whose support decides which side can form a government." },
      ],
      takeaways: ["Presidents serve fixed terms; prime ministers survive on parliament's confidence.", "Coalitions give small parties big leverage.", "Count the seats before predicting a government's fall."],
      questions: [
        q("recall", "In a parliamentary system, what happens if the government loses a confidence vote?", ["Nothing", "It falls, leading to a new government or an election", "The monarch takes power", "The president is impeached"], 1, "Losing confidence ends the government."),
        q("recall", "What is cohabitation in France?", ["2 presidents at once", "A president and parliamentary majority from opposing camps sharing power", "A coalition of 2 parties", "A merger of regions"], 1, "Cohabitation forces power-sharing."),
        q("inference", "A coalition holds 61 of 120 seats. A partner with 6 seats threatens to quit. What happens if it does?", ["Nothing changes", "The government drops to 55 seats and loses its majority", "The partner gains seats", "An automatic election in 1 day"], 1, "61 minus 6 is 55, short of the 61 needed for a majority."),
        q("inference", "Why can US presidents face gridlock more often than UK prime ministers?", ["They have less power", "The legislature can be controlled by opponents while the president stays in office", "They can't veto laws", "They serve shorter terms"], 1, "Divided government is possible in presidential systems."),
        q("critical", "A headline says a prime minister is \"facing a revolt\". What should you check to judge the risk?", ["The prime minister's age", "How many rebels there are versus the government's majority, and whether a confidence vote is scheduled", "Opinion polls only", "Whether the revolt is on social media"], 1, "Numbers and procedure decide survival."),
      ],
      exercise: {
        prompt: "Pick a government in the news. Is it presidential, parliamentary or semi-presidential? Explain what could bring it down or block its agenda.",
        concepts: [
          { label: "type of system", stems: ["presidential", "parliamentary", "semi-presidential", "prime minister", "president"] },
          { label: "threats to survival", stems: ["confidence", "coalition", "impeach", "revolt", "majority", "collapse"] },
          { label: "gridlock or agenda", stems: ["gridlock", "block", "agenda", "pass", "law", "budget", "veto"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "pow-autocracy",
      title: "How Authoritarian Regimes Survive",
      minutes: 9,
      hook: "Between 2020 and 2023 soldiers seized power in 5 countries across West and Central Africa. How do regimes hold on, and how do they fall?",
      sections: [
        {
          heading: "Types of authoritarian rule",
          paras: ["Not all dictatorships work the same way:"],
          bullets: [
            "Single-party regimes: a ruling party controls the state (China, Vietnam)",
            "Personalist regimes: power concentrated in 1 leader and their circle",
            "Military regimes: the armed forces rule, often after a coup",
            "Monarchies: royal families hold real power (Saudi Arabia, the UAE)",
            "Competitive authoritarian regimes: elections happen, but the playing field is tilted",
          ],
        },
        {
          heading: "The tools of survival",
          paras: [
            "Political scientists describe 3 pillars: legitimacy (nationalism, ideology, delivering growth), co-optation (sharing wealth and jobs with key elites), and repression (surveillance, arrests, censorship). Selectorate theory, developed by Bruce Bueno de Mesquita and colleagues, adds that rulers mainly need to keep a small \"winning coalition\" of insiders loyal, such as generals and top officials, which is why they often spend more on elites than on the public.",
            "Competitive authoritarian regimes, a term from Steven Levitsky and Lucan Way, hold real elections but use state media, courts, harassment of opponents and control of election bodies to make winning hard for the opposition.",
          ],
        },
        {
          heading: "How they fall",
          paras: ["The biggest threat to most dictators comes from insiders, not crowds: coups and elite splits. Mass protests succeed most often when security forces refuse to fire or defect. Economic crises, lost wars and disputed succession are common triggers."],
        },
      ],
      caseStudy: {
        title: "The Sahel's coup belt",
        paras: [
          "Military takeovers hit Mali (2020 and 2021), Guinea (2021), Burkina Faso (twice in 2022), Niger (2023) and Gabon (2023). Juntas pointed to jihadist violence, corruption and resentment of France. Mali, Burkina Faso and Niger expelled French forces, turned toward Russia, and in 2024 formed an Alliance of Sahel States and announced their exit from the West African bloc ECOWAS.",
          "The wave shows contagion between neighbours, how security failures erode civilian governments, and how outside powers compete for influence after coups.",
        ],
      },
      keyTerms: [
        { term: "Competitive authoritarianism", meaning: "A regime that holds real elections but tilts the playing field against opponents." },
        { term: "Winning coalition", meaning: "The small group of insiders a ruler must keep loyal to stay in power." },
        { term: "Coup", meaning: "An illegal seizure of power, usually by the military." },
        { term: "Defection", meaning: "When security forces or elites abandon the regime, often the decisive moment in its fall." },
      ],
      takeaways: ["Regimes rest on legitimacy, co-optation and repression.", "Insiders, not crowds, are the biggest threat to most dictators.", "Protests win when security forces refuse to repress."],
      questions: [
        q("recall", "Which 3 countries formed the Alliance of Sahel States?", ["Mali, Burkina Faso, Niger", "Nigeria, Ghana, Senegal", "Chad, Sudan, Libya", "Guinea, Gabon, Cameroon"], 0, "The juntas of Mali, Burkina Faso and Niger formed it in 2024."),
        q("recall", "Who developed the idea of competitive authoritarianism?", ["Levitsky and Way", "Waltz and Morgenthau", "Fearon and Schelling", "Ricardo and Smith"], 0, "Steven Levitsky and Lucan Way."),
        q("inference", "According to selectorate theory, why might a dictator pay generals generously while public services decay?", ["Generals vote in elections", "Keeping the small winning coalition loyal matters more for survival than public welfare", "Public services are free", "International law requires it"], 1, "Survival depends on the loyalty of a small group of insiders."),
        q("inference", "Mass protests fill a capital. What is the single best signpost that the regime may fall?", ["Protest crowds grow on social media", "Security forces refuse orders to disperse protesters", "The regime blames foreign agents", "State TV stops broadcasting sports"], 1, "Defection by the security forces is often decisive."),
        q("critical", "A government holds an election that the incumbent wins with 60%. What would suggest competitive authoritarianism rather than democracy?", ["The incumbent won", "Opposition leaders jailed, state media dominance and a captured election commission", "High turnout", "International observers present"], 1, "The tilted playing field, not the result itself, is the tell."),
      ],
      exercise: {
        prompt: "Pick a non-democratic government in the news. Explain which pillars (legitimacy, co-optation, repression) keep it in power, and what could weaken it.",
        concepts: [
          { label: "legitimacy", stems: ["legitima", "nationalis", "ideolog", "growth", "popular"] },
          { label: "co-optation or elites", stems: ["co-opt", "elite", "loyal", "patronage", "military", "insider"] },
          { label: "repression and weaknesses", stems: ["repress", "arrest", "censor", "protest", "defect", "coup", "crisis"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "pow-reading",
      title: "Reading an Election Like an Analyst",
      minutes: 8,
      hook: "Polls missed in 2016. They also often get it right. Here's how to read an election without being fooled.",
      sections: [
        {
          heading: "Before the vote",
          paras: [
            "Opinion polls are estimates with a margin of error, often about plus or minus 3 points for a sample of around 1,000. A 2-point lead is inside that margin. Polling averages, which combine many polls, are more reliable than any single poll. Polls can also be systematically wrong in the same direction if some groups are less likely to respond.",
            "Look beyond the headline: turnout (who actually votes), the economy (incumbents often struggle when prices rise), and the seat math under the electoral system.",
          ],
        },
        {
          heading: "On the night and after",
          paras: [
            "Early results can mislead because different types of votes, urban, rural, postal, are counted at different speeds. Exit polls are useful but imperfect. Watch for official turnout figures and whether international observers, such as the OSCE's election monitors, report irregularities.",
            "A result is not just numbers. Legitimacy depends on whether losers accept it. Disputed elections, where opponents allege fraud, can lead to protests, court battles or crises.",
          ],
        },
        {
          heading: "The incumbency squeeze",
          paras: ["In 2024, the biggest election year in history, governing parties lost ground in a striking number of democracies, from the UK to India's ruling party losing its outright majority. Many analysts linked it to anger over the post-pandemic rise in living costs. Patterns like this help you set a base rate before judging any single race."],
        },
      ],
      caseStudy: {
        title: "Venezuela 2024: 2 results",
        paras: [
          "After Venezuela's July 2024 presidential election, the government-controlled electoral council declared Nicolás Maduro the winner without publishing detailed results. The opposition collected tally sheets from most polling stations, which they said showed their candidate, Edmundo González, had won by a wide margin.",
          "Many governments refused to recognise Maduro's victory; González went into exile. The case shows why transparency of counting, not just voting, decides legitimacy.",
        ],
      },
      keyTerms: [
        { term: "Margin of error", meaning: "The range within which a poll's true value probably lies, often about plus or minus 3 points." },
        { term: "Polling average", meaning: "A combination of many polls, more reliable than any single one." },
        { term: "Turnout", meaning: "The share of eligible voters who actually vote." },
        { term: "Election observers", meaning: "Independent monitors who assess whether an election was free and fair." },
      ],
      takeaways: ["Treat single polls cautiously; use averages and margins.", "Early counts can mislead; legitimacy needs transparent results.", "Set a base rate (like the 2024 anti-incumbent mood) before judging a race."],
      questions: [
        q("recall", "What is a typical margin of error for a poll of about 1,000 people?", ["About plus or minus 0.5 points", "About plus or minus 3 points", "About plus or minus 10 points", "There is none"], 1, "Around plus or minus 3 points."),
        q("recall", "In Venezuela's 2024 election, what did the opposition use to challenge the official result?", ["Exit polls from abroad", "Tally sheets from polling stations", "A court ruling", "A referendum"], 1, "They collected and published tally sheets."),
        q("inference", "Candidate A leads Candidate B 48% to 46% in one poll. What's the best description?", ["A is certain to win", "The race is close, within the margin of error", "B is certain to win", "The poll is fake"], 1, "A 2-point gap is inside a typical margin of error."),
        q("inference", "Why can early results on election night be misleading?", ["Votes are counted randomly", "Different kinds of votes are counted at different speeds", "Early votes are discarded", "They never are"], 1, "Rural, urban and postal votes may report at different times."),
        q("critical", "An incumbent party trails in polls amid high inflation. What base rate should inform your forecast?", ["Incumbents always win", "In 2024 many incumbent parties lost ground amid cost-of-living anger, so the trailing party's position is plausible", "Polls are always wrong", "Inflation never affects voting"], 1, "Recent patterns provide a sensible starting point."),
      ],
      exercise: {
        prompt: "Pick an upcoming or recent election in the news. Make a short forecast with a confidence level, citing polls, turnout or seat math, and name what would change your view.",
        concepts: [
          { label: "polls or margins", stems: ["poll", "margin", "average", "survey", "lead"] },
          { label: "turnout, seats or system", stems: ["turnout", "seat", "majority", "coalition", "district", "runoff"] },
          { label: "confidence and signposts", stems: ["likely", "unlikely", "confiden", "%", "if ", "would change", "signpost"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "pow-forming",
      title: "After the Vote: How Governments Get Formed",
      minutes: 10,
      hook: "Election night picks a parliament, not always a government. In late 2026 both Israel and Spain voted, and both were still bargaining weeks later. Here is how that bargaining works.",
      sections: [
        {
          heading: "Hung parliaments and the magic number",
          paras: [
            "In a parliamentary system the government needs the support of a majority of lawmakers. When no party wins that majority alone, the result is a hung parliament, and parties must strike deals. The first thing an analyst does is find the magic number: 61 of 120 seats in Israel's Knesset, 176 of 350 in Spain's Congress of Deputies.",
            "Parties usually campaign in loose blocs, but a bloc is not a government. Each partner has red lines, and the smallest partner needed to reach the magic number often has the most leverage. Politicians call it a kingmaker.",
          ],
        },
        {
          heading: "Who gets the first try",
          paras: [
            "In many parliamentary democracies the head of state, often a ceremonial president or monarch, consults the parties and then asks one leader to try to form a government. In Israel the president gives that leader 28 days, which can be extended by up to 14 more. In Spain the king proposes a candidate, who must win an investiture vote in parliament: an absolute majority on the first vote, or more yes than no votes on a second vote.",
            "If every attempt fails, voters go back to the polls. Israel held 5 elections between 2019 and 2022 because no leader could build a stable majority.",
          ],
        },
        {
          heading: "Minority governments and caretakers",
          paras: [
            "A government does not always need a majority of seats in its own coalition. A minority government governs with fewer than half the seats and relies on other parties to support it, or simply not to vote against it, from outside the cabinet. These outside deals are sometimes called confidence and supply: help on confidence votes and the budget, in exchange for policy wins.",
            "While talks drag on, the old government stays as a caretaker. It keeps the country running but usually avoids big new decisions. Belgium once went 541 days without a new government, in 2010 and 2011.",
          ],
        },
      ],
      caseStudy: {
        title: "Israel and Spain, late 2026",
        paras: [
          "Israel's October 2026 election left Benjamin Netanyahu's Likud and its allies with 53 seats, short of 61, while Arab-led parties won an unprecedented 19. President Isaac Herzog asked former army chief Gadi Eisenkot to form a government, and Netanyahu stayed on as caretaker prime minister during 6 weeks of talks. On 10 December 2026 Eisenkot's coalition won a confidence vote by 58 votes to 50 and took office as a minority government: the Arab-led parties are not in the cabinet, but their votes keep it alive. To topple it, Netanyahu would need 61 lawmakers to back an alternative government, BBC News reported, but a failed budget vote early in 2027 would bring it down automatically.",
          "In Spain's late-November 2026 election, the conservative People's Party won the most votes, about 32.5%, and Prime Minister Pedro Sánchez conceded. The People's Party's leader, Alberto Núñez Feijóo, can only reach a majority with the far-right Vox party, which won 16% and more than 50 seats, according to BBC News. The 2 parties already govern together in 4 regions, but disagree on issues such as migration and climate policy.",
        ],
      },
      keyTerms: [
        { term: "Hung parliament", meaning: "A parliament where no single party has a majority of seats." },
        { term: "Kingmaker", meaning: "A smaller party whose support decides which side can form a government." },
        { term: "Minority government", meaning: "A government with fewer than half the seats in parliament, relying on outside support to survive." },
        { term: "Caretaker government", meaning: "An outgoing government that keeps running the country until a new one takes office." },
        { term: "Investiture vote", meaning: "A parliamentary vote to approve a new prime minister, used in countries such as Spain." },
      ],
      takeaways: ["Count to the magic number: a government needs a majority, or partners willing not to block it.", "The smallest party needed for a majority often holds the most leverage.", "Until a new government is approved, the old one stays on as caretaker."],
      questions: [
        q("recall", "How many seats does a majority need in Israel's 120-seat Knesset?", ["60", "61", "53", "80"], 1, "A majority of 120 is 61 seats."),
        q("recall", "What is a caretaker government?", ["A government made of civil servants", "The outgoing government that keeps running the country until a new one takes office", "A government chosen by the courts", "A coalition of every party in parliament"], 1, "The outgoing government stays on, usually avoiding big new decisions, until a successor is approved."),
        q("inference", "A bloc has 55 of 120 seats. A party with 6 seats says it will back the bloc from outside the cabinet. What can the bloc now form?", ["Nothing: it needs 61 seats in the cabinet", "A minority government that survives with the 6-seat party's outside support", "A single-party majority", "A caretaker government"], 1, "55 cabinet seats plus 6 outside supporters gives 61 votes: a minority government with outside backing."),
        q("inference", "Why can a small party hold huge leverage after an election?", ["Small parties get extra votes in parliament", "If its seats are the ones needed to reach a majority, every bigger side has to win it over", "The head of state must choose it", "Small parties write the budget"], 1, "Being the deciding votes, a kingmaker, lets a small party demand policies or posts."),
        q("critical", "A headline the day after an election says a party \"won\" because it came first. What should an analyst check before saying who will govern?", ["Nothing: first place always governs", "Whether that party, with willing partners, can reach a majority of seats", "Only the turnout", "Whether the party leader gave a victory speech"], 1, "Coming first does not guarantee power; seat math and partners' red lines decide who governs."),
      ],
      exercise: {
        prompt: "Pick Israel or Spain in late 2026 and explain how the new or would-be government reaches a majority, and which party's choice could decide whether it survives.",
        concepts: [
          { label: "seat math", stems: ["seat", "majority", "61", "176", "number"] },
          { label: "a partner or kingmaker", stems: ["vox", "bennett", "joint list", "arab", "orthodox", "partner", "kingmaker", "ally", "allies"] },
          { label: "the type of government", stems: ["coalition", "minority", "caretaker", "investiture", "confidence", "support"] },
        ],
        minWords: 45,
      },
    },
  ],
};
