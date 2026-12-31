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
        q("inference", "A party wins 15% of the vote everywhere but comes first in no district. Under first past the post, how many seats does it likely win?", ["About 15% of the seats", "Very few or none", "A majority", "Exactly 15"], 1, "Spread-out support wins few districts under FPTP."),
        q("inference", "Why do proportional systems usually produce coalition governments?", ["Voters prefer coalitions", "Many parties win seats and one rarely gets a majority alone", "The law requires the 2 largest parties to govern together", "There are no districts"], 1, "Fragmented seat shares make majorities rare."),
        q("critical", "A poll shows Party A at 30% and Party B at 28% in a first-past-the-post country. What's the best conclusion about seats?", ["A will win more seats, because it has more votes in total", "It depends on where each party's votes are concentrated", "B will win more seats", "They'll tie"], 1, "Geography of support matters more than national share under FPTP."),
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
        q("recall", "In a parliamentary system, what happens if the government loses a confidence vote?", ["Nothing", "It falls, leading to a new government or an election", "The monarch takes power", "The prime minister stays, but the opposition may choose half of the ministers"], 1, "Losing confidence ends the government."),
        q("recall", "What is cohabitation in France?", ["2 presidents at once", "A president and parliamentary majority from opposing camps sharing power", "A coalition of 2 parties", "A merger of regions"], 1, "Cohabitation forces power-sharing."),
        q("inference", "A coalition holds 61 of 120 seats. A partner with 6 seats threatens to quit. What happens if it does?", ["Nothing changes", "The government drops to 55 seats and loses its majority", "The partner's 6 seats stay with the government until the next election", "An automatic election in 1 day"], 1, "61 minus 6 is 55, short of the 61 needed for a majority."),
        q("inference", "Why can US presidents face gridlock more often than UK prime ministers?", ["They have less power", "The legislature can be controlled by opponents while the president stays in office", "They can't veto laws", "They serve shorter terms"], 1, "Divided government is possible in presidential systems."),
        q("critical", "A headline says a prime minister is \"facing a revolt\". What should you check to judge the risk?", ["The prime minister's age", "How many rebels there are versus the government's majority, and whether a confidence vote is scheduled", "How many newspapers use the word \"revolt\", because wide coverage shows that the leader will soon be forced out", "Whether the revolt is on social media"], 1, "Numbers and procedure decide survival."),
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
          "Military takeovers hit Mali (2020 and 2021), Guinea (2021), Burkina Faso (twice in 2022), Niger (2023) and Gabon (2023). Juntas pointed to jihadist violence, corruption and resentment of France. Mali, Burkina Faso and Niger expelled French forces, turned toward Russia and formed the Alliance of Sahel States in September 2023. In January 2024 they announced their exit from the West African bloc ECOWAS.",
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
        q("recall", "Which 3 countries formed the Alliance of Sahel States?", ["Mali, Burkina Faso, Niger", "Nigeria, Ghana, Senegal", "Chad, Sudan, Libya", "Guinea, Gabon and Cameroon"], 0, "The juntas of Mali, Burkina Faso and Niger formed it in 2023."),
        q("recall", "Who developed the idea of competitive authoritarianism?", ["Levitsky and Way", "Waltz and Morgenthau", "Fearon and Schelling", "Ricardo and Smith"], 0, "Steven Levitsky and Lucan Way."),
        q("inference", "According to selectorate theory, why might a dictator pay generals generously while public services decay?", ["Generals vote in elections, so they decide which candidate wins the presidency", "Keeping the small winning coalition loyal matters more for survival than public welfare", "Public services are free", "International law requires it"], 1, "Survival depends on the loyalty of a small group of insiders."),
        q("inference", "Mass protests fill a capital. What is the single best signpost that the regime may fall?", ["Protest crowds grow on social media", "Security forces refuse orders to disperse protesters", "The regime blames foreign agents", "State TV keeps showing sports and never mentions the protests"], 1, "Defection by the security forces is often decisive."),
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
        q("inference", "Candidate A leads Candidate B 48% to 46% in one poll. What's the best description?", ["A will win, because a lead of 2 points is safe", "The race is close, within the margin of error", "B is certain to win", "The poll is fake"], 1, "A 2-point gap is inside a typical margin of error."),
        q("inference", "Why can early results on election night be misleading?", ["Votes are counted in random order to keep the result secret", "Different kinds of votes are counted at different speeds", "Early votes are discarded", "They never are"], 1, "Rural, urban and postal votes may report at different times."),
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
        q("recall", "What is a caretaker government?", ["A government of senior civil servants chosen by the courts because no party won a majority", "The outgoing government that keeps running the country until a new one takes office", "A government chosen by the courts", "A coalition of every party in parliament"], 1, "The outgoing government stays on, usually avoiding big new decisions, until a successor is approved."),
        q("inference", "A bloc has 55 of 120 seats. A party with 6 seats says it will back the bloc from outside the cabinet. What can the bloc now form?", ["Nothing: it needs 61 seats in the cabinet", "A minority government that survives with the 6-seat party's outside support", "A single-party majority", "A caretaker government"], 1, "55 cabinet seats plus 6 outside supporters gives 61 votes: a minority government with outside backing."),
        q("inference", "Why can a small party hold huge leverage after an election?", ["Small parties are given extra votes in parliament so that bigger parties cannot ignore them during the talks", "If its seats are the ones needed to reach a majority, every bigger side has to win it over", "The head of state must choose it", "Small parties write the budget"], 1, "Being the deciding votes, a kingmaker, lets a small party demand policies or posts."),
        q("critical", "A headline the day after an election says a party \"won\" because it came first. What should an analyst check before saying who will govern?", ["How far ahead it finished, because the party that comes first always has the right to govern", "Whether that party, with willing partners, can reach a majority of seats", "Only the turnout", "Whether the party leader gave a victory speech"], 1, "Coming first does not guarantee power; seat math and partners' red lines decide who governs."),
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
    {
      id: "pow-impeachment-philippines",
      timely: "2026-12-17",
      title: "Impeachment: How the Philippines Removed Its Vice-President",
      minutes: 9,
      hook: "On 17 December 2026 the Philippine Senate convicted Vice-President Sara Duterte, the early frontrunner for the 2028 presidential race, and banned her from public office for life. Impeachment is how democracies remove officials between elections, and it is never only about the law.",
      sections: [
        {
          heading: "How impeachment works",
          paras: [
            "Impeachment is a process for removing a sitting official, such as a president, vice-president or judge, before their term ends. In many presidential systems it has 2 steps: the lower house of the legislature impeaches, which works like an indictment, and the upper house then holds a trial and decides whether to convict.",
            "The Philippines copied this model from the United States. Its House of Representatives brings the charges, and its 24-member Senate sits as an impeachment court. Conviction needs a two-thirds vote. There is no appeal, and the penalty is removal from office plus a ban on holding any public office again.",
            "Because the judges are elected politicians, impeachment sits between law and politics. Supporters of a convicted official often call it persecution, while their opponents call it accountability. Analysts look at both the evidence and the vote counts.",
          ],
        },
        {
          heading: "From running mates to rivals",
          paras: [
            "Sara Duterte is the eldest daughter of former President Rodrigo Duterte. In 2022 she ran as the vice-presidential partner of Ferdinand Marcos Jr., the son of another powerful political family, and their joint ticket won by a landslide. In the Philippines the president and vice-president are elected separately, so a vice-president has their own mandate: about 32 million people voted for her.",
            "The alliance soon fell apart. She served as education secretary, then resigned from the cabinet in 2024. In November 2024 she said in a livestream that she had arranged for Marcos to be killed if she were killed, remarks she later called a misinterpretation. In March 2025 her father was arrested and sent to the International Criminal Court in The Hague, where he is on trial for crimes against humanity over his drug war.",
            "An impeachment case filed against her in 2025 was thrown out by the Supreme Court on a technicality. After a 1-year ban on refiling, the House brought it again and a Senate trial began in July 2026. In October prosecutors dropped every charge except unexplained wealth: they argued she had failed to fully declare her net worth, as all state workers must each year.",
          ],
        },
        {
          heading: "The vote, and the rule that decided it",
          paras: [
            "On 17 December 2026, 15 senators voted guilty, 4 voted not guilty and 1 abstained. Another 4 senators, all Duterte allies, did not vote: 2 were detained on corruption charges, 1 was overseas and 1, a former police chief under her father, is wanted by the International Criminal Court.",
            "Weeks before the vote the Senate passed a resolution defining two-thirds as two-thirds of the senators able to vote, not of all 24. With 20 voting, conviction needed 14 votes. Under the other reading it would have needed 16, so the 15 guilty votes would have meant acquittal. Procedural rules like this one can decide an outcome as much as the evidence does.",
          ],
        },
      ],
      caseStudy: {
        title: "Who gains, and who fills the seat",
        paras: [
          "Marcos is limited by the constitution to 1 term, ending in 2028. With Duterte banned, he has more room to back a successor of his choosing, and political alliances are expected to shift. Duterte said she accepted the verdict and had not decided on her plans. Of her brothers, 2 hold office: Sebastian is mayor of Davao and Paolo is a congressman.",
          "The vice-presidency is now empty. The president nominates a replacement from the Senate or the House, and both chambers must confirm the choice. On 21 December 2026 Marcos nominated Senator Vicente Sotto III, 78, a former comedy star who is the longest-serving senator in the country's history and who lost the 2022 vice-presidential race to Duterte. A friendly vice-president would help Marcos finish his term without distraction. The last time a vacancy was filled this way was in 2001, after President Joseph Estrada was removed and his vice-president, Gloria Arroyo, became president and named Senator Teofisto Guingona as her vice-president.",
        ],
      },
      keyTerms: [
        { term: "Impeachment", meaning: "Formal charges brought by a legislature against a sitting official, which can lead to a trial and removal." },
        { term: "Conviction", meaning: "The guilty verdict at the end of an impeachment trial, which removes the official from office." },
        { term: "Supermajority", meaning: "A required majority larger than half, such as two-thirds, used for the most serious decisions." },
        { term: "Disqualification", meaning: "A ban on holding public office, sometimes added to removal, as in the Philippines." },
        { term: "Term limit", meaning: "A legal cap on how long or how many times a leader can serve. Philippine presidents get 1 term of 6 years." },
      ],
      takeaways: [
        "Impeachment usually has 2 steps: the lower house charges, the upper house tries and convicts by a supermajority.",
        "Because elected politicians act as judges, impeachments are both legal and political battles.",
        "Small procedural rules, such as how a two-thirds threshold is counted, can decide the result.",
      ],
      questions: [
        q("recall", "In the Philippine process, which body holds the trial and decides whether to convict?", ["The Supreme Court", "The House of Representatives", "The Senate", "The president"], 2, "The House brings the charges; the Senate sits as the impeachment court."),
        q("recall", "What penalty did Sara Duterte receive after her conviction?", ["A fine and a warning", "Removal from office and a lifetime ban on holding public office", "A suspension from office until the presidential election in 2028", "Prison, with no other penalty"], 1, "Conviction removed her as vice-president and disqualified her from public office for life, ending her 2028 presidential plans."),
        q("inference", "20 senators voted and 15 voted guilty. Why would the result have flipped if two-thirds were counted from all 24 senators?", ["24 senators would have needed only 12 votes", "Two-thirds of 24 is 16, so 15 guilty votes would have fallen short", "Absent senators count as guilty votes", "The Supreme Court would have voted instead"], 1, "Two-thirds of 20 is about 13.3, so 14 votes were enough. Two-thirds of 24 is 16, one more than the 15 she got."),
        q("inference", "Why does removing a vice-president in the Philippines not hand the job to the president's running mate or party automatically?", ["The vice-president is elected separately, so a vacancy is filled by a nominee whom Congress must confirm", "The Supreme Court picks the new vice-president", "The post stays empty until a special election", "The Senate leader becomes vice-president"], 0, "Philippine vice-presidents win their own election, and a vacancy is filled by a presidential nominee confirmed by both chambers."),
        q("critical", "One commentator calls the verdict pure political persecution; another calls it pure accountability. What is the most careful analyst's view?", ["Persecution, because the vote was close", "Accountability, because a court of law decided it", "Weigh both: the charge concerned undeclared wealth, but the verdict also reshapes a bitter Marcos-Duterte rivalry and the 2028 race", "Neither matters, since she can appeal"], 2, "Impeachment is decided by politicians, so an analyst looks at the evidence and the political stakes together. There is no appeal under Philippine law."),
      ],
      exercise: {
        prompt: "Explain to a friend why the Philippine Senate's vote on Sara Duterte matters beyond 1 person. Mention how impeachment works and 1 way the result could change Philippine politics.",
        concepts: [
          { label: "how impeachment works", stems: ["house", "senate", "trial", "two-thirds", "convict", "charge", "impeach"] },
          { label: "the stakes or consequences", stems: ["2028", "election", "ban", "disqualif", "remov", "successor", "vacan", "allianc"] },
          { label: "the political rivalry", stems: ["marcos", "rival", "feud", "politic", "persecut", "dynast", "family"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "pow-party-ban",
      timely: "2026-12-19",
      title: "Can a Democracy Ban a Party?",
      minutes: 9,
      hook: "In December 2026 the Alternative for Germany (AfD) became the first far-right party to run a German state since World War 2. Days later, 12 of Germany's 16 states voted to examine whether the party could be banned. Should a democracy ever outlaw a party that millions of people vote for?",
      sections: [
        {
          heading: "The democratic dilemma",
          paras: [
            "Democracy rests on 2 ideas that can collide. Voters should be free to choose any party. But a party could use that freedom to win power and then take the freedom away. Germany lived through this: the Nazi party won seats in free elections, Adolf Hitler was legally appointed chancellor in January 1933, and within months every other party was gone.",
            "Democracies answer the dilemma in different ways. The United States protects even extreme political speech and relies on voters, courts and the separation of powers. West Germany chose what scholars call \"militant democracy\": its 1949 constitution, the Basic Law, lets the state act against groups that try to destroy the democratic order from within.",
          ],
        },
        {
          heading: "How a ban works in Germany",
          paras: [
            "Politicians cannot ban a rival by themselves. The federal government, the Bundestag (the lower house of parliament) or the Bundesrat (the upper house, where the 16 states sit) can ask for a ban, but only the Federal Constitutional Court in Karlsruhe can order one.",
            "The bar is very high. Holding extreme views is not enough: the court must find that a party wants to undermine the free democratic order and acts on that aim in a militant and aggressive way. Only 2 parties have been banned since World War 2: the Socialist Reich Party, a successor to the Nazis, in 1952, and the Communist Party of Germany in 1956.",
            "In 2017 the court refused to ban the far-right NPD. It found that the party's aims were unconstitutional, but that it was too weak to have a real chance of achieving them. Germany later changed its constitution to allow a milder step: cutting off a party's state funding. The court did that to the same party, by then renamed Die Heimat, in 2024.",
          ],
        },
        {
          heading: "The AfD reaches power",
          paras: [
            "The AfD was founded in 2013 as a party critical of the euro. It now focuses on deporting migrants without settled status, ending support for Ukraine and rebuilding ties with Russia. In September 2026 it won 43.8% of the vote in Saxony-Anhalt, an eastern state of about 2 million people. That gave it 39 of 83 seats, 3 short of a majority.",
            "In December 2026 its candidate Ulrich Siegmund was elected state premier in a secret ballot with 44 votes, so 5 members from outside the AfD backed him. That broke the \"firewall\" (Brandmauer in German), the long-standing policy of mainstream parties not to work with the far right. Chancellor Friedrich Merz denied that his Christian Democrats were behind the 5 votes.",
            "Domestic intelligence agencies class the AfD as right-wing extremist in 5 states, including Saxony-Anhalt. The party rejects the label, and a court has temporarily stopped the national agency from using it. Nationally, the AfD leads opinion polls with about 28%.",
          ],
        },
      ],
      caseStudy: {
        title: "The commission of December 2026",
        paras: [
          "The Bundesrat voted to set up a working group of the federal government and the states. It will review whether there are legal grounds for a ban and look at other measures, such as removing state funding. It must report by 1 November 2027. Bavaria and Saxony-Anhalt voted against it.",
          "The arguments cut across party lines. Many Social Democrat leaders support a ban; Manuela Schwesig, who governs a northern state, sees signs that the AfD is \"a danger to our democracy\". Merz, a conservative, doubts that a ban would succeed or solve the problem, and wants to win the party's voters back. Bavaria's premier Markus Söder warned that \"you can't simply ban something you don't like\". Siegmund called the review \"a political manoeuvre\" and a danger to freedom of expression.",
          "There is a risk in every direction. A ban could protect the constitution, or convince millions of voters that the system is rigged. A failed attempt could hand the AfD a court victory. Doing nothing could look like the mistake of the 1930s, or like normal democratic patience.",
        ],
      },
      keyTerms: [
        { term: "Militant democracy", meaning: "The idea that a democracy may limit the rights of groups that aim to abolish democracy itself." },
        { term: "Basic Law", meaning: "Germany's constitution, adopted in 1949 in West Germany after the fall of the Nazi regime." },
        { term: "Federal Constitutional Court", meaning: "Germany's highest court on constitutional questions, in Karlsruhe. Only it can ban a party." },
        { term: "Bundesrat", meaning: "The upper house of Germany's parliament, where the governments of the 16 states are represented." },
        { term: "Firewall (Brandmauer)", meaning: "The policy of Germany's mainstream parties not to cooperate with the far right." },
      ],
      takeaways: [
        "Militant democracy lets a state act against parties that want to destroy democracy, but the tool itself limits political freedom.",
        "In Germany politicians can only ask for a party ban. The Constitutional Court decides, and it has done so just 2 times, in 1952 and 1956.",
        "A review is not a ban: the 2026 working group reports by November 2027 and could recommend milder steps or none.",
      ],
      questions: [
        q("recall", "Who can order a ban on a political party in Germany?", ["The chancellor", "The Federal Constitutional Court", "The domestic intelligence agency", "The Bundesrat"], 1, "The government, the Bundestag and the Bundesrat can apply for a ban, but only the court in Karlsruhe can order it."),
        q("recall", "Why did the court refuse to ban the NPD in 2017?", ["It found that the party's aims were democratic and so protected by the constitution", "It judged the party too weak to have a real chance of achieving its aims", "The party had already dissolved", "Only the police can ban parties"], 1, "The court called the party's aims unconstitutional but saw no real prospect of success."),
        q("inference", "Following the court's reasoning in 2017, how does the AfD's size affect a possible case against it?", ["Its size makes a ban automatic", "It could not be dismissed as too weak, but the court would still need proof that it acts against the democratic order", "Large parties cannot be banned under the Basic Law", "Its size settles the matter in its favour, because the constitution protects any party that wins more than 5% of the vote"], 1, "Strength removes the reason the NPD survived, but winning votes is not evidence of unconstitutional aims. Those must be proven separately."),
        q("inference", "Siegmund got 44 votes and his party holds 39 seats. What does this suggest about his government?", ["It has a solid majority of its own, because 5 members of other parties have joined it", "It depends on outside votes and may struggle to pass laws", "It can change the federal constitution", "It must share power with the Social Democrats"], 1, "With 39 of 83 seats the AfD is 3 short of a majority, and the 5 outsiders who backed him in a secret ballot may not support every plan."),
        q("critical", "A post online says \"Germany is banning its most popular party\". What is the most accurate correction?", ["It is true: the ban was approved in December 2026", "A working group will review whether a ban is legally possible; any ban would need a separate application and a court ruling", "It is false, because Germany has no law that allows party bans", "It is false, because the AfD has little support"], 1, "The Bundesrat approved a review that reports by 1 November 2027. No application for a ban has been made in this story."),
      ],
      exercise: {
        prompt: "Should a democracy be able to ban a party? Give the strongest argument on each side, then say what evidence you would want to see before deciding. Use Germany as your example.",
        concepts: [
          { label: "the case for a ban", stems: ["protect", "defend", "nazi", "1933", "destroy", "undermin", "danger", "militant", "threat"] },
          { label: "the case against a ban", stems: ["voter", "freedom", "free speech", "choice", "backfire", "rigged", "martyr", "expression", "persecut"] },
          { label: "evidence or the legal test", stems: ["court", "evidence", "proof", "prove", "aggressive", "constitution", "aim", "karlsruhe"] },
        ],
        minWords: 50,
      },
    },
    {
      id: "pow-war-powers",
      timely: "2026-12-28",
      title: "Who Decides When a Country Goes to War?",
      minutes: 10,
      hook: "On 28 December 2026 US jets struck Havana on the president's order. The day before, a senior member of Congress said lawmakers had not been told of any plan. The US Constitution gives Congress the power to declare war, so who really decides?",
      sections: [
        {
          heading: "A power split on purpose",
          paras: [
            "The authors of the US Constitution did not want 1 person to be able to start a war alone. So they split the job. Congress declares war and controls the money. The president is commander in chief and directs the armed forces.",
            "In practice the balance moved towards the president. Congress last formally declared war in 1942. Since then the US has fought in Korea, Vietnam, Iraq, Afghanistan and elsewhere without a declaration. Sometimes Congress voted for an \"authorisation to use force\" instead, as it did before the 1991 and 2003 wars with Iraq. Sometimes it did not vote at all, as with Korea in 1950.",
            "Presidents of both parties argue that they can order limited action to protect the country without asking first. The hard question is where \"limited\" ends.",
          ],
        },
        {
          heading: "The 1973 rule: 48 hours and 60 days",
          paras: [
            "During the Vietnam War, Congress tried to take some of its power back. It passed the War Powers Resolution in 1973, overriding President Richard Nixon's veto. The law sets 3 main steps:",
          ],
          bullets: [
            "The president must report to Congress within 48 hours of sending forces into fighting",
            "The fighting must stop after 60 days unless Congress approves it",
            "The president can take up to 30 more days to bring troops out safely",
          ],
        },
        {
          heading: "Why the rule is hard to enforce",
          paras: [
            "Presidents have found ways around the clock. In 2011 Barack Obama's government said its air campaign in Libya did not count as \"hostilities\", because US troops were not in sustained fighting. In 2026 Donald Trump's government said a ceasefire with Iran had stopped the 60-day clock. Some legal experts rejected both arguments.",
            "Courts usually avoid these disputes and treat them as a matter for the other 2 branches. Congress can pass a binding law to end a war, but the president can veto it, and overriding a veto takes a two-thirds vote in both chambers.",
            "That leaves the strongest tool: money. Congress can refuse to pay for a war. But members rarely want to be accused of cutting off troops who are already in danger.",
          ],
        },
      ],
      caseStudy: {
        title: "2026: Iran, then Cuba",
        paras: [
          "The US and Israel attacked Iran on 28 February 2026 without a vote in Congress. In March the Senate rejected a measure to stop the war by 53 votes to 47. On day 60 Trump wrote to Congress that hostilities had \"terminated\" because of the April ceasefire. In June both chambers told him to end the war or ask for approval: the House by 215 votes to 208, the Senate by 50 to 48. It was the first time since 1973 that both had passed such a measure.",
          "Yet little changed. It was a concurrent resolution, which states the view of Congress but is never sent to the president to become law. Trump called it \"meaningless\". 1 analyst called it \"more of a slap on a wrist than a handcuff\". Its weight was political: some members of the president's own party had voted against him. The ceasefire collapsed in July 2026, and the war went on.",
          "Then came Cuba. On 27 December 2026 Representative Jim Himes, 1 of the 8 leaders who are supposed to hear about secret operations, said Congress had not been notified of any plan. Republican Senator Bill Cassidy said Congress should approve any attack the US starts. The strike came hours later. Trump says Cuban drones threatened the US and that Congress was told. Republican House Speaker Mike Johnson says he heard shortly before the strike. Leading Democrats say they heard only afterwards and were shown no evidence of an immediate threat. Democrats take control of both chambers on 3 January 2027, which gives them the power to hold hearings and to block money. They plan a war powers resolution on Cuba in the first week of January, and the heads of US intelligence are due to be questioned about the evidence.",
          "Other democracies draw the line elsewhere. In Germany the Bundestag must approve sending troops into armed missions abroad. In France the president can act alone but must inform parliament within 3 days, and needs a vote to go beyond 4 months. In the UK the prime minister decides, though governments have often asked parliament first. In 2013 David Cameron lost such a vote on striking Syria and called it off.",
        ],
      },
      keyTerms: [
        { term: "Commander in chief", meaning: "The person with the highest authority over the armed forces. In the US that is the president." },
        { term: "War Powers Resolution", meaning: "A 1973 US law that requires a report to Congress within 48 hours and limits fighting without approval to 60 days." },
        { term: "Authorisation to use force", meaning: "A vote by Congress that allows military action without a formal declaration of war." },
        { term: "Concurrent resolution", meaning: "A statement passed by both chambers of Congress that does not go to the president and is not a binding law." },
        { term: "Power of the purse", meaning: "A parliament's control over public money, which it can use to limit what a government does." },
      ],
      takeaways: [
        "The US Constitution splits war powers: Congress declares and pays for war, and the president commands the forces.",
        "The War Powers Resolution sets a 48-hour report and a 60-day limit, but presidents have argued their way around both.",
        "A vote can matter politically even when it is not binding. Ask 2 questions about any vote: is it law, and who broke ranks?",
      ],
      questions: [
        q("recall", "Under the 1973 War Powers Resolution, how long can fighting go on without approval from Congress?", ["48 hours", "30 days", "1 year", "60 days, plus up to 30 days to withdraw"], 3, "The 48 hours is the deadline for reporting to Congress. The limit on the fighting itself is 60 days, with up to 30 more to bring troops out."),
        q("recall", "When did the US Congress last formally declare war?", ["1942", "1964", "1991", "2003"], 0, "Every US war since World War 2 has been fought without a formal declaration, though Congress sometimes voted to authorise force."),
        q("inference", "Both chambers voted in June 2026 to tell the president to end the Iran war. Why did the war not have to stop?", ["The Supreme Court cancelled the vote", "Too few members took part", "It was a concurrent resolution, which is not a binding law", "Iran rejected it"], 2, "A concurrent resolution never goes to the president, so it does not become law. A binding measure can be vetoed, and overriding a veto takes two-thirds of both chambers."),
        q("inference", "Why is control of money a strong tool for Congress that it still rarely uses against a war?", ["Only the president can write a budget", "It can really limit a war, but members fear being blamed for abandoning troops in danger", "The president can move money between departments freely, so a refusal by Congress has no effect", "Courts have banned it"], 1, "Without money an operation cannot last. The political cost of cutting off troops already in the field makes members careful."),
        q("critical", "After a strike, 1 politician says \"This was illegal\" and another says \"The president can always do this\". What is the most careful reading?", ["The first is right, because the Constitution gives Congress alone the power to declare war, so every use of force without a vote breaks the law", "The second is right, because the president commands the forces", "The law here is disputed: ask what legal reason was given, whether Congress was told, and how long the fighting lasts", "Neither matters, because courts will settle it quickly"], 2, "Presidents have some power to act alone, and its limits are argued over. Courts usually stay out, so the facts about reasons, reports and time matter most."),
      ],
      exercise: {
        prompt: "Should a leader need a vote in parliament before ordering a military strike? Give 1 reason for, 1 reason against, and a rule you would choose. Use at least 1 country from the lesson.",
        concepts: [
          { label: "a reason for a vote", stems: ["democra", "account", "check", "debate", "mistake", "people", "consent", "cost"] },
          { label: "a reason against", stems: ["speed", "fast", "quick", "secre", "surprise", "emergen", "urgent", "delay"] },
          { label: "a rule with a limit", stems: ["60", "48", "days", "hours", "approv", "report", "limit", "notif"] },
        ],
        minWords: 50,
      },
    },
  ],
};
