"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { careerOf, dueCards, MASTERED_BOX, REVIEW_PAID_PER_DAY, REVIEW_REWARD } from "@/lib/game/career";
import { DESKS, DESKS_BY_ID, type DeskId } from "@/lib/game/desks";
import type { PublicCourse } from "@/lib/learn/types";
import type { CardState } from "@/lib/types";
import { FIGURES_BY_ID } from "@/data/figures";
import { COUNTRY_BY_ID, COUNTRIES } from "@/lib/client/world";
import { sound } from "@/lib/client/sound";
import { dayKey, localNow } from "@/lib/game/engine";
import { useGame } from "../game/GameProvider";
import { Confetti } from "../ui/bits";
import { Coin, XpIcon } from "../ui/icons";
import { Bar, DeskGlyph, GlassCard } from "./ui";

export interface CardFace {
  id: string;
  front: string;
  back: string;
  /** what the question asks */
  ask: string;
  kind: "term" | "figure" | "capital";
  desk: string;
}

/** Turns a card id into its text. Lesson cards need the Academy courses loaded. */
export function resolveCard(id: string, state: CardState | undefined, courses: PublicCourse[] | null): CardFace | null {
  const [type, a, b] = id.split(":");
  if (type === "N") return state?.t && state.m ? { id, front: state.t, back: state.m, ask: "What does this mean?", kind: "term", desk: state.d ?? "tradecraft" } : null;
  if (type === "L") {
    for (const c of courses ?? []) {
      const l = c.lessons.find((x) => x.id === a);
      const k = l?.keyTerms[Number(b)];
      if (k) return { id, front: k.term, back: k.meaning, ask: "What does this mean?", kind: "term", desk: c.desk };
    }
    return null;
  }
  if (type === "F") {
    const f = FIGURES_BY_ID.get(a);
    return f ? { id, front: f.name, back: f.position, ask: "Which office do they hold?", kind: "figure", desk: "power" } : null;
  }
  if (type === "C") {
    const c = COUNTRY_BY_ID.get(a);
    return c?.capital ? { id, front: `${c.flag} ${c.name}`, back: c.capital, ask: "What is the capital?", kind: "capital", desk: "diplomacy" } : null;
  }
  return null;
}

export function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** 3 plausible wrong answers of the same kind, chosen deterministically per card and day. */
export function distractors(face: CardFace, pool: CardFace[], courses: PublicCourse[] | null): CardFace[] {
  let candidates = pool.filter((p) => p.kind === face.kind && p.id !== face.id && p.back !== face.back);
  if (candidates.length < 6) {
    const extra: CardFace[] = [];
    if (face.kind === "term") for (const c of courses ?? []) c.lessons.forEach((l) => l.keyTerms.forEach((_, i) => extra.push(resolveCard(`L:${l.id}:${i}`, undefined, courses)!)));
    if (face.kind === "capital") for (const c of COUNTRIES) if (c.capital && c.independent) extra.push(resolveCard(`C:${c.id}`, undefined, courses)!);
    if (face.kind === "figure") for (const id of FIGURES_BY_ID.keys()) extra.push(resolveCard(`F:${id}`, undefined, courses)!);
    candidates = [...candidates, ...extra.filter((x) => x && x.id !== face.id && x.back !== face.back)];
  }
  const seen = new Set<string>();
  const day = dayKey(localNow());
  return candidates
    .map((c) => ({ c, k: hash(`${face.id}:${c.id}:${day}`) }))
    .sort((x, y) => x.k - y.k)
    .map((x) => x.c)
    .filter((c) => (seen.has(c.back) ? false : (seen.add(c.back), true)))
    .slice(0, 3);
}

const FOIL = (box: number) => (box >= MASTERED_BOX ? { name: "Gold", ring: "#f7c552", bg: "linear-gradient(135deg,#ffe9a8 0%,#f2b134 40%,#fff3c4 55%,#c98d12 100%)" } : box >= 3 ? { name: "Silver", ring: "#c8d2de", bg: "linear-gradient(135deg,#f4f7fa,#aeb9c7 45%,#ffffff 55%,#7f8c9c)" } : { name: "Paper", ring: "rgba(255,255,255,.2)", bg: "linear-gradient(135deg,#1b3157,#132440)" });

