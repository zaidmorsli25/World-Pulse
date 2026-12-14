/**
 * Reference data for the arcade drills. Memberships checked against each organisation's own
 * member list on 2026-12-02 (OPEC rechecked 2026-12-07 after the UAE's exit, BBC 2026-04-28). Countries are ISO3 codes, matching countries.json and the map.
 */

export interface Bloc {
  id: string;
  name: string;
  /** one line about what the bloc is */
  about: string;
  members: string[];
  /** plausible non-members used as wrong answers (tricky neighbours, ex-members, partners) */
  near: string[];
}

export const BLOCS: Bloc[] = [
  {
    id: "nato",
    name: "NATO",
    about: "The North Atlantic military alliance, bound by Article 5 collective defence. Finland joined in 2023 and Sweden in 2024.",
    members: ["ALB", "BEL", "BGR", "CAN", "HRV", "CZE", "DNK", "EST", "FIN", "FRA", "DEU", "GRC", "HUN", "ISL", "ITA", "LVA", "LTU", "LUX", "MNE", "NLD", "MKD", "NOR", "POL", "PRT", "ROU", "SVK", "SVN", "ESP", "SWE", "TUR", "GBR", "USA"],
    near: ["AUT", "IRL", "CHE", "CYP", "MLT", "SRB", "BIH", "UKR", "GEO", "MDA", "AUS", "JPN"],
  },
  {
    id: "eu",
    name: "the European Union",
    about: "27 states sharing a single market and many laws. The UK left in 2020; Croatia was the last to join, in 2013.",
    members: ["AUT", "BEL", "BGR", "HRV", "CYP", "CZE", "DNK", "EST", "FIN", "FRA", "DEU", "GRC", "HUN", "IRL", "ITA", "LVA", "LTU", "LUX", "MLT", "NLD", "POL", "PRT", "ROU", "SVK", "SVN", "ESP", "SWE"],
    near: ["NOR", "CHE", "GBR", "ISL", "SRB", "UKR", "TUR", "ALB", "MKD", "MNE", "MDA", "BIH"],
  },
  {
    id: "g7",
    name: "the G7",
    about: "Seven large advanced democracies that coordinate economic policy. The EU also attends; Russia was suspended from the G8 in 2014.",
    members: ["USA", "CAN", "GBR", "FRA", "DEU", "ITA", "JPN"],
    near: ["CHN", "RUS", "IND", "BRA", "KOR", "AUS", "ESP", "NLD"],
  },
  {
    id: "asean",
    name: "ASEAN",
    about: "The Association of Southeast Asian Nations. Timor-Leste became the 11th member in October 2025.",
    members: ["BRN", "KHM", "IDN", "LAO", "MYS", "MMR", "PHL", "SGP", "THA", "VNM", "TLS"],
    near: ["CHN", "TWN", "KOR", "PNG", "BGD", "LKA", "IND", "JPN", "AUS"],
  },
  {
    id: "gcc",
    name: "the Gulf Cooperation Council",
    about: "Six Arab monarchies of the Persian Gulf that coordinate on security and economics.",
    members: ["SAU", "ARE", "KWT", "QAT", "BHR", "OMN"],
    near: ["IRN", "IRQ", "JOR", "YEM", "EGY", "SYR"],
  },
  {
    id: "opec",
    name: "OPEC",
    about: "The oil exporters' cartel. Qatar left in 2019, Angola in 2024 and the UAE in May 2026; Russia cooperates through the wider OPEC+ group but is not a member.",
    members: ["DZA", "COG", "GNQ", "GAB", "IRN", "IRQ", "KWT", "LBY", "NGA", "SAU", "VEN"],
    near: ["ARE", "RUS", "MEX", "NOR", "KAZ", "QAT", "AGO", "USA", "BRA", "OMN", "CAN"],
  },
  {
    id: "p5",
    name: "the UN Security Council's permanent five",
    about: "The five permanent members, each holding a veto: the main victors of the Second World War.",
    members: ["USA", "GBR", "FRA", "RUS", "CHN"],
    near: ["DEU", "JPN", "IND", "BRA", "ZAF"],
  },
  {
    id: "quad",
    name: "the Quad",
    about: "The Quadrilateral Security Dialogue, an Indo-Pacific grouping of four democracies.",
    members: ["USA", "JPN", "IND", "AUS"],
    near: ["KOR", "GBR", "CHN", "NZL", "PHL"],
  },
  {
    id: "brics",
    name: "BRICS",
    about: "A grouping of large emerging economies that expanded in 2024 and 2025. Argentina declined to join.",
    members: ["BRA", "RUS", "IND", "CHN", "ZAF", "EGY", "ETH", "IRN", "ARE", "IDN"],
    near: ["MEX", "ARG", "TUR", "KOR", "NGA", "PAK"],
  },
  {
    id: "ecowas",
    name: "ECOWAS",
    about: "The Economic Community of West African States, founded in 1975 for free movement and trade. Mali, Burkina Faso and Niger, all run by military governments, left in January 2025.",
    members: ["BEN", "CPV", "CIV", "GMB", "GHA", "GIN", "GNB", "LBR", "NGA", "SEN", "SLE", "TGO"],
    near: ["MLI", "BFA", "NER", "MRT", "CMR", "TCD", "GAB", "MAR"],
  },
  {
    id: "aes",
    name: "the Alliance of Sahel States",
    about: "A confederation formed in July 2024 by Mali, Burkina Faso and Niger after military takeovers, as they broke away from ECOWAS.",
    members: ["MLI", "BFA", "NER"],
    near: ["SEN", "CIV", "GHA", "TCD", "NGA", "MRT", "DZA", "TGO", "BEN"],
  },
  {
    id: "arab-league",
    name: "the Arab League",
    about: "22 Arabic-speaking members, founded in Cairo in 1945. Syria was suspended in 2011 and readmitted in 2023.",
    members: ["DZA", "BHR", "COM", "DJI", "EGY", "IRQ", "JOR", "KWT", "LBN", "LBY", "MRT", "MAR", "OMN", "PSE", "QAT", "SAU", "SOM", "SDN", "SYR", "TUN", "ARE", "YEM"],
    near: ["IRN", "TUR", "ISR", "ETH", "ERI", "TCD", "MLI", "PAK", "AFG", "SSD"],
  },
];

