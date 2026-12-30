"use client";
import { AnimatePresence, motion } from "framer-motion";
import { geoMercator, geoNaturalEarth1, geoPath } from "d3-geo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { capitalGivesItselfAway } from "@/lib/game/capitals";
import { flagTwins } from "@/lib/game/flags";
import { neighboursOf } from "@/lib/game/neighbours";
import { careerOf, DRILL_PAID_RUNS, DRILLS, type DrillId } from "@/lib/game/career";
import { DESKS_BY_ID, type DeskId } from "@/lib/game/desks";
import { COUNTRIES, COUNTRY_BY_ID, useWorld } from "@/lib/client/world";
import { sound } from "@/lib/client/sound";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES } from "@/data/figures";
import { BLOCS, CHOKEPOINTS, CLAIMS, type ClaimKind } from "@/data/drills";
import { GROUPS, HEADLINES, MOMENTS, RESOURCES } from "@/data/drills2";
import type { NewsEvent } from "@/lib/types";
import { useGame } from "../game/GameProvider";
import { useFocusTrap, useLayer } from "../ui/Modal";
import { Confetti } from "../ui/bits";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { MysteryCard } from "./Mystery";
import { DeskGlyph, GlassCard } from "./ui";

type Drill = (typeof DRILLS)[number];

interface Choice {
  id: string;
  label: string;
}

interface Question {
  prompt: string;
  sub?: string;
  choices: Choice[];
  answer: string;
  why?: string;
  /** show the prompt very large (flags) */
  big?: boolean;
  /** map-blitz: click the country; chokepoint: show a dot */
  map?: { kind: "pick" } | { kind: "dot"; lat: number; lng: number };
  /** chart-room: a bar chart to read */
  chart?: { title: string; unit: string; bars: { label: string; value: number; text: string }[] };
  /** a short passage shown above the prompt (headline detective) */
  lead?: string;
  /** the leader this question is about: a miss adds them to the review cards */
  figure?: string;
}

const DRILL_ART: Record<DrillId, { icon: keyof typeof NavIcon; time: number; how: string }> = {
  "map-blitz": { icon: "map", time: 15, how: "A country name appears. Tap it on the map before the clock runs out." },
  "capital-rush": { icon: "pin", time: 8, how: "Pick the capital city of each country. 8 seconds a question." },
  "whos-who": { icon: "figures", time: 10, how: "Match each leader to the office they hold, or the office to its holder." },
  "bloc-builder": { icon: "users", time: 10, how: "Spot who is in (or out of) NATO, the EU, ASEAN, OPEC, BRICS and more." },
  "chokepoint-run": { icon: "globe", time: 12, how: "Read the clue, look at the map, and name the strait or canal." },
  "claim-check": { icon: "search", time: 10, how: "Is it a fact, an allegation, an opinion or a prediction? Sort it fast." },
  "flag-frenzy": { icon: "bolt", time: 7, how: "A flag appears. Pick the country it belongs to. 7 seconds a flag." },
  "border-patrol": { icon: "shield", time: 10, how: "You'll see a country. Pick the only option that shares a land border with it." },
  "size-up": { icon: "scale", time: 8, how: "2 countries appear. Pick the one with more people, the bigger economy or the larger area." },
  "trade-routes": { icon: "globe", time: 12, how: "Each question names a resource or product. Pick the country that supplies the most of it." },
  "headline-detective": { icon: "search", time: 30, how: "You get the facts of a made-up story and 4 headlines. Pick the one that is accurate and neutral." },
  "before-after": { icon: "reading", time: 10, how: "2 events appear. Pick the one that happened first." },
  "odd-one-out": { icon: "users", time: 12, how: "4 countries appear. 3 of them share something. Pick the one that does not." },
  "chart-room": { icon: "scale", time: 20, how: "A chart appears with a question about it. Read the bars, not your memory." },
  "leader-lineup": { icon: "figures", time: 12, how: "4 kinds of question: who leads a country, where a leader is from, who runs an organization, and how a country is governed." },
  "news-recap": { icon: "briefing", time: 20, how: "Questions come from the stories on the map this week: their facts and their key terms." },
};

// ---------------------------------------------------------------- question builders

const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
const pick = <T,>(a: T[], n: number) => shuffle(a).slice(0, n);
const cname = (id: string) => {
  const c = COUNTRY_BY_ID.get(id);
  return c ? `${c.flag} ${c.name}` : id;
};

const SOVEREIGN = COUNTRIES.filter((c) => c.independent && c.unMember && c.capital);

function capitalRush(n: number): Question[] {
  return pick(SOVEREIGN.filter((c) => !capitalGivesItselfAway(c)), n).map((c) => {
    const same = SOVEREIGN.filter((o) => o.id !== c.id && o.region === c.region && o.capital !== c.capital);
    const others = pick(same.length >= 3 ? same : SOVEREIGN.filter((o) => o.id !== c.id), 3);
    return {
      prompt: `${c.flag} ${c.name}`,
      sub: "What is the capital?",
      choices: shuffle([c, ...others]).map((o) => ({ id: o.id, label: o.capital! })),
      answer: c.id,
    };
  });
}

