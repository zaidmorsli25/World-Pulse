import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

export const DIPLOMACY: Course = {
  id: "how-diplomacy-works",
  desk: "diplomacy",
  title: "How Diplomacy Works",
  tagline: "The UN, when force is legal, summits, treaties and the clubs states join.",
  level: "Foundations",
  cover: "laurel",
  lessons: [
    {
      id: "dip-un",
      title: "Inside the United Nations",
      minutes: 8,
      hook: "193 countries, 1 vote each, and 5 countries that can block almost anything. Here's how the UN really works.",
      sections: [
        {
          heading: "The main organs",
          paras: [
            "The UN Charter was signed in San Francisco in June 1945 and entered into force on 24 October 1945. Today the UN has 193 member states. Its General Assembly gives every member 1 vote; its resolutions are mostly recommendations, but they carry political weight and set agendas.",
            "The Security Council is where binding power sits. It has 15 members: 5 permanent members (the US, Russia, China, the UK and France), known as the P5, and 10 elected members serving 2-year terms. Decisions need 9 votes and no veto from any of the P5.",
          ],
          bullets: ["General Assembly: all 193 members, 1 vote each", "Security Council: 15 members, P5 hold vetoes", "Secretariat: the staff, led by the Secretary-General", "International Court of Justice: settles disputes between states"],
        },
        {
          heading: "Chapter VII and the veto",
          paras: [
            "Under Chapter VII of the Charter, the Security Council can make decisions binding on every member, including sanctions and authorising force. That power is why the veto matters so much: a P5 member can shield itself or its allies from action. Russia has vetoed resolutions on Syria and Ukraine; the US has vetoed many on Israel and the Palestinians.",
            "When the Council is deadlocked, the General Assembly can meet in an emergency special session under the 1950 \"Uniting for Peace\" resolution and recommend action, though it cannot bind members.",
          ],
        },
        {
          heading: "2 courts, often confused",
          paras: [
            "The International Court of Justice (ICJ) in The Hague is the UN's court and settles disputes between states, such as border cases. The International Criminal Court (ICC), also in The Hague, is separate from the UN: it was created by the Rome Statute and tries individuals for genocide, war crimes and crimes against humanity. The US, Russia, China and India are not members of the ICC.",
          ],
        },
      ],
      caseStudy: {
        title: "Ukraine at the UN, 2022",
        paras: [
          "On 25 February 2022, the day after Russia's full-scale invasion of Ukraine, Russia vetoed a Security Council resolution condemning it. The Council then used a procedural vote, which can't be vetoed, to send the issue to the General Assembly.",
          "On 2 March 2022 the Assembly voted 141 to 5, with 35 abstentions, to demand Russia withdraw. The resolution wasn't binding, but it showed Russia's isolation, and the abstentions, including China and India, showed the limits of that isolation.",
        ],
      },
      keyTerms: [
        { term: "P5", meaning: "The 5 permanent members of the UN Security Council with veto power: the US, Russia, China, the UK and France." },
        { term: "Chapter VII", meaning: "The part of the UN Charter that lets the Security Council make binding decisions, including sanctions and use of force." },
        { term: "ICJ", meaning: "The International Court of Justice, the UN's court for disputes between states." },
        { term: "ICC", meaning: "The International Criminal Court, which tries individuals for genocide, war crimes and crimes against humanity." },
      ],
      takeaways: ["The General Assembly speaks; the Security Council can bind.", "Any P5 veto blocks Council action.", "The ICJ judges states; the ICC prosecutes individuals."],
      questions: [
        q("recall", "How many members does the UN Security Council have?", ["5", "10", "15", "193"], 2, "5 permanent plus 10 elected members make 15."),
        q("recall", "What does the International Criminal Court do?", ["Settles border and treaty disputes between states that accept its rulings", "Prosecutes individuals for the gravest international crimes", "Approves new UN members", "Sets trade rules"], 1, "The ICC tries individuals; the ICJ handles disputes between states."),
        q("inference", "A resolution gets 13 votes in favour, 1 against from France, and 1 abstention. Does it pass?", ["Yes, because 13 votes is well above the 9 needed to pass", "No, France is a permanent member so its no vote is a veto", "Only if the General Assembly agrees", "Yes, abstentions don't count"], 1, "A no vote from any P5 member is a veto, whatever the count."),
        q("inference", "Why was the 2022 General Assembly vote on Ukraine significant despite being non-binding?", ["It authorised military force", "It showed the scale of international opposition, and its limits", "It expelled Russia", "It created a new court"], 1, "Its value was political: 141 votes, but notable abstentions."),
        q("critical", "A country says it will ask the ICC to prosecute a rival government for invading it. What's the key thing to check?", ["Whether the ICC can judge states", "Whether the ICC has jurisdiction, for example because the crimes happened on a member state's territory or the Security Council referred them", "Whether the ICJ approves", "Nothing: the ICC can judge anyone"], 1, "The ICC tries individuals and needs jurisdiction, through membership, acceptance or a Security Council referral."),
      ],
      exercise: {
        prompt: "Pick a crisis in the news. Explain what the UN Security Council could do about it, and why it may or may not act.",
        concepts: [
          { label: "Security Council powers", stems: ["security council", "sanction", "chapter vii", "resolution", "binding", "peacekeep"] },
          { label: "the veto or P5 interests", stems: ["veto", "p5", "permanent member", "russia", "china", "united states"] },
          { label: "alternatives (General Assembly, courts)", stems: ["general assembly", "court", "icj", "icc", "uniting for peace", "mediat"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "dip-un-leader",
      timely: "2026-12-22",
      title: "Who Picks the UN's Leader?",
      minutes: 8,
      hook: "António Guterres leaves the UN's top job on 31 December 2026, and after 11 rounds of voting there is still no permanent replacement. Here is how 5 countries can hold up the choice for 193.",
      sections: [
        {
          heading: "The job",
          paras: [
            "The Secretary-General runs the UN's staff and speaks for the organisation. The UN Charter calls the holder its \"chief administrative officer\", but the role is also political: mediating in wars, warning about crises and pushing countries to act.",
            "The power is mostly persuasion. A Secretary-General has no army and cannot force a country to do anything. A term lasts 5 years and can be renewed, and by custom nobody serves more than 2.",
          ],
        },
        {
          heading: "How the choice is made",
          paras: [
            "The Charter gives the choice to 2 bodies. The Security Council recommends 1 name, and the General Assembly, where all 193 members sit, appoints that person. In practice the Council decides.",
            "Council members hold secret straw polls. For each candidate they mark \"encourage\", \"discourage\" or \"no opinion\". To win, a candidate needs at least 9 of the 15 votes and no veto from the 5 permanent members (P5): China, France, Russia, the UK and the US.",
            "Informal rules matter too. Many countries expect the job to rotate between regions, and Latin American states say it is their turn. No woman has ever been chosen for the post.",
          ],
        },
        {
          heading: "The deadlock of 2026",
          paras: [
            "The front-runner, Rebeca Grynspan of Costa Rica, has the most support but is opposed by the US and Russia. Lana Nusseibeh of the United Arab Emirates is blocked by the UK and is short of 9 votes. Some groups protest against her because she denies UN experts' findings that her country arms a paramilitary force in Sudan's war.",
            "On 21 December 2026 the Council recommended a stopgap: Catherine Pollard of Guyana, who joined the UN in 1989 and runs its management department. The General Assembly appointed her on 23 December. She serves as caretaker from 1 January to 28 February 2027. She has the full powers of the office but is not expected to launch big projects, and she will not be considered for the permanent job.",
          ],
        },
      ],
      caseStudy: {
        title: "1996: 14 votes to 1",
        paras: [
          "In 1996 Boutros Boutros-Ghali of Egypt wanted a second term. In the Security Council 14 of the 15 members voted for him. The US, which had clashed with him over peacekeeping and UN reform, voted against. As a permanent member its vote was a veto, and he was out.",
          "African countries still wanted an African to serve the region's second term, and the Council settled on Kofi Annan of Ghana, a career UN official. The episode shows the pattern: the winner is often not the most popular candidate but the one that none of the 5 powers strongly objects to.",
          "The last leadership gap was in 1961, when Dag Hammarskjöld died in a plane crash in Africa. The Cold War rivals took weeks to agree on U Thant of Burma as acting leader.",
        ],
      },
      keyTerms: [
        { term: "Secretary-General", meaning: "The head of the UN's staff and its most visible diplomat, appointed for 5 years at a time." },
        { term: "Straw poll", meaning: "An unofficial vote that shows how much support each candidate has before a formal decision." },
        { term: "Veto", meaning: "The power of each of the 5 permanent Security Council members to block a decision alone." },
        { term: "Caretaker", meaning: "Someone who runs an office for a short time until a permanent leader is chosen." },
        { term: "Regional rotation", meaning: "The informal idea that top UN jobs should move between parts of the world." },
      ],
      takeaways: [
        "The General Assembly appoints the Secretary-General, but only after the Security Council agrees on a name.",
        "Any of the 5 permanent members can block a candidate, so the least objectionable person often beats the most popular.",
        "A caretaker keeps the UN running but has little political weight to start anything new.",
      ],
      questions: [
        q("recall", "What does a candidate need to win the Security Council's backing?", ["A simple majority of all 193 UN members", "At least 9 votes and no veto from a permanent member", "All 15 votes", "At least 8 votes, including those of all the permanent members and the host country"], 1, "The Council has 15 members. 9 must be in favour and none of the 5 permanent members may block the candidate."),
        q("recall", "What was the Security Council's stopgap in December 2026?", ["Asking António Guterres to stay on for a third term of 2 years", "Recommending Catherine Pollard as caretaker for 2 months", "Leaving the post empty", "Letting the General Assembly pick alone"], 1, "The Council recommended Pollard, and the General Assembly then appointed her, from 1 January to 28 February 2027."),
        q("inference", "Rebeca Grynspan has the most support. Why isn't that enough?", ["She has no diplomatic experience", "2 permanent members, the US and Russia, oppose her, and either could block her alone", "Costa Rica is not a UN member", "The General Assembly rejected her"], 1, "Broad support cannot overcome a veto. She must change the minds of both governments, or they must drop their objection."),
        q("inference", "What kind of candidate does this system tend to favour?", ["The loudest critic of the great powers", "Someone none of the 5 permanent members strongly objects to", "The leader of the largest country", "The youngest candidate"], 1, "Since each of the 5 can say no, a cautious compromise figure often survives longest."),
        q("critical", "A headline says \"The world has elected a new UN chief\". Based on how the process works, what is misleading?", ["Nothing: people around the world vote", "The key choice is made by 15 governments in private, and 5 of them can block it", "Every one of the 193 members had an equal vote, but the headline leaves out how each country voted", "The job is only ceremonial, so there is no choice"], 1, "All 193 members formally appoint the winner, but they are handed a single name agreed in the Security Council."),
      ],
      exercise: {
        prompt: "Should the General Assembly, rather than the Security Council, have the main say over who leads the UN? Give 1 argument for keeping the veto and 1 against, then say what you would change.",
        concepts: [
          { label: "why great-power agreement helps", stems: ["great power", "p5", "permanent", "cooperat", "support", "agree", "work with"] },
          { label: "the problem with the veto", stems: ["veto", "block", "deadlock", "unfair", "democra", "secret", "transparen"] },
          { label: "a change", stems: ["general assembly", "vote", "majority", "reform", "deadline", "public", "rotat", "limit"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "dip-use-of-force",
      timely: "2026-12-30",
      title: "When Is It Legal to Use Force?",
      minutes: 9,
      hook: "On 29 December 2026 the UN Security Council met about the US strike on Havana. The UN's leader said it broke international law. The US ambassador said President Trump was \"damn right\" to order it. What does the law say, and who gets to decide?",
      sections: [
        {
          heading: "The rule: no force, with 2 exceptions",
          paras: [
            "For most of history a ruler could start a war as a normal tool of politics. After World War 2 the UN Charter changed that. Article 2(4) says members must not threaten or use force against another country's territory or independence.",
            "The Charter names 2 exceptions:",
          ],
          bullets: [
            "Self-defence: under Article 51 a country may defend itself, or help an ally, \"if an armed attack occurs\". It must report what it does to the Security Council straight away",
            "Security Council approval: the Council can allow force to restore peace, as it did in 1990 after Iraq invaded Kuwait",
          ],
        },
        {
          heading: "Can you strike first?",
          paras: [
            "This is where most arguments start. What if an attack has not happened yet, but looks certain? Lawyers often go back to 1837, when British forces crossed from Canada into the US and burned the Caroline, a steamboat that was supplying rebels. US Secretary of State Daniel Webster answered that striking first is justified only when the need is \"instant, overwhelming\", with no other choice and \"no moment for deliberation\".",
            "Many lawyers still use that test. It allows a strike against a threat that is imminent, meaning about to happen. Others say the Charter allows no first strike at all. Very few accept a preventive strike, which is aimed at a danger that might grow later.",
            "Even lawful self-defence has limits. The force must be necessary, because nothing else would work, and proportionate, meaning no more than is needed to stop the threat.",
          ],
        },
        {
          heading: "Who decides?",
          paras: [
            "No world police force can arrest a country. The Security Council can condemn or approve the use of force, but each of its 5 permanent members can veto a resolution, including 1 about its own actions. The International Court of Justice in The Hague can rule between countries, but usually only if both accept its power.",
            "In 1986 that court ruled that the US had broken international law by supporting armed rebels in Nicaragua and laying mines in its harbours. The US rejected the ruling, then vetoed a Security Council resolution that called on it to comply.",
            "So does the law matter? Governments behave as if it does: almost every one that uses force claims a legal reason. A weak reason costs allies, trust and support at home, and it gives rivals an argument to use later.",
          ],
        },
      ],
      caseStudy: {
        title: "Havana, December 2026",
        paras: [
          "Trump said the shipyard was used to build drones and missiles that threatened the US. At the UN, US ambassador Mike Waltz said the drones could reach Florida and shipping lanes. The BBC reported that he offered no new evidence. Trump said not everything the US knows had been made public, and that America would \"never seek permission to defend itself\". Cuba says it has no weapons meant to attack the US and calls the strike unprovoked.",
          "Now apply the test. The US did not say that Cuba had attacked it, so the question is whether an attack was imminent. Democrats who were briefed said they saw no evidence of that. UN Secretary-General António Guterres and France said the strike broke international law. Germany said it did not have enough information to call it lawful. The UK said it had seen no evidence to justify it and could not support it, but did not use the word \"illegal\". Colombia and Argentina backed the strike.",
          "Russia and China condemned it too. Ukraine's president called Russia's criticism cynical, because Russia is still carrying out its own invasion of Ukraine. A country can be right about the law and break it at the same time, so judge the argument and the speaker separately.",
        ],
      },
      keyTerms: [
        { term: "UN Charter", meaning: "The 1945 treaty that created the UN. It bans the use of force between countries, with 2 exceptions." },
        { term: "Article 51", meaning: "The part of the Charter that protects a country's right to defend itself if it is attacked." },
        { term: "Imminent threat", meaning: "An attack that is about to happen, with no time for any other answer." },
        { term: "Preventive strike", meaning: "An attack on a danger that might grow in the future. Few lawyers accept it as self-defence." },
        { term: "Proportionate", meaning: "No more force than is needed to stop the threat." },
      ],
      takeaways: [
        "The UN Charter bans force except in self-defence or with Security Council approval.",
        "The hardest cases are first strikes. Ask how close the attack was, and what evidence has been shown.",
        "No court or police can force a great power to obey, but breaking the rules still costs trust and allies.",
      ],
      questions: [
        q("recall", "Which 2 exceptions does the UN Charter make to its ban on using force?", ["Self-defence, and approval by the Security Council", "Protecting trade routes, and punishing a government that breaks a treaty", "A vote in the General Assembly, and a request from an ally's parliament", "Civil wars, and border disputes"], 0, "Article 51 protects self-defence, and the Security Council can allow force to restore peace."),
        q("recall", "What did the 1837 Caroline case give international law?", ["A ban on burning ships in a foreign harbour during peacetime", "The right of every country to patrol rivers along its border", "A test for striking first: the need must be instant, with no other choice", "The veto in the Security Council"], 2, "Daniel Webster's words, \"instant, overwhelming\" and \"no moment for deliberation\", are still used to judge whether a threat was imminent."),
        q("inference", "A country bombs a factory because its neighbour might build dangerous weapons there in 5 years. How would most lawyers see this?", ["As lawful, because every country may remove a future danger before it grows too strong", "As a preventive strike, which few accept as self-defence", "As lawful, if the factory is destroyed at night and nobody is hurt in the attack", "As a matter for the neighbour's courts"], 1, "A danger 5 years away is not imminent, so there is time for other answers such as talks, inspections or the Security Council."),
        q("inference", "Why was the Security Council unlikely to pass a resolution against the US strike on Cuba?", ["Cuba is not a member of the UN, so the Council cannot discuss an attack on its territory", "The Council may only discuss wars that have lasted for more than 60 days", "The US can veto it", "No other member of the Council had criticised the strike"], 2, "Each of the 5 permanent members can block a resolution alone, even 1 about its own actions."),
        q("critical", "Russia says the US strike on Cuba breaks international law. What is the most careful reaction?", ["Reject the claim, because Russia has invaded Ukraine and so nothing it says about law can be true", "Accept the claim, because Russia is a permanent member of the Security Council and knows the law", "Ignore the law, since powerful countries never pay a price", "Judge the legal argument on its own, and also note Russia's motives and record"], 3, "A biased speaker can still make a correct argument. Check it against the Charter and the evidence, then report who is saying it and why."),
      ],
      exercise: {
        prompt: "A government says it bombed a neighbour's base \"in self-defence\". You advise a country that must decide whether to support it. Name the rule you would apply, 2 pieces of evidence you would ask for, and what you would say in public.",
        concepts: [
          { label: "the rule", stems: ["charter", "article 51", "self-defence", "self-defense", "self defence", "self defense", "security council", "imminent"] },
          { label: "evidence to ask for", stems: ["evidence", "intelligence", "proof", "satellite", "photo", "attack plan", "about to", "independent"] },
          { label: "a public position", stems: ["support", "condemn", "concern", "restraint", "calm", "de-escalat", "talks", "statement", "say"] },
        ],
        minWords: 50,
      },
    },
    {
      id: "dip-sovereignty",
      title: "Sovereignty, Recognition and the Law of the Sea",
      minutes: 8,
      hook: "Taiwan has a government, an army, a currency and elections. So why do only about a dozen countries recognise it?",
      sections: [
        {
          heading: "What makes a state",
          paras: [
            "Modern sovereignty is often traced to the Peace of Westphalia in 1648, which helped establish the idea that rulers control their own territory without outside interference. The 1933 Montevideo Convention lists 4 criteria for statehood: a permanent population, a defined territory, a government, and the capacity to enter into relations with other states.",
            "In practice recognition by other states matters enormously. Some scholars say a state exists once it meets the criteria (the declaratory view); others say it exists only when others recognise it (the constitutive view). Real cases sit uncomfortably between the two.",
          ],
        },
        {
          heading: "Hard cases",
          paras: [
            "Taiwan meets most practical tests of statehood, but most governments, including the US, formally recognise the People's Republic of China, which claims Taiwan, and keep unofficial ties with Taipei. Kosovo declared independence from Serbia in 2008 and is recognised by many but not all states; Serbia, Russia and China do not recognise it. Palestine has been a UN non-member observer state since 2012 and is recognised by a large majority of UN members; the UK, Canada, Australia and France were among those that recognised it in September 2025.",
          ],
        },
        {
          heading: "The law of the sea",
          paras: [
            "The 1982 UN Convention on the Law of the Sea (UNCLOS) divides the oceans. A coastal state's territorial sea extends 12 nautical miles from its coast, where it is sovereign but must allow ships \"innocent passage\". Out to 200 nautical miles lies its exclusive economic zone (EEZ), where it controls fishing, oil and gas, but other ships and aircraft can pass freely. Ships also have a right of transit passage through straits used for international navigation.",
            "The US follows most of UNCLOS as customary law but has never ratified it. Freedom of navigation operations, where navies sail through waters others claim, are how the US and others contest excessive claims.",
          ],
          bullets: ["Territorial sea: 12 nautical miles", "Contiguous zone: 24 nautical miles", "Exclusive economic zone: 200 nautical miles"],
        },
      ],
      caseStudy: {
        title: "Why recognition matters for money and seats",
        paras: [
          "Recognition decides who can join the UN, sign treaties, borrow from the IMF, compete in some sports bodies and use diplomatic immunity. Taiwan competes at the Olympics as \"Chinese Taipei\". Kosovo joined the IMF and World Bank in 2009 but not the UN, where Russia and China could block it in the Security Council.",
        ],
      },
      keyTerms: [
        { term: "Montevideo criteria", meaning: "4 tests of statehood: permanent population, defined territory, government, capacity for foreign relations." },
        { term: "Recognition", meaning: "A government's formal acceptance that an entity is a state or that a government represents it." },
        { term: "Exclusive economic zone", meaning: "Sea area up to 200 nautical miles from the coast where a state controls fishing and seabed resources." },
        { term: "Innocent passage", meaning: "The right of foreign ships to pass through a state's territorial sea without threatening it." },
      ],
      takeaways: ["Statehood has legal criteria, but recognition decides access to the system.", "Taiwan, Kosovo and Palestine are the classic hard cases.", "UNCLOS sets 12-mile territorial seas and 200-mile EEZs."],
      questions: [
        q("recall", "How far does a territorial sea extend under UNCLOS?", ["3 nautical miles", "12 nautical miles", "200 nautical miles", "Halfway to the next country"], 1, "12 nautical miles; the EEZ extends to 200."),
        q("recall", "Which is one of the Montevideo criteria for statehood?", ["UN membership", "A defined territory", "A nuclear arsenal", "Recognition by the US"], 1, "The 4 criteria are population, territory, government and capacity for foreign relations."),
        q("inference", "A foreign warship sails 50 nautical miles off a country's coast without permission. Under UNCLOS, is that allowed?", ["No, it's in the territorial sea", "Yes, it's in the EEZ, where navigation is free", "Only with UN approval", "Only for merchant ships"], 1, "50 miles is beyond the 12-mile territorial sea, inside the EEZ where freedom of navigation applies."),
        q("inference", "Why can't Kosovo join the UN despite recognition by many states?", ["It has no government", "Admission needs a Security Council recommendation, which Russia or China could veto", "It hasn't applied to the IMF", "UN membership requires 200 recognitions"], 1, "New members need a Council recommendation, where a P5 veto applies."),
        q("critical", "A country builds an artificial island and claims a 12-mile territorial sea around it. Why do other states reject this?", ["Islands never generate any zones", "Under UNCLOS, artificial islands don't generate a territorial sea", "Only the UN can build islands", "It's further than 200 miles out"], 1, "UNCLOS gives artificial islands at most a 500-metre safety zone, not a territorial sea."),
      ],
      exercise: {
        prompt: "Pick a territorial or recognition dispute in the news. Explain the legal question at its heart and why power, not only law, shapes the outcome.",
        concepts: [
          { label: "a legal concept (sovereignty, recognition, UNCLOS)", stems: ["sovereign", "recogni", "unclos", "territorial", "eez", "law"] },
          { label: "power or politics", stems: ["power", "veto", "military", "pressure", "politic", "interest"] },
          { label: "a specific actor", stems: ["china", "taiwan", "kosovo", "serbia", "palestin", "israel", "philippin", "russia", "ukraine"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "dip-summits",
      title: "Summits, Sherpas and the Language of Diplomacy",
      minutes: 7,
      hook: "\"A frank and candid exchange of views.\" Translation: they argued. Learn to read diplomatic code.",
      sections: [
        {
          heading: "The clubs: G7 and G20",
          paras: [
            "The G7 groups 7 large advanced democracies: the US, Japan, Germany, the UK, France, Italy and Canada, with the EU also attending. It was the G8 until Russia was suspended in 2014 over its annexation of Crimea.",
            "The G20 brings together 19 countries plus the European Union and, since 2023, the African Union, covering most of the world's economy. It includes China, India, Brazil, Saudi Arabia, Russia and others, so agreement is harder, but its reach is wider.",
          ],
        },
        {
          heading: "How summits are built",
          paras: [
            "Leaders meet for a day or two, but the work happens months before. Each leader has a personal representative, called a sherpa (after the Himalayan guides), who negotiates the final communiqué line by line. Leaders usually only settle the last few disputed sentences.",
            "That's why a summit with no joint communiqué is news: it means the sherpas couldn't bridge the gaps, and the host may issue a weaker chair's summary instead.",
          ],
        },
        {
          heading: "Reading diplomatic code",
          paras: ["Diplomats choose words carefully so they can signal without burning bridges. A few common translations:"],
          bullets: [
            "\"Frank and candid\" or \"full exchange of views\": serious disagreement",
            "\"Constructive\": some progress, nothing final",
            "\"We take note of\": we don't agree but won't fight over it",
            "\"Deep concern\" then \"condemn\": rising levels of criticism",
            "A meeting cut short or a missing joint press conference: things went badly",
          ],
        },
      ],
      caseStudy: {
        title: "Reading 2 readouts of the same call",
        paras: [
          "After a leaders' phone call, each government usually publishes its own readout. They often differ. One side may stress trade and cooperation; the other may lead with a warning about a red line. Comparing readouts tells you what each side wants its own public and the other side to hear.",
          "Analysts look at what's included, what's left out, and the order of topics. If one side mentions a contentious issue first and the other doesn't mention it at all, that gap is the story.",
        ],
      },
      keyTerms: [
        { term: "Sherpa", meaning: "A leader's personal representative who negotiates summit outcomes in advance." },
        { term: "Communiqué", meaning: "The joint statement agreed by all participants at the end of a summit." },
        { term: "Readout", meaning: "A government's own summary of a meeting or call, written for its audience." },
        { term: "G20", meaning: "19 major economies plus the EU and African Union, the main forum for global economic cooperation." },
      ],
      takeaways: ["Summits are pre-negotiated by sherpas; leaders settle the last lines.", "No joint communiqué is itself a signal of division.", "Compare each side's readout: the gaps are the story."],
      questions: [
        q("recall", "Why was the G8 renamed back to the G7?", ["Japan left", "Russia was suspended in 2014 over Crimea", "China joined", "The EU replaced Italy"], 1, "Russia's suspension after annexing Crimea ended the G8 format."),
        q("recall", "What does a sherpa do in diplomacy?", ["Provides security", "Negotiates summit outcomes in advance for a leader", "Translates the leaders' speeches and checks the final text", "Organises the venue"], 1, "Sherpas negotiate the communiqué before leaders arrive."),
        q("inference", "A readout says talks were \"frank and candid\". What most likely happened?", ["They trusted each other and agreed on nearly everything", "They had serious disagreements", "The meeting was cancelled", "They signed a treaty"], 1, "It's diplomatic code for disagreement."),
        q("inference", "Why is a G20 communiqué harder to agree than a G7 one?", ["The G20 meets less often", "It includes countries with very different interests, such as China, Russia and the US", "G20 leaders don't have sherpas", "G20 statements must be unanimous while G7 ones don't"], 1, "Broader membership means sharper divisions to bridge."),
        q("critical", "After a summit, Country A's readout highlights cooperation on climate; Country B's leads with a warning about Taiwan and doesn't mention climate. What should you conclude?", ["The summit went perfectly", "Each side is stressing its own priorities; the divergence shows where the real tension lies", "Country B's readout must be false, because 2 accounts of the same meeting should always list the same topics", "Climate was agreed in secret"], 1, "Differences in readouts reveal priorities and friction points."),
      ],
      exercise: {
        prompt: "Find a recent summit or leaders' meeting in the news. What did each side most want to signal, and what do the words or gaps in the statements tell you?",
        concepts: [
          { label: "signals or messaging", stems: ["signal", "messag", "stress", "emphasi", "highlight", "word"] },
          { label: "communiqué, statement or readout", stems: ["communiqu", "statement", "readout", "declaration", "joint"] },
          { label: "disagreement or gaps", stems: ["disagree", "gap", "omit", "left out", "absent", "tension", "division", "missing"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "dip-g20-miami",
      timely: "2026-12-16",
      title: "The G20 in Miami: One Summit, Many Rifts",
      minutes: 8,
      hook: "20 of the world's biggest economies met at a Florida golf resort in December 2026. The final statement never mentioned the war that dominated the talks.",
      sections: [
        {
          heading: "What the G20 is for",
          paras: [
            "The G20 began in 1999 as a meeting of finance ministers and central bankers after the Asian financial crisis. During the 2008 global financial crisis it was raised to a summit of leaders, and it became the main place where large rich and emerging economies coordinate on growth, debt, trade and financial rules.",
            "There is no permanent headquarters or staff. The presidency rotates each year, and the host country sets the agenda, picks guest countries and runs the summit. That gives the host real power over what gets discussed and how the meeting looks.",
          ],
        },
        {
          heading: "The 2026 summit",
          paras: [
            "The US held the presidency in 2026, and President Trump hosted the summit at his own golf resort in Doral, near Miami, with a dinner at his Mar-a-Lago residence. Leaders of the member economies and 16 guest countries discussed trade, energy and artificial intelligence.",
            "Russia's President Putin did not attend, but he addressed the leaders by video, called for sanctions on Russia to be lifted and said the war in Ukraine was \"not an invasion\". Russia had largely been kept away from such gatherings since its 2022 invasion, and Putin has not attended a G20 summit in person since 2019. Ukraine's President Zelensky was not invited.",
            "The leaders of the UK, France, Germany and Canada answered that Russia started the war and Putin alone could end it. Trump called himself a neutral party, said it \"takes two to tango\" and that he believed Putin wanted a deal more than Zelensky did. The final G20 declaration left Ukraine out entirely, which France's President Macron said he regretted.",
          ],
        },
        {
          heading: "Deals on the sidelines",
          paras: [
            "Much of a summit's business happens in side meetings. In Miami the US signed interim trade agreements with India and Vietnam. The India deal aims to lift trade between the 2 countries to $500 billion a year by 2030, while India kept protections for farm products such as dairy and corn. Vietnam agreed to cut tariffs on most US goods and to buy US farm products and Boeing planes.",
            "Trump and China's President Xi Jinping also met for the 4th time in 2026. Their main open issue was a trade truce due to expire on 10 January 2027, alongside disputes over chip export rules, critical minerals and Taiwan. On 23 December the 2 countries extended the truce to 10 July 2027. The UK takes over the G20 presidency next and will host the 2027 summit in Manchester.",
          ],
        },
      ],
      caseStudy: {
        title: "When a summit statement goes quiet",
        paras: [
          "G20 declarations are agreed by consensus, so every member, including Russia, can block wording it dislikes. In 2022 and 2023 hosts in Indonesia and India spent days finding compromise language on Ukraine. In 2026 the declaration left the war out.",
          "For an analyst, the silence is information. It shows the members could not, or chose not to, agree on any words about the war, and it explains why European leaders voiced their criticism separately, in their own speeches and statements.",
        ],
      },
      keyTerms: [
        { term: "G20 presidency", meaning: "The 1-year role of hosting the G20, which lets a country set the agenda and invite guests." },
        { term: "Consensus", meaning: "A decision rule where a text is adopted only if no member objects, giving each member a practical veto." },
        { term: "Sidelines", meaning: "Meetings between leaders held next to the main summit, where many bilateral deals are done." },
        { term: "Trade truce", meaning: "A temporary pause in raising tariffs while 2 countries keep negotiating." },
      ],
      takeaways: [
        "The G20 rotates its presidency, and the host shapes the agenda, the guest list and the tone.",
        "The 2026 Miami summit exposed a split between the US and European allies over Russia and Ukraine.",
        "What a declaration leaves out can matter as much as what it says.",
      ],
      questions: [
        q("recall", "Why did the G20 first become a summit of leaders rather than finance ministers?", ["The 2008 global financial crisis", "The end of the Cold War in 1991", "Russia's suspension from the G8 in 2014", "The founding of the UN in 1945"], 0, "The G20 started in 1999 for finance ministers and was raised to leaders' level during the 2008 financial crisis."),
        q("recall", "What did the final declaration of the 2026 G20 summit say about the war in Ukraine?", ["It condemned Russia's invasion", "It called for a ceasefire within 30 days", "It praised Ukraine's peace plan", "It did not mention Ukraine at all"], 3, "The declaration left Ukraine out, which Macron said he regretted."),
        q("inference", "Why could Russia shape a G20 declaration even though Putin only appeared by video?", ["Russia holds the G20 presidency", "Declarations need consensus, so any member can block wording it rejects", "Video speeches count double", "Russia funds the G20's staff"], 1, "Because texts are agreed by consensus, every member, Russia included, has a practical veto over the wording."),
        q("inference", "Which power of the host country does the 2026 summit show most clearly?", ["Writing other countries' laws", "Choosing the venue, the guests and the tone of the meeting", "Removing members from the G20", "Setting tariffs for all members"], 1, "The host picked its own resort, left Zelensky out and chose a deal-making tone; it cannot change members' laws or tariffs."),
        q("critical", "A headline says \"G20 united after Miami summit\" because a declaration was agreed. What is the most careful reading?", ["Agree: a declaration means full agreement", "Check what the declaration left out and what leaders said separately", "Assume the declaration is fake", "Ignore the summit because Putin was not there in person"], 1, "A consensus text can hide deep divisions; leaving Ukraine out and the separate European criticism show the split."),
      ],
      exercise: {
        prompt: "You brief a European foreign minister after the Miami summit. Explain what the missing Ukraine wording means, and name 1 thing from the summit you would watch in early 2027.",
        concepts: [
          { label: "the missing wording or consensus", stems: ["consensus", "omit", "left out", "silen", "missing", "wording", "declaration"] },
          { label: "the US and Europe split", stems: ["split", "divi", "europ", "ally", "allies", "rift", "neutral"] },
          { label: "something to watch", stems: ["truce", "10 january", "china", "india", "vietnam", "trade", "manchester", "uk presidency", "putin", "zelensky"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "dip-treaties",
      title: "How Treaties Are Made and Unmade",
      minutes: 7,
      hook: "Signing a treaty doesn't mean a country is bound by it. Here's the step most headlines skip.",
      sections: [
        {
          heading: "From negotiation to force",
          paras: [
            "A treaty goes through stages. Negotiators agree a text; governments sign it, which shows intent and obliges them not to defeat its purpose; then each country ratifies it through its own procedures; finally the treaty enters into force, often after a set number of ratifications.",
            "In the US, the Senate must approve a treaty by a 2-thirds majority before ratification. Because that's hard, presidents often use executive agreements or political commitments instead, which are easier to make but also easier for a successor to undo.",
          ],
          bullets: ["Negotiation: agree a text", "Signature: intent, but not yet bound", "Ratification: domestic approval, then bound", "Entry into force: when enough states have ratified"],
        },
        {
          heading: "Keeping and leaving treaties",
          paras: [
            "The 1969 Vienna Convention on the Law of Treaties sets the core rule, pacta sunt servanda: agreements must be kept in good faith. Most treaties include a withdrawal clause. The Paris climate agreement, for example, requires notice: the US left in 2020, rejoined in 2021, and announced its withdrawal again in January 2025.",
          ],
        },
        {
          heading: "Political deals and snapback",
          paras: [
            "Not every big agreement is a treaty. The 2015 Iran nuclear deal (the JCPOA) was a political commitment endorsed by UN Security Council Resolution 2231. The US withdrew in 2018. In August 2025 France, Germany and the UK triggered the deal's \"snapback\" mechanism, and UN sanctions on Iran were reimposed at the end of September 2025.",
          ],
        },
      ],
      caseStudy: {
        title: "Why signature isn't the finish line",
        paras: [
          "The Comprehensive Nuclear-Test-Ban Treaty was opened for signature in 1996. It can only enter into force once 44 specific states with nuclear technology ratify it. Several, including the US and China, have signed but not ratified, and others, such as India, Pakistan and North Korea, haven't signed. Decades later, it is still not in force, although most states observe a testing moratorium.",
        ],
      },
      keyTerms: [
        { term: "Ratification", meaning: "A state's formal, domestic approval that makes it legally bound by a treaty it has signed." },
        { term: "Entry into force", meaning: "The point when a treaty becomes legally active, often after a set number of ratifications." },
        { term: "Pacta sunt servanda", meaning: "The principle that treaties must be kept in good faith." },
        { term: "Snapback", meaning: "A mechanism in the Iran deal that let participants restore earlier UN sanctions." },
      ],
      takeaways: ["Signature shows intent; ratification creates obligation.", "Executive agreements are easier to make and easier to undo.", "Watch for withdrawal clauses and enforcement mechanisms."],
      questions: [
        q("recall", "What does ratification do?", ["Opens a new round of negotiations on the text", "Makes a state legally bound by a treaty it signed", "Cancels a treaty", "Publishes the text"], 1, "Ratification is the domestic approval that creates the legal obligation."),
        q("recall", "What majority does the US Senate need to approve a treaty?", ["Simple majority", "2-thirds", "3-quarters", "Unanimity"], 1, "The Constitution requires 2-thirds of senators present."),
        q("inference", "A leader signs a treaty, but the parliament refuses to ratify it. Is the country bound by the treaty?", ["Yes, fully, because a leader's signature is binding under international law", "No, though it shouldn't act to defeat the treaty's purpose", "Only for 5 years", "Only if the UN says so"], 1, "Signature alone doesn't bind a state to the treaty's obligations."),
        q("inference", "Why might a president prefer an executive agreement to a treaty?", ["It's more permanent", "It avoids the hard 2-thirds Senate vote", "It's required for trade deals", "It binds every future president for good"], 1, "It's easier to make, though also easier for a successor to undo."),
        q("critical", "A headline says \"40 countries sign new treaty banning X\". What should you check before concluding X is now banned?", ["How many have ratified it and whether it has entered into force", "Whether the signing ceremony was televised", "Whether the text is long", "Nothing: signing makes it law"], 0, "Until enough ratifications bring it into force, the ban isn't legally active."),
      ],
      exercise: {
        prompt: "Pick an agreement in the news (a treaty, ceasefire or deal). Explain whether it's legally binding, what stage it is at, and what could cause a party to walk away.",
        concepts: [
          { label: "binding or not", stems: ["binding", "legal", "ratif", "political commitment", "executive agreement"] },
          { label: "stage of the agreement", stems: ["sign", "ratif", "force", "negotiat", "implement"] },
          { label: "withdrawal or breakdown", stems: ["withdraw", "walk away", "exit", "collapse", "violat", "snapback", "leave"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "dip-regional",
      title: "The Regional Clubs",
      minutes: 8,
      hook: "The EU can make laws for 27 countries. ASEAN rarely votes at all. Each regional club runs on very different rules.",
      sections: [
        {
          heading: "The European Union",
          paras: [
            "The EU has 27 member states since the UK left on 31 January 2020. It is unusual: member states pool sovereignty, so EU law can override national law in its areas. Most economic laws pass by qualified majority voting, but foreign policy and sanctions usually need unanimity, which is why a single member can delay a sanctions package.",
            "The European Commission proposes laws and enforces them; the Council of the EU (national ministers) and the European Parliament pass them; the European Council of leaders sets direction.",
          ],
        },
        {
          heading: "ASEAN, the African Union and others",
          paras: [
            "The Association of Southeast Asian Nations (ASEAN) works by consensus and non-interference, called the \"ASEAN way\". Timor-Leste became its 11th member in October 2025. Consensus keeps everyone in, but makes it slow to respond to crises such as Myanmar's 2021 coup.",
            "The African Union (AU) has 55 members and, unlike its predecessor, has a legal right to intervene in grave circumstances such as genocide. It suspends members after coups, as it did with Mali, Guinea, Burkina Faso, Niger and Gabon after takeovers between 2020 and 2023.",
          ],
          bullets: ["Gulf Cooperation Council: Saudi Arabia, UAE, Qatar, Kuwait, Bahrain, Oman", "Organization of American States: 35 states of the Americas", "Shanghai Cooperation Organisation: China, Russia, India, Pakistan, Iran, Central Asian states and others", "BRICS: an expanding group of emerging economies led by Brazil, Russia, India, China and South Africa"],
        },
        {
          heading: "Why clubs matter to analysts",
          paras: ["Membership shapes behaviour. It decides who must agree, what rules apply, who gets a veto, and what happens to rule-breakers. When a story says a bloc \"failed to agree\", the first question is: what are its decision rules?"],
        },
      ],
      caseStudy: {
        title: "1 holdout, 27 members",
        paras: [
          "Because EU foreign policy decisions generally need unanimity, a single government can hold up action. Hungary has repeatedly delayed or watered down EU sanctions and aid packages related to Russia's war in Ukraine, extracting concessions in return. EU leaders have used workarounds, such as having members act through other legal routes, but the unanimity rule remains a source of leverage for any member willing to use it.",
        ],
      },
      keyTerms: [
        { term: "Qualified majority voting", meaning: "The EU's main voting rule, requiring a large share of states and population rather than unanimity." },
        { term: "ASEAN way", meaning: "ASEAN's practice of consensus decisions and non-interference in members' internal affairs." },
        { term: "Pooled sovereignty", meaning: "When states transfer some decision-making power to a shared institution like the EU." },
        { term: "Suspension", meaning: "A regional body barring a member from participation, often after a coup." },
      ],
      takeaways: ["Decision rules (unanimity, majority, consensus) explain what blocs can do.", "The EU pools sovereignty; ASEAN guards non-interference.", "The AU suspends members after coups."],
      questions: [
        q("recall", "How many member states does the EU have?", ["25", "27", "28", "32"], 1, "27 since the UK's departure in January 2020."),
        q("recall", "Which country became ASEAN's 11th member in October 2025?", ["Papua New Guinea", "Timor-Leste", "Sri Lanka", "Bangladesh"], 1, "Timor-Leste joined in October 2025."),
        q("inference", "Why can one EU member delay a sanctions package?", ["It controls the Commission", "Foreign policy and sanctions decisions generally need unanimity", "Sanctions need a referendum in every member state before they start", "It holds a UN veto"], 1, "Unanimity gives every member a potential veto."),
        q("inference", "Why has ASEAN struggled to respond strongly to crises in member states?", ["It has no members in the region", "Its consensus and non-interference norms make tough collective action hard", "It's banned from diplomacy", "Its founding treaty lets it deal only with trade, tariffs and customs rules"], 1, "The ASEAN way keeps unity but limits pressure on members."),
        q("critical", "A headline says a bloc \"failed to agree a joint statement\". What should you ask first?", ["Who wrote the headline", "What the bloc's decision rule is and who blocked it", "Whether the meeting was long", "Whether the statement was translated"], 1, "Decision rules tell you whether 1 holdout or a broad split is to blame."),
      ],
      exercise: {
        prompt: "Pick a regional organisation in the news. Explain how it makes decisions and how that rule helps or hinders its response to the story.",
        concepts: [
          { label: "decision rule", stems: ["unanim", "consensus", "majority", "vote", "veto"] },
          { label: "the organisation", stems: ["eu ", "european union", "asean", "african union", "au ", "gcc", "nato", "brics", "oas"] },
          { label: "effect on the response", stems: ["slow", "block", "delay", "help", "hinder", "allow", "prevent", "respond"] },
        ],
        minWords: 45,
      },
    },
  ],
};
