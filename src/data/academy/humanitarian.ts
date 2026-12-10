import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const HUMANITARIAN: Course = {
  id: "crises-and-response",
  desk: "humanitarian",
  title: "Crises and Humanitarian Response",
  tagline: "Refugees, famine, the laws of war and how aid really works.",
  level: "Core",
  cover: "dove",
  lessons: [
    {
      id: "hum-refugees",
      title: "Refugees, Migrants and the Displaced",
      minutes: 8,
      hook: "Refugee, migrant, asylum seeker, internally displaced: the words sound similar but carry very different legal rights.",
      sections: [
        {
          heading: "Who is a refugee?",
          paras: [
            "The 1951 Refugee Convention, extended worldwide by a 1967 Protocol, defines a refugee as someone outside their country who has a well-founded fear of persecution because of race, religion, nationality, membership of a particular social group or political opinion. An asylum seeker is someone who has applied for protection and is waiting for a decision.",
            "The cornerstone of refugee law is non-refoulement: a country must not send someone back to a place where they face serious threats to their life or freedom.",
          ],
        },
        {
          heading: "The internally displaced",
          paras: [
            "People who flee but stay inside their own country are internally displaced persons (IDPs). They're not covered by the Refugee Convention because they haven't crossed a border, so their own government remains responsible for them, even when it's part of the problem. The 1998 UN Guiding Principles on Internal Displacement set standards, but they aren't a binding treaty.",
            "Worldwide, more people are internally displaced than are refugees. Sudan's war, which began in April 2023, has created one of the largest displacement crises in the world.",
          ],
        },
        {
          heading: "Who helps",
          paras: [
            "The UN refugee agency, UNHCR, protects refugees and supports host countries. Palestinian refugees are covered by a separate agency, UNRWA, created in 1949. Most refugees live not in rich countries but in neighbouring low- and middle-income countries, such as Turkey, Iran, Colombia, Uganda and Pakistan, which host some of the largest populations.",
          ],
        },
      ],
      caseStudy: {
        title: "Ukraine's temporary protection, 2022",
        paras: [
          "Within weeks of Russia's full-scale invasion in February 2022, millions of Ukrainians fled west. The EU activated its Temporary Protection Directive for the first time, giving Ukrainians the right to live, work and access services across the EU without individual asylum claims.",
          "The fast, generous response contrasted with Europe's treatment of many people fleeing Syria, Afghanistan or Africa, prompting debate about how politics, geography and identity shape refugee policy.",
        ],
      },
      keyTerms: [
        { term: "Refugee", meaning: "Someone outside their country with a well-founded fear of persecution, protected by the 1951 Convention." },
        { term: "Non-refoulement", meaning: "The rule that people must not be returned to a place where they face serious threats." },
        { term: "Internally displaced person", meaning: "Someone forced from home who remains inside their own country." },
        { term: "UNHCR", meaning: "The UN refugee agency, which protects refugees and supports host countries." },
      ],
      takeaways: ["Refugees cross borders; IDPs don't, and have fewer protections.", "Non-refoulement is the core of refugee law.", "Most refugees live in neighbouring, often poorer, countries."],
      questions: [
        q("recall", "What does non-refoulement mean?", ["Refugees must be resettled within a year", "People must not be returned to a place where they face serious threats", "Refugees can't work", "Borders must be closed"], 1, "It's the cornerstone of refugee protection."),
        q("recall", "Which agency serves Palestinian refugees?", ["UNHCR", "UNRWA", "WFP", "UNICEF"], 1, "UNRWA was created in 1949 specifically for Palestinian refugees."),
        q("inference", "A family flees fighting in their city to another region of the same country. What are they?", ["Refugees", "Internally displaced persons", "Asylum seekers abroad", "Economic migrants"], 1, "They haven't crossed an international border."),
        q("inference", "Why are IDPs often more vulnerable than refugees?", ["They have more legal rights", "Their own government, which may be causing the crisis, remains responsible for them", "They live in rich countries", "They have UN passports"], 1, "No convention gives them international protection status."),
        q("critical", "A politician says \"most refugees come to rich countries\". How would you check it?", ["Accept it", "Look at UNHCR data on where refugees are hosted", "Ask social media", "Count asylum headlines"], 1, "UNHCR data shows most are hosted in neighbouring low- and middle-income countries."),
      ],
      exercise: {
        prompt: "Pick a displacement story in the news. Identify whether people are refugees, asylum seekers or IDPs, which protections apply, and what host countries need.",
        concepts: [
          { label: "the right category", stems: ["refugee", "asylum", "internally displaced", "idp", "migrant"] },
          { label: "legal protection", stems: ["non-refoulement", "convention", "protect", "right", "law"] },
          { label: "host country needs", stems: ["host", "funding", "aid", "shelter", "neighbour", "support"] },
        ],
        minWords: 40,
      },
    },
    {
      id: "hum-famine",
      title: "Famine: How It's Measured and Why It Happens",
      minutes: 9,
      hook: "\"Famine\" is not a figure of speech. It's a technical declaration with strict thresholds, and it was confirmed in Sudan in 2024 and in Gaza in 2025.",
      sections: [
        {
          heading: "The IPC scale",
          paras: [
            "The Integrated Food Security Phase Classification (IPC), used by UN agencies and aid groups, rates food crises on 5 phases: Minimal, Stressed, Crisis, Emergency, and Catastrophe/Famine. Phase 5 Famine is declared for an area only when 3 thresholds are met:",
          ],
          bullets: [
            "At least 20% of households face an extreme lack of food",
            "At least 30% of children are acutely malnourished",
            "At least 2 people in every 10,000 die each day from starvation or malnutrition and disease",
          ],
        },
        {
          heading: "Famines are political",
          paras: [
            "The economist Amartya Sen showed that famines are rarely caused by a simple lack of food in a country. They happen when people lose the ability to obtain food, through lost income, soaring prices or blocked access. He also observed that functioning democracies with a free press have rarely suffered major famines, because governments face pressure to act.",
            "Today, most famines and near-famines are driven by conflict. Sieges, blocked aid, destroyed farms and markets, and displacement do the damage. Starving civilians as a method of warfare is prohibited under international humanitarian law.",
          ],
        },
        {
          heading: "Early warning",
          paras: ["Systems such as FEWS NET and IPC analyses aim to warn months ahead. The problem is rarely the lack of warning but the lack of access and funding to act on it."],
        },
        {
          heading: "Famine can be reversed",
          paras: [
            "A famine classification is not permanent. The IPC re-checks areas every few months, and when aid and commercial food reach people again, an area can move back down the scale. The reverse is also true: when access is cut, an area can slide from Emergency into Famine within weeks.",
            "Watch for the word \"projected\". IPC reports describe both the current situation and what is expected in the coming months, and the 2 are easy to confuse in headlines.",
          ],
        },
      ],
      caseStudy: {
        title: "Sudan and Gaza, 2024 to 2026",
        paras: [
          "In August 2024 the IPC's Famine Review Committee confirmed famine conditions in Zamzam camp near El Fasher in Sudan's Darfur region, where hundreds of thousands of displaced people had sheltered from the war between Sudan's army and the paramilitary Rapid Support Forces (RSF). By December 2024, experts said famine had spread to 5 areas in Darfur and South Kordofan.",
          "Sieges kept famine going. The RSF captured El Fasher in October 2025 after an 18-month siege, and UN-backed food monitors said the long sieges of Kadugli and Dilling in South Kordofan had also created famine conditions. By 2026 Sudan was described as the world's worst humanitarian crisis, with about 25 million people facing acute food shortages and 12 million displaced.",
          "In August 2025 the IPC confirmed famine in Gaza Governorate, affecting about half a million people. After the October 2025 ceasefire let more food in, its December 2025 analysis found no area of Gaza still in famine, though more than 100,000 people remained in catastrophic conditions. Israel rejected the IPC's findings and criticised its methods. In October 2026 the WFP said funding shortages were forcing it to cut aid to Gaza.",
          "Both cases fit Sen's insight: food existed in the wider world; access did not. Gaza also shows the other side of the scale: when access improved, the classification came down.",
        ],
      },
      keyTerms: [
        { term: "IPC", meaning: "The Integrated Food Security Phase Classification, a 5-phase scale for rating food crises." },
        { term: "Famine (IPC Phase 5)", meaning: "Declared when extreme food lack, child malnutrition and death rates all pass set thresholds." },
        { term: "Acute malnutrition", meaning: "Rapid weight loss or failure to gain weight, often measured in children under 5." },
        { term: "Starvation as a weapon", meaning: "Deliberately depriving civilians of food, prohibited under international humanitarian law." },
        { term: "Siege", meaning: "Surrounding a place to cut off supplies; in Sudan, sieges of El Fasher, Kadugli and Dilling helped cause famine." },
      ],
      takeaways: ["Famine is a technical declaration with 3 thresholds.", "Famines come from lost access to food, not just lack of food.", "Today's famines are mostly driven by conflict.", "A famine classification can be lifted when access returns, and reimposed when it is cut."],
      questions: [
        q("recall", "How many phases does the IPC scale have?", ["3", "5", "7", "10"], 1, "From Phase 1 Minimal to Phase 5 Catastrophe/Famine."),
        q("recall", "What did Amartya Sen observe about famines and democracies?", ["Democracies have more famines", "Functioning democracies with a free press have rarely suffered major famines", "Famines only happen in democracies", "There's no connection"], 1, "Accountability and a free press push governments to act."),
        q("inference", "An area has severe hunger, but deaths are below 2 per 10,000 a day. Can famine be declared?", ["Yes", "No, all 3 thresholds must be met", "Only by the UN Secretary-General", "Only if the government agrees"], 1, "All 3 thresholds are required for a Phase 5 Famine classification."),
        q("inference", "Food prices in a besieged city triple while warehouses outside are full. What does Sen's idea say about the cause?", ["A global food shortage", "Loss of access to food, not lack of food", "Bad weather only", "Overpopulation"], 1, "It's an entitlement and access failure."),
        q("critical", "A headline says \"famine is over\" in an area after the IPC stops classifying it as Phase 5. What is the most careful reading?", ["Nobody there is hungry any more", "Conditions improved below the famine thresholds, but many people may still face catastrophic hunger, and it could return if access is cut", "The IPC was wrong the first time", "Aid can now stop"], 1, "In Gaza in December 2025, no area was in famine, yet more than 100,000 people were still in catastrophic conditions."),
      ],
      exercise: {
        prompt: "Pick a hunger or humanitarian story. Explain what's driving food insecurity there and what would most improve access.",
        concepts: [
          { label: "drivers of hunger", stems: ["conflict", "siege", "price", "drought", "displace", "block"] },
          { label: "access", stems: ["access", "corridor", "convoy", "deliver", "reach", "aid"] },
          { label: "measurement or thresholds", stems: ["ipc", "famine", "phase", "malnutrition", "threshold", "declar"] },
        ],
        minWords: 40,
      },
    },
    {
      id: "hum-ihl",
      title: "The Laws of War",
      minutes: 9,
      hook: "Even war has rules. Every state has agreed to the Geneva Conventions. Here's what they actually require.",
      sections: [
        {
          heading: "2 separate questions",
          paras: [
            "International law asks 2 different questions about war. Jus ad bellum asks whether using force is lawful at all: the UN Charter bans the use of force except in self-defence or with Security Council authorisation. Jus in bello, also called international humanitarian law (IHL), asks how a war is fought, and applies equally to all sides whoever started it.",
            "The core of IHL is the 4 Geneva Conventions of 1949, accepted by every state, plus Additional Protocols from 1977.",
          ],
        },
        {
          heading: "The core principles",
          paras: ["Armed forces must apply these principles in every attack:"],
          bullets: [
            "Distinction: attacks may only be directed at military objectives, never at civilians",
            "Proportionality: expected civilian harm must not be excessive compared with the concrete military advantage expected",
            "Precaution: take all feasible steps to avoid or minimise civilian harm, such as warnings",
            "Humane treatment: prisoners and the wounded must be protected",
          ],
        },
        {
          heading: "The gravest crimes",
          paras: [
            "War crimes are serious violations of IHL, such as deliberately attacking civilians or torturing prisoners. Crimes against humanity are widespread or systematic attacks on civilians. Genocide, defined in the 1948 Genocide Convention, requires acts committed with intent to destroy, in whole or in part, a national, ethnic, racial or religious group. That specific intent makes genocide hard to prove.",
            "Courts apply these rules. The ICJ hears cases between states, such as South Africa's genocide case against Israel filed in December 2023. The ICC prosecutes individuals: it issued arrest warrants for Vladimir Putin in March 2023 and for Israel's Benjamin Netanyahu and former defence minister Yoav Gallant in November 2024.",
          ],
        },
      ],
      caseStudy: {
        title: "Proportionality in practice",
        paras: [
          "Suppose a commander targets a weapons depot inside a residential block. IHL doesn't automatically forbid it: the depot is a military objective. But the commander must weigh expected civilian deaths against the military advantage, choose methods and timing that reduce harm, and give warnings where feasible.",
          "That's why disputes about strikes often turn on facts that are hard to verify: was the target really military, what harm was expected, and what precautions were taken?",
        ],
      },
      keyTerms: [
        { term: "International humanitarian law", meaning: "The rules governing how wars are fought, binding on all sides." },
        { term: "Distinction", meaning: "The duty to direct attacks only at military objectives, never at civilians." },
        { term: "Proportionality (IHL)", meaning: "Civilian harm must not be excessive compared with the expected military advantage." },
        { term: "Genocide", meaning: "Acts committed with intent to destroy, in whole or in part, a national, ethnic, racial or religious group." },
      ],
      takeaways: ["Whether a war is legal and how it is fought are separate questions.", "Distinction, proportionality and precaution apply to every attack.", "Genocide requires proof of specific intent to destroy a group."],
      questions: [
        q("recall", "When were the 4 Geneva Conventions adopted?", ["1919", "1949", "1977", "1998"], 1, "1949, with Additional Protocols in 1977."),
        q("recall", "What does jus in bello govern?", ["Whether war is legal", "How war is fought", "Trade during war", "Elections after war"], 1, "Jus in bello is the law of conduct in war."),
        q("inference", "A country fighting in self-defence deliberately shells a civilian market. Is that lawful because its war is defensive?", ["Yes", "No, IHL applies to all sides regardless of who started the war", "Only if the UN agrees", "Only in the first month"], 1, "Jus in bello applies equally to all parties."),
        q("inference", "Why is genocide harder to prove than war crimes?", ["It requires a UN vote", "It requires proof of specific intent to destroy a group", "It only applies to wars between states", "It has no legal definition"], 1, "The intent requirement is demanding."),
        q("critical", "A report says a strike killed many civilians. What else do you need before judging whether it broke IHL?", ["Nothing more", "What the target was, the expected military advantage, and what precautions were taken", "Only the attacker's nationality", "Only the casualty number"], 1, "Proportionality and precaution depend on these facts."),
      ],
      exercise: {
        prompt: "Pick a conflict story involving civilian harm. Explain which IHL principles apply and what facts you'd need to judge whether the rules were broken.",
        concepts: [
          { label: "distinction", stems: ["distinction", "civilian", "military objective", "target"] },
          { label: "proportionality or precaution", stems: ["proportional", "precaution", "warning", "excessive", "advantage"] },
          { label: "facts needed", stems: ["evidence", "investigat", "verify", "fact", "need to know", "unclear"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "hum-aid",
      title: "How Humanitarian Aid Works",
      minutes: 7,
      hook: "Aid convoys don't just drive in. Access is negotiated with armed groups, line by line, checkpoint by checkpoint.",
      sections: [
        {
          heading: "The system",
          paras: [
            "When a crisis hits, the UN's Office for the Coordination of Humanitarian Affairs (OCHA) coordinates the response and launches funding appeals. Agencies take on sectors: the World Food Programme (WFP) for food, UNICEF for children, nutrition and water, UNHCR for refugees, the WHO for health. The International Committee of the Red Cross (ICRC) works independently and has a special mandate under the Geneva Conventions, including visiting detainees.",
            "Most aid is delivered by national staff and local organisations, often at great risk.",
          ],
        },
        {
          heading: "The principles",
          paras: ["Humanitarian action rests on 4 principles that make access possible:"],
          bullets: ["Humanity: relieve suffering wherever it's found", "Neutrality: take no sides in hostilities", "Impartiality: help based on need alone", "Independence: stay autonomous from political or military goals"],
        },
        {
          heading: "Money and access",
          paras: [
            "Humanitarian appeals are routinely underfunded, and cuts by major donors in 2025, especially the dismantling of USAID by the US, forced agencies to cut rations and programmes. Even when money exists, access is the bottleneck: armed groups may block convoys, demand fees or restrict movement. Agencies negotiate deconfliction, sharing locations so forces avoid hitting them, and humanitarian corridors for safe passage.",
          ],
        },
      ],
      caseStudy: {
        title: "Cross-border aid into Syria",
        paras: [
          "From 2014 the UN Security Council authorised aid to cross into rebel-held north-west Syria from Turkey without the Syrian government's consent. Russia, allied to Damascus, used its veto power to shrink the number of crossings from 4 to 1 over several years.",
          "After the February 2023 earthquake, aid through the last crossing was slow, and the government later opened extra crossings on its own terms. The case shows how humanitarian access becomes a bargaining chip in great-power politics.",
        ],
      },
      keyTerms: [
        { term: "OCHA", meaning: "The UN Office for the Coordination of Humanitarian Affairs, which coordinates crisis responses." },
        { term: "Humanitarian principles", meaning: "Humanity, neutrality, impartiality and independence: the basis of humanitarian access." },
        { term: "Humanitarian corridor", meaning: "An agreed safe route for aid or civilians through a conflict zone." },
        { term: "ICRC", meaning: "The International Committee of the Red Cross, a neutral organisation with a mandate under the Geneva Conventions." },
      ],
      takeaways: ["OCHA coordinates; agencies divide the work by sector.", "Neutrality and impartiality are what let aid workers through.", "Access and funding, not logistics, are the usual bottlenecks."],
      questions: [
        q("recall", "Which UN body coordinates humanitarian responses and appeals?", ["UNESCO", "OCHA", "IAEA", "WTO"], 1, "OCHA coordinates and runs appeals."),
        q("recall", "Which of these is one of the 4 humanitarian principles?", ["Profitability", "Impartiality", "Speed", "Secrecy"], 1, "Humanity, neutrality, impartiality, independence."),
        q("inference", "Why do aid agencies insist on neutrality even toward abusive armed groups?", ["They approve of them", "Neutrality lets them negotiate access to civilians on all sides", "It's cheaper", "Because donors require them to take sides"], 1, "Being seen as taking sides can cost access and endanger staff."),
        q("inference", "An appeal is 30% funded. What usually happens?", ["Aid continues as planned", "Agencies cut rations or programmes and prioritise the most vulnerable", "The crisis ends", "The UN prints money"], 1, "Underfunding forces painful cuts."),
        q("critical", "A government says it allows \"unrestricted aid\", but convoys report long waits at checkpoints. How should you weigh the claims?", ["Trust the government", "Treat the government claim as contested; look for independent data on convoy movements and access incidents", "Assume aid workers are lying", "Ignore both"], 1, "Independent data like OCHA access reports helps settle disputed claims."),
      ],
      exercise: {
        prompt: "Pick a humanitarian crisis in the news. Explain what is blocking aid (funding, access, insecurity) and which actor could most change that.",
        concepts: [
          { label: "a barrier to aid", stems: ["access", "fund", "block", "insecur", "checkpoint", "siege"] },
          { label: "humanitarian actors", stems: ["un ", "ocha", "wfp", "unicef", "red cross", "icrc", "agenc", "ngo"] },
          { label: "who could change it", stems: ["pressure", "negotiat", "donor", "government", "ceasefire", "corridor", "allow"] },
        ],
        minWords: 40,
      },
    },
  ],
};
