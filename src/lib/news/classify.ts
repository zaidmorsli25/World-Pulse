/**
 * Lightweight, deterministic classification used before (and as a fallback to) AI summarization:
 * relevance filtering, category detection and country / figure entity matching.
 */
import countries from "@/data/generated/countries.json";
import { FIGURES } from "@/data/figures";
import type { Category } from "../types";

type CountryRec = { id: string; name: string; official: string; capital: string | null };

const ALIASES: Record<string, string[]> = {
  USA: ["united states", "u.s.", "us", "america", "american", "americans", "washington", "white house", "pentagon"],
  GBR: ["britain", "british", "uk", "u.k.", "england", "scotland", "wales", "london", "downing street"],
  RUS: ["russia", "russian", "russians", "kremlin", "moscow"],
  CHN: ["china", "chinese", "beijing"],
  UKR: ["ukraine", "ukrainian", "ukrainians", "kyiv"],
  ISR: ["israel", "israeli", "israelis"],
  PSE: ["palestinian", "palestinians", "gaza", "west bank"],
  IRN: ["iran", "iranian", "tehran"],
  IND: ["india", "indian", "new delhi"],
  PAK: ["pakistan", "pakistani", "islamabad"],
  JPN: ["japan", "japanese", "tokyo"],
  KOR: ["south korea", "south korean", "seoul"],
  PRK: ["north korea", "north korean", "pyongyang"],
  TWN: ["taiwan", "taiwanese", "taipei"],
  DEU: ["germany", "german", "berlin"],
  FRA: ["france", "french", "paris"],
  ITA: ["italy", "italian", "rome"],
  ESP: ["spain", "spanish", "madrid"],
  POL: ["poland", "polish", "warsaw"],
  TUR: ["turkey", "türkiye", "turkiye", "turkish", "ankara"],
  SAU: ["saudi", "saudi arabia", "riyadh"],
  ARE: ["uae", "emirates", "emirati", "abu dhabi", "dubai"],
  EGY: ["egypt", "egyptian", "cairo"],
  SYR: ["syria", "syrian", "damascus"],
  LBN: ["lebanon", "lebanese", "beirut", "hezbollah"],
  YEM: ["yemen", "yemeni", "houthi", "houthis"],
  SDN: ["sudan", "sudanese", "khartoum", "darfur"],
  NGA: ["nigeria", "nigerian", "abuja"],
  ZAF: ["south africa", "south african", "pretoria"],
  MEX: ["mexico", "mexican"],
  CAN: ["canada", "canadian", "ottawa"],
  BRA: ["brazil", "brazilian", "brasilia"],
  ARG: ["argentina", "argentine", "buenos aires"],
  VEN: ["venezuela", "venezuelan", "caracas"],
  AUS: ["australia", "australian", "canberra"],
  COD: ["congo", "drc", "kinshasa"],
  CUB: ["cuba", "cuban", "cubans", "havana"],
  BEL: ["belgium", "belgian", "belgians", "brussels"],
  SRB: ["serbia", "serbian", "serbians", "serbs", "belgrade"],
  ECU: ["ecuador", "ecuadorean", "ecuadorian", "quito"],
  PER: ["peru", "peruvian"],
  COL: ["colombia", "colombian", "bogota", "bogotá"],
  CHL: ["chile", "chilean"],
  BGD: ["bangladesh", "bangladeshi", "dhaka"],
  THA: ["thailand", "thai", "thais", "bangkok"],
  KEN: ["kenya", "kenyan", "nairobi"],
  SOM: ["somalia", "somali", "mogadishu"],
  LBY: ["libya", "libyan", "tripoli"],
  ETH: ["ethiopia", "ethiopian", "addis ababa"],
  VNM: ["vietnam", "vietnamese", "hanoi"],
  PHL: ["philippines", "philippine", "filipino", "filipinos", "manila"],
  IDN: ["indonesia", "indonesian", "jakarta"],
  MYS: ["malaysia", "malaysian", "kuala lumpur"],
  IRQ: ["iraq", "iraqi", "baghdad"],
  HUN: ["hungary", "hungarian", "budapest"],
  ROU: ["romania", "romanian", "bucharest"],
  GRC: ["greece", "greek", "greeks", "athens"],
  NLD: ["netherlands", "dutch", "the hague"],
  AFG: ["afghanistan", "afghan", "taliban", "kabul"],
};

const STOP_ALIAS = new Set(["us"]); // too ambiguous in lowercase prose; only matched as "U.S." / "US " in original case