export function IntelCardsTab() {
  const g = useGame();
  const { player, courses, loadCourses } = g;
  useEffect(loadCourses, [loadCourses]);
  const c = careerOf(player);
  const [session, setSession] = useState<string[] | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const faces = useMemo(() => Object.entries(c.cards).map(([id, st]) => ({ st, face: resolveCard(id, st, courses) })).filter((x) => x.face) as { st: CardState; face: CardFace }[], [c.cards, courses]);
  const due = dueCards(player).filter((id) => faces.some((f) => f.face.id === id));
  const mastered = faces.filter((f) => f.st.box >= MASTERED_BOX).length;
  if (session) return <ReviewSession ids={session} faces={faces.map((f) => f.face)} onDone={() => setSession(null)} />;
  const shown = faces.filter((f) => filter === "all" || f.face.desk === filter).sort((a, b) => b.st.box - a.st.box || a.face.front.localeCompare(b.face.front));
  return (
    <div className="space-y-5">
      <GlassCard className="p-5" glow="#57d3c9">
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative h-24 w-20 shrink-0">
            {[2, 1, 0].map((i) => (
              <div key={i} className="absolute inset-0 rounded-xl ring-1 ring-white/30" style={{ transform: `rotate(${(i - 1) * 7}deg) translateX(${(i - 1) * 6}px)`, background: FOIL(i === 0 ? 5 : i === 1 ? 3 : 1).bg }} />
            ))}
          </div>
          {/* full width on phones: beside the card stack and the button, the text was squeezed to 1 word a line */}
          <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8ff0e4]">Spaced review</div>
            <h3 className="font-display text-xl font-bold">{due.length ? `${due.length} ${due.length === 1 ? "card" : "cards"} due today` : "All caught up"}</h3>
            <p className="mt-1 text-sm text-white/70">
              Every key term, leader and capital you meet becomes a card. Review it just before you&apos;d forget it: each correct answer pushes the next review further away (1, 2, 4, 8, 16, then 35 days). Wrong answers start the card over. Cards in box 5 are mastered and turn gold.
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/60">
              <span>{faces.length} cards collected</span>
              <span>{mastered} mastered</span>
              <span>
                Today: {c.today.reviewPaid}/{REVIEW_PAID_PER_DAY} paid reviews (+{REVIEW_REWARD.coins} coins, +{REVIEW_REWARD.xp} XP each)
              </span>
            </div>
          </div>
          <button className="btn btn-primary" disabled={!due.length} onClick={() => setSession(due.slice(0, 20))}>
            {due.length ? `Review ${Math.min(20, due.length)} ${due.length === 1 ? "card" : "cards"}` : "Nothing due"}
          </button>
        </div>
      </GlassCard>
      {faces.length === 0 ? (
        <p className="rounded-2xl bg-white/5 p-5 text-sm text-white/70 ring-1 ring-white/10">Your deck is empty. Finish a news quiz, an Academy lesson, open a leader&apos;s profile or explore a country on the map to collect your first cards.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {[{ id: "all", name: "All" }, ...DESKS].map((d) => (
              <button key={d.id} onClick={() => setFilter(d.id)} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${filter === d.id ? "bg-white text-navy-900 ring-white" : "bg-white/5 text-white/70 ring-white/15 hover:bg-white/10"}`}>
                {"short" in d ? d.short : d.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map(({ st, face }) => (
              <MiniCard key={face.id} face={face} st={st} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function MiniCard({ face, st }: { face: CardFace; st: CardState }) {
  const [flip, setFlip] = useState(false);
  const foil = FOIL(st.box);
  const d = DESKS_BY_ID.get(face.desk as DeskId) ?? DESKS[7];
  const light = st.box >= 3;
  return (
    <button onClick={() => setFlip((f) => !f)} className="group h-40 [perspective:800px]" aria-label={`${face.front}. Tap to flip`}>
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.45 }}>
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl p-3 text-left shadow-lg [backface-visibility:hidden]" style={{ background: foil.bg, boxShadow: `0 0 0 1.5px ${foil.ring}, 0 10px 24px -12px rgba(0,0,0,.7)` }}>
          {st.box >= MASTERED_BOX && <span className="pointer-events-none absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,.55)_50%,transparent_70%)] bg-[length:200%_100%]" />}
          <div className="flex items-center justify-between">
            <span className="grid h-6 w-6 place-items-center rounded-md" style={{ background: d.color, color: "#fff" }}>
              <DeskGlyph desk={d.id} size={15} />
            </span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${light ? "text-navy-900/70" : "text-white/50"}`}>{foil.name} · box {st.box}</span>
          </div>
          <div className={`mt-auto font-display text-[15px] font-semibold leading-tight ${light ? "text-navy-900" : "text-white"}`}>{face.front}</div>
          <div className={`mt-1 text-[10px] ${light ? "text-navy-900/60" : "text-white/45"}`}>
            {st.right}/{st.seen} correct · due {st.due}
          </div>
        </div>
        <div className="absolute inset-0 overflow-hidden rounded-2xl bg-navy-800 p-3 text-left text-[12.5px] leading-snug text-white/90 ring-1 ring-white/20 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-white/45">{face.ask.replace("?", "")}</div>
          {face.back}
        </div>
      </motion.div>
    </button>
  );
}

function ReviewSession({ ids, faces, onDone }: { ids: string[]; faces: CardFace[]; onDone: () => void }) {
  const g = useGame();
  const { courses } = g;
  const byId = useMemo(() => new Map(faces.map((f) => [f.id, f])), [faces]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [stats, setStats] = useState({ right: 0, coins: 0, xp: 0, mastered: 0 });
  const [busy, setBusy] = useState(false);
  const face = byId.get(ids[i]);
  const options = useMemo(() => {
    if (!face) return [];
    const ds = distractors(face, faces, courses);
    const all = [face, ...ds];
    return all.map((o) => ({ o, k: hash(`${o.id}:${face.id}`) })).sort((a, b) => a.k - b.k).map((x) => x.o);
  }, [face, faces, courses]);
  if (!face || i >= ids.length) {
    return (
      <div className="relative mx-auto max-w-md py-10 text-center">
        {stats.right === ids.length && ids.length > 0 && <Confetti count={30} />}
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-b from-[#8ff0e4] to-[#12a594] font-display text-3xl font-bold text-navy-900">
          {stats.right}/{ids.length}
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold">Review complete</h3>
        <div className="mt-2 flex justify-center gap-4 font-display font-bold">
          <span className="flex items-center gap-1 text-gold-300">
            <Coin size={18} /> +{stats.coins}
          </span>
          <span className="flex items-center gap-1 text-[#8cf0b0]">
            <XpIcon size={16} /> +{stats.xp}
          </span>
        </div>
        {stats.mastered > 0 && <p className="mt-2 text-sm text-gold-300">{stats.mastered} card(s) reached gold mastery!</p>}
        <button className="btn btn-primary mt-6" onClick={onDone}>
          Back to my deck
        </button>
      </div>
    );
  }
  const d = DESKS_BY_ID.get(face.desk as DeskId) ?? DESKS[7];
  const answer = async (o: CardFace) => {
    if (picked || busy) return;
    setBusy(true);
    setPicked(o.id);
    const r = await g.career({ action: "review", cardId: face.id, choiceId: o.id });
    setBusy(false);
    if (r) {
      const correct = r.data.correct as boolean;
      sound.play(correct ? "correct" : "wrong");
      setStats((s) => ({ right: s.right + (correct ? 1 : 0), coins: s.coins + r.events.coins, xp: s.xp + r.events.xp, mastered: s.mastered + (r.data.mastered ? 1 : 0) }));
    }
  };
  const right = picked === face.id;
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center justify-between text-xs font-semibold text-white/60">
        <button onClick={onDone} className="hover:text-white">
          ← Stop
        </button>
        <span>
          Card {i + 1} of {ids.length}
        </span>
      </div>
      <Bar value={i / ids.length} color="#57d3c9" className="mt-2" />
      <AnimatePresence mode="wait">
        <motion.div key={face.id} initial={{ rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 90, opacity: 0 }} transition={{ duration: 0.3 }} className="mt-5 rounded-3xl p-6 text-center shadow-2xl ring-1 ring-white/20" style={{ background: `linear-gradient(160deg, ${d.color}, #132440 70%)` }}>
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-white/15">
            <DeskGlyph desk={d.id} size={22} color="#fff" />
          </div>
          <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">{face.ask}</div>
          <div className="mt-2 font-display text-3xl font-bold">{face.front}</div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-4 space-y-2">
        {options.map((o) => {
          const isRight = picked && o.id === face.id;
          const isWrong = picked === o.id && o.id !== face.id;
          return (
            <button key={o.id} disabled={!!picked} onClick={() => answer(o)} className={`w-full rounded-2xl px-4 py-3 text-left text-sm ring-1 transition ${isRight ? "bg-land-500/25 ring-land-400" : isWrong ? "bg-[#e5484d]/20 ring-[#e5484d]" : picked ? "bg-white/[0.03] opacity-60 ring-white/10" : "bg-white/[0.06] ring-white/15 hover:bg-white/10"}`}>
              {o.back}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className={`text-sm font-semibold ${right ? "text-[#a8f0b5]" : "text-[#ffb4b4]"}`}>{right ? "Correct: this card moves up a box." : "Not this time: the card starts over tomorrow."}</span>
          <button
            className="btn btn-blue"
            autoFocus
            onClick={() => {
              setPicked(null);
              setI(i + 1);
            }}
          >
            {i + 1 < ids.length ? "Next card →" : "Finish"}
          </button>
        </div>
      )}
    </div>
  );
}