export interface Chokepoint {
  id: string;
  name: string;
  clue: string;
  lat: number;
  lng: number;
}

export const CHOKEPOINTS: Chokepoint[] = [
  { id: "hormuz", name: "Strait of Hormuz", clue: "Links the Persian Gulf to the Gulf of Oman. In normal times about a fifth of the world's oil and liquefied gas passes through it.", lat: 26.6, lng: 56.4 },
  { id: "malacca", name: "Strait of Malacca", clue: "The main sea lane between the Indian Ocean and the Pacific, running past Singapore.", lat: 2.6, lng: 101.3 },
  { id: "suez", name: "Suez Canal", clue: "A sea-level canal opened in 1869 that joins the Mediterranean to the Red Sea.", lat: 30.6, lng: 32.3 },
  { id: "bab", name: "Bab el-Mandeb", clue: "The narrow southern gate of the Red Sea, between Yemen and Djibouti.", lat: 12.6, lng: 43.3 },
  { id: "panama", name: "Panama Canal", clue: "A lock canal linking the Atlantic and the Pacific. Droughts that lower its lakes cut traffic.", lat: 9.1, lng: -79.7 },
  { id: "bosphorus", name: "Turkish Straits", clue: "The Black Sea's only outlet to the Mediterranean, governed by the 1936 Montreux Convention.", lat: 41.1, lng: 29.05 },
  { id: "gibraltar", name: "Strait of Gibraltar", clue: "Separates Spain from Morocco at the western mouth of the Mediterranean.", lat: 35.95, lng: -5.6 },
  { id: "danish", name: "Danish Straits", clue: "The Baltic Sea's passages to the North Sea, past Denmark.", lat: 55.6, lng: 11.0 },
  { id: "taiwan", name: "Taiwan Strait", clue: "About 180 km wide, it separates Taiwan from mainland China.", lat: 24.4, lng: 119.6 },
  { id: "dover", name: "Strait of Dover", clue: "The narrowest part of the English Channel and one of the busiest shipping lanes on Earth.", lat: 51.0, lng: 1.45 },
  { id: "cape", name: "Cape of Good Hope", clue: "The long way around Africa that ships take when the Red Sea is too dangerous.", lat: -34.4, lng: 18.5 },
];

