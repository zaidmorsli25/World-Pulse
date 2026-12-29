/**
 * Reference data for the second set of drills (Dec 2026): Trade Routes, Headline Detective,
 * Before or After and Odd One Out. Countries are ISO3 codes. Resource rankings are the stable,
 * widely reported leaders of the early-to-mid 2020s (USGS, IEA, FAO, WTO summaries); they are
 * worded as "biggest" only where the lead is large.
 */

export interface Resource {
  id: string;
  /** the question, ending in a question mark */
  ask: string;
  answer: string;
  /** plausible wrong answers (other big producers) */
  near: string[];
  why: string;
}

export const RESOURCES: Resource[] = [
  { id: "cobalt", ask: "Which country mines well over half of the world's cobalt, a metal used in batteries?", answer: "COD", near: ["ZMB", "AUS", "CHL", "RUS", "IDN"], why: "The Democratic Republic of the Congo mines roughly 70% of the world's cobalt, much of it refined in China." },
  { id: "lithium", ask: "Which country mines the most lithium?", answer: "AUS", near: ["CHL", "ARG", "BOL", "CHN", "USA"], why: "Australia is the largest lithium miner, from hard rock. Chile is second, from salt flats." },
  { id: "rare-earths", ask: "Which country mines and refines most of the world's rare earths?", answer: "CHN", near: ["USA", "AUS", "MMR", "IND", "BRA"], why: "China mines most rare earths and refines an even larger share, which gives it leverage over magnets and electronics." },
  { id: "chips", ask: "Where are most of the world's most advanced computer chips made?", answer: "TWN", near: ["KOR", "USA", "JPN", "CHN", "NLD"], why: "Taiwan, mainly through TSMC, makes the large majority of the most advanced chips." },
  { id: "copper", ask: "Which country mines the most copper?", answer: "CHL", near: ["PER", "COD", "ZMB", "AUS", "MEX"], why: "Chile is the largest copper miner. Peru and the Democratic Republic of the Congo follow." },
  { id: "nickel", ask: "Which country mines the most nickel, used in steel and batteries?", answer: "IDN", near: ["PHL", "RUS", "AUS", "CAN", "BRA"], why: "Indonesia mines about half of the world's nickel and has banned exports of raw ore to build its own processing industry." },
  { id: "palm-oil", ask: "Which country produces the most palm oil?", answer: "IDN", near: ["MYS", "THA", "NGA", "COL", "BRA"], why: "Indonesia is the largest producer. Together with Malaysia it supplies more than 80% of the world's palm oil." },
  { id: "cocoa", ask: "Which country grows the most cocoa?", answer: "CIV", near: ["GHA", "NGA", "CMR", "ECU", "BRA"], why: "Côte d'Ivoire grows around 40% of the world's cocoa. Its neighbour Ghana is second." },
  { id: "coffee", ask: "Which country grows the most coffee?", answer: "BRA", near: ["VNM", "COL", "ETH", "IDN", "HND"], why: "Brazil has been the largest coffee grower for more than a century. Vietnam is second." },
  { id: "wheat-export", ask: "Which country exports the most wheat?", answer: "RUS", near: ["UKR", "USA", "CAN", "AUS", "FRA"], why: "Russia is the largest wheat exporter, which is one reason Black Sea shipping matters for food prices." },
  { id: "soy-export", ask: "Which country exports the most soybeans?", answer: "BRA", near: ["USA", "ARG", "PRY", "CAN", "IND"], why: "Brazil is the largest soybean exporter, and China buys most of its crop." },
  { id: "rice-export", ask: "Which country exports the most rice?", answer: "IND", near: ["THA", "VNM", "PAK", "CHN", "USA"], why: "India supplies around 40% of the rice traded across borders, so its export limits move world prices." },
  { id: "uranium", ask: "Which country mines the most uranium?", answer: "KAZ", near: ["CAN", "AUS", "NAM", "NER", "RUS"], why: "Kazakhstan mines about 40% of the world's uranium." },
  { id: "platinum", ask: "Which country mines the most platinum?", answer: "ZAF", near: ["RUS", "ZWE", "CAN", "USA", "AUS"], why: "South Africa mines about 70% of the world's platinum." },
  { id: "iron-ore", ask: "Which country exports the most iron ore?", answer: "AUS", near: ["BRA", "ZAF", "IND", "CAN", "RUS"], why: "Australia is the largest iron ore exporter, followed by Brazil. Most of it goes to Chinese steel mills." },
  { id: "crude-export", ask: "Which country exports the most crude oil?", answer: "SAU", near: ["RUS", "IRQ", "CAN", "USA", "NOR"], why: "Saudi Arabia is the largest crude oil exporter. The United States pumps more oil but uses most of it at home." },
  { id: "oil-produce", ask: "Which country pumps the most oil?", answer: "USA", near: ["SAU", "RUS", "CAN", "IRQ", "CHN"], why: "The United States has been the largest oil producer since 2018, thanks to shale." },
  { id: "lng", ask: "Which country exports the most liquefied natural gas (LNG)?", answer: "USA", near: ["QAT", "AUS", "RUS", "MYS", "NGA"], why: "The United States became the largest LNG exporter in 2023, ahead of Australia and Qatar." },
  { id: "potash", ask: "Which country produces the most potash, a key fertiliser?", answer: "CAN", near: ["RUS", "BLR", "CHN", "DEU", "ISR"], why: "Canada is the largest potash producer. Russia and Belarus are next, so sanctions on them affect fertiliser prices." },
  { id: "phosphate", ask: "Which country holds about 70% of the world's known phosphate rock reserves?", answer: "MAR", near: ["CHN", "EGY", "TUN", "DZA", "JOR"], why: "Morocco, including Western Sahara, holds most of the known reserves of phosphate, which fertiliser depends on." },
  { id: "sunflower", ask: "Which country was the largest exporter of sunflower oil before the 2022 invasion?", answer: "UKR", near: ["RUS", "ARG", "TUR", "ROU", "BGR"], why: "Ukraine supplied nearly half of the sunflower oil traded worldwide, so the war pushed cooking oil prices up." },
  { id: "solar", ask: "Which country makes more than 80% of the world's solar panels?", answer: "CHN", near: ["USA", "DEU", "IND", "VNM", "KOR"], why: "China dominates every stage of solar panel manufacturing." },
  { id: "rubber", ask: "Which country produces the most natural rubber?", answer: "THA", near: ["IDN", "VNM", "MYS", "IND", "CIV"], why: "Thailand is the largest producer of natural rubber, followed by Indonesia." },
  { id: "vanilla", ask: "Which country grows most of the world's vanilla?", answer: "MDG", near: ["IDN", "MEX", "PNG", "UGA", "COM"], why: "Madagascar grows most of the world's vanilla, so a cyclone there can move the world price." },
  { id: "garments", ask: "After China, which country exports the most clothing?", answer: "BGD", near: ["VNM", "IND", "TUR", "IDN", "PAK"], why: "Bangladesh is the second largest clothing exporter, and garments are most of what it sells abroad." },
  { id: "gold", ask: "Which country mines the most gold?", answer: "CHN", near: ["AUS", "RUS", "ZAF", "USA", "GHA"], why: "China has been the largest gold miner since 2007. South Africa led for most of the 20th century." },
];