const WHO_ROLES = new Set(["head_of_state", "head_of_government", "head_of_state_and_government", "monarch", "foreign_minister", "org_leader"]);
function office(f: (typeof FIGURES)[number]) {
  const country = f.country ? COUNTRY_BY_ID.get(f.country)?.name : null;
  if (country && !f.position.includes(country) && !f.position.includes("United States")) return `${f.position}, ${country}`;
  return f.position;
}
function whosWho(n: number): Question[] {
  const pool = FIGURES.filter((f) => WHO_ROLES.has(f.role));
  return pick(pool, n).map((f, i) => {
    const others = pick(
      pool.filter((o) => o.id !== f.id && office(o) !== office(f)),
      3,
    );
    if (i % 2 === 0)
      return { figure: f.id, prompt: f.name, sub: "Which office do they hold?", choices: shuffle([f, ...others]).map((o) => ({ id: o.id, label: office(o) })), answer: f.id, why: f.relevance };
    return { figure: f.id, prompt: office(f), sub: "Who holds this office?", choices: shuffle([f, ...others]).map((o) => ({ id: o.id, label: o.name })), answer: f.id, why: f.relevance };
  });
}

function blocBuilder(n: number): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < n; i++) {
    const b = BLOCS[Math.floor(Math.random() * BLOCS.length)];
    const odd = Math.random() < 0.3 && b.members.length >= 4;
    if (!odd) {
      const yes = pick(b.members, 1)[0];
      const no = pick(b.near, 3);
      out.push({ prompt: `Which of these is a member of ${b.name}?`, choices: shuffle([yes, ...no]).map((id) => ({ id, label: cname(id) })), answer: yes, why: b.about });
    } else {
      const no = pick(b.near, 1)[0];
      const yes = pick(b.members, 3);
      out.push({ prompt: `Which of these is NOT a member of ${b.name}?`, choices: shuffle([no, ...yes]).map((id) => ({ id, label: cname(id) })), answer: no, why: b.about });
    }
  }
  return out;
}

function chokepointRun(n: number): Question[] {
  return pick(CHOKEPOINTS, n).map((c) => ({
    prompt: c.clue,
    sub: "Which chokepoint is this?",
    choices: shuffle([c, ...pick(CHOKEPOINTS.filter((o) => o.id !== c.id), 3)]).map((o) => ({ id: o.id, label: o.name })),
    answer: c.id,
    map: { kind: "dot", lat: c.lat, lng: c.lng },
  }));
}

const KINDS: { id: ClaimKind; label: string }[] = [
  { id: "fact", label: "Fact" },
  { id: "allegation", label: "Allegation" },
  { id: "opinion", label: "Opinion" },
  { id: "prediction", label: "Prediction" },
];
function claimCheck(n: number): Question[] {
  return pick(CLAIMS, n).map((c) => ({ prompt: `“${c.text}”`, sub: "What kind of statement is this?", choices: KINDS, answer: c.kind, why: c.why }));
}

/** big enough to find on a world map */
const FINDABLE = COUNTRIES.filter((c) => c.unMember && (c.areaKm2 ?? 0) >= 90000);
function mapBlitz(n: number): Question[] {
  return pick(FINDABLE, n).map((c) => ({ prompt: c.name, sub: "Tap it on the map", choices: [], answer: c.id, map: { kind: "pick" } }));
}

function flagFrenzy(n: number): Question[] {
  return pick(SOVEREIGN, n).map((c) => {
    const same = SOVEREIGN.filter((o) => o.id !== c.id && o.region === c.region && !flagTwins(o.id, c.id));
    const others = pick(same.length >= 3 ? same : SOVEREIGN.filter((o) => o.id !== c.id && !flagTwins(o.id, c.id)), 3);
    return { prompt: c.flag, sub: "Whose flag is this?", choices: shuffle([c, ...others]).map((o) => ({ id: o.id, label: o.name })), answer: c.id, why: `${c.flag} ${c.name}: capital ${c.capital}.`, big: true };
  });
}

function borderPatrol(n: number): Question[] {
  const ids = new Set(SOVEREIGN.map((c) => c.id));
  const pool = SOVEREIGN.filter((c) => c.borders.some((b) => ids.has(b)));
  return pick(pool, n).map((c) => {
    const yes = pick(c.borders.filter((b) => ids.has(b)), 1)[0];
    const near = SOVEREIGN.filter((o) => o.id !== c.id && !c.borders.includes(o.id) && o.region === c.region);
    const no = pick(near.length >= 3 ? near : SOVEREIGN.filter((o) => o.id !== c.id && !c.borders.includes(o.id)), 3);
    const names = neighboursOf(c, COUNTRY_BY_ID).map((o) => o.name);
    return { prompt: `${c.flag} ${c.name}`, sub: "Which of these shares a land border with it?", choices: shuffle([COUNTRY_BY_ID.get(yes)!, ...no]).map((o) => ({ id: o.id, label: `${o.flag} ${o.name}` })), answer: yes, why: `${c.name} borders ${names.length} ${names.length === 1 ? "country" : "countries"}: ${names.join(", ")}.` };
  });
}