export type ClaimKind = "fact" | "allegation" | "opinion" | "prediction";

export interface ClaimItem {
  text: string;
  kind: ClaimKind;
  why: string;
}

/** Invented example sentences in the style of news copy, for practising source discipline. */
export const CLAIMS: ClaimItem[] = [
  { text: "Parliament passed the bill by 312 votes to 98 on Thursday.", kind: "fact", why: "A recorded vote is checkable public record." },
  { text: "The national statistics office reported that inflation rose to 4.1% in October.", kind: "fact", why: "An official figure, attributed to the body that publishes it." },
  { text: "The ceasefire took effect at midnight, officials on both sides confirmed.", kind: "fact", why: "Both parties confirm the same observable event." },
  { text: "The UN Security Council has 15 members, 5 of them permanent.", kind: "fact", why: "Set out in the UN Charter." },
  { text: "The two leaders met for three hours in Geneva, according to footage released by both governments.", kind: "fact", why: "An event documented by both sides." },
  { text: "The central bank raised its main interest rate by a quarter point.", kind: "fact", why: "A published policy decision." },
  { text: "Satellite images published by several outlets show new trenches along the border.", kind: "fact", why: "Independently checkable imagery from multiple sources." },
  { text: "The opposition accused the electoral commission of inflating turnout figures.", kind: "allegation", why: "An accusation by an interested party, not yet proven." },
  { text: "Prosecutors say the former minister took bribes from a construction firm.", kind: "allegation", why: "A charge that a court has not ruled on." },
  { text: "Activists claim the army shelled a residential district overnight.", kind: "allegation", why: "A claim from one side that has not been independently verified." },
  { text: "The company is alleged to have shipped drone parts to a sanctioned buyer.", kind: "allegation", why: "'Alleged' signals an unproven accusation." },
  { text: "The government says foreign agents organised the protests.", kind: "allegation", why: "A self-interested accusation without public evidence." },
  { text: "Rebels blamed government forces for the attack on the aid convoy; the government denies it.", kind: "allegation", why: "A disputed accusation with a denial." },
  { text: "The deal is a historic mistake that rewards aggression.", kind: "opinion", why: "A value judgement that cannot be proven true or false." },
  { text: "The new tariffs are a reckless gamble with the economy.", kind: "opinion", why: "'Reckless' is an evaluation, not a measurement." },
  { text: "This is the most important election in a generation.", kind: "opinion", why: "A judgement about importance, not a checkable fact." },
  { text: "The summit was an embarrassing failure for the host.", kind: "opinion", why: "An evaluation; others may judge it differently." },
  { text: "Western sanctions are morally justified.", kind: "opinion", why: "A moral claim." },
  { text: "The minister's speech was weak and evasive.", kind: "opinion", why: "A subjective description." },
  { text: "Analysts expect the coalition to collapse before spring.", kind: "prediction", why: "A forecast about a future event." },
  { text: "The central bank will likely cut rates again next month.", kind: "prediction", why: "'Will likely' marks a forecast." },
  { text: "Oil prices are forecast to rise if the strait stays closed.", kind: "prediction", why: "A conditional forecast." },
  { text: "Talks could resume as early as January, diplomats said.", kind: "prediction", why: "About what may happen, not what has happened." },
  { text: "The incumbent is on course to win a second term, polls suggest.", kind: "prediction", why: "Polls support a forecast; the vote has not happened." },
  { text: "Economists warn the country may enter recession next year.", kind: "prediction", why: "A warning about a possible future." },
];