interface Matcher {
  id: string;
  re: RegExp;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const COUNTRY_MATCHERS: Matcher[] = (countries as CountryRec[]).map((c) => {
  const aliases = (ALIASES[c.id] ?? []).filter((a) => !STOP_ALIAS.has(a));
  // "Iranian" should also match "Iranians", "Israeli" also "Israelis"
  const names = new Set([c.name.toLowerCase(), ...aliases, ...aliases.filter((a) => /(an|i)$/.test(a)).map((a) => `${a}s`)]);
  if (c.capital && c.capital.length > 4) names.add(c.capital.toLowerCase());
  return { id: c.id, re: new RegExp(`\\b(${[...names].map(esc).join("|")})\\b`, "i") };
});

const FIGURE_MATCHERS: Matcher[] = FIGURES.map((f) => {
  const parts = f.name.replace(/^(King|Queen)\s+/, "").split(" ");
  const last = parts[parts.length - 1];
  const variants = [f.name, parts.length > 1 && last.length > 3 ? `${parts[0]} ${last}` : null].filter(Boolean) as string[];
  return { id: f.id, re: new RegExp(`\\b(${variants.map(esc).join("|")})\\b`, "i") };
});

export function detectCountries(text: string): string[] {
  const found = COUNTRY_MATCHERS.filter((m) => m.re.test(text)).map((m) => m.id);
  if (/\bU\.?S\.?\b(?![a-z])/.test(text) && !found.includes("USA")) found.push("USA");
  return found;
}

export function detectFigures(text: string): string[] {
  return FIGURE_MATCHERS.filter((m) => m.re.test(text)).map((m) => m.id);
}

const CATEGORY_KEYWORDS: [Category, RegExp][] = [
  ["conflict", /\b(war|strike[sd]?|missile|drone|troops|offensive|ceasefire|shelling|killed|attack|militants?|frontline|invasion|airstrikes?)\b/i],
  ["election", /\b(election|elections|vote|voters|ballot|polls|campaign|referendum|runoff|electoral)\b/i],
  ["sanctions", /\b(sanction|sanctions|embargo|export controls?|blacklist)\b/i],
  ["trade", /\b(tariff|tariffs|trade deal|trade war|exports?|imports?|shipping|supply chain|customs|wto)\b/i],
  ["energy", /\b(oil|gas|opec|lng|pipeline|energy|nuclear power|electricity|crude|renewable)\b/i],
  ["economy", /\b(inflation|interest rates?|central bank|gdp|recession|economy|economic|debt|imf|budget|currency|markets?)\b/i],
  ["humanitarian", /\b(famine|refugees?|humanitarian|aid|displaced|earthquake|flood|cyclone|cholera|hunger|evacuat)\w*\b/i],
  ["organizations", /\b(united nations|u\.n\.|security council|nato|european union|african union|asean|g7|g20|world health organization|world bank|brics)\b/i],
  ["diplomacy", /\b(summit|talks|diplomat|diplomatic|envoy|negotiat\w*|treaty|accord|foreign minister|state visit|peace deal)\b/i],
  ["technology", /\b(ai|artificial intelligence|semiconductor|chips?|cyber|satellite|tech|technology|5g|quantum)\b/i],
  ["security", /\b(military|defen[cs]e|security|nuclear weapons?|espionage|spy|coast guard|navy|army)\b/i],
  ["leadership", /\b(prime minister|president|resign\w*|cabinet|coalition|parliament|impeach\w*|coup|sworn in|successor)\b/i],
];

/**
 * Rights and civil-society stories (protests, executions, jailed dissidents). They count toward
 * relevance only: they have no map category of their own, so categorize() ignores them.
 */
const RIGHTS = /\b(protest(s|ers?|ing)?|demonstrators?|human rights|tortur(e|ed|ing)|executions?|crackdowns?|dissidents?|activists?|pro-democracy|political prisoners?|calls? for (the )?release|press freedom|censorship|deport(s|ed|ations?)?|extradit(e|ed|ion)|asylum|migrants?)\b/i;

/**
 * More story types that count toward relevance only, one point per group. Without them a deadly
 * landslide, an Ebola update or naval drills scored as "names a country, nothing else" and were dropped.
 */
const EXTRA_TOPICS: RegExp[] = [
  /\b(landslides?|mudslides?|avalanches?|blizzards?|snowfall|record (snow|rain)(fall)?|heavy (snow|rain)(fall)?|wildfires?|heatwaves?|droughts?|typhoons?|hurricanes?|tsunamis?|volcan\w+|el ni[ñn]o|la ni[ñn]a)\b/i,
  /\b(ebola|mers|mpox|measles|polio|outbreaks?|epidemics?|pandemic)\b/i,
  /\b(attacks|cyber-?attacks?|drones|missiles|paramilitar(y|ies)|insurgen(ts?|cy)|separatists?|rebels?|fighter jets?|warplanes?|warships?|submarines?|(maritime|naval|military|live-fire) (drills?|exercises?)|arms sales?|smuggl(ed|ers?|ing)|trafficking)\b/i,
  /\b(oust(ed|ing|er)|(in|from|into) exile|death (sentence|penalty)|sentenced to death|spy chief|snap poll)\b/i,
  /\b(rare earths?|critical minerals?|copper|lithium|mining|foreign investments?|government bonds?|harvests?|rate (hikes?|cuts?|rises?))\b/i,
];

/** Places bigger than 1 country. "Himalayan snow kills 12" names no country, but it is still a story about somewhere. */
const REGIONS = /\b(himalayas?|himalayan|kashmir|caribbean|balkans?|sahel|middle east|west africa|east africa|horn of africa|central asia|southeast asia|south asia|latin america|central america|baltics?|baltic sea|black sea|red sea|south china sea|arctic|lake chad|persian gulf|strait of hormuz)\b/i;

const EXCLUDE = /\b(celebrity|oscars?|grammys?|box office|recipe|fashion week|premier league|nfl|nba|world cup squad|transfer window|horoscope|royal baby|reality tv|album|movie review|tv review)\b/i;

/** Very cheap geopolitical relevance score (0..1) used to drop off-topic items before clustering. */
export function relevance(text: string): number {
  if (EXCLUDE.test(text)) return 0;
  let hits = 0;
  for (const [, re] of CATEGORY_KEYWORDS) if (re.test(text)) hits++;
  if (RIGHTS.test(text)) hits++;
  for (const re of EXTRA_TOPICS) if (re.test(text)) hits++;
  const geo = detectCountries(text).length > 0 || REGIONS.test(text) ? 1 : 0;
  return Math.min(1, hits * 0.25 + geo * 0.35);
}

export function categorize(text: string): Category {
  let best: Category = "diplomacy";
  let bestHits = 0;
  for (const [cat, re] of CATEGORY_KEYWORDS) {
    const m = text.match(new RegExp(re.source, "gi"));
    const n = m ? m.length : 0;
    if (n > bestHits) {
      best = cat;
      bestHits = n;
    }
  }
  return best;
}
