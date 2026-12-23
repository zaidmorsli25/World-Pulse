"use client";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ACTS, CHAPTERS } from "@/data/story";
import { CLEARANCE, clearanceOf, CONCEPT_LEVEL_NAMES, conceptLevel, CONCEPTS, GOALS, TOOLS } from "@/data/story/concepts";
import { chapterOpen, conceptPoints, nextChapter, storyOf } from "@/lib/game/story";
import { sound } from "@/lib/client/sound";
import type { Chapter } from "@/lib/story/types";
import { useGame } from "../game/GameProvider";
import { Bar, DarkSection, DarkTabs, GlassCard } from "../career/ui";
import { CrisisPlayer } from "./CrisisPlayer";
import { NavIcon } from "../ui/icons";

type Tab = "campaign" | "concepts" | "toolkit";

export function StorySection() {
  const { player, pendingChapter, playChapter } = useGame();
  const [tab, setTab] = useState<Tab>("campaign");
  const [open, setOpen] = useState<string | null>(null);
  // a crisis asked for from a news lesson opens as soon as this page is on screen
  useEffect(() => {
    if (!pendingChapter) return;
    setTab("campaign");
    setOpen(pendingChapter);
    playChapter(null);
  }, [pendingChapter, playChapter]);
  const story = storyOf(player);
  const pts = conceptPoints(story);
  const cl = clearanceOf(pts);
  return (
    <DarkSection
      title="Story Mode · The Advisor's Chair"
      subtitle="Sit in the advisor's chair during real-style crises. Make the hard call, watch it ripple, then debrief."
      actions={<span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-gold-300 ring-1 ring-gold-400/30">Clearance: {cl.name}</span>}
    >
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-gradient-to-b from-[#0e1b31] via-[#0e1b31]/95 to-transparent px-4 pb-3 pt-1 sm:-mx-7 sm:px-7">
        <DarkTabs<Tab>
          value={tab}
          onChange={(t) => {
            sound.play("click");
            setTab(t);
          }}
          tabs={[
            { id: "campaign", label: "Campaign" },
            { id: "concepts", label: "Concept map" },
            { id: "toolkit", label: "Statecraft toolkit" },
          ]}
        />
      </div>
      {tab === "campaign" && <Campaign onPlay={setOpen} />}
      {tab === "concepts" && <ConceptMap />}
      {tab === "toolkit" && <Toolkit />}
      <CrisisPlayer chapterId={open} onClose={() => setOpen(null)} onNext={(id) => setOpen(id)} />
    </DarkSection>
  );
}

// ---------------------------------------------------------------- campaign

function Campaign({ onPlay }: { onPlay: (id: string) => void }) {
  const { player } = useGame();
  const story = storyOf(player);
  const next = nextChapter(player);
  const done = Object.keys(story.chapters).length;
  const pts = conceptPoints(story);
  const cl = clearanceOf(pts);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <GlassCard className="p-5" glow="#f2b134">
          <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">{next ? (done ? "Your next crisis" : "Your first crisis") : "Campaign complete"}</div>
          {next ? (
            <>
              <div className="mt-1 font-display text-2xl font-bold">{next.title}</div>
              <p className="mt-1 text-sm text-white/75">{next.hook}</p>
              <p className="mt-2 text-xs text-white/55">
                You are: <span className="font-semibold text-white/85">{next.role}</span> · {next.minutes}
              </p>
              <button onClick={() => onPlay(next.id)} className="btn btn-primary mt-4 w-full !py-3.5 font-display text-lg sm:w-auto sm:px-10">
                {done ? "Continue the campaign →" : "Take the chair →"}
              </button>
            </>
          ) : (
            <p className="mt-1 text-sm text-white/80">You have handled all 9 crises. Replay any of them from another choice; each new path earns rewards and shows a different chain of consequences.</p>
          )}
        </GlassCard>
        <GlassCard className="p-5">
          <div className="text-[11px] font-bold uppercase tracking-widest text-white/55">Clearance (your long-term goal)</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-display text-xl font-bold">{cl.name}</span>
            <span className="text-xs text-white/60">{pts} concept points</span>
          </div>
          <Bar value={cl.progress} className="mt-2" />
          <p className="mt-2 text-xs text-white/60">{cl.next ? `${cl.next.at - pts} more to ${cl.next.name}. ${cl.next.perk}` : "Highest clearance reached."}</p>
          <p className="mt-2 border-t border-white/10 pt-2 text-xs text-white/60">Clearance measures Story Mode alone. Everything you earn here also counts towards your one career rank, the weekly league and your desk mastery, the same as lessons and drills.</p>
          <div className="mt-3 flex gap-1">
            {CLEARANCE.map((c, i) => (
              <span key={c.name} title={c.name} className={`h-1.5 flex-1 rounded-full ${i <= cl.index ? "bg-gold-400" : "bg-white/10"}`} />
            ))}
          </div>
          <p className="mt-3 text-xs text-white/55">
            {done}/{CHAPTERS.length} crises handled · Concepts light up as you meet them again in new places.
          </p>
        </GlassCard>
      </div>

      {ACTS.map((act) => (
        <section key={act.n}>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold">{act.title}</h2>
            <span className="text-xs text-white/55">{act.blurb}</span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {CHAPTERS.filter((c) => c.act === act.n).map((c) => (
              <ChapterCard key={c.id} ch={c} onPlay={() => onPlay(c.id)} />
            ))}
          </div>
        </section>
      ))}
      <p className="text-xs text-white/45">Every crisis serves the learning goals in the design brief: geography, ripple effects, the three lenses, statecraft, domestic politics, data, institutions and seeing other capitals. Fictional countries are labelled as fictional; real facts carry their source and year.</p>
    </div>
  );
}

const ACT_ART = ["linear-gradient(135deg,#2d86cc,#123a63 60%,#0b1424)", "linear-gradient(135deg,#ff9a5a,#8e2b3a 55%,#1a0f24)", "linear-gradient(135deg,#8e4ec6,#2b1a4f 55%,#0b1424)"];

function ChapterCard({ ch, onPlay }: { ch: Chapter; onPlay: () => void }) {
  const { player } = useGame();
  const story = storyOf(player);
  const rec = story.chapters[ch.id];
  const open = chapterOpen(player, ch);
  const totalChoices = ch.rounds.reduce((n, r) => n + r.choices.length, 0);
  return (
    <motion.button
      whileHover={open ? { y: -3 } : undefined}
      onClick={() => open && onPlay()}
      disabled={!open}
      className={`group relative flex flex-col overflow-hidden rounded-3xl text-left ring-1 ring-white/10 transition ${open ? "" : "opacity-55"}`}
    >
      <div className="relative h-24 p-3" style={{ background: ACT_ART[ch.act - 1] }}>
        <svg className="absolute inset-0 h-full w-full opacity-20" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden>
          {Array.from({ length: 7 }).map((_, i) => (
            <circle key={i} cx={170} cy={15} r={12 + i * 16} fill="none" stroke="#fff" strokeWidth="0.6" />
          ))}
        </svg>
        <div className="relative flex items-start justify-between">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-black/30 font-display text-lg font-bold">{ch.n}</span>
          <div className="flex flex-col items-end gap-1">
            {rec && <span className="rounded-full bg-[#4ade80] px-2 py-0.5 text-[10px] font-bold text-[#03271f]">✓ Handled</span>}
            {ch.switchSideOf && <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold text-navy-900"><NavIcon.refresh size={10} className="inline-block align-[-2px]" /> Other side</span>}
            {!open && <span className="rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold"><NavIcon.lock size={10} className="inline-block align-[-2px]" /> Locked</span>}
          </div>
        </div>
        <div className="relative mt-1 font-display text-lg font-bold leading-tight">{ch.title}</div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 bg-white/[0.05] p-3">
        <p className="text-[13px] leading-snug text-white/80">{ch.hook}</p>
        <p className="text-[11px] text-white/55">
          {ch.role} · {ch.region} · {ch.setting === "fictional" ? "fictional" : "real country"}
        </p>
        <div className="mt-auto flex flex-wrap gap-1 pt-1">
          {ch.goals.map((n) => (
            <span key={n} className="rounded-full bg-white/8 px-1.5 py-0.5 text-[10px] font-semibold text-white/60 ring-1 ring-white/10" title={GOALS[n].text}>
              {GOALS[n].short}
            </span>
          ))}
        </div>
        {rec ? (
          <p className="text-[11px] font-semibold text-gold-300">
            Paths explored {rec.paths.length}/{totalChoices} · replay for new outcomes
          </p>
        ) : !open ? (
          <p className="text-[11px] text-white/50">Unlocks after: {ch.requires.map((r) => CHAPTERS.find((c) => c.id === r)?.title).join(" and ")}</p>
        ) : null}
      </div>
    </motion.button>
  );
}

// ---------------------------------------------------------------- concept map

function ConceptMap() {
  const { player } = useGame();
  const story = storyOf(player);
  const [sel, setSel] = useState<string | null>(null);
  const W = 780;
  const H = 470;
  const nodes = useMemo(() => {
    const n = CONCEPTS.length;
    return CONCEPTS.map((c, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return { c, x: W / 2 + Math.cos(a) * 300, y: H / 2 - 8 + Math.sin(a) * 178 };
    });
  }, []);
  // Links: two concepts that appeared together in a crisis the player has handled.
  const links = useMemo(() => {
    const set = new Set<string>();
    for (const ch of CHAPTERS) {
      if (!story.chapters[ch.id]) continue;
      const ids = ch.concepts.map((k) => k.id);
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) set.add([ids[i], ids[j]].sort().join("|"));
    }
    return [...set].map((k) => k.split("|") as [string, string]);
  }, [story]);
  const pos = new Map(nodes.map((n) => [n.c.id, n]));
  const selected = CONCEPTS.find((c) => c.id === sel) ?? null;
  const mastered = CONCEPTS.filter((c) => conceptLevel(story.concepts[c.id] ?? 0) >= 3).length;
  const fills = ["#1b2c47", "#3e8ed0", "#12a594", "#f2b134"];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <GlassCard className="p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Concept map">
          {links.map(([a, b]) => {
            const p = pos.get(a)!;
            const q = pos.get(b)!;
            const hot = sel === a || sel === b;
            return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={hot ? "#ffd76a" : "rgba(255,255,255,.14)"} strokeWidth={hot ? 2 : 1} />;
          })}
          {nodes.map(({ c, x, y }) => {
            const lv = conceptLevel(story.concepts[c.id] ?? 0);
            return (
              <g key={c.id} transform={`translate(${x} ${y})`} className="cursor-pointer" onClick={() => setSel(c.id)} role="button" aria-label={`${c.name}: ${CONCEPT_LEVEL_NAMES[lv]}`}>
                {lv >= 3 && <circle r={34} fill="#f2b134" opacity={0.25} className="wp-glow" />}
                <circle r={28} fill={fills[lv]} stroke={sel === c.id ? "#fff" : lv ? "rgba(255,255,255,.6)" : "rgba(255,255,255,.18)"} strokeWidth={sel === c.id ? 3 : 1.5} />
                {[0, 1, 2].map((k) => (
                  <circle key={k} cx={-8 + k * 8} cy={20} r={2.6} fill={k < lv ? "#fff" : "rgba(255,255,255,.2)"} />
                ))}
                <text y={6} textAnchor="middle" fontSize={20} opacity={lv ? 1 : 0.35}>
                  {c.icon}
                </text>
                <text y={46} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={lv ? "#f2f6fb" : "rgba(255,255,255,.4)"}>
                  {c.name}
                </text>
              </g>
            );
          })}
          <text x={W / 2} y={H / 2 - 4} textAnchor="middle" fontSize={30} fontWeight={800} fill="#ffd76a">
            {mastered}/{CONCEPTS.length}
          </text>
          <text x={W / 2} y={H / 2 + 16} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,.6)">
            concepts mastered
          </text>
        </svg>
      </GlassCard>
      <div className="space-y-3">
        <GlassCard className="p-4">
          {selected ? (
            <>
              <div className="text-3xl">{selected.icon}</div>
              <div className="font-display text-xl font-bold">{selected.name}</div>
              <div className="text-xs font-semibold text-gold-300">
                {CONCEPT_LEVEL_NAMES[conceptLevel(story.concepts[selected.id] ?? 0)]} · Goal {selected.goal}: {GOALS[selected.goal].short}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/85">{conceptLevel(story.concepts[selected.id] ?? 0) ? selected.short : "You haven't met this idea yet. It will show up in a crisis first; the name comes in the debrief."}</p>
              <div className="mt-3 text-xs text-white/60">
                Shows up in:{" "}
                {CHAPTERS.filter((ch) => ch.concepts.some((k) => k.id === selected.id))
                  .map((ch) => (story.chapters[ch.id] ? ch.title : "a crisis you haven't played"))
                  .join(" · ")}
              </div>
            </>
          ) : (
            <>
              <div className="font-display text-lg font-bold">How the map lights up</div>
              <ul className="mt-2 space-y-1.5 text-sm text-white/80">
                <li>
                  <span className="font-semibold text-[#86c3ff]">Met</span>: you felt it in a crisis and it was named in the debrief.
                </li>
                <li>
                  <span className="font-semibold text-[#5fe0c8]">Practised</span>: it came back in a different crisis, without being named.
                </li>
                <li>
                  <span className="font-semibold text-gold-300">Mastered</span>: you met it again, or spotted it yourself by asking for the right intel.
                </li>
              </ul>
              <p className="mt-2 text-xs text-white/55">Lines join ideas that appeared together in a crisis you handled. Tap a concept for details.</p>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- toolkit

function Toolkit() {
  const { player } = useGame();
  const story = storyOf(player);
  const [flip, setFlip] = useState<Record<string, boolean>>({});
  return (
    <div>
      <p className="mb-3 text-sm text-white/70">The tools of statecraft (learning goal 4). A card unlocks the first time you use that tool in a crisis. Flip it for a real-history note.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => {
          const got = story.tools.includes(t.id);
          const f = !!flip[t.id];
          return (
            <button key={t.id} disabled={!got} onClick={() => setFlip((x) => ({ ...x, [t.id]: !x[t.id] }))} className="relative min-h-[210px] text-left [perspective:1000px] disabled:cursor-not-allowed" aria-label={got ? `${t.name}: tap to flip` : `${t.name}: locked`}>
              <motion.div className="relative h-full min-h-[210px] [transform-style:preserve-3d]" animate={{ rotateY: f ? 180 : 0 }} transition={{ duration: 0.5 }}>
                <div className={`absolute inset-0 flex flex-col rounded-2xl p-4 ring-1 [backface-visibility:hidden] ${got ? "bg-gradient-to-br from-[#24406f] to-[#0e1b31] ring-gold-400/40" : "bg-white/[0.03] ring-white/10"}`}>
                  <div className="text-4xl" style={{ filter: got ? undefined : "grayscale(1)", opacity: got ? 1 : 0.4 }}>
                    {t.icon}
                  </div>
                  <div className="mt-2 font-display text-lg font-bold">{t.name}</div>
                  <p className="mt-1 text-[13px] leading-snug text-white/75">{got ? t.what : "Use this tool in a crisis to unlock its card."}</p>
                  {got && <span className="mt-auto pt-2 text-[11px] font-semibold text-gold-300">Tap to flip ↻</span>}
                </div>
                <div className="absolute inset-0 flex flex-col rounded-2xl bg-[#f3ead7] p-4 text-[#2b2113] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-[#7a4b00]">From history</div>
                  <p className="mt-1 text-[13px] leading-snug">{t.history}</p>
                  <p className="mt-auto pt-2 text-[11px] text-[#2b2113]/60">Source: {t.source}</p>
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