export interface HeadlineSet {
  id: string;
  /** what the reporting actually establishes */
  facts: string;
  /** the first headline is the neutral, accurate one */
  headlines: [string, string, string, string];
  why: string;
}

/** Invented practice situations. No real country or person is described. */
export const HEADLINES: HeadlineSet[] = [
  { id: "h1", facts: "A central bank raised its interest rate from 4% to 4.25%. The governor said inflation was still above target.", headlines: ["Central bank raises rate to 4.25%, citing inflation", "Central bank hammers families with brutal rate hike", "Bank finally gets serious about inflation", "Rate rise will crash the housing market"], why: "The neutral headline gives the number and the stated reason. The others add judgement (“brutal”, “finally”) or a forecast presented as fact." },
  { id: "h2", facts: "An opposition party says the election count was manipulated. The election commission denies it. Observers have not reported yet.", headlines: ["Opposition alleges vote count was manipulated; commission denies it", "Election stolen as count is rigged", "Sore losers cry fraud after defeat", "Fraud claims collapse as commission clears itself"], why: "Only an allegation and a denial exist so far. The neutral headline attributes both. The others treat one side as proven." },
  { id: "h3", facts: "2 countries signed a ceasefire. It starts at midnight. 3 earlier ceasefires in this war broke down within days.", headlines: ["Rivals sign ceasefire to begin at midnight", "Peace at last as war ends", "Doomed truce will not last the week", "Historic triumph for mediators"], why: "A ceasefire is not peace, and whether it holds is unknown. The neutral headline reports what was signed and when it starts." },
  { id: "h4", facts: "A study of 400 people found that those who took a new drug had 20% fewer migraines. It has not been reviewed by other scientists.", headlines: ["Early study links new drug to fewer migraines", "Miracle cure for migraines discovered", "Scientists prove drug ends migraines", "Drug firms push untested pill"], why: "One small, unreviewed study is early evidence. “Links” and “early” are accurate. “Cure” and “prove” claim far more than the study shows." },
  { id: "h5", facts: "Unemployment rose from 5.1% to 5.3% last month. Economists disagree about whether it is a blip.", headlines: ["Unemployment edges up to 5.3%", "Jobs market in freefall", "Government's failed policies destroy jobs", "Unemployment barely moves, nothing to see"], why: "A 0.2 point rise is “edges up”. “Freefall” exaggerates, “barely moves” plays it down, and blaming policy is an opinion." },
  { id: "h6", facts: "Police arrested a minister's aide in a bribery investigation. No one has been charged. The minister has not been named as a suspect.", headlines: ["Minister's aide arrested in bribery investigation", "Corrupt minister's ring exposed", "Minister caught in bribery scandal", "Witch hunt targets minister's team"], why: "An arrest is not a conviction, and the minister is not a suspect. The neutral headline says who was arrested and why, and nothing more." },
  { id: "h7", facts: "A government announced a plan to build 3 nuclear reactors by 2040. Funding has not been approved by parliament.", headlines: ["Government plans 3 nuclear reactors by 2040, pending funding", "Country goes nuclear with 3 new reactors", "3 reactors to power the nation by 2040", "Reckless nuclear gamble announced"], why: "A plan without approved funding is not a done deal. The neutral headline keeps “plans” and the condition." },
  { id: "h8", facts: "A protest in the capital drew a crowd. Organisers say 100,000 people came. Police say 30,000.", headlines: ["Tens of thousands protest in capital; estimates range from 30,000 to 100,000", "100,000 flood capital in massive uprising", "Small protest of 30,000 fizzles", "Mob brings capital to a standstill"], why: "When counts conflict, a fair headline gives both and says who made them. Picking one number takes a side." },
  { id: "h9", facts: "A company said it will cut 2,000 of its 40,000 jobs. It blamed weaker sales.", headlines: ["Company to cut 2,000 jobs, citing weaker sales", "Company guts workforce in savage cuts", "Greedy bosses axe 2,000 workers", "Company trims a few roles"], why: "5% of jobs with a stated reason is reported plainly. “Guts”, “greedy” and “a few” each push the reader towards a feeling." },
  { id: "h10", facts: "A foreign minister said a rival country was behind a cyberattack on a power grid. She offered no evidence in public. The rival denied it.", headlines: ["Minister blames rival state for grid cyberattack; rival denies it", "Rival state attacks power grid", "Minister invents enemy to hide grid failures", "Cyberwar begins as grid is hit"], why: "The source is one official's claim, without public evidence. The neutral headline says who is blaming whom and includes the denial." },
  { id: "h11", facts: "A new poll puts the governing party at 38% and the opposition at 36%. The margin of error is 3 points.", headlines: ["Poll shows governing party and opposition close, within margin of error", "Governing party surges into the lead", "Opposition on course to lose", "Voters reject opposition"], why: "A 2 point gap with a 3 point margin of error is a statistical tie. Calling a leader goes beyond the data." },
  { id: "h12", facts: "A river flooded 2 towns after record rain. 14 people died. Scientists have not yet studied the role of climate change in this flood.", headlines: ["Floods kill 14 after record rain in 2 towns", "Climate change kills 14 in floods", "Freak weather, nothing more, floods towns", "Officials' failures drown 14"], why: "The deaths and the record rain are established. The cause has not been studied yet, so the neutral headline does not assign one." },
  { id: "h13", facts: "A president signed a law limiting foreign funding for news outlets. Supporters call it transparency. Press groups call it censorship.", headlines: ["President signs law limiting foreign funding of news outlets", "President signs transparency law", "President signs censorship law", "Free press dies as law is signed"], why: "Both “transparency” and “censorship” are one side's label. The neutral headline describes what the law does." },
  { id: "h14", facts: "A trade deal was concluded by negotiators. It still needs to be ratified by both parliaments before it takes effect.", headlines: ["Negotiators conclude trade deal; ratification still needed", "Trade deal takes effect, slashing tariffs", "Trade deal is done", "Parliaments set to block doomed deal"], why: "Concluding talks is not the same as a deal being in force. The neutral headline keeps that step visible." },
  { id: "h15", facts: "An army says it killed 30 fighters in an airstrike. Local officials say most of the dead were civilians. Reporters cannot reach the area.", headlines: ["Army says strike killed 30 fighters; local officials say most were civilians", "Army kills 30 fighters in precision strike", "Army massacres 30 civilians", "30 dead in strike, truth will never be known"], why: "Neither account can be checked yet. The neutral headline gives both and says whose account each is." },
  { id: "h16", facts: "The economy grew 0.4% last quarter, down from 0.9% the quarter before.", headlines: ["Economic growth slows to 0.4%", "Economy shrinks as recession hits", "Economy keeps booming", "Growth collapses"], why: "The economy still grew, only more slowly. “Shrinks” is false, “booming” overstates it and “collapses” exaggerates." },
  { id: "h17", facts: "A court ruled that a leader's emergency decree was unlawful. The leader says she will appeal.", headlines: ["Court rules emergency decree unlawful; leader to appeal", "Court humiliates leader", "Judges overreach to block leader's decree", "Leader's decree is dead"], why: "The ruling and the planned appeal are the facts. “Humiliates” and “overreach” are opinions, and an appeal means it is not over." },
  { id: "h18", facts: "A country tested a missile that flew 800 km and landed in the sea. Neighbours protested. Nobody was hurt.", headlines: ["Country tests missile that flies 800 km into the sea", "Missile launch pushes region to the brink of war", "Harmless routine test draws overreaction", "Neighbours terrified by missile attack"], why: "A test is not an attack, and the brink of war is a forecast. The neutral headline reports what was launched and where it landed." },
  { id: "h19", facts: "A blackout hit most of a country for 6 hours. The grid operator says it is investigating and cannot rule out sabotage.", headlines: ["Blackout hits most of the country; cause under investigation", "Saboteurs plunge country into darkness", "Grid operator admits it lost control", "Blackout was just an accident"], why: "\"Cannot rule out\" means nobody knows yet. The neutral headline reports the blackout and says that the cause is still open." },
  { id: "h20", facts: "A 48-hour truce ended. Each army accuses the other of thousands of violations. Neither reports a major attack during the truce.", headlines: ["Truce ends with no major attacks reported, as both sides claim violations", "Truce collapses in a hail of fire", "Enemy breaks truce thousands of times", "Truce a complete success"], why: "The neutral headline keeps both facts: no major attacks, and claims from both sides. The others pick a side or overstate how it went." },
  { id: "h21", facts: "A central bank says the economy may enter a recession next year. It puts the chance at 40%.", headlines: ["Central bank sees 40% chance of recession next year", "Recession is coming, central bank warns", "Central bank rules out recession", "Economy doomed, says bank"], why: "40% means that a recession is possible but less likely than not. The neutral headline gives the number and lets the reader judge." },
  { id: "h22", facts: "A government says its jets destroyed a weapons store in a neighbouring country. Pictures show smoke over a warehouse. The neighbour has not commented.", headlines: ["Government says its jets destroyed a neighbour's weapons store", "Jets wipe out neighbour's deadly arsenal", "Unprovoked attack on a harmless warehouse", "Heroic pilots end the weapons threat"], why: "Smoke shows that something was hit. That it was a weapons store, and that it was destroyed, comes only from the attacker, so the neutral headline says who is claiming it." },
  { id: "h23", facts: "A president says a bill is harmful. The president will neither sign nor veto it, so it becomes law in 5 days.", headlines: ["Bill to become law without the president's signature", "President blocks harmful bill", "President caves in on hated bill", "President backs new law"], why: "Not signing is different from blocking. The neutral headline states the legal result. The others get it wrong or add a judgement." },
  { id: "h24", facts: "A country at war accuses its neighbour of letting rebels attack from its land. The neighbour denies it. No independent proof has been published.", headlines: ["Country accuses neighbour of helping rebels, which the neighbour denies", "Neighbour launches secret invasion", "Country invents story to hide its defeats", "Neighbour caught arming rebels"], why: "The accusation and the denial are both facts. Whether the neighbour helped is not settled, so the neutral headline gives both sides and does not pick 1." },
  { id: "h-strike-blame", facts: "A strike on a camp killed 17 people, says a health ministry run by one side in a war. That side blames enemy aircraft. The other side says a missile fired by its opponents fell there. Reporters could not check either claim.", headlines: ["At least 17 killed in strike on camp, health ministry says; both sides trade blame", "Enemy jets massacre 17 at camp", "Botched missile kills 17 of its own people", "17 die in camp accident"], why: "The death toll comes from one side, and who fired is disputed. The neutral headline says where the number comes from and that blame is contested." },
  { id: "h-record-attacks", facts: "13 ships were attacked near a strait last week, the most in a week since a war began. The amount of oil passing through stayed about the same as a month earlier.", headlines: ["Ship attacks near strait hit weekly record, but oil flow holds steady", "Strait shut down as attacks explode", "Attacks on ships make no difference", "Oil crisis certain after record attacks"], why: "Both facts matter. Leaving out the steady oil flow makes it sound like a shutdown, and leaving out the record plays down the danger to crews." },
];

