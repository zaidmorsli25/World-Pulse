"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { CHESTS, careerOf, careerTitle, dossierTasks, dueCards, masteredCards, streakMultiplier, type ChestId, type DossierTask } from "@/lib/game/career";
import { CATALOG } from "@/lib/game/catalog";
import { DESKS, MAJOR_BONUS, MAJOR_COOLDOWN_DAYS, masteryOf, MASTERY_NAMES, REWARD_LEVELS, TIER_STYLE, type DeskId } from "@/lib/game/desks";
import { levelFromXp } from "@/lib/game/progression";
import { sound } from "@/lib/client/sound";
import { useGame, type AcademyTab } from "../game/GameProvider";
import { AvatarFigure } from "../ui/Avatar";
import { Confetti, resetTimeLocal } from "../ui/bits";
import { Coin, XpIcon } from "../ui/icons";
import { useFocusTrap, useLayer } from "../ui/Modal";
import { ItemThumb } from "../hq/HQScene";
import { CoursesTab } from "./Courses";
import { DrillsTab } from "./Drills";
import { RankBadge } from "../ui/RankBadge";
import { IntelCardsTab } from "./IntelCards";
import { MysteryCard } from "./Mystery";
import { ReportsTab } from "./Reports";
import { Bar, DarkSection, DarkTabs, DeskGlyph, GlassCard, MasteryMedal } from "./ui";

