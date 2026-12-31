import type { Course, LessonQuestion } from "@/lib/learn/types";

const q = (skill: LessonQuestion["skill"], prompt: string, choices: string[], answer: number, why: string): LessonQuestion => ({ skill, prompt, choices, answer, why });

// Facts checked on 2026-12-02 (Venezuela lesson: 2026-12-04, from BBC News reporting; Middle East 2026 section: 2026-12-05, from the
// Reading Room guide's approved-outlet reporting). Each lesson sticks to the long-running structure of a region and
// dated milestones, so it stays useful as the daily news moves on. Yemen lesson: 2026-12-27, from BBC News and NPR/AP reporting.
// Sudan lesson: 2026-12-29, from BBC News reporting.
export const HOTSPOTS: Course = {
  id: "world-hotspots",
  desk: "security",
  title: "World Hotspots",
  tagline: "The 10 hotspots that dominate the headlines, and the history you need to read them.",
  level: "Advanced",
  cover: "globe",
  lessons: [
    {
      id: "hs-middle-east",
      title: "The Middle East's Fault Lines",
      minutes: 12,
      hook: "One region holds about half of the world's proven oil reserves, sacred sites of 3 world religions and several overlapping wars. Here is the map behind the headlines.",
      sections: [
        {
          heading: "Israel and the Palestinians",
          paras: [
            "Israel declared independence in 1948; the war that followed displaced about 700,000 Palestinians, an event Palestinians call the Nakba (catastrophe). In the 1967 war Israel took the West Bank, East Jerusalem, Gaza, the Golan Heights and Sinai (Sinai was returned to Egypt after their 1979 peace treaty).",
            "The 1993 Oslo Accords led to the creation of the Palestinian Authority and were meant to lead to a final deal, often called the two-state solution, which never came. Hamas took control of Gaza in 2007. On 7 October 2023 a Hamas-led attack killed about 1,200 people in Israel and took around 250 hostages, triggering a devastating war in Gaza.",
          ],
        },
        {
          heading: "Iran, Saudi Arabia and the regional contest",
          paras: [
            "Iran (mostly Shia, Persian) and Saudi Arabia (Sunni, Arab) have competed for regional influence for decades, often through local allies in places like Yemen, Lebanon, Syria and Iraq. In 2023 they restored diplomatic ties in a deal brokered by China.",
            "Iran built a network of allied armed groups, which it calls the Axis of Resistance: Hezbollah in Lebanon, the Houthis in Yemen and militias in Iraq and Syria. That network was badly weakened in 2024 and 2025: Hezbollah lost much of its leadership, and Syria's Bashar al-Assad, Iran's key ally, fell in December 2024.",
          ],
        },
        {
          heading: "Normalisation and the nuclear file",
          paras: [
            "The 2020 Abraham Accords normalised relations between Israel and the UAE, Bahrain, Morocco and Sudan, shifting the old rule that Arab states would wait for a Palestinian state first.",
            "Iran's nuclear programme is the other fault line. The 2015 nuclear deal (the JCPOA) limited it in exchange for sanctions relief; the US left the deal in 2018. In June 2025 Israel struck Iranian nuclear and military sites, the US bombed the Fordow, Natanz and Isfahan facilities, and a ceasefire followed after 12 days.",
          ],
        },
        {
          heading: "2026: the standoff becomes open war",
          paras: [
            "On 28 February 2026 the US and Israel launched large air strikes on Iran. Supreme Leader Ali Khamenei was killed in the opening strikes, and his son Mojtaba Khamenei was named the new Supreme Leader on 8 March. Iran fired missiles and drones at Israel and at Gulf Arab states that host US troops.",
            "Iran's strongest weapon turned out to be geography. It asserted control over the Strait of Hormuz, the only sea route out of the Persian Gulf, and made shipping there dangerous. A ceasefire in April 2026 and an interim deal in June both broke down, and by late 2026 the US was enforcing a naval blockade of Iranian ports while talks stalled.",
            "The war spread through Iran's allies: Israel fought Hezbollah in southern Lebanon, and Yemen's Houthis went back to war with Saudi Arabia, which has its own lesson in this course. Read the Reading Room guide \"The US-Israel war with Iran\" for the full story.",
          ],
        },
      ],
      caseStudy: {
        title: "The Red Sea shipping crisis",
        paras: [
          "From November 2023 Yemen's Houthis attacked commercial ships in the Red Sea, saying they acted in solidarity with Gaza. Many shipping lines rerouted around Africa's Cape of Good Hope, adding roughly 10 days to Asia–Europe voyages and cutting Egypt's Suez Canal revenue sharply.",
          "The crisis showed how a non-state group with cheap drones and missiles can disrupt one of the world's main trade arteries, and how a local war can raise prices far away.",
        ],
      },
      keyTerms: [
        { term: "Two-state solution", meaning: "The long-proposed settlement of an independent Palestinian state alongside Israel." },
        { term: "Axis of Resistance", meaning: "Iran's name for its network of allied armed groups and governments opposing Israel and the US." },
        { term: "Abraham Accords", meaning: "The 2020 agreements normalising relations between Israel and several Arab states." },
        { term: "JCPOA", meaning: "The 2015 nuclear deal that capped Iran's nuclear programme in exchange for sanctions relief." },
        { term: "Naval blockade", meaning: "Using warships to stop ships from reaching or leaving a country's ports, as the US did to Iran in 2026." },
      ],
      takeaways: ["Many Middle East conflicts are linked through the Iran–Israel and Iran–Saudi rivalries, which became open war with Iran in 2026.", "Non-state groups like Hezbollah and the Houthis are major actors in their own right.", "The region's wars move global energy and shipping prices."],
      questions: [
        q("recall", "Which agreements normalised ties between Israel and the UAE, Bahrain, Morocco and Sudan?", ["The Oslo Accords", "The Abraham Accords", "The Camp David Accords", "The JCPOA"], 1, "The 2020 Abraham Accords normalised those relationships."),
        q("recall", "What happened to Bashar al-Assad's government in December 2024?", ["It won a new election", "It fell", "It joined the Abraham Accords", "It signed a nuclear deal"], 1, "Assad's government fell in December 2024, a major blow to Iran's network."),
        q("inference", "Why did Houthi attacks in the Red Sea hurt Egypt's economy?", ["Egypt pays the Houthis", "Ships avoided the route that leads to the Suez Canal, cutting canal fees", "Egypt's oil fields were hit", "Egypt closed its ports"], 1, "Ships that avoid the Red Sea do not pay Suez tolls, so Egypt's canal revenue fell."),
        q("inference", "In the 2026 war, how could Iran hurt economies far from the Gulf without winning battles?", ["By closing the Suez Canal", "By making shipping through the Strait of Hormuz dangerous, the only sea route out of the Gulf", "By banning oil sales to China", "By leaving the United Nations"], 1, "Oil and gas from the Gulf must pass through Hormuz, so threatening ships there raises energy prices worldwide."),
        q("critical", "A headline says a strike 'ended Iran's nuclear programme'. What is the most careful response?", ["Accept it: governments know best", "Ask what independent evidence, such as inspectors' reports, shows about the damage", "Assume it is false", "Ignore nuclear stories"], 1, "Claims about damage from the parties involved need independent confirmation, for example from the IAEA."),
      ],
      exercise: {
        prompt: "Pick 1 conflict in the Middle East and explain how an outside rivalry (Iran–Israel, Iran–Saudi or great powers) shapes it.",
        concepts: [
          { label: "an outside rival", stems: ["iran", "israel", "saudi", "united states", "russia", "china"] },
          { label: "proxies or allies", stems: ["proxy", "proxies", "ally", "allies", "militia", "hezbollah", "houthi", "back"] },
          { label: "effect on the conflict", stems: ["prolong", "escalat", "fuel", "arm", "weapon", "fund", "settle"] },
        ],
        minWords: 50,
      },
    },
    {
      id: "hs-taiwan",
      title: "Taiwan and the Indo-Pacific",
      minutes: 9,
      hook: "An island of about 23 million people makes most of the world's most advanced chips and sits at the centre of the world's most dangerous great-power rivalry.",
      sections: [
        {
          heading: "2 governments, 1 name",
          paras: [
            "When the Chinese Communist Party won the civil war in 1949, the defeated Republic of China government retreated to Taiwan. Beijing says Taiwan is part of China and has not ruled out using force to take it; Taiwan has governed itself ever since and became a democracy in the 1990s.",
            "Few countries formally recognise Taiwan, because Beijing demands a choice. In 1971 the UN seat passed from the Republic of China to the People's Republic. Lai Ching-te of the Democratic Progressive Party, which Beijing distrusts, has been Taiwan's president since May 2024.",
          ],
        },
        {
          heading: "The US position: deliberately vague",
          paras: [
            "The US switched recognition to Beijing in 1979 under a One China policy: it acknowledges Beijing's position without endorsing it. The same year Congress passed the Taiwan Relations Act, which allows arms sales so Taiwan can defend itself.",
            "Washington has long kept strategic ambiguity: it does not say for certain whether it would fight to defend Taiwan. The idea is to deter Beijing from attacking and Taipei from declaring formal independence at the same time.",
          ],
        },
        {
          heading: "Why the whole world watches",
          paras: [
            "Taiwan's TSMC makes the large majority of the world's most advanced chips. A blockade or war would hit phones, cars and data centres everywhere.",
            "China's navy is now the world's largest by number of ships, and its military regularly holds large drills around Taiwan, such as the Joint Sword exercises of 2024 and Strait Thunder in 2025. US allies in the region, Japan, the Philippines and Australia among them, have been strengthening defence ties in response.",
          ],
        },
      ],
      caseStudy: {
        title: "The 1995–96 Taiwan Strait crisis",
        paras: [
          "After Taiwan's president visited the US in 1995, and ahead of Taiwan's first direct presidential election in 1996, China fired missiles into waters near the island. The US sent 2 aircraft carrier groups to the area.",
          "Beijing backed down, but drew a lesson: it then spent decades building the navy and missiles to keep US carriers at a distance next time. Analysts call this anti-access/area denial.",
        ],
      },
      keyTerms: [
        { term: "One China policy", meaning: "The US position of acknowledging, without endorsing, Beijing's claim that Taiwan is part of China." },
        { term: "Strategic ambiguity", meaning: "Deliberately not saying whether you would intervene militarily, to deter both sides." },
        { term: "Taiwan Relations Act", meaning: "The 1979 US law that allows arms sales to Taiwan for its self-defence." },
        { term: "Anti-access/area denial", meaning: "Military capabilities designed to keep an enemy's forces from approaching or operating in a region." },
      ],
      takeaways: ["Taiwan's status was left unresolved by the Chinese civil war in 1949.", "US strategic ambiguity aims to deter both an attack and a declaration of independence.", "Taiwan's chip industry makes any conflict a global economic shock."],
      questions: [
        q("recall", "When did the Republic of China government retreat to Taiwan?", ["1911", "1949", "1979", "1996"], 1, "It retreated after losing the civil war in 1949."),
        q("recall", "What does the 1979 Taiwan Relations Act allow?", ["A US military base on Taiwan", "Arms sales for Taiwan's self-defence", "US recognition of Taiwan as an independent country", "A free-trade area"], 1, "It provides for arms sales so Taiwan can defend itself."),
        q("inference", "Why might the US prefer ambiguity over a clear promise to defend Taiwan?", ["It has no navy in Asia", "A clear promise might embolden Taipei to declare independence and provoke Beijing", "A clear promise is banned by the 1979 act, which stops any president from discussing the use of force", "Taiwan asked it to say nothing"], 1, "Ambiguity aims to restrain both sides at once."),
        q("inference", "Why did China invest heavily in missiles and a navy after 1996?", ["To join NATO", "To make it harder for US carriers to intervene near Taiwan in a future crisis", "To protect fishing boats only", "Because the US asked it to"], 1, "The 1996 carrier deployment showed China it could not keep US forces away; it built the means to do so."),
        q("critical", "A report says war over Taiwan is 'inevitable by 2027'. What is the best analytic response?", ["Treat it as fact", "Ask what evidence supports the timeline and use estimative language instead of certainty", "Accept the date, because analysts who name an exact year must have seen secret plans", "Assume the opposite is certain"], 1, "Few future events are certain; good analysts ask for the evidence and state likelihoods."),
      ],
      exercise: {
        prompt: "Explain why a crisis over Taiwan would matter to someone who has never followed Asian politics.",
        concepts: [
          { label: "chips and the economy", stems: ["chip", "semiconductor", "tsmc", "econom", "supply"] },
          { label: "the great powers", stems: ["china", "united states", "us ", "beijing", "washington"] },
          { label: "risk or escalation", stems: ["war", "blockade", "escalat", "conflict", "risk"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "hs-europe",
      title: "Russia, Ukraine and Europe's Security",
      minutes: 9,
      hook: "Europe spent 30 years assuming large wars on the continent were over. 2022 ended that assumption.",
      sections: [
        {
          heading: "From the Cold War to 2014",
          paras: [
            "When the Soviet Union collapsed in 1991, Ukraine became independent. In the 1994 Budapest Memorandum it gave up the Soviet nuclear weapons on its soil in exchange for assurances, from Russia, the US and the UK, that its borders would be respected.",
            "NATO expanded east in waves from 1999, which Moscow describes as a betrayal and NATO describes as the free choice of sovereign states. In 2014, after protests toppled Ukraine's pro-Russian president, Russia annexed Crimea and backed separatists in the eastern Donbas region.",
          ],
        },
        {
          heading: "The full-scale war",
          paras: [
            "On 24 February 2022 Russia launched a full-scale invasion. Ukraine defended Kyiv, and the war became the largest in Europe since 1945, fought along a long front line with artillery, trenches and, increasingly, drones.",
            "The West responded with waves of sanctions, military aid to Ukraine and the freezing of Russian central bank assets, most of them held in Europe. Several rounds of peace talks have been attempted without a final settlement.",
          ],
        },
        {
          heading: "Europe rearms",
          paras: [
            "The war pushed Finland (2023) and Sweden (2024) to drop long traditions of military non-alignment and join NATO, which now has 32 members. At their June 2025 summit in The Hague, NATO allies pledged to raise defence and security spending to 5% of GDP by 2035.",
            "Energy was a second front: Europe cut its dependence on Russian pipeline gas sharply after 2022, replacing much of it with liquefied natural gas shipped from the US, Qatar and others.",
          ],
        },
      ],
      caseStudy: {
        title: "The Budapest Memorandum",
        paras: [
          "Ukraine's 1994 decision to give up nuclear weapons was a landmark of non-proliferation. The assurances it received were political promises, not a defence treaty with an obligation to fight.",
          "After 2014 and 2022, many governments drew a hard lesson: assurances without enforcement are weak. That lesson shapes how countries like Iran and North Korea think about their own programmes.",
        ],
      },
      keyTerms: [
        { term: "Annexation", meaning: "One state declaring another state's territory to be its own, usually by force; Russia's 2014 annexation of Crimea is not recognised by most countries." },
        { term: "Non-alignment", meaning: "A policy of staying outside military alliances." },
        { term: "Frozen assets", meaning: "Money and property a government has blocked its owner from using, without seizing it outright." },
        { term: "Security assurances", meaning: "Political promises about another country's safety, weaker than a binding defence guarantee." },
      ],
      takeaways: ["The war's roots run through 1991, 1994 and 2014, not just 2022.", "The war expanded NATO rather than shrinking it.", "Energy, sanctions and frozen assets are part of the battlefield."],
      questions: [
        q("recall", "What did Ukraine give up in the 1994 Budapest Memorandum?", ["Crimea", "The nuclear weapons on its soil", "Its seat at the UN", "Its claim to the Black Sea Fleet's ships"], 1, "Ukraine gave up the Soviet nuclear arsenal on its territory in exchange for assurances."),
        q("recall", "Which 2 countries joined NATO after Russia's full-scale invasion?", ["Austria and Ireland", "Finland and Sweden", "Ukraine and Georgia", "Switzerland and Serbia"], 1, "Finland joined in 2023 and Sweden in 2024."),
        q("inference", "Why might the Budapest Memorandum make other states reluctant to give up nuclear weapons?", ["It banned nuclear energy", "Ukraine's assurances did not prevent invasion, so promises may seem unreliable", "It gave Russia Ukraine's weapons", "It required every country that signed it to join NATO and host its troops"], 1, "If assurances failed to protect Ukraine, others may judge weapons safer than promises."),
        q("inference", "Russia's goal included stopping NATO's spread. Judged by that goal, what was an unintended result of the 2022 invasion?", ["NATO dissolved", "NATO gained 2 new members with a long border with Russia", "Ukraine joined NATO in 2022 with the support of every member", "Europe bought more Russian gas"], 1, "Finland's accession more than doubled NATO's land border with Russia."),
        q("critical", "Moscow calls NATO expansion a betrayal; NATO calls it the free choice of sovereign states. How should an analyst treat these claims?", ["Pick the side you like", "Report both framings, attribute each, and examine the evidence behind them", "Ignore both", "Treat the newer claim as true"], 1, "Competing framings should be attributed and weighed, not adopted wholesale."),
      ],
      exercise: {
        prompt: "How has the war in Ukraine changed Europe? Name 2 changes and explain why each happened.",
        concepts: [
          { label: "defence or NATO", stems: ["nato", "defen", "military", "spending", "rearm"] },
          { label: "energy or sanctions", stems: ["gas", "energy", "sanction", "oil", "lng"] },
          { label: "causal reasoning", stems: ["because", "so ", "therefore", "led to", "as a result", "caused"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "hs-africa",
      title: "The Sahel and the Horn of Africa",
      minutes: 9,
      hook: "Between 2020 and 2023 a belt of countries south of the Sahara saw a wave of military coups. Old partners left; new ones arrived.",
      sections: [
        {
          heading: "The coup belt",
          paras: [
            "The Sahel is the semi-arid strip below the Sahara. Mali had coups in 2020 and 2021, Burkina Faso 2 in 2022, and Niger in July 2023. The juntas blamed elected governments and French troops for failing to defeat jihadist insurgencies linked to al-Qaeda and the Islamic State.",
            "France withdrew its forces from all 3 countries. Russian military contractors, first the Wagner Group and later the state-run Africa Corps, arrived to support the juntas in Mali and elsewhere.",
          ],
        },
        {
          heading: "A new bloc",
          paras: [
            "In September 2023 Mali, Burkina Faso and Niger formed the Alliance of Sahel States (AES), a mutual-defence pact. In January 2024 they announced they were leaving ECOWAS, the West African regional bloc that had threatened to intervene after Niger's coup. Their exit took effect in January 2025.",
            "The split weakened one of Africa's most active regional organisations and showed how quickly old alignments can shift when governments change by force.",
          ],
        },
        {
          heading: "The Horn of Africa",
          paras: [
            "Across the continent, Ethiopia fought a brutal war in its Tigray region from 2020 until the Pretoria peace agreement of November 2022. Sudan has been at war since April 2023, between its army and the Rapid Support Forces, producing one of the world's largest displacement crises. The lesson \"Sudan: The War the World Overlooks\" covers it in depth.",
            "The Horn sits beside the Bab el-Mandeb strait, so outside powers compete there: tiny Djibouti hosts military bases of the US, France, Japan and others, and China opened its first overseas military base there in 2017. Ethiopia's giant dam on the Blue Nile, completed in 2025, remains a source of tension with Egypt, which depends on the Nile for almost all its fresh water.",
          ],
        },
      ],
      caseStudy: {
        title: "Niger, 2023: the threat that wasn't carried out",
        paras: [
          "After soldiers seized power in Niger in July 2023, ECOWAS imposed sanctions and threatened military force to restore the elected president. Mali and Burkina Faso said an attack on Niger would be an attack on them.",
          "No intervention came. The episode showed the limits of a regional bloc's threats when its members are divided and the target has allies, a classic lesson in credibility.",
        ],
      },
      keyTerms: [
        { term: "Junta", meaning: "A military group that rules a country after seizing power by force." },
        { term: "Jihadist insurgency", meaning: "An armed uprising by groups claiming to fight a religious war, such as affiliates of al-Qaeda or the Islamic State." },
        { term: "ECOWAS", meaning: "The Economic Community of West African States, a regional bloc for trade and security." },
        { term: "Private military company", meaning: "A firm that provides armed forces or training for hire, such as the former Wagner Group." },
      ],
      takeaways: ["Insecurity and frustration with elected governments helped fuel the Sahel coups.", "Russia replaced France as the main security partner for several juntas.", "The Horn's location next to the Red Sea draws in outside powers."],
      questions: [
        q("recall", "Which 3 countries formed the Alliance of Sahel States?", ["Nigeria, Ghana and Senegal", "Mali, Burkina Faso and Niger", "Chad, Sudan and Libya", "Ethiopia, Eritrea and Djibouti"], 1, "Mali, Burkina Faso and Niger formed the AES in 2023."),
        q("recall", "Where did China open its first overseas military base in 2017?", ["Sudan", "Djibouti", "Kenya", "Egypt"], 1, "China's first overseas base is in Djibouti."),
        q("inference", "Why would ECOWAS's threat to intervene in Niger lose credibility when Mali and Burkina Faso backed Niger?", ["They are richer than ECOWAS", "An intervention would risk a wider regional war, raising its cost", "They control ECOWAS", "ECOWAS has no members"], 1, "A threat that would trigger a much bigger war is less believable."),
        q("inference", "Why does a dam on the Blue Nile alarm Egypt?", ["Egypt wants to build it", "Egypt depends on the Nile for almost all its fresh water, so upstream control is a vital concern", "The dam blocks the ships that travel between the upper Nile and the Suez Canal every week", "It will flood Cairo"], 1, "Control of water upstream can affect a downstream country's survival."),
        q("critical", "A junta says it seized power because the elected government failed on security. How should you treat that?", ["As a proven fact", "As a self-serving justification to weigh against evidence like attack data", "As irrelevant", "As an opinion from ECOWAS"], 1, "Those who seized power have strong motives; weigh their claims against independent evidence."),
      ],
      exercise: {
        prompt: "Why did several Sahel countries turn from France to Russia for security help? Give at least 2 reasons and 1 risk.",
        concepts: [
          { label: "insecurity or failure", stems: ["insurgen", "jihad", "attack", "fail", "insecur"] },
          { label: "sovereignty or resentment", stems: ["sovereign", "colonial", "resent", "france", "french"] },
          { label: "a risk", stems: ["risk", "abuse", "wagner", "depend", "isolat", "danger"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "hs-korea",
      title: "The Korean Peninsula",
      minutes: 8,
      hook: "The Korean War never formally ended. More than 70 years later, one Korea is a tech superpower and the other has nuclear weapons.",
      sections: [
        {
          heading: "A war paused, not ended",
          paras: [
            "Korea was divided after the Second World War. North Korea invaded the South in 1950; the war drew in a US-led UN force and Chinese troops, and stopped with an armistice in 1953, a ceasefire rather than a peace treaty. The Demilitarized Zone (DMZ) still divides the peninsula.",
            "South Korea became a wealthy democracy. North Korea, ruled by the Kim family across 3 generations, is one of the world's most closed states; Kim Jong Un has led it since 2011.",
          ],
        },
        {
          heading: "The bomb",
          paras: [
            "North Korea announced its withdrawal from the Non-Proliferation Treaty in 2003 and carried out 6 nuclear tests between 2006 and 2017. It has tested missiles that can reach the United States and now describes its nuclear status as permanent.",
            "In 2018 and 2019 Kim met Donald Trump in Singapore and Hanoi. The Hanoi summit broke up without a deal over how much sanctions relief should match how much disarmament.",
          ],
        },
        {
          heading: "New alignments",
          paras: [
            "In June 2024 North Korea and Russia signed a treaty that includes a mutual-defence clause. North Korea has supplied Russia with artillery shells and missiles and sent troops to fight against Ukraine's incursion into Russia's Kursk region.",
            "In the South, President Yoon Suk Yeol's brief declaration of martial law in December 2024 led to his impeachment and removal; Lee Jae-myung won the June 2025 snap election.",
          ],
        },
      ],
      caseStudy: {
        title: "Hanoi, February 2019",
        paras: [
          "Expectations were high for the second Trump–Kim summit. North Korea offered to dismantle its main nuclear complex at Yongbyon in exchange for lifting most sanctions; the US wanted more facilities included.",
          "The summit ended early. It is a textbook case of sequencing problems in arms control: each side wanted the other to give the most valuable thing first.",
        ],
      },
      keyTerms: [
        { term: "Armistice", meaning: "An agreement to stop fighting that does not formally end a war." },
        { term: "DMZ", meaning: "The Demilitarized Zone, a buffer strip about 4 km wide dividing North and South Korea." },
        { term: "Denuclearisation", meaning: "Removing nuclear weapons; the 2 Koreas and the US have long disagreed on what it would require." },
        { term: "Sequencing", meaning: "The order in which each side makes its concessions in a deal." },
      ],
      takeaways: ["The Korean War ended in an armistice, not peace.", "North Korea's nuclear weapons are central to its regime's security.", "Its alignment with Russia ties the Korean peninsula to the war in Europe."],
      questions: [
        q("recall", "How did the fighting in the Korean War stop in 1953?", ["A peace treaty", "An armistice", "A UN vote", "North Korea's surrender"], 1, "An armistice stopped the fighting; no peace treaty was signed."),
        q("recall", "What did North Korea and Russia sign in June 2024?", ["A trade ban", "A treaty with a mutual-defence clause", "A nuclear disarmament deal", "An agreement to reunify Korea within 10 years"], 1, "The 2024 treaty includes mutual defence."),
        q("inference", "Why is North Korea unlikely to give up nuclear weapons for sanctions relief alone?", ["It doesn't need money", "Its leaders see the weapons as the ultimate guarantee of the regime's survival", "China forbids it, because the weapons protect Chinese cities from attack", "It has already given them up in secret"], 1, "When weapons are seen as existential insurance, economic offers are rarely enough."),
        q("inference", "How does North Korea benefit from supplying Russia's war?", ["It joins NATO", "It can gain money, technology or diplomatic cover from a permanent UN Security Council member", "It loses all sanctions automatically", "It ends the Korean War"], 1, "A powerful partner with a Security Council veto is valuable to an isolated state."),
        q("critical", "After Hanoi, each side blamed the other for the collapse. What would help you judge?", ["Only the US statement", "Comparing both sides' accounts of the offers and any independent reporting on them", "Only North Korean state media", "Neither: it doesn't matter"], 1, "Compare competing accounts and look for independent detail on what was offered."),
      ],
      exercise: {
        prompt: "Why have talks to remove North Korea's nuclear weapons failed? Use the idea of sequencing in your answer.",
        concepts: [
          { label: "sequencing or who goes first", stems: ["sequenc", "first", "order", "step"] },
          { label: "sanctions", stems: ["sanction", "relief", "econom"] },
          { label: "regime security", stems: ["surviv", "regime", "security", "guarantee", "insurance"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "hs-venezuela",
      title: "Venezuela and the Americas",
      minutes: 10,
      hook: "The country with the world's largest proven oil reserves lost its president to a US raid in January 2026. Here is how it got there, and what a transition could look like.",
      sections: [
        {
          heading: "An oil state in crisis",
          paras: [
            "Venezuela sits on the largest proven oil reserves of any country, and for decades oil paid for almost everything the state did. Hugo Chávez, elected in 1998, used oil money for social programmes under his \"Bolivarian revolution\" and drew the country closer to Cuba, Russia and China.",
            "After Chávez died in 2013, his chosen successor Nicolás Maduro took over just as oil prices fell. Output collapsed, hyperinflation wiped out savings and US sanctions tightened. More than 7 million Venezuelans left the country, one of the largest displacement crises in the world.",
          ],
        },
        {
          heading: "The disputed 2024 election",
          paras: [
            "María Corina Machado won the opposition's primary with 93% of the vote but was barred from running, so a retired diplomat, Edmundo González, stood in her place in July 2024. The electoral authority, closely aligned with the government, declared Maduro the winner without publishing detailed voting tallies.",
            "The opposition uploaded copies of tallies that it said showed González had won comfortably. The US, the European Parliament and many Latin American governments recognised González as the winner, while Russia, China and Iran backed Maduro. Facing an arrest warrant, González fled to Spain in September 2024. Machado received the Nobel Peace Prize in 2025.",
          ],
        },
        {
          heading: "January 2026 and the interim government",
          paras: [
            "On 3 January 2026, after months of US military build-up in the Caribbean and strikes on boats the US accused of carrying drugs, US forces seized Maduro in Caracas and flew him to New York, where he faces drug-trafficking and narco-terrorism charges. He has pleaded not guilty. Brazil's President Lula called the raid an \"extremely dangerous precedent\".",
            "Maduro's vice president, Delcy Rodríguez, became interim president. Her government has worked closely with Washington, including an oil deal on terms favourable to the US, and has held talks with parts of the opposition on a \"route map\" toward democracy. Machado returned from exile in October 2026 and González in December 2026. In November the National Assembly said it would repeal a law barring opposition figures from public office, and in December Rodríguez pardoned about 1,000 people held over political protests, a step the US welcomed. No election date has been set.",
          ],
        },
      ],
      caseStudy: {
        title: "Panama, 1989: a precedent",
        paras: [
          "In December 1989 the US invaded Panama and captured its military ruler, Manuel Noriega, who had been indicted in Florida on drug charges. He was flown to Miami, tried and convicted in 1992. Supporters called it justice; critics, including most Latin American governments, called it a violation of sovereignty.",
          "The comparison helps explain why the 2026 raid on Venezuela divided the region. Behind both sits the long history of the 1823 Monroe Doctrine, the US claim that the Western Hemisphere is its sphere of influence.",
        ],
      },
      keyTerms: [
        { term: "Proven oil reserves", meaning: "Oil that is known to exist and can be extracted profitably with today's technology." },
        { term: "Monroe Doctrine", meaning: "The 1823 US policy declaring the Western Hemisphere off-limits to outside powers, later used to justify US interventions in the region." },
        { term: "Interim government", meaning: "A temporary government meant to run a country until a new one is chosen, often through elections." },
        { term: "Voting tallies", meaning: "Polling-station result sheets; publishing them lets anyone check an official election result." },
      ],
      takeaways: [
        "Venezuela's crisis grew from oil dependence, economic collapse and an election most of the region did not accept.",
        "The 2026 US raid removed Maduro but left his former vice president running an interim government.",
        "The big open question is whether, when and how free elections will be held.",
      ],
      questions: [
        q("recall", "Who ran as the opposition's candidate in Venezuela's July 2024 election after María Corina Machado was barred?", ["Delcy Rodríguez", "Edmundo González", "Hugo Chávez", "Jorge Rodríguez"], 1, "Edmundo González stood in Machado's place after she was barred from running."),
        q("recall", "Who became Venezuela's interim president after US forces seized Nicolás Maduro in January 2026?", ["María Corina Machado", "Edmundo González", "Delcy Rodríguez, Maduro's vice president", "Lula da Silva"], 2, "Delcy Rodríguez, Maduro's vice president, took over as interim president."),
        q("inference", "Why did the opposition's decision to upload voting tallies matter so much in 2024?", ["Tallies let outsiders check the result the government declared without publishing its own", "Tallies decide who gets oil contracts", "Tallies are the only votes that count under Venezuelan law, so uploading them changed the official result", "Tallies replace the need for an election"], 0, "Without published tallies, the official result could not be checked; the opposition's copies were the main evidence for its claim."),
        q("inference", "Why might many Latin American governments criticise the 2026 raid even if they did not support Maduro?", ["They believed that Maduro had won the 2024 election fairly and wanted him to finish the term that voters had given him", "They fear a precedent of a powerful neighbour removing leaders by force, with a long regional history behind it", "They were all allied with Russia", "The raid broke a trade agreement"], 1, "Sovereignty and the memory of past US interventions, such as Panama in 1989, shape how the region sees such actions."),
        q("critical", "A post says Venezuela \"is now a democracy\" because Maduro is gone. What is the most careful response?", ["Agree, because the leader who blocked free elections has gone and an interim president has taken over", "Ask whether a date has been set for free elections and whether the electoral body has been reformed", "Assume nothing has changed at all", "Wait for the Nobel committee to decide"], 1, "A change of leader is not the same as a democratic transition; look for concrete steps like an election date and a trusted electoral authority."),
      ],
      exercise: {
        prompt: "Imagine you advise a Latin American government. Explain the main argument for and against welcoming the US removal of Maduro, and say what you would watch for next in Venezuela.",
        concepts: [
          { label: "an argument for", stems: ["fraud", "stolen", "democra", "repress", "dictator", "free"] },
          { label: "an argument against", stems: ["sovereign", "precedent", "interven", "international law", "monroe", "force"] },
          { label: "what to watch", stems: ["election", "vote", "tall", "machado", "gonzález", "gonzalez", "rodríguez", "rodriguez", "oil"] },
        ],
        minWords: 50,
      },
    },
    {
      id: "hs-cuba",
      timely: "2026-12-31",
      title: "Cuba: How Far Can Pressure Go?",
      minutes: 10,
      hook: "Cuba lies 90 miles (145 km) from Florida and has been at odds with Washington since 1959. In 2026 the US cut off most of its oil, charged a former president with murder and, on 28 December, bombed a shipyard in Havana. What is the goal, and can force or pressure reach it?",
      sections: [
        {
          heading: "Neighbours with a long memory",
          paras: [
            "The US fought Spain in Cuba in 1898 and then held heavy influence over the new republic. It has kept a naval base at Guantanamo Bay since 1903. In 1959 Fidel Castro overthrew a US-backed government, took over American-owned businesses and turned to the Soviet Union.",
            "Washington answered with a trade embargo in the early 1960s, a failed CIA-backed invasion at the Bay of Pigs in 1961, and the 1962 missile crisis. A 1996 law, the Helms-Burton Act, wrote the embargo into US law, so a president cannot simply end it: Congress has to act. A short thaw brought embassies back in 2015 under Barack Obama and Raúl Castro, but it did not last.",
          ],
        },
        {
          heading: "2026: maximum pressure",
          paras: [
            "Cuba burns imported oil to make much of its electricity. Venezuela sent about 35,000 barrels a day, roughly half of what the island needed. That ended in January 2026, when US forces seized Venezuela's leader Nicolás Maduro. President Trump then threatened tariffs on any country that sent Cuba oil, and the US seized a number of shipments.",
            "The results were severe. Blackouts have lasted whole days, and by September 2026 the grid had failed partly or completely at least 6 times in the year. Hospitals, schools and tourism suffered, and food and medicine ran short. A Russian tanker was allowed through in March with about 730,000 barrels, which experts said would last only weeks.",
            "The US also added sanctions on officials and state companies. In May 2026 it charged Raúl Castro, then 94, with murder over the shooting down of 2 civilian planes in 1996, which killed 4 people. Cuba called the case a political manoeuvre with no legal basis.",
          ],
        },
        {
          heading: "What each side says",
          paras: [
            "The Trump administration calls Cuba a national security threat with ties to Russia, China and Iran, and blames the energy crisis on bad management by a corrupt elite. Secretary of State Marco Rubio, whose parents came from Cuba, says the system has failed and must change.",
            "President Miguel Díaz-Canel says the US is trying to suffocate the economy, and his foreign minister calls the measures \"collective punishment\". Cuba has also offered talks and announced 176 economic reforms, such as looser limits on private firms. In December 2026 it announced pardons for 709 prisoners, a step Pope Leo welcomed, though opposition media could confirm only a handful of releases at first.",
          ],
        },
        {
          heading: "28 December: from pressure to force",
          paras: [
            "At 2 a.m. Florida time on 28 December 2026, US F-35 jets struck a naval shipyard in the port of Havana. It was the first US attack on Cuba since the Bay of Pigs in 1961. Trump said the site was used to build and test attack drones that could threaten the United States, and that it had been destroyed.",
            "Those are the attacker's claims. The first pictures from Havana showed smoke over a warehouse on a navy base, which supports the claim that it was hit. They do not show what was stored inside. Weapons experts doubt that Cuba's drones could seriously threaten the US mainland, and senior Democrats who were briefed said they saw no evidence of an immediate threat. Cuba says 1 person was injured and denies that it had any weapons aimed at the US.",
            "Cuba answered with diplomacy, not force. It cut diplomatic relations with Washington, ordered US diplomats to leave and asked for an emergency meeting of the UN Security Council, where the US can veto any decision. Díaz-Canel said Cuba would do everything possible to avoid an escalation. Trump said he wanted a \"free Cuba\", offered talks for a \"short period\" and warned: \"We're not finished.\"",
            "Other governments split. France and the UN's leader said the strike broke international law, the UK said it could not support it, and Brazil, Canada and Mexico together called for restraint. Colombia and Argentina praised it. The Security Council met on 29 December 2026. Russia and China condemned the strike, and US ambassador Mike Waltz defended it without new evidence. The lesson \"When Is It Legal to Use Force?\" covers that debate.",
            "Contacts may continue in private. On 29 December 2026 Trump said Rubio was holding \"extremely good talks\" with people in Cuba every day, and warned that US patience has limits. A day later Cuba's ambassador to the UN denied it. He told Bloomberg that the 2 sides had not spoken before, during or after the strike, and that Cuba does not negotiate under pressure. 1 of the 2 accounts must be wrong or incomplete, so wait for proof before you believe either.",
          ],
        },
      ],
      caseStudy: {
        title: "Would the Venezuela plan work in Cuba?",
        paras: [
          "Before the strike, US forces held training exercises near Cuban waters. Trump said some governments \"are going to topple\", and Díaz-Canel said Cuba would be \"hell on earth for any invader\". BBC Verify found no obvious build-up of US ships or aircraft on public tracking sites. The strike that followed used jets firing from outside Cuban airspace, and Bloomberg reported that ships and spy planes had moved into place quietly. No public sign of a build-up does not mean that nothing is coming.",
          "A strike on 1 site is not regime change. Some US politicians want a raid like the one that captured Maduro. Many experts doubt it would work the same way. In Venezuela the vice-president took over and dealt with Washington. In Cuba 1 party has ruled for more than 60 years, the military runs much of the economy, and there is no obvious successor. Cuba also has no oil to sell to pay for rebuilding.",
          "Politics in Washington matters too. The Constitution gives Congress the power to declare war, though presidents have often ordered limited operations without a vote. Democrats take control of both chambers on 3 January 2027. Senator Jack Reed, who will chair the Armed Services Committee, had warned that military action would be \"an invitation to disaster\" and compared it to the occupation of Iraq. The lesson \"Who Decides When a Country Goes to War?\" covers that argument.",
        ],
      },
      keyTerms: [
        { term: "Embargo", meaning: "A government's ban on its own people and companies trading with another country." },
        { term: "Blockade", meaning: "Stopping goods from reaching a country, including goods from others. In the strict legal sense it uses military force and counts as an act of war." },
        { term: "Coercion", meaning: "Using threats or pain, economic or military, to make another government change what it does." },
        { term: "Regime change", meaning: "Replacing another country's government or system, not just its policies." },
        { term: "Guantanamo Bay", meaning: "A US naval base on Cuban soil since 1903. Cuba wants it back." },
      ],
      takeaways: [
        "The embargo is more than 60 years old. What changed in 2026 is that the US also worked to stop other countries' oil.",
        "Pressure works best when the target can see a deal it could survive. If the goal is regime change, leaders have little reason to give in.",
        "A plan that worked in 1 country may fail in the next: Cuba lacks Venezuela's oil income and an obvious successor.",
      ],
      questions: [
        q("recall", "Why did Cuba lose about half of its oil supply in January 2026?", ["Its own oil wells ran dry", "Shipments from Venezuela stopped after the US seized Nicolás Maduro", "Russia raised its prices", "A hurricane destroyed its ports"], 1, "Venezuela had been sending about 35,000 barrels a day, roughly half of Cuba's needs."),
        q("recall", "Why can't a US president simply end the Cuba embargo?", ["The UN controls it", "A 1996 law wrote it into US law, so Congress has to act", "The embargo is part of a treaty, so Cuba and the UN would both have to agree", "The Supreme Court ordered it to stay"], 1, "The Helms-Burton Act of 1996 turned the embargo into law. A president can ease parts of it but not end it alone."),
        q("inference", "How do tariff threats against oil suppliers go further than the older embargo?", ["They only affect American companies", "They push other countries to stop trading with Cuba too", "They lower the price of oil for Cubans", "They limit what American companies may sell, while the embargo covers only Cuban goods"], 1, "An embargo limits a country's own trade. Threatening others with tariffs spreads the pressure to their trade as well."),
        q("inference", "Why might Cuba's leaders refuse to give in even as the economy collapses?", ["They are not affected by blackouts", "If they believe the goal is to remove them, giving in offers them no safe way out", "They expect the embargo to end by itself", "The constitution bans talks with the US"], 1, "Coercion needs a believable reward for giving in. Leaders who expect to be toppled either way tend to hold on."),
        q("critical", "After the 28 December strike, a post says \"Cuba's drone threat has been proven and wiped out\". What is the most careful reading?", ["It is settled, because the US president announced it", "The strike is confirmed, but what was stored there and how much was destroyed are still US claims", "The strike never happened, because Cuba had not replied", "It is settled, because pictures of smoke over a navy base show that drones and missiles were stored there and were destroyed"], 1, "Pictures of smoke support the claim that a warehouse was hit. They cannot show what was inside. Separate the event, which is confirmed, from the attacker's description of it."),
      ],
      exercise: {
        prompt: "You advise a US senator. Can economic pressure alone change Cuba's government? Give 1 reason it might, 1 reason it might not, and 1 cost for ordinary Cubans.",
        concepts: [
          { label: "how pressure could work", stems: ["pressure", "sanction", "oil", "embargo", "blockade", "deal", "reform", "talk"] },
          { label: "why leaders may resist", stems: ["resist", "surviv", "regime", "military", "successor", "party", "refus", "topple"] },
          { label: "the cost for ordinary people", stems: ["blackout", "food", "medicine", "hospital", "electric", "humanitarian", "suffer", "migra"] },
        ],
        minWords: 50,
      },
    },
    {
      id: "hs-yemen",
      timely: "2026-12-27",
      title: "Yemen: How a Local War Shakes World Trade",
      minutes: 10,
      hook: "In December 2026 missiles aimed at Saudi Arabia's capital came from 1 of the poorest countries in the Middle East. How did an armed group from Yemen's mountains gain the power to push up the price of oil?",
      sections: [
        {
          heading: "1 country, several powers",
          paras: [
            "North and South Yemen united in 1990, but no government has controlled the whole country since 2014. To read the news from Yemen, first ask which Yemen is speaking:",
          ],
          bullets: [
            "The Houthis hold the capital, Sanaa, and much of the north-west. That is between a quarter and a third of the land, but about three-quarters of the people live there. They come from the Zaidi minority, a branch of Shia Islam, and Abdul Malik al-Houthi has led them since 2004",
            "The internationally recognised government sits in the southern port of Aden. A Presidential Leadership Council led by Rashad al-Alimi runs it, with Saudi money and air power behind it",
            "Southern separatists want South Yemen back. They fought the Houthis too, but in January 2026 the council expelled their leader and accused him of treason",
          ],
        },
        {
          heading: "From civil war to uneasy truce",
          paras: [
            "The Houthis fought several rebellions against the government in the 2000s. In 2014 they captured Sanaa. In 2015 Saudi Arabia, afraid that its rival Iran would gain a foothold on its border, led a group of Arab states into the war. Years of air strikes did not drive the Houthis out.",
            "The fighting has reportedly killed more than 150,000 people. The UN says more than 22 million need aid. A truce in 2022 stopped most of the fighting, and an informal ceasefire held for about 4 years.",
            "In those years the Houthis grew stronger. From late 2023 they attacked ships in the Red Sea, saying they were supporting Palestinians in Gaza. UN experts said in 2024 that weapons, money and training from Iran and its allies had turned them into a powerful military force. Iran says it supports them only politically.",
          ],
        },
        {
          heading: "2026: the truce breaks",
          paras: [
            "After the US and Israel attacked Iran in February 2026, the region's old conflicts heated up again. In July the Houthis declared a \"maritime embargo\" on Saudi Arabia and began firing at its airports, oil sites and tankers. They said they were answering a Saudi blockade of their ports and an air strike on Sanaa's airport.",
            "In September they raced down the Red Sea coast and took land overlooking the Bab al-Mandab Strait. Government forces said they won it back in October. In November they pulled out again to defend Aden, and Houthi media said the group had moved in.",
            "Both sides now hit cities. A missile killed 13 people at Riyadh's airport on 10 October, and falling debris killed 2 women in the city on 26 December. Saudi-led forces have carried out hundreds of air strikes on Houthi areas. The Houthis say these have killed hundreds of civilians, while the government counted 2,785 deaths in its own areas between July and late December. Each side counts mainly its own dead, so no single number tells the whole story.",
          ],
        },
        {
          heading: "Why 1 strait matters so much",
          paras: [
            "Bab al-Mandab is the narrow southern gate of the Red Sea. In normal times about 12% of world trade passes through it, on the way to or from the Suez Canal.",
            "In 2026 it mattered even more. When Iran choked off the Strait of Hormuz, Saudi Arabia switched to its backup plan. It pumped oil across the country by pipeline to Yanbu, a port on the Red Sea, and loaded tankers there. Ships from Yanbu to Asia sail south, straight past Yemen. So the Houthi advance put the backup route in danger as well, and oil prices jumped.",
            "The Houthis say every ship is safe except Saudi ones. A threat does not have to stop all traffic to work. It only has to make owners and insurers doubt whether the trip is worth the risk.",
          ],
        },
      ],
      caseStudy: {
        title: "Taiz: a city under siege",
        paras: [
          "Taiz is Yemen's third-largest city and lies on the road to Aden. Between 600,000 and 1 million people live there, under government control. In October 2026 Houthi forces surrounded it completely.",
          "In November the BBC reached 7 people inside. They said very little food could get in and that prices of rice, sugar and cooking oil had doubled or tripled. The governor said hospitals had lost 70% of their capacity and 120 health centres had closed. The BBC could not check his figures independently. The Houthi leader has said that routes into the city are open for food and medicine, which people inside dispute.",
          "The war hurts people far from the front too. Aid groups have left Houthi areas after staff were detained and equipment was seized, and donors have cut money. The Houthis accused aid workers of spying, which the UN rejects.",
        ],
      },
      keyTerms: [
        { term: "Houthis", meaning: "An armed political and religious movement from northern Yemen, officially called Ansar Allah, that has held the capital since 2014." },
        { term: "Bab al-Mandab", meaning: "The narrow strait between Yemen and the Horn of Africa that links the Red Sea to the Indian Ocean." },
        { term: "Internationally recognised government", meaning: "The government that most countries and the UN treat as legal, even if it does not control the whole country." },
        { term: "Siege", meaning: "Surrounding a place and cutting off its supplies to force it to give in." },
        { term: "Proxy", meaning: "A group that fights with support from an outside power and serves some of its aims." },
      ],
      takeaways: [
        "Being recognised and being in control are different things. Yemen's recognised government does not hold the capital.",
        "A backup route helps only if it does not depend on another weak point. Saudi Arabia swapped Hormuz for Bab al-Mandab.",
        "Iran backs the Houthis, but they also have their own history and goals. Calling them only a proxy hides half of the story.",
      ],
      questions: [
        q("recall", "Who controls Yemen's capital, Sanaa?", ["The internationally recognised government", "The Houthis, since 2014", "Saudi Arabia", "Southern separatists"], 1, "The Houthis captured Sanaa in 2014. The recognised government is based in Aden."),
        q("recall", "What did Saudi Arabia do when Iran choked off the Strait of Hormuz?", ["It stopped selling oil until the war was over", "It sent oil by pipeline to a port on the Red Sea", "It paid Iran a fee to let its tankers through the strait", "It moved its oil by rail to Yemen"], 1, "The pipeline ends at Yanbu on the Red Sea, so tankers no longer had to pass Iran."),
        q("inference", "Why did the Houthi advance in September 2026 push up oil prices?", ["The Houthis had captured the largest oil fields in Saudi Arabia", "It threatened the route Saudi Arabia was using to avoid Hormuz", "Yemen is the world's biggest oil exporter", "It closed the Suez Canal"], 1, "Tankers from the Red Sea port to Asia pass Bab al-Mandab, so 2 routes were at risk at once."),
        q("inference", "The Houthis hold no more than a third of Yemen's land. Why does that figure understate their power?", ["They also control Aden", "About three-quarters of Yemenis live in the areas they hold", "The rest of Yemen is under water", "The UN recognises them as the government"], 1, "Much of the land outside their control has few people. Population, the capital and the coast matter more than area."),
        q("critical", "A strike kills 17 people in Sanaa. The Houthis blame Saudi aircraft. Yemen's government says a Houthi missile fell there. How should you report it?", ["Blame Saudi Arabia, because the Houthis were closer to the scene", "Say that people were killed, give both claims with their sources, and say that neither is confirmed", "Blame the Houthis, because the government is recognised", "Leave the story out until a court decides"], 1, "This happened on 22 December 2026. Both sides have a reason to blame the other, so name who says what and look for independent evidence."),
      ],
      exercise: {
        prompt: "You advise a shipping company whose tankers sail from the Red Sea to Asia. The Houthis say that only Saudi ships are targets. Would you keep using the route? Give your choice, the main risk and 1 thing you would watch.",
        concepts: [
          { label: "a clear choice", stems: ["keep", "continue", "avoid", "reroute", "stop", "wait", "use the route", "around africa", "would"] },
          { label: "the main risk", stems: ["attack", "missile", "drone", "crew", "insur", "mistak", "risk", "cost", "delay"] },
          { label: "a sign to watch", stems: ["watch", "sign", "truce", "ceasefire", "talks", "strike", "if ", "monitor", "statement"] },
        ],
        minWords: 45,
      },
    },
    {
      id: "hs-sudan",
      timely: "2026-12-29",
      title: "Sudan: The War the World Overlooks",
      minutes: 10,
      hook: "Since April 2023 a war between 2 generals has driven about 12 million people from their homes, the largest displacement crisis in the world. In December 2026 it reached the border with Ethiopia. How did it start, and why is it so hard to stop?",
      sections: [
        {
          heading: "2 generals, 1 country",
          paras: [
            "In 2019 huge street protests ended the 30-year rule of Omar al-Bashir. The army removed him, then agreed to share power with civilians. In October 2021 it took full control in a coup led by 2 men: General Abdel Fattah al-Burhan, head of the army, and his deputy, General Mohamed Hamdan Dagalo, known as Hemedti.",
            "Hemedti leads the Rapid Support Forces (RSF), a paramilitary force of about 100,000. It grew out of the Janjaweed, militias accused of genocide in the western region of Darfur in the 2000s. The 2 generals fell out over a plan to merge the RSF into the army: how it would happen, and who would command the new force. Shooting began on 15 April 2023. Who fired first is disputed.",
          ],
        },
        {
          heading: "A country cut in 2",
          paras: [
            "The RSF seized most of the capital, Khartoum. The government fled to Port Sudan on the Red Sea, and the army won Khartoum back in March 2025. In the west the opposite happened. After an 18-month siege the RSF captured El Fasher, the army's last big city in Darfur, in October 2025. A UN report says more than 6,000 people were killed in 3 days. The RSF admits \"violations\" but says the scale is exaggerated.",
          ],
          bullets: [
            "The army holds most of the north and east, including Khartoum and Port Sudan",
            "The RSF holds almost all of Darfur in the west and has set up its own rival government",
            "Kordofan, in the centre, has oil and gold and links the 2 halves. It became the main front in 2026",
          ],
        },
        {
          heading: "Outside hands",
          paras: [
            "Neither side makes all its own weapons. The army accuses the United Arab Emirates (UAE) of arming the RSF, and UN experts and rights groups have made similar claims. The UAE denies it. Egypt, which shares the Nile with Sudan, is seen as the army's main backer, and the army flies Turkish-made drones.",
            "Gold matters too. Hemedti controls gold mines, and gold can be sold abroad to pay for a war. When both sides have income and suppliers, neither is forced to stop.",
          ],
        },
        {
          heading: "December 2026: the war reaches Ethiopia's border",
          paras: [
            "On 27 December 2026 Sudan called Ethiopia an \"aggressor state\" and called its ambassador home. It says it has evidence that Ethiopia lets RSF fighters attack from its land. Ethiopia denies this. About 5,000 people fled the border town of Gallabat in 1 day.",
            "The UN's leader warned that a wider war would be devastating for civilians across the Horn of Africa. The area was already fragile: Gedaref, the Sudanese state under attack, shelters more than 55,000 refugees and 150,000 people displaced from other parts of Sudan.",
          ],
        },
      ],
      caseStudy: {
        title: "Why ceasefires keep failing",
        paras: [
          "In September 2025 the US, Saudi Arabia, Egypt and the UAE proposed a 3-month humanitarian truce, then a permanent ceasefire and a return to civilian rule. In November, days after taking El Fasher, the RSF said yes. The army's side said it would stop only if the RSF broke up and gave up its weapons. A day after the RSF's statement, drones were reported over Khartoum.",
          "Look at the incentives. The RSF had just won a city, so a truce would have protected its gains. For the army, a truce would have accepted a country cut in 2. Each side also thinks that losing means the end: in 2026 a court under the army's control sentenced Hemedti to death in his absence.",
          "The mediators had a problem as well. The army sees 1 of the 4, the UAE, as its enemy's supplier. A mediator needs influence over the fighters, but the countries with the most influence are often those accused of taking part.",
        ],
      },
      keyTerms: [
        { term: "Paramilitary", meaning: "An armed force organised like an army but separate from the regular army." },
        { term: "Rapid Support Forces (RSF)", meaning: "The paramilitary group led by Hemedti that has fought Sudan's army since April 2023." },
        { term: "Darfur", meaning: "A region in western Sudan, about the size of France, where mass killings in the 2000s led to charges of genocide." },
        { term: "Internally displaced people", meaning: "People forced from their homes who are still inside their own country." },
        { term: "Humanitarian truce", meaning: "A pause in fighting, for a limited time, to let aid reach civilians." },
      ],
      takeaways: [
        "The war began as a power struggle between 2 generals who had carried out a coup together.",
        "Outside weapons and gold money let both sides keep fighting, so pressure on their suppliers matters as much as pressure on them.",
        "A truce that freezes the map helps whoever has just gained ground. Ask who benefits from stopping today.",
      ],
      questions: [
        q("recall", "What was the main dispute that turned the 2 generals against each other in 2023?", ["How the RSF would be merged into the army, and who would command it", "Whether Sudan should let South Sudan become an independent country", "How to divide the income from ships that use Port Sudan on the Red Sea", "Whether to join Ethiopia's war"], 0, "The plan would have ended the RSF as a separate force. Neither general wanted to lose power."),
        q("recall", "Which area does the RSF control almost completely?", ["Port Sudan and the Red Sea coast", "Khartoum, the capital", "Darfur, in the west", "The Nile valley near Egypt"], 2, "It captured El Fasher, the army's last big city in Darfur, in October 2025. The army holds Khartoum and most of the north and east."),
        q("inference", "The RSF accepted a truce days after it captured El Fasher. The army's side did not. What best explains the difference?", ["The RSF had run out of fighters and could not have continued the war for another week", "A truce would lock in the RSF's gains, while the army would have to accept a divided country", "The army had not been told about the proposal", "The army had already won the war in Darfur and saw no reason to talk"], 1, "Whoever has just gained ground has the most to win from freezing the map."),
        q("inference", "Why do gold mines and foreign suppliers make this war longer?", ["They make both sides richer than their neighbours", "They let each side replace lost weapons and pay fighters, so neither is forced to stop", "They mean that most Sudanese people support the war because it creates jobs in mining", "They bring in UN peacekeepers"], 1, "Wars often end when 1 side can no longer pay or arm its fighters. Outside income delays that moment."),
        q("critical", "Sudan says it has evidence that Ethiopia lets the RSF attack from its land. Ethiopia denies it. How should an analyst report this?", ["\"Ethiopia has invaded Sudan\", because Sudan's government has evidence and called its ambassador home", "\"Sudan made up the story\", because Ethiopia denied it", "\"Sudan accuses Ethiopia of helping the RSF. Ethiopia denies it\", then look for independent proof", "Leave the story out until 1 side admits it"], 2, "Both governments have reasons to say what they say. Report who claims what, then look for evidence from others, such as satellite pictures or UN investigators."),
      ],
      exercise: {
        prompt: "You advise a mediator who wants a truce in Sudan. Explain why 1 side might refuse, name 1 outside country or source of money you would put pressure on, and say how you would protect civilians while talks go on.",
        concepts: [
          { label: "why a side might refuse", stems: ["gain", "territor", "lose", "power", "trust", "divid", "weapon", "win", "surviv"] },
          { label: "outside pressure", stems: ["uae", "emirates", "egypt", "ethiopia", "gold", "arms", "suppl", "sanction", "turk"] },
          { label: "protecting civilians", stems: ["aid", "civilian", "corridor", "food", "hospital", "convoy", "safe", "monitor"] },
        ],
        minWords: 50,
      },
    },
    {
      id: "hs-south-asia",
      title: "India, Pakistan and China",
      minutes: 9,
      hook: "3 nuclear-armed neighbours, 2 disputed borders high in the Himalayas, and a river treaty that survived 3 wars until 2025.",
      sections: [
        {
          heading: "Partition and Kashmir",
          paras: [
            "British India was partitioned in 1947 into India and Pakistan, amid violence that killed hundreds of thousands and displaced around 15 million people. Both claim the region of Kashmir, divided by a Line of Control; they fought over it in 1947, 1965 and 1999 (the Kargil conflict), and also went to war in 1971.",
            "India first tested a nuclear device in 1974; both countries tested weapons in 1998. Since then, crises have followed a pattern: a militant attack in India, Indian retaliation, then outside pressure to step back from the brink.",
          ],
        },
        {
          heading: "2025: the latest crisis",
          paras: [
            "In April 2025 militants killed 26 people, mostly tourists, at Pahalgam in Indian-administered Kashmir. India blamed Pakistan-based groups, which Pakistan denied. India put the 1960 Indus Waters Treaty \"in abeyance\" and in May launched strikes on Pakistan; days of missile, drone and air clashes followed before a ceasefire on 10 May.",
            "The crisis showed how quickly 2 nuclear powers can climb the escalation ladder, and how each side tells the story differently afterwards.",
          ],
        },
        {
          heading: "The China factor",
          paras: [
            "India and China share a long, disputed Himalayan border, the Line of Actual Control. In June 2020 a clash in the Galwan Valley killed 20 Indian soldiers and at least 4 Chinese soldiers by China's own count, the deadliest clash there in decades. The 2 sides agreed on patrolling arrangements in late 2024 to ease tension.",
            "China is Pakistan's closest partner and main arms supplier, and the China–Pakistan Economic Corridor is a flagship of its Belt and Road Initiative. India, meanwhile, has deepened ties with the US, Japan and Australia through the Quad.",
          ],
        },
      ],
      caseStudy: {
        title: "The Indus Waters Treaty",
        paras: [
          "Signed in 1960 with the World Bank's help, the treaty divided the rivers of the Indus basin: the eastern rivers to India, the western rivers mostly to Pakistan, whose farms depend heavily on them. It survived the wars of 1965, 1971 and 1999.",
          "India's 2025 decision to hold the treaty in abeyance alarmed Pakistan, which said any attempt to stop its water would be treated as an act of war. Water, like energy, can become a weapon.",
        ],
      },
      keyTerms: [
        { term: "Partition", meaning: "The 1947 division of British India into India and Pakistan." },
        { term: "Line of Control", meaning: "The ceasefire line dividing Indian- and Pakistani-administered Kashmir." },
        { term: "Line of Actual Control", meaning: "The loosely defined, disputed border between India and China." },
        { term: "Escalation ladder", meaning: "The steps by which a conflict can intensify, from threats to limited strikes to full war." },
      ],
      takeaways: ["Kashmir has driven 3 wars and many crises between India and Pakistan.", "Nuclear weapons raise the stakes of every India–Pakistan crisis.", "China ties the 2 rivalries together as Pakistan's partner and India's rival."],
      questions: [
        q("recall", "In what year did India and Pakistan both test nuclear weapons?", ["1947", "1974", "1998", "2025"], 2, "Both tested in 1998 (India's first test of a device was in 1974)."),
        q("recall", "What did India do to the Indus Waters Treaty in 2025?", ["Signed it for the first time", "Put it in abeyance", "Gave it to China", "Expanded it"], 1, "India put the treaty in abeyance after the Pahalgam attack."),
        q("inference", "Why do outside powers rush to mediate India–Pakistan crises?", ["To sell weapons", "Because escalation between 2 nuclear powers could be catastrophic", "Because both are NATO members, so the alliance would have to join in", "Because Kashmir is a UN territory"], 1, "Nuclear risk makes even limited fighting a global concern."),
        q("inference", "How does China's partnership with Pakistan affect India's strategy?", ["India must prepare for pressure on 2 fronts and looks for partners like the Quad", "India joins the Belt and Road", "It has no effect, because the Himalayas keep the 3 countries apart", "India leaves the UN"], 0, "Facing 2 rivals that cooperate pushes India toward partners of its own."),
        q("critical", "After the May 2025 clashes, both governments claimed victory. What is the most careful reading?", ["Both are right", "Treat both claims as self-serving and look for independent evidence like satellite imagery", "Believe the larger country", "Believe whoever spoke first"], 1, "Victory claims after a short war are political messaging until independently checked."),
      ],
      exercise: {
        prompt: "Explain how water, nuclear weapons and China each make the India–Pakistan rivalry more dangerous or harder to solve.",
        concepts: [
          { label: "water", stems: ["water", "indus", "river", "treaty"] },
          { label: "nuclear risk", stems: ["nuclear", "escalat", "deterr"] },
          { label: "the China factor", stems: ["china", "chinese", "beijing", "belt and road", "cpec"] },
        ],
        minWords: 50,
      },
    },
  ],
};