export interface Moment {
  year: number;
  text: string;
}

/** Turning points of world politics, each with the year it happened. */
export const MOMENTS: Moment[] = [
  { year: 1648, text: "The Peace of Westphalia ends the Thirty Years' War" },
  { year: 1776, text: "The United States declares independence" },
  { year: 1789, text: "The French Revolution begins" },
  { year: 1815, text: "The Congress of Vienna redraws Europe after Napoleon" },
  { year: 1884, text: "The Berlin Conference on dividing Africa opens" },
  { year: 1914, text: "The First World War begins" },
  { year: 1917, text: "The Russian Revolution" },
  { year: 1919, text: "The Treaty of Versailles is signed" },
  { year: 1929, text: "The Wall Street Crash" },
  { year: 1939, text: "The Second World War begins" },
  { year: 1944, text: "The Bretton Woods conference designs the post-war money system" },
  { year: 1945, text: "The United Nations is founded" },
  { year: 1947, text: "India and Pakistan become independent" },
  { year: 1948, text: "The State of Israel is declared" },
  { year: 1949, text: "NATO is founded" },
  { year: 1950, text: "The Korean War begins" },
  { year: 1956, text: "The Suez Crisis" },
  { year: 1957, text: "The Treaty of Rome creates the European Economic Community" },
  { year: 1960, text: "OPEC is founded" },
  { year: 1961, text: "The Berlin Wall is built" },
  { year: 1962, text: "The Cuban Missile Crisis" },
  { year: 1967, text: "The Six-Day War" },
  { year: 1973, text: "The Arab oil embargo" },
  { year: 1975, text: "The fall of Saigon ends the Vietnam War" },
  { year: 1979, text: "The Iranian Revolution" },
  { year: 1986, text: "The Chernobyl nuclear disaster" },
  { year: 1989, text: "The Berlin Wall falls" },
  { year: 1991, text: "The Soviet Union dissolves" },
  { year: 1994, text: "Nelson Mandela is elected president of South Africa" },
  { year: 1995, text: "The World Trade Organization is created" },
  { year: 1997, text: "Hong Kong is handed from Britain to China" },
  { year: 1999, text: "The euro is launched" },
  { year: 2001, text: "The September 11 attacks" },
  { year: 2003, text: "The United States invades Iraq" },
  { year: 2008, text: "The global financial crisis peaks as Lehman Brothers collapses" },
  { year: 2011, text: "South Sudan becomes independent" },
  { year: 2014, text: "Russia annexes Crimea" },
  { year: 2016, text: "The United Kingdom votes to leave the European Union" },
  { year: 2020, text: "The COVID-19 pandemic is declared" },
  { year: 2021, text: "The Taliban return to power in Afghanistan" },
  { year: 2022, text: "Russia launches its full-scale invasion of Ukraine" },
  { year: 2023, text: "War breaks out in Sudan between the army and the Rapid Support Forces" },
];