export function AcademySection() {
  const g = useGame();
  const { player, academyTab, openAcademy } = g;
  const due = dueCards(player).length;
  const tasks = dossierTasks(player);
  const left = tasks.filter((t) => t.done < t.target).length;
  return (
    <DarkSection title="Analyst Academy" subtitle="Specialise, study, write and train. Every activity builds mastery in a desk." actions={<CareerChip />}>
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-gradient-to-b from-[#0e1b31] via-[#0e1b31]/95 to-transparent px-4 pb-3 pt-1 sm:-mx-7 sm:px-7">
        <DarkTabs<AcademyTab>
          value={academyTab}
          onChange={(t) => {
            sound.play("click");
            openAcademy(t);
          }}
          tabs={[
            { id: "career", label: "Overview", badge: left || undefined },
            { id: "courses", label: "Courses" },
            { id: "cards", label: "Intel cards", badge: due || undefined },
            { id: "drills", label: "Drills" },
            { id: "reports", label: "Field reports" },
          ]}
        />
      </div>
      {academyTab === "career" && <CareerTab />}
      {academyTab === "courses" && <CoursesTab />}
      {academyTab === "cards" && <IntelCardsTab />}
      {academyTab === "drills" && <DrillsTab />}
      {academyTab === "reports" && <ReportsTab />}
    </DarkSection>
  );
}

function CareerChip() {
  const { player } = useGame();
  const title = careerTitle(player);
  return title ? <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-gold-300 ring-1 ring-gold-400/30">{title}</span> : null;
}

// ---------------------------------------------------------------- Career tab

function CareerTab() {
  const { player } = useGame();
  const c = careerOf(player);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="space-y-5">
        <AnalystCard />
        <DossierCard />
        <MysteryCard />
      </div>
      <div className="space-y-5">
        <DeskBoard />
        <GlassCard className="p-5">
          <h3 className="font-display text-lg font-semibold">Your record</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { k: "Lessons", v: c.stats.lessons },
              { k: "Certificates", v: Object.keys(c.certs).length },
              { k: "Field reports", v: c.stats.reports },
              { k: "Avg report", v: c.stats.reports ? Math.round(c.stats.reportPoints / c.stats.reports) : "–" },
              { k: "Intel cards", v: Object.keys(c.cards).length },
              { k: "Mastered", v: masteredCards(player) },
              { k: "Drills run", v: c.stats.drills },
              { k: "Chests", v: c.stats.chests },
            ].map((s) => (
              <div key={s.k} className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                <div className="font-display text-xl font-bold">{s.v}</div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-white/55">{s.k}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function AnalystCard() {
  const { player } = useGame();
  const info = levelFromXp(player.xp);
  const c = careerOf(player);
  const major = c.major?.desk as DeskId | undefined;
  const md = DESKS.find((d) => d.id === major);
  const top = [...DESKS].sort((a, b) => (c.deskXp[b.id] ?? 0) - (c.deskXp[a.id] ?? 0));
  return (
    <GlassCard className="p-5" glow={md?.color ?? "#f7c552"}>
      <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full opacity-30 blur-3xl" style={{ background: md?.color ?? "#f7c552" }} />
      <div className="relative flex items-center gap-4">
        <div className="rounded-3xl bg-white/10 p-1 ring-1 ring-white/20">
          <AvatarFigure avatar={player.avatar} equipped={player.equipped} size={84} />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">Analyst file</div>
          <div className="truncate font-display text-2xl font-bold">{player.username}</div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-gold-300">
            <RankBadge index={info.rankIndex} size={16} /> {info.rank.name} · Level {info.level}
          </div>
          <div className="mt-1 text-sm text-white/75">{careerTitle(player) ?? "No specialisation yet"}</div>
        </div>
      </div>
      <div className="relative mt-4">
        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-white/50">Expertise profile</div>
        <Radar values={DESKS.map((d) => ({ label: d.short, color: d.color, v: masteryOf(c.deskXp[d.id] ?? 0).level + masteryOf(c.deskXp[d.id] ?? 0).progress }))} />
        <p className="mt-2 text-xs text-white/60">
          Strongest desk: <b className="text-white">{(c.deskXp[top[0].id] ?? 0) > 0 ? top[0].name : "none yet"}</b>. Every briefing quiz, lesson, report, card and drill adds to a desk.
        </p>
      </div>
    </GlassCard>
  );
}

/** An 8-axis radar of desk mastery (0 to 10). */
function Radar({ values }: { values: { label: string; color: string; v: number }[] }) {
  const n = values.length;
  const cx = 130;
  const cy = 112;
  const R = 86;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = values.map((x, i) => pt(i, (R * Math.max(0.6, Math.min(10, x.v))) / 10).join(",")).join(" ");
  return (
    <svg viewBox="-52 0 364 224" className="w-full max-w-[380px]" role="img" aria-label="Expertise radar">
      <defs>
        <radialGradient id="radar-fill" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#f7c552" stopOpacity=".65" />
          <stop offset="1" stopColor="#57d3c9" stopOpacity=".35" />
        </radialGradient>
      </defs>
      {[2, 4, 6, 8, 10].map((k) => (
        <polygon key={k} points={values.map((_, i) => pt(i, (R * k) / 10).join(",")).join(" ")} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1" />
      ))}
      {values.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,.1)" />;
      })}
      <motion.polygon points={poly} fill="url(#radar-fill)" stroke="#f7c552" strokeWidth="2" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} style={{ transformOrigin: `${cx}px ${cy}px` }} transition={{ duration: 0.8 }} />
      {values.map((x, i) => {
        const [px, py] = pt(i, (R * Math.max(0.6, Math.min(10, x.v))) / 10);
        const [lx, ly] = pt(i, R + 14);
        return (
          <g key={x.label}>
            <circle cx={px} cy={py} r="3.5" fill={x.color} stroke="#fff" strokeWidth="1" />
            <text x={lx} y={ly + 3} textAnchor={lx < cx - 5 ? "end" : lx > cx + 5 ? "start" : "middle"} fontSize="10" fontWeight="700" fill="rgba(255,255,255,.75)">
              {x.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------- Daily dossier

const TASK_GO: Record<DossierTask["id"], { label: string; tab?: AcademyTab; section?: "briefing" }> = {
  news: { label: "Open briefings", section: "briefing" },
  lesson: { label: "Study", tab: "courses" },
  review: { label: "Review", tab: "cards" },
  report: { label: "Write", tab: "reports" },
  drill: { label: "Train", tab: "drills" },
};

export function DossierCard({ compact }: { compact?: boolean }) {
  const g = useGame();
  const { player } = g;
  const tasks = dossierTasks(player);
  const done = tasks.filter((t) => t.done >= t.target).length;
  const c = careerOf(player);
  const mult = streakMultiplier(player);
  const [reveal, setReveal] = useState<{ chest: ChestId; coins: number; xp: number; item: string | null } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useLayer(!!reveal, () => setReveal(null));
  useFocusTrap(!!reveal, box);
  const open = async (chest: ChestId) => {
    const r = await g.career({ action: "chest", chest });
    if (r) {
      sound.play("coin");
      setReveal({ chest, coins: r.data.coins as number, xp: r.data.xp as number, item: (r.data.item as string) ?? null });
    }
  };
  return (
    <GlassCard className="p-5" glow="#f7c552">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">Today&apos;s dossier</div>
          <h3 className="font-display text-xl font-bold">{done === 5 ? "Dossier complete" : `${done} of 5 tasks done`}</h3>
          <p className="text-xs text-white/60">Resets at {resetTimeLocal()} your time.{mult > 1 ? ` Streak bonus on chests: +${Math.round((mult - 1) * 100)}%` : " Keep a daily streak to boost chest rewards."}</p>
        </div>
        <div className="flex gap-2">
          {(Object.keys(CHESTS) as ChestId[]).map((id) => {
            const def = CHESTS[id];
            const opened = c.today.chests.includes(id);
            const ready = done >= def.need && !opened;
            return (
              <button key={id} disabled={!ready} onClick={() => open(id)} className={`relative grid w-[68px] place-items-center rounded-2xl p-1.5 text-center ring-1 transition ${ready ? "bg-gold-400/20 ring-gold-400 hover:bg-gold-400/30" : "bg-white/5 ring-white/10"} ${opened ? "opacity-50" : ""}`} aria-label={`${def.label}: ${opened ? "opened" : ready ? "ready to open" : `needs ${def.need} tasks`}`}>
                <ChestArt kind={id} open={opened} glow={ready} />
                <span className="text-[10px] font-bold leading-tight text-white/80">{opened ? "Opened" : ready ? "Open!" : `${def.need} tasks`}</span>
              </button>
            );
          })}
        </div>
      </div>
      <ul className={`mt-4 space-y-2 ${compact ? "" : ""}`}>
        {tasks.map((t) => {
          const ok = t.done >= t.target;
          const goto = TASK_GO[t.id];
          return (
            <li key={t.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ring-1 ${ok ? "bg-land-500/15 ring-land-400/40" : "bg-white/5 ring-white/10"}`}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${ok ? "bg-land-400 text-navy-900" : "bg-white/10 text-white/70"}`}>{ok ? "✓" : `${t.done}/${t.target}`}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{t.label}</span>
                <span className="block truncate text-[11px] text-white/55">{t.hint}</span>
              </span>
              {!ok && (
                <button className="shrink-0 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/20" onClick={() => (goto.section ? g.go(goto.section) : g.openAcademy(goto.tab!))}>
                  {goto.label}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <AnimatePresence>
        {reveal && (
          <motion.div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={CHESTS[reveal.chest].label} className="outline-none fixed inset-0 z-[70] grid place-items-center bg-navy-950/75 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setReveal(null)}>
            <motion.div initial={{ scale: 0.6, y: 40 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 240, damping: 16 }} className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-b from-navy-700 to-navy-900 p-7 text-center text-white ring-2 ring-gold-400" onClick={(e) => e.stopPropagation()}>
              <Confetti count={36} />
              <div className="mx-auto w-32">
                <ChestArt kind={reveal.chest} open glow />
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold">{CHESTS[reveal.chest].label}</h3>
              <div className="mt-3 flex items-center justify-center gap-4 font-display text-xl font-bold">
                <span className="flex items-center gap-1.5 text-gold-300">
                  <Coin size={24} /> +{reveal.coins}
                </span>
                <span className="flex items-center gap-1.5 text-[#8cf0b0]">
                  <XpIcon size={22} /> +{reveal.xp}
                </span>
              </div>
              {reveal.item && <ChestItem id={reveal.item} />}
              <button className="btn btn-primary mt-6" onClick={() => setReveal(null)} autoFocus>
                Collect
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

function ChestItem({ id }: { id: string }) {
  const item = CATALOG.find((i) => i.id === id);
  if (!item) return null;
  return (
    <motion.div initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }} className="mx-auto mt-4 w-48 rounded-2xl bg-white/10 p-3 ring-2 ring-[#c08bff]">
      <div className="text-[10px] font-bold uppercase tracking-widest text-[#d9b8ff]">Rare find</div>
      <div className="mx-auto grid h-24 w-24 place-items-center">
        <ItemThumb item={item} size={96} />
      </div>
      <div className="font-display font-semibold">{item.name}</div>
      <div className="text-[11px] text-white/60">Added to your collectibles</div>
    </motion.div>
  );
}

export function ChestArt({ kind, open, glow }: { kind: ChestId; open?: boolean; glow?: boolean }) {
  const metal = kind === "gold" ? ["#ffe08a", "#c98d12"] : ["#eef2f6", "#8d9aab"];
  const wood = kind === "gold" ? ["#7a3f1d", "#4a230e"] : ["#5a6b80", "#34404f"];
  const id = `chest-${kind}-${open ? 1 : 0}`;
  return (
    <svg viewBox="0 0 80 64" className="w-full" aria-hidden>
      <defs>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wood[0]} />
          <stop offset="1" stopColor={wood[1]} />
        </linearGradient>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={metal[0]} />
          <stop offset="1" stopColor={metal[1]} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff3b0" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {glow && <ellipse cx="40" cy="30" rx="38" ry="26" fill={`url(#${id}-glow)`} className="wp-glow" />}
      <ellipse cx="40" cy="58" rx="28" ry="4" fill="#000" opacity=".3" />
      <rect x="14" y="30" width="52" height="26" rx="4" fill={`url(#${id}-w)`} />
      <rect x="14" y="30" width="52" height="6" fill={`url(#${id}-m)`} />
      <rect x="36" y="34" width="8" height="10" rx="2" fill={`url(#${id}-m)`} />
      <rect x="18" y="30" width="5" height="26" fill={`url(#${id}-m)`} opacity=".9" />
      <rect x="57" y="30" width="5" height="26" fill={`url(#${id}-m)`} opacity=".9" />
      {open ? (
        <>
          <path d="M14 30 L20 8 H60 L66 30 Z" fill={`url(#${id}-w)`} opacity=".85" />
          <path d="M18 30 Q40 18 62 30" fill="#fff3b0" opacity=".9" />
          {[24, 34, 46, 56].map((x, i) => (
            <circle key={x} cx={x} cy={24 - (i % 2) * 4} r="3.2" fill="#ffd76a" stroke="#c98d12" strokeWidth=".8" />
          ))}
        </>
      ) : (
        <path d="M14 31 C14 17 22 12 40 12 C58 12 66 17 66 31 Z" fill={`url(#${id}-w)`} stroke={metal[1]} strokeWidth="1.5" />
      )}
      {!open && <path d="M14 31 C14 17 22 12 40 12 C58 12 66 17 66 31" fill="none" stroke={`url(#${id}-m)`} strokeWidth="3" />}
    </svg>
  );
}

// ---------------------------------------------------------------- Desks

function DeskBoard() {
  const g = useGame();
  const { player } = g;
  const c = careerOf(player);
  const [confirm, setConfirm] = useState<DeskId | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useLayer(!!confirm, () => setConfirm(null));
  useFocusTrap(!!confirm, box);
  const rewardsByDesk = useMemo(() => {
    const m = new Map<string, typeof CATALOG>();
    for (const it of CATALOG) if (it.deskReward) m.set(it.deskReward.desk, [...(m.get(it.deskReward.desk) ?? []), it]);
    return m;
  }, []);
  const major = c.major?.desk;
  const cooldown = c.major ? Math.max(0, MAJOR_COOLDOWN_DAYS - (Date.now() - Date.parse(c.major.since)) / 86400000) : 0;
  return (
    <GlassCard className="p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold">Analyst desks</h3>
          <p className="text-xs text-white/60">
            Specialise in 1 desk for +{Math.round(MAJOR_BONUS * 100)}% mastery there. Levels 3, 6 and 10 unlock exclusive rewards.
          </p>
        </div>
        {!major && <span className="rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-navy-900">Pick a specialisation</span>}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {DESKS.map((d) => {
          const xp = c.deskXp[d.id] ?? 0;
          const m = masteryOf(xp);
          const isMajor = major === d.id;
          const rewards = rewardsByDesk.get(d.id) ?? [];
          return (
            <div key={d.id} className={`relative overflow-hidden rounded-2xl p-3 ring-1 transition ${isMajor ? "bg-white/10 ring-2" : "bg-white/[0.04] ring-white/10"}`} style={isMajor ? { boxShadow: `0 0 0 2px ${d.color}, 0 10px 30px -12px ${d.color}` } : undefined}>
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl" style={{ background: d.color }} />
              <div className="relative flex items-center gap-3">
                <MasteryMedal desk={d.id} xp={xp} size={58} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-display font-semibold">{d.name}</span>
                  </div>
                  <div className="text-[11px] font-semibold" style={{ color: TIER_STYLE[m.tier].from }}>
                    {TIER_STYLE[m.tier].label} · {m.name}
                  </div>
                  <Bar value={m.progress} color={d.color} className="mt-1.5" />
                  <div className="mt-0.5 text-[10px] text-white/50">{m.level >= 10 ? "Max mastery" : `${m.into}/${m.span} to ${MASTERY_NAMES[m.level]}`}</div>
                </div>
              </div>
              <div className="relative mt-2 flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  {REWARD_LEVELS.map((lv) => {
                    const it = rewards.find((r) => r.deskReward!.level === lv);
                    const got = it && player.inventory.includes(it.id);
                    return (
                      <span key={lv} title={it ? `${it.name} (level ${lv})` : `Level ${lv}`} className={`relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl ring-1 ${got ? "bg-white/15 ring-gold-400" : "bg-black/20 ring-white/10"}`}>
                        {it && (
                          <span className={`grid h-8 w-8 place-items-center ${got ? "" : "opacity-30 grayscale"}`}>
                            <ItemThumb item={it} size={32} />
                          </span>
                        )}
                        {!got && <span className="absolute bottom-0 right-0.5 text-[9px] font-bold text-white/80">{lv}</span>}
                      </span>
                    );
                  })}
                </div>
                {isMajor ? (
                  <span className="rounded-full px-2.5 py-1 text-[11px] font-bold text-white" style={{ background: d.color }}>
                    Specialisation
                  </span>
                ) : (
                  <button disabled={cooldown > 0} title={cooldown > 0 ? `You can switch in ${Math.ceil(cooldown)} ${Math.ceil(cooldown) === 1 ? "day" : "days"}` : undefined} className="rounded-xl bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-white/15 hover:bg-white/20 disabled:opacity-40" onClick={() => setConfirm(d.id)}>
                    Specialise
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {confirm && (
          <motion.div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={"Choose a specialisation"} className="outline-none fixed inset-0 z-[70] grid place-items-center bg-navy-950/70 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirm(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="w-full max-w-sm rounded-3xl bg-navy-800 p-6 text-white ring-1 ring-white/15" onClick={(e) => e.stopPropagation()}>
              {(() => {
                const d = DESKS.find((x) => x.id === confirm)!;
                return (
                  <>
                    <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl" style={{ background: d.color }}>
                      <DeskGlyph desk={d.id} size={36} color="#fff" />
                    </div>
                    <h3 className="mt-3 text-center font-display text-xl font-bold">Specialise in {d.name}?</h3>
                    <p className="mt-1 text-center text-sm text-white/70">{d.blurb}</p>
                    <ul className="mt-3 space-y-1 text-sm text-white/80">
                      <li>• +{Math.round(MAJOR_BONUS * 100)}% mastery from everything in this desk</li>
                      <li>• Your title becomes &ldquo;{d.title}&rdquo;</li>
                      <li>• You can switch again after {MAJOR_COOLDOWN_DAYS} days</li>
                    </ul>
                    <div className="mt-5 flex justify-center gap-2">
                      <button className="btn btn-ghost" onClick={() => setConfirm(null)}>
                        Not now
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={async () => {
                          const r = await g.career({ action: "major", desk: d.id });
                          if (r) {
                            sound.play("achievement");
                            g.toast({ kind: "achievement", title: `You're now a ${d.title}`, body: `+${Math.round(MAJOR_BONUS * 100)}% mastery in ${d.name}`, icon: "🎓" });
                          }
                          setConfirm(null);
                        }}
                      >
                        Specialise
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