const fmtPeople = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million` : `${Math.round(n / 1000)} thousand`);
const fmtMoney = (bn: number) => (bn >= 1000 ? `$${(bn / 1000).toFixed(1)} trillion` : `$${Math.round(bn)} billion`);
const fmtArea = (km: number) => `${Math.round(km).toLocaleString()} km²`;
const SIZE_METRICS: { ask: string; value: (id: string) => number | null; fmt: (v: number) => string }[] = [
  { ask: "Which has more people?", value: (id) => COUNTRY_PROFILES[id]?.population ?? null, fmt: fmtPeople },
  { ask: "Which has the bigger economy (GDP)?", value: (id) => COUNTRY_PROFILES[id]?.gdpUsdBn ?? null, fmt: fmtMoney },
  { ask: "Which has the larger area?", value: (id) => COUNTRY_BY_ID.get(id)?.areaKm2 ?? null, fmt: fmtArea },
];

function sizeUp(n: number): Question[] {
  const pool = SOVEREIGN.filter((c) => COUNTRY_PROFILES[c.id]);
  const out: Question[] = [];
  for (let tries = 0; out.length < n && tries < n * 30; tries++) {
    const m = SIZE_METRICS[out.length % SIZE_METRICS.length];
    const [a, b] = pick(pool, 2);
    const va = m.value(a.id);
    const vb = m.value(b.id);
    // skip pairs that are too close to call from general knowledge
    if (!va || !vb || Math.max(va, vb) / Math.min(va, vb) < 1.25) continue;
    const big = va > vb ? a : b;
    out.push({ prompt: `${a.flag} ${a.name}  or  ${b.flag} ${b.name}`, sub: m.ask, choices: [a, b].map((o) => ({ id: o.id, label: `${o.flag} ${o.name}` })), answer: big.id, why: `${a.name}: ${m.fmt(va)}. ${b.name}: ${m.fmt(vb)}.` });
  }
  return out;
}

/** Mixed leader practice: country to leader, leader to country, organization to leader, country to system of government. */
function leaderLineup(n: number): Question[] {
  const heads = FIGURES.filter((f) => f.country && ["head_of_state", "head_of_government", "head_of_state_and_government", "monarch"].includes(f.role));
  const orgs = FIGURES.filter((f) => f.role === "org_leader" && f.organization);
  const systems = SOVEREIGN.filter((c) => COUNTRY_PROFILES[c.id]?.government);
  const out: Question[] = [];
  const used = new Set<string>();
  for (let i = 0, guard = 0; out.length < n && guard < n * 20; i++, guard++) {
    const kind = i % 4;
    if (kind === 0 || kind === 1) {
      const f = pick(heads.filter((x) => !used.has(x.id)), 1)[0];
      if (!f) continue;
      used.add(f.id);
      const home = COUNTRY_BY_ID.get(f.country!)!;
      const others = pick(heads.filter((o) => o.country !== f.country), 12);
      if (kind === 0) {
        const wrong = [...new Map(others.map((o) => [o.country, o])).values()].slice(0, 3);
        out.push({ figure: f.id, prompt: f.name, sub: "Which country?", choices: shuffle([f, ...wrong]).map((o) => ({ id: o.country!, label: cname(o.country!) })), answer: f.country!, why: `${f.name}: ${f.position}.` });
      } else {
        const wrong = others.filter((o) => o.name !== f.name).slice(0, 3);
        out.push({ figure: f.id, prompt: `${home.flag} ${home.name}`, sub: `Who is its ${ROLE_NOUN[f.role] ?? "leader"}?`, choices: shuffle([f, ...wrong]).map((o) => ({ id: o.id, label: o.name })), answer: f.id, why: `${f.name}: ${f.position}.` });
      }
    } else if (kind === 2 && orgs.length >= 4) {
      const f = pick(orgs.filter((x) => !used.has(x.id)), 1)[0];
      if (!f) continue;
      used.add(f.id);
      out.push({ figure: f.id, prompt: f.organization!, sub: "Who leads it?", choices: shuffle([f, ...pick(orgs.filter((o) => o.id !== f.id && o.organization !== f.organization), 3)]).map((o) => ({ id: o.id, label: o.name })), answer: f.id, why: `${f.name}: ${f.position}.` });
    } else {
      const c = pick(systems.filter((x) => !used.has(x.id)), 1)[0];
      if (!c) continue;
      used.add(c.id);
      const gov = COUNTRY_PROFILES[c.id].government;
      const wrong = [...new Set(pick(systems, 30).map((o) => COUNTRY_PROFILES[o.id].government))].filter((g) => g !== gov && family(g) !== family(gov)).slice(0, 3);
      if (wrong.length < 3) continue;
      out.push({ prompt: `${c.flag} ${c.name}`, sub: "How is it governed?", choices: shuffle([gov, ...wrong]).map((g) => ({ id: g, label: g })), answer: gov, why: `${c.name}: ${gov}.` });
    }
  }
  return out;
}
const ROLE_NOUN: Record<string, string> = { head_of_state: "head of state", head_of_government: "head of government", head_of_state_and_government: "head of state and government", monarch: "monarch" };
/** A coarse family for a government type, so wrong options are not near-duplicates of the answer. */
const family = (g: string) => (/monarch|kingdom|emirate|sultanate/i.test(g) ? "monarchy" : /one-party|military|junta|theocra|islamic republic/i.test(g) ? "closed" : /parliament/i.test(g) ? "parliamentary" : /presidential/i.test(g) ? "presidential" : "other");

function tradeRoutes(n: number): Question[] {
  return pick(RESOURCES, n).map((r) => ({
    prompt: r.ask,
    choices: shuffle([r.answer, ...pick(r.near, 3)]).map((id) => ({ id, label: cname(id) })),
    answer: r.answer,
    why: r.why,
  }));
}

function headlineDetective(n: number): Question[] {
  return pick(HEADLINES, n).map((h) => ({
    lead: h.facts,
    prompt: "Which headline reports this accurately and without spin?",
    choices: shuffle(h.headlines.map((label, i) => ({ id: String(i), label }))),
    answer: "0",
    why: h.why,
  }));
}

function beforeAfter(n: number): Question[] {
  const out: Question[] = [];
  for (let tries = 0; out.length < n && tries < n * 30; tries++) {
    const [a, b] = pick(MOMENTS, 2);
    // the nearer in time, the harder: allow close pairs only late in the round
    const gap = Math.abs(a.year - b.year);
    if (gap < 2 || (out.length < n / 2 && gap < 12)) continue;
    const first = a.year < b.year ? a : b;
    out.push({ prompt: "Which happened first?", choices: [a, b].map((m) => ({ id: String(m.year), label: m.text })), answer: String(first.year), why: `${a.text}: ${a.year}. ${b.text}: ${b.year}.` });
  }
  return out;
}

function oddOneOut(n: number): Question[] {
  const out: Question[] = [];
  const groups = shuffle(GROUPS);
  for (let i = 0; out.length < n; i++) {
    const g = groups[i % groups.length];
    const odd = pick(g.odd, 1)[0];
    out.push({ prompt: "Which one does not belong?", sub: "3 of these share a link", choices: shuffle([odd, ...pick(g.members, 3)]).map((id) => ({ id, label: cname(id) })), answer: odd, why: `The other 3 are ${g.what}.` });
  }
  return out;
}

const CHART_METRICS: { title: string; unit: string; value: (id: string) => number | null; fmt: (v: number) => string }[] = [
  { title: "Population", unit: "people, 2024 estimate (UN)", value: (id) => COUNTRY_PROFILES[id]?.population ?? null, fmt: fmtPeople },
  { title: "Size of the economy (GDP)", unit: "US dollars, 2024 estimate (IMF)", value: (id) => COUNTRY_PROFILES[id]?.gdpUsdBn ?? null, fmt: fmtMoney },
  {
    title: "Income per person (GDP per person)",
    unit: "US dollars, 2024 estimate (IMF, UN)",
    value: (id) => {
      const p = COUNTRY_PROFILES[id];
      return p?.gdpUsdBn && p.population ? (p.gdpUsdBn * 1e9) / p.population : null;
    },
    fmt: (v) => `$${(Math.round(v / 100) * 100).toLocaleString()}`,
  },
];
const TIMES = [2, 3, 5, 10, 20, 50];

function chartRoom(n: number): Question[] {
  const pool = SOVEREIGN.filter((c) => COUNTRY_PROFILES[c.id]?.gdpUsdBn);
  const out: Question[] = [];
  for (let tries = 0; out.length < n && tries < n * 40; tries++) {
    const m = CHART_METRICS[out.length % CHART_METRICS.length];
    const cs = pick(pool, 4);
    const bars = cs.map((c) => ({ id: c.id, label: `${c.flag} ${c.name}`, value: m.value(c.id) ?? 0, text: "" })).map((b) => ({ ...b, text: m.fmt(b.value) }));
    const sorted = [...bars].sort((a, b) => b.value - a.value);
    // every bar must be readable and clearly different from the next
    if (sorted[3].value <= 0 || sorted.some((b, i) => i > 0 && sorted[i - 1].value / b.value < 1.2)) continue;
    const chart = { title: m.title, unit: m.unit, bars };
    const ask = out.length % 3;
    const all = bars.map((b) => ({ id: b.id, label: b.label }));
    if (ask === 0) {
      out.push({ chart, prompt: "Which of these is the second largest?", choices: all, answer: sorted[1].id, why: `${sorted[0].label} is largest at ${sorted[0].text}, then ${sorted[1].label} at ${sorted[1].text}.` });
    } else if (ask === 1) {
      out.push({ chart, prompt: "Which of these is the smallest?", choices: all, answer: sorted[3].id, why: `${sorted[3].label} is smallest at ${sorted[3].text}.` });
    } else {
      const ratio = sorted[0].value / sorted[3].value;
      const near = TIMES.reduce((a, b) => (Math.abs(Math.log(b / ratio)) < Math.abs(Math.log(a / ratio)) ? b : a));
      // only ask when one of the options is plainly the closest
      if (ratio > 80 || TIMES.some((t) => t !== near && Math.abs(Math.log(t / ratio)) < Math.abs(Math.log(near / ratio)) + 0.25)) continue;
      const opts = TIMES.filter((t) => t === near || Math.abs(TIMES.indexOf(t) - TIMES.indexOf(near)) <= 2).slice(0, 4);
      out.push({ chart, prompt: `About how many times bigger is ${sorted[0].label} than ${sorted[3].label}?`, choices: opts.map((t) => ({ id: String(t), label: `About ${t} times` })), answer: String(near), why: `${sorted[0].text} against ${sorted[3].text} is about ${ratio.toFixed(ratio < 10 ? 1 : 0)} times.` });
    }
  }
  return out;
}

/** Questions from the stories on the map: which story a fact belongs to, and what its key terms mean. */
function newsRecap(n: number, events: NewsEvent[]): Question[] {
  const real = events.filter((e) => e.briefing.whatHappened.length);
  const short = (t: string) => (t.length > 80 ? `${t.slice(0, 77)}…` : t);
  const qs: Question[] = [];
  if (real.length >= 4) {
    for (const e of real) {
      const fact = e.briefing.whatHappened[e.briefing.whatHappened.length > 1 ? 1 : 0];
      const others = pick(real.filter((o) => o.id !== e.id), 3);
      qs.push({ lead: fact.text, prompt: "Which story is this from?", choices: shuffle([e, ...others]).map((o) => ({ id: o.id, label: short(o.title) })), answer: e.id, why: `It comes from “${short(e.title)}”.` });
    }
  }
  const terms = new Map<string, string>();
  for (const e of real) for (const k of e.briefing.keyTerms ?? []) if (!terms.has(k.term.toLowerCase())) terms.set(k.term.toLowerCase(), k.meaning);
  const list = [...terms.entries()].map(([term, meaning]) => ({ term, meaning }));
  if (list.length >= 4) {
    for (const k of list) {
      // the meaning must not give the term away
      if (k.meaning.toLowerCase().includes(k.term)) continue;
      qs.push({ lead: k.meaning, prompt: "Which term from this week's news is this?", choices: shuffle([k, ...pick(list.filter((o) => o.term !== k.term), 3)]).map((o) => ({ id: o.term, label: o.term })), answer: k.term, why: `${k.term}: ${k.meaning}` });
    }
  }
  return pick(qs, n);
}

function build(id: DrillId, n: number, events: NewsEvent[]): Question[] {
  switch (id) {
    case "leader-lineup":
      return leaderLineup(n);
    case "trade-routes":
      return tradeRoutes(n);
    case "headline-detective":
      return headlineDetective(n);
    case "before-after":
      return beforeAfter(n);
    case "odd-one-out":
      return oddOneOut(n);
    case "chart-room":
      return chartRoom(n);
    case "news-recap":
      return newsRecap(n, events);
    case "size-up":
      return sizeUp(n);
    case "flag-frenzy":
      return flagFrenzy(n);
    case "border-patrol":
      return borderPatrol(n);
    case "map-blitz":
      return mapBlitz(n);
    case "capital-rush":
      return capitalRush(n);
    case "whos-who":
      return whosWho(n);
    case "bloc-builder":
      return blocBuilder(n);
    case "chokepoint-run":
      return chokepointRun(n);
    case "claim-check":
      return claimCheck(n);
  }
}

// ---------------------------------------------------------------- tab

function DrillIcon({ id, size }: { id: DrillId; size: number }) {
  const Icon = NavIcon[DRILL_ART[id].icon];
  return <Icon size={size} />;
}

export function DrillsTab({ bare = false }: { bare?: boolean }) {
  const { player } = useGame();
  const [active, setActive] = useState<Drill | null>(null);
  const c = useMemo(() => (player ? careerOf(player) : null), [player]);
  if (!c) return null;
  return (
    <div className="space-y-4">
      {bare && <h2 className="font-display text-xl font-bold text-white">Training drills</h2>}
      <GlassCard className={`p-5 ${bare ? "hidden" : ""}`}>
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-gold-300" aria-hidden>
            <NavIcon.play size={30} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-white">Training drills</h2>
            <p className="mt-1 text-sm text-white/70">
              Fast arcade rounds that drill the facts every analyst needs at their fingertips: where countries are, who runs them, which clubs they belong to and how to read a claim. Your first {DRILL_PAID_RUNS} runs of each drill per day pay coins and desk XP. Beat your best score any time.
            </p>
          </div>
        </div>
      </GlassCard>
      {!bare && <MysteryCard wide />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {DRILLS.map((d) => {
          const desk = DESKS_BY_ID.get(d.desk as DeskId)!;
          const runs = c.today.drillRuns[d.id] ?? 0;
          const left = Math.max(0, DRILL_PAID_RUNS - runs);
          const best = c.drillBest[d.id];
          return (
            <motion.button
              key={d.id}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                sound.play("open");
                setActive(d);
              }}
              className="group relative overflow-hidden rounded-3xl p-5 text-left ring-1 ring-white/10"
              style={{ background: `radial-gradient(120% 90% at 85% 0%, ${desk.glow}55, transparent 60%), linear-gradient(160deg, ${desk.color}cc, #0b1628 75%)` }}
            >
              <div className="pointer-events-none absolute -right-5 -top-5 text-white opacity-15 transition group-hover:scale-110 group-hover:opacity-25" aria-hidden>
                <DrillIcon id={d.id} size={124} />
              </div>
              <div className="relative">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
                  <DeskGlyph desk={d.desk} size={16} /> {desk.name}
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">{d.name}</h3>
                <p className="mt-1 min-h-[40px] text-sm text-white/75">{d.blurb}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white/85">
                    Best {best ?? "–"} / {d.max}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${left ? "bg-gold-400 text-navy-900" : "bg-white/10 text-white/60"}`}>{left ? `${left} rewarded run${left === 1 ? "" : "s"} left` : "Practice mode"}</span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
      <DrillRunner drill={active} onClose={() => setActive(null)} />
    </div>
  );
}

// ---------------------------------------------------------------- runner

type Stage = "intro" | "play" | "done";

export function DrillRunner({ drill, onClose }: { drill: Drill | null; onClose: () => void }) {
  useLayer(!!drill, onClose);
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(!!drill, box);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {drill && (
        <motion.div ref={box} tabIndex={-1} key={drill.id} className="fixed inset-0 z-[70] flex flex-col bg-[#070f1c] text-white outline-none" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} role="dialog" aria-modal="true" aria-label={drill.name}>
          <RunnerBody drill={drill} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function RunnerBody({ drill, onClose }: { drill: Drill; onClose: () => void }) {
  const g = useGame();
  const desk = DESKS_BY_ID.get(drill.desk as DeskId)!;
  const art = DRILL_ART[drill.id];
  const [stage, setStage] = useState<Stage>("intro");
  const [qs, setQs] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [result, setResult] = useState<{ coins: number; xp: number; best: boolean; added: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [timed, setTimed] = useState(true);
  const missed = useRef<string[]>([]);
  const events = useMemo(() => g.news?.events ?? [], [g.news]);
  const q = qs[i];

  const start = () => {
    setQs(build(drill.id, drill.max, events));
    missed.current = [];
    setI(0);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setPicked(undefined);
    setResult(null);
    setStage("play");
    sound.play("whoosh");
  };

  const finish = useCallback(
    async (final: number) => {
      setStage("done");
      setSaving(true);
      const r = await g.career({ action: "drill", drillId: drill.id, score: final, missed: missed.current.slice(0, 20) });
      setSaving(false);
      if (r) {
        setResult({ coins: r.events.coins, xp: r.events.xp, best: !!r.data.best, added: Number(r.data.added ?? 0) });
        if (final >= drill.max * 0.8) sound.play("levelup");
      }
    },
    [g, drill],
  );

  const next = useCallback(() => {
    if (i + 1 >= qs.length) {
      void finish(score);
      return;
    }
    setI(i + 1);
    setPicked(undefined);
  }, [i, qs.length, finish, score]);

  const answer = useCallback(
    (id: string | null) => {
      if (picked !== undefined || !q) return;
      setPicked(id);
      const ok = id === q.answer;
      sound.play(ok ? "correct" : "wrong");
      if (ok) {
        setScore((s) => s + 1);
        setCombo((c) => {
          setBestCombo((b) => Math.max(b, c + 1));
          return c + 1;
        });
      } else {
        setCombo(0);
        if (q.figure) missed.current.push(q.figure);
      }
    },
    [picked, q],
  );

  // auto-advance after feedback (only with the timer on: untimed rounds wait for a tap)
  useEffect(() => {
    if (picked === undefined || !timed) return;
    const t = setTimeout(next, q?.why ? Math.max(2600, q.why.length * 45) : 1200);
    return () => clearTimeout(t);
  }, [picked, next, q, timed]);

  // keyboard: 1-4 to answer, space/enter to skip feedback
  useEffect(() => {
    if (stage !== "play") return;
    const on = (e: KeyboardEvent) => {
      if (picked !== undefined && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        next();
      } else if (picked === undefined && q?.choices.length) {
        const n = Number(e.key);
        if (n >= 1 && n <= q.choices.length) answer(q.choices[n - 1].id);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [stage, picked, q, next, answer]);

  return (
    <>
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(70% 50% at 50% 0%, ${desk.color}55, transparent 70%)` }} />
      <header className="relative flex items-center gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <span className="text-2xl" aria-hidden>
          <DrillIcon id={drill.id} size={26} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-lg font-bold">{drill.name}</div>
          {stage === "play" && (
            <div className="text-xs text-white/60">
              Question {i + 1} of {qs.length}
            </div>
          )}
        </div>
        {stage === "play" && (
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {combo >= 2 && (
                <motion.span key={combo} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1 rounded-full bg-orange-500/90 px-2.5 py-1 text-xs font-bold">
                  <NavIcon.flame size={13} /> {combo} in a row
                </motion.span>
              )}
            </AnimatePresence>
            <span className="rounded-full bg-white/10 px-3 py-1 font-display font-bold tabular-nums">{score}</span>
          </div>
        )}
        <button onClick={onClose} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20" aria-label="Close drill">
          <NavIcon.close size={16} />
        </button>
      </header>

      <div className="relative flex-1 overflow-y-auto">
        {stage === "intro" && (
          <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-14 text-center">
            <motion.div initial={{ scale: 0.6, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} className="grid h-28 w-28 place-items-center rounded-[32px] text-6xl shadow-2xl ring-1 ring-white/20" style={{ background: `linear-gradient(150deg, ${desk.glow}, ${desk.color})` }}>
              <DrillIcon id={drill.id} size={56} />
            </motion.div>
            <h2 className="mt-6 font-display text-3xl font-bold">{drill.name}</h2>
            <p className="mt-3 text-white/75">{art.how}</p>
            <p className="mt-2 text-sm text-white/50">
              {drill.max} questions · trains the {desk.name} desk
            </p>
            <button onClick={() => setTimed((t) => !t)} aria-pressed={!timed} className="mt-5 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/15">
              <NavIcon.clock size={16} /> {timed ? `Timer on: ${art.time} seconds a question` : "Timer off: take as long as you like"}
            </button>
            <button onClick={start} className="btn btn-gold mt-6 px-10 py-3 text-lg">
              Start
            </button>
          </div>
        )}

        {stage === "play" && !q && (
          <div className="mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
            <p className="text-white/75">There are not enough stories on the map for this drill right now. Try again after the next news update.</p>
            <button onClick={onClose} className="mt-6 rounded-2xl bg-white/10 px-6 py-2.5 font-semibold hover:bg-white/20">
              Back
            </button>
          </div>
        )}

        {stage === "play" && q && (
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
            {timed && <Timer key={i} seconds={art.time} paused={picked !== undefined} onEnd={() => answer(null)} color={desk.glow} />}
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }}>
                {q.sub && <div className="mt-5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{q.sub}</div>}
                {q.lead && <p className="mx-auto mt-5 max-w-2xl rounded-2xl bg-white/[0.07] p-4 text-[15px] leading-relaxed text-white/90 ring-1 ring-white/10">{q.lead}</p>}
                {q.chart && <BarChart chart={q.chart} />}
                <h3 className={`mt-2 text-center font-display font-bold ${q.lead || q.chart ? "mt-5 text-xl" : ""} ${q.big ? "text-[96px] leading-none sm:text-[120px]" : q.prompt.length > 90 ? "text-xl" : q.prompt.length > 40 ? "text-2xl" : "text-3xl sm:text-4xl"}`}>{q.prompt}</h3>

                {q.map?.kind === "pick" && <MapPick target={q.answer} picked={picked} onPick={answer} />}
                {q.map?.kind === "dot" && <MapDot lat={q.map.lat} lng={q.map.lng} />}

                {q.choices.length > 0 && (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {q.choices.map((c, k) => {
                      const state = picked === undefined ? "idle" : c.id === q.answer ? "right" : c.id === picked ? "wrong" : "dim";
                      return (
                        <motion.button
                          key={c.id}
                          whileTap={picked === undefined ? { scale: 0.97 } : undefined}
                          animate={state === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : state === "right" ? { scale: [1, 1.04, 1] } : {}}
                          disabled={picked !== undefined}
                          onClick={() => answer(c.id)}
                          className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left font-semibold ring-1 transition ${
                            state === "right" ? "bg-emerald-500 text-white ring-emerald-300" : state === "wrong" ? "bg-rose-500 text-white ring-rose-300" : state === "dim" ? "bg-white/5 text-white/40 ring-white/5" : "bg-white/[0.07] ring-white/15 hover:bg-white/15"
                          }`}
                        >
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-black/25 text-xs text-white/70">{k + 1}</span>
                          <span className="min-w-0">{c.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                <AnimatePresence>
                  {picked !== undefined && (
                    <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={next} className="mt-5 block w-full rounded-2xl bg-white/[0.06] p-4 text-left text-sm ring-1 ring-white/10">
                      <span className={`font-display font-bold ${picked === q.answer ? "text-emerald-300" : "text-rose-300"}`}>
                        {picked === q.answer ? "Correct." : picked === null ? "Time's up." : "Not quite."}
                      </span>{" "}
                      {q.map?.kind === "pick" && picked !== q.answer && <span className="text-white/80">That was {COUNTRY_BY_ID.get(picked ?? "")?.name ?? "nowhere"}. {COUNTRY_BY_ID.get(q.answer)?.name} is glowing green.</span>}
                      {q.why && <span className="text-white/75">{q.why}</span>}
                      <span className="mt-1 block text-xs text-white/40">Tap to continue</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {stage === "done" && (
          <div className="mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center">
            {score >= drill.max * 0.8 && <Confetti />}
            <div className="grid h-20 w-20 place-items-center rounded-full bg-white/10 text-gold-300">{score === drill.max ? <NavIcon.achievements size={40} /> : score >= drill.max * 0.6 ? <NavIcon.target size={40} /> : <NavIcon.book size={40} />}</div>
            <h2 className="mt-4 font-display text-4xl font-bold">
              {score} / {drill.max}
            </h2>
            <p className="mt-1 text-white/70">{score === drill.max ? "Flawless run." : score >= drill.max * 0.8 ? "Sharp work, analyst." : score >= drill.max * 0.5 ? "Solid. Run it again to lock it in." : "Every miss is a fact you'll remember next time."}</p>
            {bestCombo >= 3 && <p className="mt-1 text-sm text-orange-300">Best run: {bestCombo} in a row</p>}
            <div className="mt-6 flex min-h-[44px] items-center justify-center gap-3">
              {saving && <span className="text-sm text-white/50">Saving…</span>}
              {result && (result.coins || result.xp) ? (
                <>
                  <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 font-bold">
                    <Coin size={20} /> +{result.coins}
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 font-bold">
                    <XpIcon size={20} /> +{result.xp}
                  </span>
                </>
              ) : (
                result && <span className="text-sm text-white/60">Practice run: today&apos;s rewarded runs are used up. Your best score still counts.</span>
              )}
            </div>
            {!!result?.added && (
              <p className="mt-3 flex items-center gap-1.5 text-sm text-white/75">
                <NavIcon.cards size={15} /> {result.added} leader{result.added === 1 ? "" : "s"} you missed {result.added === 1 ? "was" : "were"} added to your review cards.
              </p>
            )}
            {result?.best && <div className="mt-3 rounded-full bg-gold-400 px-4 py-1 font-display text-sm font-bold text-navy-900">New personal best!</div>}
            <div className="mt-8 flex gap-3">
              <button onClick={start} className="btn btn-gold px-6 py-2.5">
                Play again
              </button>
              <button onClick={onClose} className="rounded-2xl bg-white/10 px-6 py-2.5 font-semibold hover:bg-white/20">
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** A labelled bar chart with its unit and source, so the answer can be read off the bars. */
function BarChart({ chart }: { chart: NonNullable<Question["chart"]> }) {
  const max = Math.max(...chart.bars.map((b) => b.value));
  return (
    <figure className="mx-auto mt-5 max-w-2xl rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
      <figcaption className="font-display text-base font-bold text-white">{chart.title}</figcaption>
      <div className="text-xs text-white/55">{chart.unit}</div>
      <div className="mt-3 space-y-2">
        {chart.bars.map((b) => (
          <div key={b.label} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-2 sm:grid-cols-[minmax(0,12rem)_1fr]">
            <div className="truncate text-sm font-semibold text-white/90">{b.label}</div>
            <div className="flex items-center gap-2">
              <div className="h-5 rounded-md bg-ocean-400" style={{ width: `${Math.max(1.5, (b.value / max) * 78)}%` }} />
              <span className="shrink-0 text-xs tabular-nums text-white/75">{b.text}</span>
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

function Timer({ seconds, paused, onEnd, color }: { seconds: number; paused: boolean; onEnd: () => void; color: string }) {
  const [left, setLeft] = useState(seconds * 1000);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      setLeft((l) => {
        const n = l - (now - last);
        if (n <= 0) {
          clearInterval(id);
          setTimeout(() => endRef.current(), 0);
          return 0;
        }
        return n;
      });
      last = now;
    }, 100);
    return () => clearInterval(id);
  }, [paused]);
  const ratio = left / (seconds * 1000);
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10" role="timer" aria-label={`${Math.ceil(left / 1000)} seconds left`}>
      <div className="h-full rounded-full transition-[width] duration-100 ease-linear" style={{ width: `${ratio * 100}%`, background: ratio < 0.3 ? "#f43f5e" : color }} />
    </div>
  );
}

const W = 960;
const H = 500;

function MapPick({ target, picked, onPick }: { target: string; picked: string | null | undefined; onPick: (id: string) => void }) {
  const { world } = useWorld();
  const paths = useMemo(() => {
    if (!world) return null;
    const proj = geoNaturalEarth1().fitExtent(
      [
        [6, 6],
        [W - 6, H - 6],
      ],
      { type: "Sphere" },
    );
    const path = geoPath(proj);
    return { sphere: path({ type: "Sphere" }) ?? "", countries: world.features.filter((f) => String(f.id) !== "ATA").map((f) => ({ id: String(f.id), d: path(f) ?? "" })) };
  }, [world]);
  if (!paths) return <div className="mt-6 grid aspect-[96/50] place-items-center rounded-3xl bg-white/5 text-white/50">Loading map…</div>;
  const done = picked !== undefined;
  return (
    <div className="mt-6 overflow-hidden rounded-3xl ring-1 ring-white/10" style={{ background: "radial-gradient(80% 80% at 50% 40%, #12305a, #081427)" }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full touch-manipulation">
        <path d={paths.sphere} fill="none" stroke="rgba(120,180,255,.15)" />
        {paths.countries.map((c) => {
          const isTarget = done && c.id === target;
          const isWrong = done && c.id === picked && c.id !== target;
          return (
            <path
              key={c.id}
              d={c.d}
              onClick={() => !done && onPick(c.id)}
              className={done ? "" : "cursor-pointer transition-colors hover:fill-[#4c86d6]"}
              fill={isTarget ? "#22c55e" : isWrong ? "#f43f5e" : "#28497a"}
              stroke={isTarget ? "#bbf7d0" : "#0b1a31"}
              strokeWidth={isTarget ? 1.6 : 0.5}
              style={isTarget ? { filter: "drop-shadow(0 0 8px #22c55e)" } : undefined}
            />
          );
        })}
      </svg>
    </div>
  );
}

function MapDot({ lat, lng }: { lat: number; lng: number }) {
  const { world } = useWorld();
  const view = useMemo(() => {
    if (!world) return null;
    const proj = geoMercator()
      .center([lng, lat])
      .scale(lat < -20 ? 700 : 1100)
      .translate([W / 2, H / 2]);
    const path = geoPath(proj);
    const xy = proj([lng, lat]) ?? [W / 2, H / 2];
    return { land: path(world.land) ?? "", borders: path(world.borders) ?? "", xy };
  }, [world, lat, lng]);
  if (!view) return <div className="mt-6 grid aspect-[96/50] place-items-center rounded-3xl bg-white/5 text-white/50">Loading map…</div>;
  return (
    <div className="mt-6 overflow-hidden rounded-3xl ring-1 ring-white/10" style={{ background: "radial-gradient(80% 80% at 50% 50%, #10335f, #071224)" }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full">
        <path d={view.land} fill="#2a4a73" stroke="#0b1a31" strokeWidth={0.8} />
        <path d={view.borders} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={0.6} />
        <circle cx={view.xy[0]} cy={view.xy[1]} r={34} fill="none" stroke="#f7c552" strokeWidth={2}>
          <animate attributeName="r" values="14;44;14" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0;1" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx={view.xy[0]} cy={view.xy[1]} r={8} fill="#f7c552" stroke="#fff" strokeWidth={2} />
      </svg>
    </div>
  );
}