export interface Group {
  id: string;
  /** completes "The other 3 are ..." */
  what: string;
  members: string[];
  /** countries that clearly do not fit */
  odd: string[];
}

export const GROUPS: Group[] = [
  { id: "landlocked", what: "landlocked: they have no coastline", members: ["BOL", "PRY", "MNG", "ETH", "CHE", "AUT", "NPL", "AFG", "KAZ", "UGA", "ZMB", "TCD", "MLI", "NER", "HUN", "SRB"], odd: ["PER", "KEN", "VNM", "POL", "GHA", "OMN", "URY"] },
  { id: "nuclear", what: "states that have tested nuclear weapons", members: ["USA", "RUS", "CHN", "FRA", "GBR", "IND", "PAK", "PRK"], odd: ["DEU", "JPN", "BRA", "AUS", "CAN", "TUR", "IDN"] },
  { id: "monarchy", what: "monarchies", members: ["GBR", "JPN", "SAU", "THA", "MAR", "JOR", "ESP", "SWE", "NLD", "NOR", "BEL"], odd: ["FRA", "DEU", "EGY", "TUR", "IND", "ITA", "PRT"] },
  { id: "equator", what: "crossed by the equator", members: ["ECU", "COL", "BRA", "GAB", "KEN", "UGA", "IDN", "SOM", "COD"], odd: ["NGA", "IND", "MEX", "EGY", "AUS", "ARG", "THA"] },
  { id: "ex-soviet", what: "former Soviet republics", members: ["UKR", "GEO", "KAZ", "EST", "ARM", "UZB", "BLR", "MDA", "LVA", "AZE"], odd: ["POL", "ROU", "FIN", "MNG", "BGR", "HUN", "SVK"] },
  { id: "federal", what: "federations, with power shared between a centre and states or provinces", members: ["USA", "DEU", "IND", "BRA", "NGA", "AUS", "CAN", "MEX"], odd: ["FRA", "JPN", "CHN", "ITA", "POL", "EGY", "CHL"] },
  { id: "spanish", what: "countries where Spanish is the main language", members: ["MEX", "COL", "ARG", "PER", "CHL", "CUB", "ESP", "VEN", "ECU"], odd: ["BRA", "HTI", "SUR", "PRT", "JAM", "GUY"] },
  { id: "euro", what: "countries that use the euro", members: ["DEU", "FRA", "IRL", "GRC", "HRV", "FIN", "EST", "ESP", "ITA", "PRT"], odd: ["SWE", "DNK", "POL", "HUN", "CZE", "CHE", "NOR"] },
  { id: "china-border", what: "neighbours of China, sharing a land border with it", members: ["RUS", "IND", "VNM", "MNG", "KAZ", "PAK", "NPL", "LAO", "MMR"], odd: ["THA", "BGD", "KHM", "JPN", "UZB", "IRN", "PHL"] },
  { id: "med", what: "on the Mediterranean Sea", members: ["ESP", "ITA", "GRC", "TUR", "EGY", "LBY", "TUN", "DZA", "MAR", "LBN"], odd: ["PRT", "JOR", "BGR", "SDN", "IRQ", "AUT", "SAU"] },
  { id: "arctic", what: "members of the Arctic Council", members: ["CAN", "RUS", "USA", "NOR", "SWE", "FIN", "ISL", "DNK"], odd: ["GBR", "DEU", "EST", "JPN", "POL", "IRL", "NLD"] },
  { id: "island", what: "island countries", members: ["JPN", "LKA", "MDG", "ISL", "CUB", "PHL", "NZL", "IDN"], odd: ["VNM", "ITA", "KOR", "PRT", "THA", "CHL", "GRC"] },
];
