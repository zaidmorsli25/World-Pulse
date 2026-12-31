// In-depth guides for the Reading Room: long-form, original explainers on the biggest ongoing
// stories, written in WorldPulse's own words. Facts come from the approved outlets' reporting
// (listed under each guide) and the stories already published on the map. Shipped in the app
// bundle, so they are cached by the service worker and readable offline.
import type { Publication } from "@/lib/types";

export interface GuideChapter {
  heading: string;
  paragraphs: string[];
}

export interface Guide {
  /** matches a trend id when the guide belongs to a trend */
  id: string;
  title: string;
  dek: string;
  /** date the facts were last checked (YYYY-MM-DD) */
  asOf: string;
  minutes: number;
  chapters: GuideChapter[];
  players: { name: string; role: string }[];
  terms: { term: string; meaning: string }[];
  watch: string[];
  sources: { publication: Publication; headline: string; url: string }[];
}

export const GUIDES: Guide[] = [
  {
    id: "the-us-israel-war-with-iran",
    title: "The US-Israel war with Iran",
    dek: "How a decades-long standoff over Iran's nuclear programme became open war, why a narrow strip of sea matters so much, and why the fighting reaches your energy bill.",
    asOf: "2026-12-31",
    minutes: 15,
    chapters: [
      {
        heading: "The short version",
        paragraphs: [
          "On 28 February 2026 the United States and Israel launched large, coordinated air strikes on Iran, aimed at destroying its military and nuclear capabilities. Iran's Supreme Leader, Ayatollah Ali Khamenei, was killed in the opening strikes along with several of the country's top commanders. Iran answered by firing missiles and drones at Israel and at the Gulf Arab states that host American troops, and by asserting control over the Strait of Hormuz, the sea lane that carries a large share of the world's oil and gas.",
          "Since then the war has moved through ceasefires, an interim deal, a collapse back into fighting, and a long, grinding standoff. By late December 2026 the heavy bombing had stopped but the war had not ended. Talks had stalled, the US was enforcing a naval blockade of Iranian ports, and Iran was attacking ships at a record rate. The effects are felt far away: in higher gas prices in Europe, in a reignited war in Yemen, and in the nervousness of every country that depends on shipping through the Gulf.",
        ],
      },
      {
        heading: "Roots: a 40-year standoff",
        paragraphs: [
          "Iran has been ruled since its 1979 revolution by a Shia Islamic system led by a Supreme Leader. The revolution turned Iran from a close US ally into one of its fiercest opponents, and Iran has long described Israel as an illegitimate state. Over the decades Iran built a network of allied armed groups across the region, often called the 'axis of resistance': Hezbollah in Lebanon, the Houthis in Yemen, militias in Iraq and Syria, and Hamas in Gaza.",
          "At the centre of the conflict is Iran's nuclear programme. Iran says it enriches uranium only for civilian energy and medicine. Israel and the US fear it is keeping open the option of building a nuclear weapon, because uranium enriched to very high levels can be used in a bomb. A 2015 deal limited Iran's programme in return for lifting sanctions, but the US left that deal in 2018 during President Trump's first term, and Iran then expanded its enrichment.",
          "The immediate prelude came in June 2025, in what became known as the 12-day war. Israel struck Iranian nuclear and military sites on 13 June 2025, and the US then bombed the nuclear sites at Natanz, Fordow and Isfahan. A US-brokered ceasefire ended that round, but talks between Washington and Tehran broke down afterwards.",
        ],
      },
      {
        heading: "Why the war started in February 2026",
        paragraphs: [
          "Iran entered 2026 weakened. Large protests over inflation and the battered post-war economy spread in late 2025 and early 2026, and were met with a deadly crackdown and a days-long communications blackout. President Trump publicly encouraged the protesters.",
          "In February 2026 the US and Iran held 3 rounds of indirect talks, mediated by Oman and hosted in Geneva. The 2 sides wanted different things. The US wanted limits on Iran's missiles and its support for armed groups, as well as its nuclear programme. Iran insisted the talks should cover only the nuclear issue. On 19 February Trump gave Iran 15 days to reach a deal. Before that deadline ran out, on 28 February, the US and Israel struck.",
          "The opening strikes were devastating. Alongside Khamenei, they killed the commander of the Revolutionary Guards, the armed forces chief of staff and the defence minister. One Israeli strike hit an elementary school in the southern town of Minab, killing about 175 people, according to reporting at the time. On 8 March 2026 Iran named Khamenei's son, Mojtaba Khamenei, as the new Supreme Leader. He has not been seen in public since, and is believed to have been injured in the first strikes.",
        ],
      },
      {
        heading: "The Strait of Hormuz: the war's pressure point",
        paragraphs: [
          "The Strait of Hormuz is a narrow channel between Iran and Oman, the only sea route out of the Persian Gulf. Tankers carrying oil from Saudi Arabia, Iraq, Kuwait and the UAE, and liquefied natural gas from Qatar, must pass through it. That gives Iran a powerful weapon: it does not need to win battles to hurt its enemies, it only needs to make shipping through the strait dangerous.",
          "Iran asserted control of the strait as soon as the war began. Through spring and summer it repeatedly attacked or threatened ships, while the US tried escorts, an alternative US-overseen shipping route and, from 13 April 2026, a blockade of Iranian ports. Who controls the strait, and whether ships must pay Iran to use it, became the core issue in every negotiation. The US wants it open to all and toll-free, as before the war. Iran's military calls control of the strait an 'unbreakable red line'.",
        ],
      },
      {
        heading: "Ceasefires, a deal, and its collapse",
        paragraphs: [
          "On 7 April 2026 the US and Iran agreed a 2-week ceasefire, which Trump later extended indefinitely. Face-to-face talks in Islamabad, Pakistan, on 12 April lasted hours but produced no agreement. Pakistan and Qatar became the main go-betweens.",
          "In June 2026 the 2 sides reached an interim deal. Trump signed it on 17 June. It called for Iran to dilute its stockpile of highly enriched uranium, and in return waived US sanctions so Iran could sell its oil freely. It also called for the strait to be fully reopened, with wording suggesting Iran would manage traffic.",
          "The deal did not hold. On 25 June 2026 an Iranian drone hit a cargo ship using the US-overseen alternative route, which Iran said broke the deal. The US struck Iranian missile and drone sites; Iran attacked another tanker and hit Kuwait and Bahrain. On 7 July, after more attacks on ships, the US struck more than 60 Revolutionary Guard boats and air-defence sites and brought back oil sanctions. On 8 July Trump declared the ceasefire over, while saying talks could continue. US strikes then widened to bridges and power stations, and the US reimposed its blockade of Iranian ports.",
        ],
      },
      {
        heading: "Where things stand now",
        paragraphs: [
          "By late December 2026 the war was a standoff that one oil analyst called \"no war, no peace\". The all-out bombing was over, but the US and Iran still exchanged strikes from time to time. In November US jets hit a missile site on Iran's Qeshm Island, and Iranian drones flew at Kuwait for the first time in 2 months. On 26 November 2 Italian technicians were killed in a drone strike in Kuwait that Kuwait and Italy blamed on Iran, which denied it. A US F-16 went down near the strait on 4 December; its pilot was rescued, and the cause was still being investigated.",
          "The main fight is now over shipping. At least 13 vessels were attacked in and around the Strait of Hormuz between 14 and 20 December 2026, the most in any week of the war, BBC Verify found. Experts say Iran wants to break the blockade, which has stopped its own oil exports. Yet oil kept moving. The US military was helping about 33 ships a day through the strait, and crude flows were at about 68% of their pre-war level.",
          "Politics has shifted too. Republicans lost control of Congress in the November midterm elections, which Vice President JD Vance partly blamed on the war. On 10 December 2026 the US House backed a resolution to stop the fighting unless Congress approves it. On the same day Gadi Eisenkot replaced Benjamin Netanyahu as Israel's prime minister. After the 2 leaders met on 22 December, Trump said he was not planning any immediate military action. Iran says its 7 conditions for reopening the strait are not negotiable. They reportedly include an end to the blockade and the release of frozen money.",
          "By the end of the month the mood had darkened again. On 30 December 2026 the New York Times and the Wall Street Journal reported that Trump was weighing a new round of major strikes, frustrated by stalled talks and by the attacks on ships. Both said he had not made a final decision.",
        ],
      },
      {
        heading: "The wider war: Lebanon, Yemen and Iraq",
        paragraphs: [
          "The war also spread through Iran's allies. Israel fought Hezbollah in southern Lebanon from early March 2026, before the 2 countries began their first direct talks in decades. Lebanon's government has told Hezbollah to give up its weapons, and the group's supporters have protested for weeks. On 26 December an Israeli strike near Beirut killed Bilal Abu Issa, Hezbollah's top military commander.",
          "In Yemen, a 4-year informal ceasefire fell apart in July 2026. The Iran-backed Houthis attacked Saudi airports, oil sites and tankers, and advanced along the Red Sea coast. This threatens the route that Saudi Arabia uses to export oil without passing Hormuz. The Academy lesson \"Yemen: How a Local War Shakes World Trade\" explains why.",
          "In Iraq, militias backed by Iran have attacked US and Saudi targets. The government has promised to disarm them, and in late December 2026 it ordered 3 militia brigades to disband.",
        ],
      },
      {
        heading: "Life inside Iran",
        paragraphs: [
          "Ordinary Iranians are paying a high price. Official inflation reached 80.1% in December 2026, the highest since the Second World War. Iran has the world's second-largest gas reserves, but it closed offices for a day in December to save fuel and slow a flu outbreak. Officials say attacks on gas facilities cut production by about 15%. Shortages existed before the war as well, after years of sanctions and low investment.",
          "Rights groups say the state has become harsher. The US-based group Hrana has identified more than 7,000 people killed in the January crackdown, most of them protesters. The UN says at least 74 people were executed on national security grounds in the 9 months to December. Many activists say the war lets the authorities justify repression as defence against foreign enemies. Iran's embassy in London has said that its law bans torture.",
          "The nuclear question is still open. Before the June 2025 strikes Iran had about 441 kg of uranium enriched to 60%, close to weapons grade. UN inspectors have not been able to check where it is now, and their agency calls this a matter of \"serious proliferation concern\". Iran says its programme is peaceful.",
        ],
      },
      {
        heading: "Why it matters far from the Gulf",
        paragraphs: [
          "The clearest ripple is energy. In March 2026 an Iranian strike hit Qatar's giant Ras Laffan gas plant, one of the world's most important sources of liquefied natural gas. Qatar's exports were badly disrupted, and gas prices jumped around the world. Oil has been less extreme: Brent crude was about $87 a barrel on 21 December, close to its lowest since August but still above the $72 or so it cost before the war. In Britain, wholesale gas prices more than doubled; the energy regulator Ofgem announced on 25 November that the cap on household energy bills will rise 26% in January, mainly because of the conflict, the BBC reports.",
          "Higher energy prices feed into inflation, which affects interest rates, food prices and politics in countries that are nowhere near the fighting. That is why analysts say the path of energy prices depends heavily on whether the war escalates or eases.",
          "There is also a bigger strategic question. Iran's leadership has been gutted and its economy squeezed, but it has shown it can impose huge costs through the strait and through its allies. Whether a weakened Iran ends up more willing to make a deal, or more determined to rebuild its nuclear programme as insurance, is one of the most important open questions in world politics.",
        ],
      },
    ],
    players: [
      { name: "Donald Trump", role: "US president. Ordered the strikes with Israel, signed the June interim deal, then declared the ceasefire over in July. Wants the strait open and toll-free." },
      { name: "JD Vance", role: "US vice president, a lead voice in the summer negotiations." },
      { name: "Benjamin Netanyahu", role: "Israel's prime minister when the war began; he co-launched it and fought Iran's ally Hezbollah in Lebanon." },
      { name: "Gadi Eisenkot", role: "Israel's prime minister since 10 December 2026. He says stopping an Iranian nuclear weapon is his top priority, but calls making regime change a war aim a \"strategic mistake\"." },
      { name: "Mojtaba Khamenei", role: "Iran's Supreme Leader since 8 March 2026, son of Ali Khamenei. Not seen in public since the war began." },
      { name: "Revolutionary Guards (IRGC)", role: "Iran's most powerful military force. Runs the attacks on shipping and on Gulf states." },
      { name: "Qatar and Pakistan", role: "The main mediators. Qatar is also a target: its gas plant was hit and it has been attacked again." },
      { name: "Gulf states", role: "Kuwait, Bahrain, Qatar, the UAE and Saudi Arabia host US forces and have been struck by Iran." },
      { name: "Hezbollah and the Houthis", role: "Iran-backed armed groups in Lebanon and Yemen that widened the war." },
    ],
    terms: [
      { term: "Enrichment", meaning: "Increasing the share of the useful uranium isotope U-235. Low levels fuel power plants; very high levels can be used in a nuclear weapon." },
      { term: "Strait of Hormuz", meaning: "The narrow sea passage between Iran and Oman, the only exit from the Persian Gulf for oil and gas tankers." },
      { term: "Blockade", meaning: "Using naval forces to stop ships entering or leaving a country's ports." },
      { term: "LNG", meaning: "Liquefied natural gas: gas cooled into a liquid so it can be shipped by tanker. Qatar is one of the biggest exporters." },
      { term: "Axis of resistance", meaning: "Iran's name for its network of allied armed groups across the Middle East." },
    ],
    watch: [
      "Whether Trump orders the new strikes that he was weighing at the end of December 2026.",
      "What the new US Congress, controlled by Democrats from 3 January 2027, does to limit the war.",
      "Whether negotiations restart, and who mediates them.",
      "Whether Iranian attacks on Gulf states and on shipping continue, or ease.",
      "Any agreement on who controls the Strait of Hormuz and whether ships pay tolls.",
      "Whether UN inspectors get back to Iran's nuclear sites.",
      "Energy prices this winter, especially gas in Europe.",
      "Signs of who really holds power in Tehran.",
    ],
    sources: [
      { publication: "The New York Times", headline: "Trump weighing new round of major strikes against Iran", url: "https://www.nytimes.com/2026/12/30/us/politics/trump-iran-strikes.html" },
      { publication: "NPR", headline: "The U.S. and Iran blow past red lines as they lurch back toward all-out war", url: "https://www.npr.org/2026/07/18/nx-s1-5898916/us-iran-escalate-strikes" },
      { publication: "BBC News", headline: "Strait of Hormuz ship attacks reach new weekly record", url: "https://www.bbc.co.uk/news/articles/cmn002vzxyg9o" },
      { publication: "BBC News", headline: "No immediate plan for further military action in Iran, says Trump after Eisenkot meeting", url: "https://www.bbc.co.uk/news/articles/cj3vvk1e9wd4o" },
      { publication: "BBC News", headline: "Oil price falls to lowest since August on Iran war peace hopes", url: "https://www.bbc.co.uk/news/articles/c3vg2qy2v857o" },
      { publication: "BBC News", headline: "Pilot rescued after US fighter jet downed in Strait of Hormuz", url: "https://www.bbc.co.uk/news/articles/ck868y92xjy6o" },
      { publication: "BBC News", headline: "Kuwait says it repelled first Iranian attack in two months after US strikes island", url: "https://www.bbc.co.uk/news/articles/cw4gn9jeqjq7o" },
      { publication: "BBC News", headline: "Iran in public shutdown over flu outbreak and gas shortages", url: "https://www.bbc.co.uk/news/articles/cm04w2vdw7d0o" },
      { publication: "BBC News", headline: "'Traumatising a generation': Iranians tell of escalating torture and executions", url: "https://www.bbc.co.uk/news/articles/c9vg2rj3erdmo" },
      { publication: "BBC News", headline: "UN watchdog 'increasingly concerned' over uninspected Iran nuclear site", url: "https://www.bbc.co.uk/news/articles/cm75261e3pdko" },
      { publication: "BBC News", headline: "Hezbollah's top military commander killed in Israeli air strike", url: "https://www.bbc.co.uk/news/articles/cw5yy4l24873o" },
      { publication: "BBC News", headline: "Who are the Houthis in Yemen and what do they want?", url: "https://www.bbc.co.uk/news/articles/cqy7z228kee3o" },
      { publication: "BBC News", headline: "UK household energy bills to rise 26% in January", url: "https://www.bbc.co.uk/news/articles/cv1j6wk020p8o" },
      { publication: "BBC News", headline: "Two Italian technicians killed in drone strike in Kuwait", url: "https://www.bbc.co.uk/news/articles/c39w9y5dx4k5o" },
      { publication: "The Wall Street Journal", headline: "U.S. strikes vessel attempting blockade run near Iran", url: "https://www.wsj.com/world/middle-east/u-s-strikes-vessel-attempting-blockade-run-near-iran-338439e4" },
      { publication: "The New York Times", headline: "Defending Aden: Yemen's holdout against the Houthis", url: "https://www.nytimes.com/video/world/middleeast/100000011300541/defending-aden-yemens-holdout-against-the-houthis.html" },
    ],
  },
  {
    id: "russia-s-war-in-ukraine",
    title: "Russia's war in Ukraine",
    dek: "Why Russia invaded, how the war turned into a grinding fight over land, power plants and long-range strikes, and what is blocking a peace deal.",
    asOf: "2026-12-31",
    minutes: 13,
    chapters: [
      {
        heading: "The short version",
        paragraphs: [
          "On 24 February 2022 Russia launched a full-scale invasion of Ukraine. It is the largest war in Europe since 1945. Almost 5 years later, Russia holds roughly a fifth of Ukraine's territory, mostly in the east and south, and the front line moves slowly at enormous human cost. Estimates reported by the BBC put Ukrainian deaths at about 100,000 troops and 18,000 civilians, probably more; Russian losses are believed to be far higher.",
          "Today the war is fought on 3 fronts at once: the ground war in the east, an air war in which Russia pounds Ukraine's power grid and Ukraine strikes deep into Russia, and a diplomatic contest in which the US is trying to broker a peace deal that both sides can accept.",
        ],
      },
      {
        heading: "Roots: 2014 and before",
        paragraphs: [
          "Ukraine and Russia share centuries of history; Ukraine was part of the Russian Empire and then the Soviet Union until it became independent in 1991. Vladimir Putin, Russia's leader since 2000, has argued that Ukrainians and Russians are 'one people' and has treated Ukraine's turn towards Europe and NATO as a threat.",
          "In 2014 Ukrainians ousted a pro-Russian president after mass protests. Russia responded by seizing and annexing Crimea, and backing armed separatists in the eastern Donbas region (Donetsk and Luhansk). Peace agreements signed in Minsk never ended that war, which killed about 14,000 people before 2022.",
        ],
      },
      {
        heading: "The invasion and how it changed",
        paragraphs: [
          "Russia's 2022 plan seemed to assume Kyiv would fall within days. It did not. Ukrainian forces, armed increasingly by the US and Europe, pushed Russia back from Kyiv in spring 2022 and recaptured large areas around Kharkiv and Kherson that autumn. Russia then annexed 4 Ukrainian regions on paper, although it does not fully control any of them except Luhansk.",
          "From 2023 the war became a war of attrition. A Ukrainian counter-offensive that summer failed to break through Russian defences. Russia slowly advanced in the Donbas at heavy cost. Drones transformed the battlefield: cheap, mass-produced drones now cause much of the killing at the front, and both sides use long-range drones to hit targets hundreds of kilometres away.",
        ],
      },
      {
        heading: "The energy war",
        paragraphs: [
          "Every winter Russia targets Ukraine's power stations, substations and heating systems with missiles and drones, trying to leave civilians without light, heat or water and to wear down the will to fight. Because pumps need electricity, a strike on the grid often cuts off water too. In mid-November 2026 Russia also hit Kyiv with ballistic missiles that disabled 2 of the 9 bridges over the Dnipro river. On 23 December strikes left 360,000 families in Kyiv without power.",
          "Ukraine has hit back with its own long-range campaign. In November 2026 it destroyed a road section and 1 of the 2 arches of the Kerch bridge, which links Russia to occupied Crimea, and more strikes on 19 and 20 December stopped trains for a time. Also, as the New York Times reports, it is widening strikes on Russian oil refineries, fuel depots, weapons plants and ships to cut off the fuel, weapons and money Russia uses to wage the war. In late November a Ukrainian drone strike on Russian ships off Libya drew threats from Libya's eastern forces and a rebuke from Italy's prime minister, Giorgia Meloni, a sign of how far the war now reaches.",
        ],
      },
      {
        heading: "The peace talks",
        paragraphs: [
          "Since returning to office in January 2025 President Trump has pushed to end the war. In November 2025 the US put forward a 28-point peace plan, later cut to about 20 points, along with separate documents on security guarantees and rebuilding Ukraine. In 2026 US envoys, including Steve Witkoff and Jared Kushner, have hosted talks between Ukrainian and Russian officials, several of them in Abu Dhabi. The most tangible results so far have been prisoner exchanges.",
          "The core disputes are simple to state and very hard to solve. Territory: Russia demands all of the Donbas, including parts Ukraine still holds, as a condition for peace, and Ukraine refuses to give up land it has defended. Security: Ukraine wants firm guarantees, ideally from the US and Europe, that Russia will not attack again after a ceasefire; Russia rejects Western troops in Ukraine and Ukraine joining NATO. Sequence: Ukraine and Europe want a ceasefire first, Russia wants a full settlement on its terms first.",
          "The Abu Dhabi round in November 2026 made no clear progress, but the 2 sides did agree on the largest prisoner exchange of the war. On 15 and 16 December they swapped 2,004 prisoners in Belarus, out of a planned 3,404. At the G20 summit in Miami that week, European leaders blamed Putin for the war going on, while President Trump said that Zelensky had to work on a deal as well.",
          "The US also brokered 3 truces of 48 hours each, for Christmas, New Year and Orthodox Christmas on 7 January 2027. The first began on the evening of 23 December. Both leaders said it largely held, though each army accused the other of thousands of violations. Ukraine and its European allies asked for 1 continuous truce, and Russia refused. A little over an hour after it ended, Russian missiles hit Kyiv, killing 1 person and leaving the east bank of the city without water.",
          "The second truce began late on 30 December 2026, hours after more deadly attacks. Russian officials said a Ukrainian drone strike killed 18 people in the town of Lgov, and a Russian attack killed 1 person in Kyiv. The first night was calm. On the same day the 2 sides swapped 700 prisoners, half of the last 1,400 in the big exchange, and the rest were due to follow on 31 December. Putin and Trump also discussed a new round of talks in Abu Dhabi in January 2027. Zelensky said Putin did not want peace, only to \"inflict pain on Ukraine\".",
        ],
      },
      {
        heading: "Inside Russia",
        paragraphs: [
          "The war has hardened Putin's rule at home. Critics are jailed, independent media and opposition parties are gone, and the economy has been reorganised around military production. The New York Times reports that memorials to the victims of Stalin's Gulag labour camps are being removed across Russia, as the Kremlin rehabilitates Stalin's image and wartime repression grows. How long Russia can keep paying for the war, as Ukraine targets its oil income, is a central question for both sides.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "The war decides whether a large country can redraw borders in Europe by force. It has reshaped Europe's security, pushing Finland and Sweden into NATO and driving the biggest rise in European defence spending in decades. It also affects the world economy, through energy and food prices, and US politics, where support for Ukraine has become a dividing line.",
        ],
      },
    ],
    players: [
      { name: "Vladimir Putin", role: "Russia's president. Launched the invasion and demands all of the Donbas as the price of peace." },
      { name: "Volodymyr Zelensky", role: "Ukraine's president. Says the US is not pressing Russia hard enough in talks." },
      { name: "Donald Trump", role: "US president, pushing for a deal and backing the peace process through his envoys." },
      { name: "Steve Witkoff and Jared Kushner", role: "Trump's envoys, who have run the US-brokered talks." },
      { name: "European Union", role: "Ukraine's largest financial backer; its members have been divided over an extra €45 billion loan." },
      { name: "Giorgia Meloni", role: "Italy's prime minister, who rebuked Ukraine over the strike off Libya." },
    ],
    terms: [
      { term: "Donbas", meaning: "The industrial east of Ukraine, made up of the Donetsk and Luhansk regions, and the main prize Russia is fighting for." },
      { term: "Crimea", meaning: "The peninsula Russia seized and annexed in 2014, linked to Russia by the Kerch bridge." },
      { term: "War of attrition", meaning: "A war decided by which side can keep absorbing losses longest, rather than by fast breakthroughs." },
      { term: "Security guarantees", meaning: "Commitments by other countries to help defend Ukraine if Russia attacks again after a ceasefire." },
    ],
    watch: [
      "Whether the Orthodox Christmas truce in January 2027 holds, and whether the truces lead to a longer one.",
      "Whether talks restart in Abu Dhabi in January 2027.",
      "How Ukraine's power grid and water supply hold up through the winter.",
      "Whether all 27 EU countries can agree on the extra €45 billion loan for Ukraine.",
      "Ukraine's long-range strikes on Russian oil and the Kerch bridge, and how Russia responds.",
    ],
    sources: [
      { publication: "BBC News", headline: "New year ceasefire between Russia and Ukraine appears to be holding", url: "https://www.bbc.co.uk/news/articles/ckz66dxqwvqyo" },
      { publication: "BBC News", headline: "Russia strikes leave much of Kyiv without water after Christmas truce ends, says mayor", url: "https://www.bbc.co.uk/news/articles/cqlyyvv34eydo" },
      { publication: "BBC News", headline: "Russian strikes kill at least 14 in Ukraine as Christmas ceasefire approaches", url: "https://www.bbc.co.uk/news/articles/cqgkk722013zo" },
      { publication: "BBC News", headline: "Ukraine says strikes on Putin's Crimean Bridge halted rail traffic", url: "https://www.bbc.co.uk/news/articles/cxnvvyqjeldzo" },
      { publication: "BBC News", headline: "US envoys Kushner and Witkoff attend largest Ukraine-Russia prisoner swap", url: "https://www.bbc.co.uk/news/articles/cwdr18prkzj2o" },
      { publication: "BBC News", headline: "Donald Trump says 'it takes two to tango' to end war in Ukraine", url: "https://www.bbc.co.uk/news/articles/c5y4jzjxy7wko" },
      { publication: "BBC News", headline: "EU leaders fail to bridge budget splits as talks stall", url: "https://www.bbc.co.uk/news/articles/cw4gnm3m9deno" },
      { publication: "BBC News", headline: "Ukraine is bowed but still unbroken as freezing weather sets in", url: "https://www.bbc.co.uk/news/articles/c3pw4yrr8kz9o" },
      { publication: "BBC News", headline: "Zelensky criticises US focus in peace talks", url: "https://www.bbc.co.uk/news/articles/c820q9wgrpyyo" },
      { publication: "The New York Times", headline: "Italy's Meloni rebukes Ukraine over strike on Russian ships off Libya", url: "https://www.nytimes.com/2026/11/25/world/middleeast/libya-ukraine-russia-haftar.html" },
      { publication: "The New York Times", headline: "Russia removes memorials to Gulag victims", url: "https://www.nytimes.com/2026/11/27/world/europe/russia-gulag-memory.html" },
      { publication: "The New York Times", headline: "Ukraine widens its long-range strikes on Russia", url: "https://www.nytimes.com/2026/11/28/world/europe/ukraine-russia-long-range-strikes.html" },
    ],
  },
  {
    id: "trump-s-new-tariffs-over-excess-capacity",
    title: "Trump's tariffs and the fight over world trade",
    dek: "What tariffs are, why the Supreme Court struck down Trump's first wave, and why the new 'excess capacity' tariffs target China, Europe and 12 other economies.",
    asOf: "2026-12-31",
    minutes: 12,
    chapters: [
      {
        heading: "The short version",
        paragraphs: [
          "On 24 November 2026 the US government proposed new tariffs, which are taxes on imported goods, on 14 of its biggest trading partners, including China, the EU, Japan, South Korea, Vietnam and India. The rates could reach 40% for China and 35% for Vietnam, with 20% or 25% for most others, though some would be capped by earlier trade deals.",
          "This is the second big wave of Trump tariffs. The first, imposed from 2025 under an emergency law, was struck down by the Supreme Court in February 2026. The new tariffs use a different law, and are aimed at what the White House calls 'excess capacity': countries producing far more than they can sell at home and flooding world markets with cheap goods.",
        ],
      },
      {
        heading: "Tariffs 101",
        paragraphs: [
          "A tariff is paid by the company that imports a product, not by the foreign country that made it. Importers usually pass at least part of the cost on to customers, which is why economists and critics say tariffs raise prices for consumers. Supporters argue tariffs protect domestic factories and jobs, push other countries to lower their own barriers, and raise money for the government.",
          "Tariffs also work as a bargaining tool. A country threatened with a high rate may agree to buy more American goods, invest in US factories or open its markets in return for a lower rate. Many of the deals Trump struck in 2025 worked that way.",
        ],
      },
      {
        heading: "The first wave and the Supreme Court",
        paragraphs: [
          "In 2025 Trump used the International Emergency Economic Powers Act (IEEPA), a 1977 law meant for national emergencies, to impose sweeping tariffs: at least 10% on goods from most countries, up to 145% on Chinese goods at the peak, and 25% on Canada and Mexico, with Canada's rate later raised to 35%. He argued that trade deficits and the flow of fentanyl were national emergencies.",
          "On 20 February 2026 the Supreme Court ruled 6 to 3 that IEEPA did not give the president that power. Chief Justice John Roberts wrote that when Congress gives away its power to tax imports, it does so clearly and with careful limits, and it had not done so here. Justices Thomas, Alito and Kavanaugh dissented. The government had collected more than $130 billion from those tariffs, NPR reported, and the ruling raised the question of refunds for importers.",
          "The ruling did not end tariffs. Other laws let the president impose them for specific reasons and after set procedures, such as Section 232 (national security) and Section 301 (unfair trade practices). Many of Trump's tariffs on steel, aluminium, cars and other goods rest on those laws and were untouched.",
        ],
      },
      {
        heading: "The new tariffs: 'excess capacity'",
        paragraphs: [
          "The November proposal uses Section 301 of the Trade Act of 1974, which lets the US Trade Representative act against foreign practices that are 'unreasonable or discriminatory' and burden US commerce. Trump used the same law against China in 2018.",
          "The White House argues that these 14 economies use subsidies, cheap state loans, low wages and other policies that lead them to overproduce goods such as steel, cars, chips, solar panels and batteries, then sell the surplus abroad at prices American factories cannot match. China is the main target, which is why its proposed rate is highest.",
          "Because Section 301 requires an investigation and public consultation, the tariffs are not expected to take effect until 2027, and they could face legal challenges.",
        ],
      },
      {
        heading: "The reactions",
        paragraphs: [
          "Trading partners responded in different ways. China warned it could retaliate, which put pressure on the US-China trade truce reached in 2025, the Wall Street Journal reported. On 23 December the 2 countries extended that truce by 6 months, to 10 July 2027. Japan and Singapore sought lower rates; others reacted with anger, the BBC and Bloomberg report.",
          "In Washington, Democrats in Congress oppose the plan. Senator Tim Kaine told NPR he is backing bills to limit the president's tariff powers, arguing tariffs raise prices for American families.",
        ],
      },
      {
        heading: "New barriers at the end of 2026",
        paragraphs: [
          "On 30 December 2026 Trump signed 2 more trade measures. The first is a 15% tariff on refined copper from 1 January 2027, which is set to double to 30% a year later. It rests on national security grounds. Copper carries electricity in power grids, cars and data centres, and the main copper price in Shanghai rose by nearly 9% the next morning.",
          "The second is a law, passed with votes from both parties, that bans the sale of Chinese cars and related technology in the US until at least 2042. High tariffs had already kept almost all of them out. China's Foreign Ministry said it \"firmly opposes\" these \"protectionist measures\" and would protect its interests, but on 31 December it had announced no penalty.",
          "Trade benefits can also be taken away. From 1 January 2027 South Africa and Rwanda lose duty-free access under the African Growth and Opportunity Act (AGOA), a US programme for African exporters. South Africa sold about $1.7 billion of goods under it in 2025.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "The US is the world's largest importer, so its tariffs shape prices and supply chains everywhere. Higher US tariffs can push up prices for American shoppers, hurt exporters abroad and redirect cheap goods to other markets, which can trigger tariffs elsewhere. The fight is also about power: whether the US president can reshape world trade on his own, and how far the US and China will go in separating their economies.",
        ],
      },
    ],
    players: [
      { name: "Donald Trump", role: "US president; sees tariffs as a tool to rebuild American industry and win concessions." },
      { name: "US Trade Representative (USTR)", role: "The agency running the Section 301 process behind the new tariffs." },
      { name: "The Supreme Court", role: "Struck down the 2025 emergency tariffs in February 2026, 6 to 3." },
      { name: "China", role: "The main target, facing a proposed 40% rate, and threatening to retaliate." },
      { name: "The EU, Japan, South Korea, Vietnam, India", role: "Among the other 13 economies named; several are negotiating for lower rates." },
      { name: "Sen. Tim Kaine", role: "A Democrat backing bills to limit the president's tariff powers." },
    ],
    terms: [
      { term: "Tariff", meaning: "A tax on imported goods, paid by the importer." },
      { term: "IEEPA", meaning: "A 1977 emergency law Trump used for his first wave of tariffs, which the Supreme Court said did not allow them." },
      { term: "Section 301", meaning: "Part of a 1974 trade law that lets the US act against unfair foreign trade practices after an investigation." },
      { term: "Excess capacity", meaning: "When a country's factories can make far more than its own market buys, so the surplus is exported cheaply." },
      { term: "Trade truce", meaning: "A temporary US-China agreement to pause or lower tariffs while talks continue." },
    ],
    watch: [
      "The public consultation and any legal challenges to the new tariffs.",
      "Whether China retaliates, and what happens when the truce ends on 10 July 2027.",
      "Which copper products the US adds to the new tariff in early 2027.",
      "Deals that lower rates for individual countries.",
      "Bills in Congress to limit the president's tariff powers.",
    ],
    sources: [
      { publication: "NPR", headline: "Supreme Court strikes down Trump's tariffs", url: "https://www.npr.org/2026/02/20/nx-s1-5672383/supreme-court-tariffs" },
      { publication: "BBC News", headline: "US announces new tariffs on many trading partners, including China", url: "https://www.bbc.co.uk/news/articles/c893r9ke5p97o" },
      { publication: "NPR", headline: "Trump administration proposes new tariffs on major trading partners", url: "https://www.npr.org/2026/11/26/nx-s1-6054103/trump-administration-proposes-new-tariffs-on-goods-from-major-u-s-trading-partners" },
      { publication: "The Wall Street Journal", headline: "U.S. set to raise tariffs on China, EU and others", url: "https://www.wsj.com/economy/trade/u-s-set-to-raise-tariffs-on-china-eu-and-others-e991efdb" },
      { publication: "The Wall Street Journal", headline: "New tariffs on China could undermine trade truce", url: "https://www.wsj.com/world/new-tariffs-on-china-could-undermine-trade-truce-with-u-s-bf43adcf" },
      { publication: "BBC News", headline: "Trump signs legislation to ban Chinese cars from US market", url: "https://www.bbc.co.uk/news/articles/cr622xg3x9z9o" },
      { publication: "BBC News", headline: "Trump to remove Rwanda and South Africa from US trade deal", url: "https://www.bbc.co.uk/news/articles/c9j346xg0mkvo" },
      { publication: "BBC News", headline: "US and China agree to extend trade truce by six months", url: "https://www.bbc.co.uk/news/articles/cwr55m6j35r9o" },
      { publication: "NPR", headline: "Sen. Tim Kaine shares why he opposes Trump's proposed tariffs", url: "https://www.npr.org/2026/11/26/nx-s1-6053944/sen-tim-kaine-d-va-shares-why-he-opposes-trumps-proposed-tariffs" },
      { publication: "Bloomberg", headline: "Trading partners respond to Trump tariff plans", url: "https://www.bloomberg.com/news/newsletters/2026-11-26/trading-partners-respond-to-trump-tariff-plans" },
    ],
  },
  {
    id: "the-ai-chip-race",
    title: "The AI chip race",
    dek: "Why a few kinds of computer chip have become as strategic as oil, how the US tries to keep them from China, and how Nvidia ended up at the centre of a spy scandal.",
    asOf: "2026-12-28",
    minutes: 14,
    chapters: [
      {
        heading: "The short version",
        paragraphs: [
          "Modern artificial intelligence runs on specialised chips, above all the graphics processors (GPUs) made by the US company Nvidia. Demand for them has exploded, making Nvidia one of the most valuable companies in the world and turning AI spending into a driver of growth from Germany to Asia.",
          "Because these chips are so powerful, the US treats them as a national security asset. It limits sales of the most advanced ones to China, and keeps tightening the rules as Chinese firms find ways around them. In November 2026 that fight produced a new US rule on chip sales in Southeast Asia, a criminal investigation into chip smuggling, and the brief departure of Nvidia's famous chief executive amid an espionage scandal. In December the US Congress passed the toughest chip export bill so far.",
        ],
      },
      {
        heading: "Why chips matter so much",
        paragraphs: [
          "Training a large AI model means doing trillions of calculations in parallel, and GPUs are built for exactly that. Tech companies are spending hundreds of billions of dollars on data centres filled with them. Whoever has the most advanced chips can build the most capable AI, which is why governments see chips as a source of economic and military power.",
          "Making cutting-edge chips is extremely hard. Nvidia designs them, Taiwan's TSMC manufactures most of them, and the machines needed to make them come from a handful of companies in the Netherlands, Japan and the US. That concentration gives the US and its allies leverage, and makes the supply chain a target.",
        ],
      },
      {
        heading: "The US-China chip contest",
        paragraphs: [
          "Since 2022 the US has blocked the sale of its most advanced AI chips and chipmaking equipment to China, and tightened those rules repeatedly as Nvidia designed slower chips for the Chinese market. Under Trump the approach has shifted at times: the administration has allowed sales of Nvidia's H200 chip to approved Chinese customers.",
          "China has pushed back by trying to build its own industry. Beijing has largely withheld permission for Chinese firms to import Nvidia chips, steering them towards domestic chips such as Huawei's. Chinese AI companies have also tried to get around the US rules in 2 ways: by buying chips smuggled through third countries, and by renting computing power in data centres abroad, especially in Southeast Asia.",
        ],
      },
      {
        heading: "November 2026: closing the loopholes",
        paragraphs: [
          "In mid-November 2026 the US Commerce Department issued a new rule aimed at both loopholes. Exporters now need a licence to send advanced AI chips to Indonesia, Malaysia, Singapore, Thailand and Brazil, which the US says carry an 'unacceptable risk of diversion'. Large data-centre operators anywhere also need a licence to give companies headquartered in China access to those chips. Nvidia paused shipments to partners in the 4 Southeast Asian countries, the New York Times reports.",
          "The rule came alongside a criminal investigation, led by the Justice Department, into a Singapore-based data-centre company, Megaspeed, accused of funnelling Nvidia chips to China; Megaspeed denies it. Bloomberg found Nvidia's top Blackwell chips, which are banned for sale to China, installed at a Shanghai data centre linked to a former Megaspeed executive, Alice Huang.",
        ],
      },
      {
        heading: "The Nvidia scandal",
        paragraphs: [
          "The investigation reached the top of Nvidia. Jensen Huang, the co-founder who led Nvidia for more than 30 years, resigned as chief executive in mid-November 2026 amid a board investigation into allegations involving Alice Huang (no relation), whom unnamed US officials described in media reports as linked to Chinese intelligence. China called the spying claims groundless. Nvidia's shares fell sharply.",
          "Then President Trump intervened, pressing Nvidia's board to bring Jensen Huang back despite the security concerns. The board reinstated him on 23 November 2026, less than 2 weeks after he left. In December he told Congress he believes computers with Nvidia chips are being smuggled into China, but not by Nvidia or its direct customers. Huang has long criticised US limits on chip sales to China, arguing they help China build a rival chip industry. The episode shows how tightly business, national security and politics are now wound together in the chip industry.",
        ],
      },
      {
        heading: "December 2026: Congress steps in",
        paragraphs: [
          "On 8 December 2026 US prosecutors made public charges against 3 men accused of diverting servers with Nvidia chips to China, worth more than $2.5 billion in total. Prosecutors say the buyer behind the deals was Megaspeed, and that 'dummy' servers were used to fool inspectors. Megaspeed says the man accused of acting for it was never authorised to do so. On 28 December Singapore became the first country to charge the company itself: 2 charges linked to 576 servers with Nvidia chips, worth about $162 million.",
          "Congress then acted almost without dissent. The Senate passed a package of tougher controls unanimously, and the House followed on 21 December 2026 by 331 votes to 0. It would make companies track their chips, raise penalties, and press allies to limit sales of chipmaking machines to China. That last part hits ASML of the Netherlands, and the EU has objected strongly.",
          "President Trump first said he would sign it. On 27 December 2026 he reversed course, calling the bill 'hostile and insulting' to China, but said he would let it become law without his signature. The Associated Press reported that this happens on 1 January 2027. China called the rules 'egregious' and promised countermeasures. 2 days after the vote, the US and China still extended their trade truce to 10 July 2027, which keeps tariffs lower and Chinese rare earths flowing. Both sides now have something the other needs: chips on one side, rare earths on the other.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "The AI boom is now a major force in the world economy. Bloomberg reports that AI investment is throwing a lifeline to German industry, hit hard by a slump in car-making, and the Wall Street Journal says AI-linked exports are powering growth in Asia. If that spending slows, or if chip supply is disrupted, the effects would spread far beyond tech.",
          "The chip contest is also a test of whether export controls work. Every new rule pushes China to find a workaround or build its own chips. Allies are not always on board either: France and the Netherlands have opposed a proposed US law on tech exports to China. How this plays out will help decide who leads in AI, one of the defining technologies of the century.",
        ],
      },
    ],
    players: [
      { name: "Nvidia", role: "The leading maker of AI chips and one of the world's most valuable companies." },
      { name: "Jensen Huang", role: "Nvidia's co-founder and chief executive; resigned on 12 November 2026 and was reinstated on 23 November." },
      { name: "US Commerce Department", role: "Writes and enforces the export rules on chips, including the new Southeast Asia licence rule." },
      { name: "Megaspeed", role: "A Singapore-based data-centre company, on the US blacklist since November, accused of diverting chips to China, which it denies. Charged in Singapore on 28 December 2026." },
      { name: "China and Huawei", role: "China is building its own AI chips, with Huawei the leading supplier." },
      { name: "Singapore, Malaysia, Thailand, Indonesia", role: "Data-centre hubs now covered by the US licence requirement." },
    ],
    terms: [
      { term: "GPU", meaning: "Graphics processing unit: a chip that does many calculations at once, now the workhorse of AI." },
      { term: "Export controls", meaning: "Government rules that limit which products can be sold to which countries or companies." },
      { term: "Diversion", meaning: "When controlled goods sold to one country are secretly passed on to a banned destination." },
      { term: "Remote access", meaning: "Using computers in a data centre over the internet, without physically owning the chips." },
      { term: "Blackwell", meaning: "Nvidia's most advanced generation of AI chips, banned for sale to China." },
    ],
    watch: [
      "How strictly the new licence rule is enforced, and how Southeast Asian countries respond.",
      "How strictly the Trump administration enforces a law the president dislikes, and which chip sales it still allows.",
      "China's response, especially any new limits on rare earths.",
      "The criminal cases over chip smuggling in the US and Singapore.",
      "Whether AI investment keeps growing, or starts to cool.",
    ],
    sources: [
      { publication: "BBC News", headline: "Trump says he will not sign bill that puts tight limits on AI chip exports", url: "https://www.bbc.co.uk/news/articles/cr4ggw79p2qvo" },
      { publication: "BBC News", headline: "Singapore becomes first country to charge Megaspeed in Nvidia chip scandal", url: "https://www.bbc.co.uk/news/articles/c6wyy9080x2mo" },
      { publication: "The New York Times", headline: "Nvidia halts sales in Southeast Asia after new US rule", url: "https://www.nytimes.com/2026/11/26/business/nvidia-southeast-asia-sales.html" },
      { publication: "The New York Times", headline: "Trump backs Jensen Huang's return to Nvidia", url: "https://www.nytimes.com/2026/11/24/world/nvidia-trump-stocks-china-books.html" },
      { publication: "Bloomberg", headline: "Blackwell chips found at Alice Huang-linked China site", url: "https://www.bloomberg.com/news/videos/2026-11-27/blackwell-chips-found-at-alice-huang-linked-china-site-video" },
      { publication: "BBC News", headline: "China and EU criticise US move to restrict AI chip exports", url: "https://www.bbc.co.uk/news/articles/ckq66r34m9z0o" },
      { publication: "BBC News", headline: "Executive linked to Megaspeed charged with diverting Nvidia chips worth billions to China", url: "https://www.bbc.co.uk/news/articles/cm3wg2131z7yo" },
      { publication: "BBC News", headline: "Trump faces backlash after he 'convinced' Nvidia to reinstate Jensen Huang", url: "https://www.bbc.co.uk/news/articles/cq5y1k8ez407o" },
      { publication: "Bloomberg", headline: "Singapore to bring criminal charges in Megaspeed probe", url: "https://www.bloomberg.com/news/articles/2026-12-24/singapore-to-bring-criminal-charges-in-megaspeed-probe" },
      { publication: "NPR", headline: "U.S. and China agree to extend their trade truce for 6 months until July", url: "https://www.npr.org/2026/12/24/nx-s1-6091110/u-s-china-extend-trade-truce" },
      { publication: "Bloomberg", headline: "AI boom hands lifeline to German industry rocked by car slump", url: "https://www.bloomberg.com/news/articles/2026-11-27/ai-boom-hands-lifeline-to-german-industry-rocked-by-car-slump" },
    ],
  },
  {
    id: "the-war-in-gaza-and-its-aftermath",
    title: "The war in Gaza and its aftermath",
    dek: "How the 7 October attack led to a 2-year war, what the US-brokered ceasefire actually settled, why it has stalled on one question, and how Israel's new government could shape what comes next.",
    asOf: "2026-12-28",
    minutes: 12,
    chapters: [
      {
        heading: "The short version",
        paragraphs: [
          "On 7 October 2023 Hamas, the armed Islamist group that governed the Gaza Strip, led an attack on southern Israel in which about 1,200 people were killed and 251 were taken back to Gaza as hostages. Israel answered with a military campaign in Gaza that lasted 2 years. Gaza's Hamas-run health ministry, whose figures the UN considers reliable, says more than 74,800 people have been killed in Israeli attacks since then.",
          "In October 2025 Israel and Hamas agreed a ceasefire brokered by the United States as part of President Donald Trump's peace plan. The big battles stopped, but the conflict did not end. Israeli strikes continue almost every day in the parts of Gaza that Hamas still controls, the next stages of the plan are stuck, and most of Gaza's 2.1 million people are still displaced, many of them living in tents through a second wet winter.",
        ],
      },
      {
        heading: "What the ceasefire deal says",
        paragraphs: [
          "The deal is a trade carried out in stages. Hamas agreed to give up governing Gaza and to hand over its weapons. In return, Israeli troops would pull back in phases from the parts of Gaza they still hold, which is most of the territory, and a transitional government would take over the running of the territory.",
          "2 outside bodies are meant to make this work. The Board of Peace is a US-led body set up to oversee the plan. An International Stabilisation Force of foreign troops is meant to provide security inside Gaza, as a buffer between Israeli forces and Palestinians. Israel approved a first, pilot deployment of that force at the end of November 2026, with troops expected from countries including Uganda and Morocco. On 17 December the Board of Peace and Egypt agreed that Egypt will train a new civilian police force for Gaza. No date was given for sending it in.",
        ],
      },
      {
        heading: "Why it is stuck: disarmament first, or withdrawal first?",
        paragraphs: [
          "The plan has stalled on the order of events. Israel insists that Hamas must fully disarm before its troops withdraw any further, and says Hamas bears direct responsibility for Gaza's hardship and for the failure to start rebuilding. In July 2026 Hamas accepted a Board of Peace plan to give up its weapons in exchange for a phased Israeli withdrawal, but it has not disarmed, and it blames Israel's restrictions and strikes for the delays. With each side blaming the other, the next stages of the plan are stalled.",
          "Meanwhile the violence continues at a lower level. The health ministry says more than 1,700 people have been killed in Gaza since the ceasefire began; as of November, Israel said 6 of its soldiers had been killed there in the same period. Israel says it is targeting Hamas fighters and commanders. On 6 December 2026 the Israeli military said it had killed Nafiz Sabih, the head of Hamas's military wing and the 5th person to lead it since the war began; his 2 predecessors were both killed in Israeli air strikes earlier in 2026. On 26 December a strike near Gaza City killed Shakib al-Awiwi, who Israel said ran Hamas's headquarters for the West Bank. Some strikes are disputed: in late November Israel said 2 men it killed at a clinic run by the medical charity MSF were Hamas fighters, while MSF said they were its watchmen.",
        ],
      },
      {
        heading: "Life in Gaza now",
        paragraphs: [
          "About 65% of Gaza's people live in tents or makeshift shelters, the UN says. Winter storms in November 2026 and again in early December flooded dozens of camps. In the December storm, local authorities said more than 4,900 families lost their shelters and a 5-year-old boy drowned in a rain-filled pond near Khan Younis.",
          "How much help gets in is one of the sharpest disputes. Israel controls Gaza's crossings. Its military aid agency, Cogat, says it has let in more than 103,000 tents and is blocking only items that could be used for military purposes. UN agencies say Israeli restrictions, including on 'dual use' goods such as engine oil for generators and water plants, and funding shortfalls are holding aid back. In November 2026 even the Board of Peace called Israel's response to the floods 'insufficient', while also saying Hamas's refusal to disarm made things worse.",
          "Unrwa, the UN agency for Palestinian refugees and the main humanitarian body for Palestinians, is caught in the middle. Israel banned its work inside Israel and occupied East Jerusalem and accuses it of being infiltrated by Hamas; Unrwa denies this and says it vets its staff closely. A UN investigation found evidence of possible involvement in the 7 October attack for 9 staff members, whose contracts were ended.",
        ],
      },
      {
        heading: "Israel's politics and Gaza's future",
        paragraphs: [
          "Israel held a general election in October 2026 that left no side with a majority. After 6 weeks of talks, former army chief Gadi Eisenkot won a Knesset confidence vote by 58 votes to 50 on 10 December 2026 and replaced Benjamin Netanyahu as prime minister. His coalition mixes secular and ultra-Orthodox, left, centrist and right-wing parties. It is a minority government: it survives because Arab-led parties, which won a record 19 seats, back it from outside the cabinet. Netanyahu, whose Likud is still the largest party, has vowed to bring it down. His supporters have rallied for several weekends; on 26 December medics treated 123 people, including 37 officers, after clashes with police in Tel Aviv.",
          "The new government has promised a change of approach more than a reversal. Eisenkot backs the US-led 20-point peace plan and still vows to dismantle Hamas, and Israeli strikes in Gaza have continued: Palestinian health officials counted at least 57 deaths between his first day and 27 December 2026, while Israel says it killed at least 24 militants in that time. But his coalition has dropped the previous government's talk of annexing the West Bank, promised to crack down on violent settlers, and on 14 December approved a state commission of inquiry into the 7 October attack and the war, something Netanyahu had long resisted. New foreign minister Yair Lapid called the suffering of Gaza's civilians a 'human tragedy', while saying a Palestinian state would not be set up in the coming years.",
        ],
      },
    ],
    players: [
      { name: "Israel's government", role: "Led since 10 December 2026 by Prime Minister Gadi Eisenkot, a former army chief, in a minority coalition. Backs the US peace plan but says Hamas must be dismantled." },
      { name: "Benjamin Netanyahu", role: "Israel's prime minister for most of the war, now leading the opposition from the largest party, Likud." },
      { name: "Hamas", role: "Armed Islamist group that led the 7 October attack and still controls the parts of Gaza Israeli troops do not hold. Agreed to give up governing and its weapons in stages, but has not disarmed." },
      { name: "Board of Peace", role: "US-led body set up to oversee Trump's Gaza peace plan, including disarmament and the handover to a transitional government." },
      { name: "International Stabilisation Force", role: "Planned force of foreign troops to keep security inside Gaza. Its first pilot deployment was approved by Israel in November 2026." },
      { name: "UN agencies and Unrwa", role: "Run much of the aid effort and press Israel to let more supplies in. Unrwa's work is restricted by Israel." },
      { name: "Egypt, Qatar and Turkey", role: "Mediators between Israel and Hamas." },
    ],
    terms: [
      { term: "Ceasefire", meaning: "An agreement to stop fighting. It does not settle the political questions behind a war, which is why fighting can continue at a lower level." },
      { term: "Disarmament", meaning: "An armed group handing over or destroying its weapons, usually checked by a neutral party." },
      { term: "Stabilisation force", meaning: "Foreign troops sent to keep order and separate the sides after a war, without belonging to either of them." },
      { term: "Displaced people", meaning: "People forced to leave their homes who are still inside their own country (unlike refugees, who have crossed a border)." },
      { term: "Dual-use goods", meaning: "Items with both civilian and military uses, such as engine oil or some building materials, which Israel limits entering Gaza." },
      { term: "Caretaker government", meaning: "A government that stays in office after an election only until a new one is formed, usually without making big new decisions." },
    ],
    watch: [
      "Whether Eisenkot's fragile coalition survives, especially the budget vote due early in 2027.",
      "What the new 7 October state inquiry finds; an interim report is due within a year.",
      "Whether Hamas starts handing over weapons, and whether Israeli troops pull back further.",
      "How the first stabilisation force troops are received on the ground.",
      "How much aid and shelter material gets into Gaza as winter goes on.",
      "Whether Israel keeps targeting Hamas leaders, and how Hamas responds.",
    ],
    sources: [
      { publication: "BBC News", headline: "Funeral held for Hezbollah commander killed in Israeli strike", url: "https://www.bbc.co.uk/news/articles/cw5yy4l24873o" },
      { publication: "BBC News", headline: "Scores injured as pro-Netanyahu protesters clash with Israeli police", url: "https://www.bbc.co.uk/news/articles/c50mmvep8xwzo" },
      { publication: "BBC News", headline: "Hamas military chief killed in overnight Gaza strike, says IDF", url: "https://www.bbc.co.uk/news/articles/cmkgk17zkgqeo" },
      { publication: "BBC News", headline: "Boy drowns and thousands displaced in Gaza as heavy rain causes more flooding", url: "https://www.bbc.co.uk/news/articles/ckx28y0zd5ero" },
      { publication: "BBC News", headline: "Board of Peace says Israel's aid response after Gaza floods 'insufficent'", url: "https://www.bbc.co.uk/news/articles/cw4g1g4ll5m1o" },
      { publication: "BBC News", headline: "New Israeli government is opportunity for reset, Unrwa chief tells BBC", url: "https://www.bbc.co.uk/news/articles/cm2l5pxvw0xlo" },
      { publication: "BBC News", headline: "Two staff killed in Israeli strike on Gaza medical clinic, MSF says", url: "https://www.bbc.co.uk/news/articles/cm5y10yydln3o" },
      { publication: "BBC News", headline: "Race to form new Israeli governing coalition hit by ultimatum", url: "https://www.bbc.co.uk/news/articles/cxr5g723j55ro" },
      { publication: "BBC News", headline: "Gadi Eisenkot is Israel's new PM – how could it change the country?", url: "https://www.bbc.co.uk/news/articles/cw1mdyp0z55po" },
      { publication: "BBC News", headline: "Israel's new cabinet approves inquiry into 7 October 2023 attack", url: "https://www.bbc.co.uk/news/articles/cm930evq1nv1o" },
      { publication: "BBC News", headline: "Israel's new foreign minister Yair Lapid says suffering of Gazans is 'human tragedy'", url: "https://www.bbc.co.uk/news/articles/c6p9d3n7981ro" },
      { publication: "NPR", headline: "Israel's Netanyahu and Eisenkot meet to discuss forming unity government", url: "https://www.npr.org/2026/11/29/nx-s1-6057115/israels-netanyahu-and-eisenkot-meet-to-discuss-forming-unity-government" },
      { publication: "UN News", headline: "Security Council LIVE: First foreign troops cleared for Gaza as peace plan hangs in the balance", url: "https://news.un.org/en/story/2026/11/1168899" },
    ],
  },
  {
    id: "climate-change",
    title: "Climate change: record heat and a world divided",
    dek: "Why 2026 and 2027 are on course to break heat records, what the record-breaking El Niño has to do with it, why the COP31 climate summit collapsed, and how the energy contest between the US and China shapes what happens next.",
    asOf: "2026-12-25",
    minutes: 12,
    chapters: [
      {
        heading: "The short version",
        paragraphs: [
          "The planet is heating up because burning coal, oil and gas releases carbon dioxide and other greenhouse gases, which trap heat in the atmosphere. Scientists measure warming against the 'pre-industrial' period, before humans started burning fossil fuels on a large scale in the 1800s. The 2015 Paris Agreement set a goal of holding warming well below 2C and trying to limit it to 1.5C, the level scientists link to avoiding the worst effects.",
          "That goal is slipping away. 2026 is on course to be the hottest year on record, the UK's Met Office expects 2027 to be hotter still, and the world is on track for about 2.8C of warming by the end of the century, BBC News reported. At the same time, the annual UN climate summit, COP31 in Antalya, Turkey, ended in November 2026 without an agreement, in a world split over energy, money and trust.",
        ],
      },
      {
        heading: "Off the charts: the heat records",
        paragraphs: [
          "As COP31 opened on 9 November 2026, the US research group Berkeley Earth said it was 95% confident that 2026 would beat the record set in 2024. The UN's World Meteorological Organization (WMO), more cautious, said 2026 would be among the 4 warmest years on record. The EU's Copernicus climate service confirmed that October 2026 was the hottest October on record, and in December that November was the first month ever in which global temperatures averaged more than 2C above pre-industrial levels.",
          "The Met Office forecasts that 2027 will average about 1.7C above pre-industrial levels, somewhere between 1.58C and 1.82C. That would be 0.15C above the 2024 record. It may sound small, but for the whole planet over a whole year it is a huge jump: annual records usually rise by about a tenth of that. The scientist who leads the forecast said some colleagues were 'truly shocked'.",
          "The heat is already costing lives. BBC News reported wildfires across Europe, a collapse of rock and glacier ice in Nepal in August 2026 that set off floods killing more than 5,000 people, and an estimated 5,258 deaths linked to hot weather in England in summer 2026, by far the highest since monitoring began in 2016.",
        ],
      },
      {
        heading: "El Niño: the natural swing on top of the trend",
        paragraphs: [
          "Part of the extra heat comes from El Niño, a natural pattern in the Pacific Ocean. Normally, trade winds push warm surface water west towards Asia, and colder water rises in the east, off South America. Every 2 to 7 years those winds weaken or reverse, warm water sloshes back east, and the ocean releases heat into the atmosphere. Its cooler opposite is called La Niña. The name, Spanish for 'the Christ Child', comes from Peruvian fishermen who noticed the warming peaked around Christmas.",
          "On 3 December 2026 the WMO declared this El Niño the strongest since records began. Sea surface temperatures in the main monitoring area of the Pacific have topped 30C for the first time on record, more than 3C above average. It is expected to peak around the turn of the year and could last until mid-2027. It has already fuelled fires in Indonesia and drought in Central America, where wells and rivers have run dry. In December, rain linked to it set off 2 landslides in Peru within a week that killed at least 79 people, while Fiji extended a state of disaster because of drought.",
          "A helpful way to picture it: if El Niño is a jump on a trampoline, global warming raises the trampoline. The same jump now reaches higher. The WMO notes that El Niño does not add new heat to the planet; it releases heat stored in the oceans, which have absorbed about 90% of the extra heat trapped by greenhouse gases. As the WMO's chief put it, there is simply more heat available to release.",
          "Scientists disagree about one big question: is climate change making El Niño itself stronger? The WMO's official position is that there is no evidence it changes how often or how strongly El Niño happens. But studies of ancient corals in the Galápagos suggest El Niño swings over the past 40 years have been much stronger than before 1850, and some climate models agree. Other researchers say the modern record holds too few strong events to be sure. This is a good example of science that is still open, and worth reading carefully.",
        ],
      },
      {
        heading: "Why COP31 collapsed",
        paragraphs: [
          "A COP, or 'Conference of the Parties', is the yearly UN summit where almost every country negotiates climate action. Decisions are made by consensus, which means any country can block a deal. At COP28 in Dubai in 2023, countries agreed for the first time to 'transition away from fossil fuels'.",
          "In Antalya the draft deal, the 'Antalya Pact', did not mention fossil fuels at all. About 130 governments, roughly 2 in 3 of those present, demanded explicit language on moving away from them, arguing that without it the new deal would weaken the Dubai promise. Oil producers refused. A Saudi negotiator speaking for the 22 Arab League countries said they had caused less than 2% of historical emissions, and Russia said it could not accept any wording on fossil fuels. Australia's Chris Bowen, who led the negotiations, blamed 'the most complicated and fraught geopolitical environment in living memory'. The talks ended with no agreement.",
          "Money was the second fault line. Developing countries say they are asked to pay for damage they did little to cause, and that much of the 'climate finance' rich countries provide comes as loans that must be repaid rather than grants. The EU had ruled out major new funding before the talks began. After the collapse, the UN's climate chief Simon Stiell said the process needed to 'improve, modernise and reform'. Some governments want majority voting when consensus fails; others want willing countries to make their own deals. The counter-argument is that consensus protects smaller and poorer nations from being overruled by the powerful.",
        ],
      },
      {
        heading: "Molecules or electrons: the energy contest",
        paragraphs: [
          "Behind the summit sits a contest between the world's 2 energy superpowers. The US, which had no official delegation in Antalya because President Donald Trump rejects the UN climate process, is betting on oil and gas: pumping record volumes and pressing allies to buy them. China is betting on electricity: making most of the world's solar panels, batteries and electric cars. During COP31, Trump, China's Xi Jinping and Russia's Vladimir Putin issued a joint declaration in Shenzhen that included a pledge to increase supplies of refined petroleum products.",
          "Other countries are caught between the two. The 2026 war with Iran, which effectively closed the Strait of Hormuz, sent oil and gas prices soaring, and many governments now put energy bills first. Canada's Prime Minister Mark Carney admitted in December that Canada will miss its 2030 goal, cutting emissions by about 25% instead of up to 45%, while passing a law to fast-track big projects such as pipelines. The UK approved a new North Sea gas field and must decide on Rosebank, its largest undeveloped oil field.",
          "Yet the shift to clean energy keeps moving. The cost of power from new solar farms fell by 90% between 2010 and 2024, and from onshore wind by 70%, according to the International Renewable Energy Agency, though inflation and higher interest rates have pushed costs back up recently. The International Energy Agency expects growth in renewable capacity over the next 6 years to be 57% greater than in the previous period. For countries that import fuel, home-grown wind and solar also mean less exposure to wars far away. The problem, as BBC News put it, is that the transition is not moving nearly fast enough for the climate.",
        ],
      },
      {
        heading: "How to read climate news like an analyst",
        paragraphs: [
          "Separate the trend from the swing: a hot year driven partly by El Niño does not mean warming has 'sped up' for good, and a cooler La Niña year does not mean it has stopped. Look at the long-term line. Check the baseline: '1.7C' means above pre-industrial levels, not above last year. And when a summit 'fails', ask what actually changed on the ground: national laws, investment and prices often matter more than the final text.",
        ],
      },
    ],
    players: [
      { name: "UN climate body (UNFCCC)", role: "Runs the yearly COP talks. Its chief, Simon Stiell, wants to reform the process after COP31's collapse." },
      { name: "Turkey and Australia", role: "Hosted and co-led COP31. Turkey's environment minister Murat Kurum was summit president; Australia's Chris Bowen led the negotiations." },
      { name: "European Union", role: "Pushed for explicit wording on moving away from fossil fuels, but ruled out major new climate funding." },
      { name: "Saudi Arabia and the Arab League group", role: "Oil producers who blocked fossil fuel wording, arguing rich industrialised nations bear most responsibility for past emissions." },
      { name: "Russia", role: "Major oil and gas exporter that refused any fossil fuel wording and attacked Europe over climate finance." },
      { name: "United States", role: "Sent no official delegation to COP31. Under President Trump it rejects the UN climate process and is expanding oil and gas production." },
      { name: "China", role: "The largest maker of solar panels, batteries and electric cars, and the biggest source of new renewable power worldwide." },
      { name: "World Meteorological Organization (WMO)", role: "The UN's weather and climate agency, which tracks temperature records and El Niño." },
    ],
    terms: [
      { term: "Greenhouse gas", meaning: "A gas, such as carbon dioxide or methane, that traps heat in the atmosphere. Burning fossil fuels is the main source." },
      { term: "Pre-industrial levels", meaning: "The climate before large-scale fossil fuel burning began in the 1800s, used as the baseline for measuring warming." },
      { term: "Paris Agreement", meaning: "The 2015 deal in which nearly every country agreed to hold warming well below 2C and try to limit it to 1.5C." },
      { term: "COP", meaning: "The 'Conference of the Parties', the yearly UN climate summit. Decisions need consensus." },
      { term: "El Niño and La Niña", meaning: "Natural swings in Pacific Ocean temperatures every few years. El Niño warms the planet for a while; La Niña cools it." },
      { term: "Climate finance", meaning: "Money from richer countries to help poorer ones cut emissions and adapt to a hotter world." },
      { term: "Adaptation", meaning: "Preparing for climate impacts that can no longer be avoided, such as flood defences or heat-resistant crops." },
      { term: "Electrification", meaning: "Switching energy uses such as cars and heating from burning fuel to electricity, ideally from clean sources." },
    ],
    watch: [
      "How strong El Niño gets at its peak around the new year, and whether 2027 breaks the record as forecast.",
      "Whether the UN changes how COP decisions are made after the Antalya collapse.",
      "Energy prices this winter, and whether governments keep choosing bills over climate targets.",
      "The UK's decision on the Rosebank oil field, and Canada's fast-track projects law in its Senate.",
      "Whether a switch from El Niño to La Niña during 2027 brings a short pause in record heat.",
    ],
    sources: [
      { publication: "BBC News", headline: "El Niño pushes world towards record heat as COP31 opens", url: "https://www.bbc.co.uk/news/articles/c6pvgg7mdvdvo" },
      { publication: "BBC News", headline: "What failure of COP31 reveals about a divided world", url: "https://www.bbc.co.uk/news/articles/cky970n83rvjo" },
      { publication: "BBC News", headline: "Why this super El Niño is raising new questions about our changing climate", url: "https://www.bbc.co.uk/news/articles/cv36g2y2pl0po" },
      { publication: "BBC News", headline: "Record-breaking El Niño pushes global temperatures to new heights", url: "https://www.bbc.co.uk/news/articles/cklyexwdev96o" },
      { publication: "BBC News", headline: "Peru landslide death toll jumps as rescue efforts continue", url: "https://www.bbc.co.uk/news/articles/c84gg2pgvzgzo" },
      { publication: "BBC News", headline: "Fiji extends state of disaster as El Niño fuels severe drought", url: "https://www.bbc.co.uk/news/articles/cknv4v5pg1leo" },
      { publication: "BBC News", headline: "Why Met Office scientists 'truly shocked' by record 2027 heat forecast", url: "https://www.bbc.co.uk/news/articles/cmp3v6yr055no" },
      { publication: "BBC News", headline: "The superpower battle over energy, and the impact on your bills", url: "https://www.bbc.co.uk/news/articles/cw62y2z53pg1o" },
      { publication: "BBC News", headline: "Carney admits Canada will miss climate targets as major projects Bill C-39 passes in the House", url: "https://www.bbc.co.uk/news/articles/cmdx1jkl51wlo" },
    ],
  },
];

export const GUIDES_BY_ID = new Map(GUIDES.map((g) => [g.id, g]));
