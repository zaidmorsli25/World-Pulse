"use client";
import { useEffect, useState } from "react";
import type { LedgerRow } from "@/lib/client/backend";
import { COUNTRY_BY_ID } from "@/lib/client/world";
import { RANKS } from "@/lib/config";
import { careerOf, careerTitle, countryStars, emptyWeek, MASTERY_ASPECTS, weekKey } from "@/lib/game/career";
import { CATALOG } from "@/lib/game/catalog";
import { DESKS, masteryOf } from "@/lib/game/desks";
import { dayKey, GameClock, localNow, streakView } from "@/lib/game/engine";
import { levelFromXp, totalXpForLevel } from "@/lib/game/progression";
import type { Confidence, Tally } from "@/lib/types";
import { DeskGlyph } from "../career/ui";
import { useGame } from "../game/GameProvider";
import { CONFIDENCE_LABEL } from "../lesson/kit";
import { AvatarStudio } from "../profile/AvatarStudio";
import { AvatarFigure } from "../ui/Avatar";
import { fmtDate, fmtDay, SectionPanel, XPBar } from "../ui/bits";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { RankBadge } from "../ui/RankBadge";

const pct = (t?: Tally) => (t && t.t > 0 ? Math.round((t.r / t.t) * 100) : null);

function Card({ title, hint, children, className = "" }: { title: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-white p-5 ring-1 ring-parchment-200 ${className}`}>
      <h2 className="font-display text-lg font-bold text-navy-900">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-navy-700">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-navy-900/[0.07]">
      <span className="block h-full rounded-full" style={{ width: `${Math.max(3, Math.min(100, value))}%`, background: color }} />
    </span>
  );
}

/** The one career ladder: every rank, where the player stands, and what the next one brings. */
function Ladder() {
  const { player } = useGame();
  const info = levelFromXp(player.xp);
  const next = info.nextRank;
  const need = next ? Math.max(0, totalXpForLevel(next.level) - player.xp) : 0;
  const span = next ? totalXpForLevel(next.level) - totalXpForLevel(info.rank.level) : 1;
  const unlocks = next ? CATALOG.filter((i) => i.minRank === info.rankIndex + 1) : [];
  const gifts = unlocks.filter((i) => i.rankReward);
  return (
    <Card title="Career ladder" hint={next ? `${need.toLocaleString()} XP to ${next.name}.` : "You hold the highest rank in WorldPulse."}>
      {next && <Meter value={100 - (need / span) * 100} color="linear-gradient(90deg,#f7c552,#f2a71b)" />}
      <ol className="scroll-thin mt-4 flex gap-1.5 overflow-x-auto pb-1" aria-label="Ranks">
        {RANKS.map((r, i) => {
          const got = i <= info.rankIndex;
          const now = i === info.rankIndex;
          return (
            <li key={r.name} aria-current={now ? "step" : undefined} className={`flex w-[84px] shrink-0 flex-col items-center gap-1 rounded-2xl px-1.5 py-2.5 text-center ${now ? "bg-gold-300/40 ring-2 ring-gold-400" : got ? "bg-land-400/15" : "bg-navy-900/[0.04]"}`}>
              <RankBadge index={i} size={34} className={got ? "" : "opacity-35 grayscale"} />
              <span className={`text-[11px] font-bold leading-tight ${got ? "text-navy-900" : "text-navy-700/60"}`}>{r.name}</span>
              <span className="text-[10px] font-semibold text-navy-700/60">Level {r.level}</span>
            </li>
          );
        })}
      </ol>
      {next && (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-parchment-100 px-3.5 py-2.5 text-sm text-navy-800">
          <span className="mt-0.5 shrink-0 text-[#b7791f]">
            <NavIcon.lock size={16} />
          </span>
          <span>
            <b>At {next.name}:</b> {gifts.length ? `you receive ${gifts.map((g) => g.name).join(" and ")}` : "a new insignia"}
            {unlocks.length - gifts.length > 0 ? `, and ${unlocks.length - gifts.length} more ${unlocks.length - gifts.length === 1 ? "item opens" : "items open"} in the shop` : ""}.
          </span>
        </p>
      )}
    </Card>
  );
}

const SKILLS: { id: string; label: string; what: string }[] = [
  { id: "recall", label: "Recall", what: "Remembering the facts" },
  { id: "inference", label: "Inference", what: "Working out what follows" },
  { id: "critical", label: "Critical thinking", what: "Weighing claims and evidence" },
  { id: "geo", label: "Geography", what: "Placing countries on the map" },
];

function Strengths() {
  const { player, openAcademy } = useGame();
  const c = careerOf(player);
  const desks = DESKS.map((d) => ({ d, xp: c.deskXp[d.id] ?? 0, acc: pct(c.acc?.[d.id]), n: c.acc?.[d.id]?.t ?? 0 }));
  const ranked = [...desks].sort((a, b) => b.xp - a.xp);
  const strongest = ranked[0].xp > 0 ? ranked[0] : null;
  const judged = desks.filter((x) => x.n >= 4 && x.acc !== null).sort((a, b) => a.acc! - b.acc!);
  const weakest = judged.length > 1 && judged[0].d.id !== strongest?.d.id ? judged[0] : null;
  return (
    <Card title="Strengths" hint={strongest ? `Strongest topic: ${strongest.d.name}.${weakest ? ` Worth practising: ${weakest.d.name} (${weakest.acc}% right).` : ""}` : "Finish a few lessons and your strongest topics show up here."}>
      <ul className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
        {ranked.map(({ d, xp, acc }) => {
          const m = masteryOf(xp);
          return (
            <li key={d.id} className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: `${d.color}22` }}>
                <DeskGlyph desk={d.id} size={20} color={d.color} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-semibold text-navy-900">{d.name}</span>
                  <span className="shrink-0 text-xs font-semibold text-navy-700/70">
                    Lv {m.level}
                    {acc !== null ? ` · ${acc}%` : ""}
                  </span>
                </span>
                <Meter value={(m.level + m.progress) * 10} color={d.color} />
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SKILLS.map((s) => {
          const v = pct(c.acc?.[s.id]);
          return (
            <div key={s.id} className="rounded-2xl bg-parchment-100 px-3 py-2.5" title={s.what}>
              <p className="text-xs font-semibold text-navy-700">{s.label}</p>
              <p className="font-display text-xl font-bold text-navy-900">{v === null ? "–" : `${v}%`}</p>
            </div>
          );
        })}
      </div>
      <button className="mt-3 text-sm font-semibold text-ocean-600 hover:underline" onClick={() => openAcademy("career")}>
        Open the desk board
      </button>
    </Card>
  );
}

function Calibration() {
  const { player } = useGame();
  const cal = careerOf(player).calib ?? {};
  const rows = (["sure", "think", "guess"] as Confidence[]).map((k) => ({ k, v: pct(cal[k]), n: cal[k]?.t ?? 0 }));
  const sure = rows[0];
  const verdict = sure.n < 5 ? "Tell the game how sure you are when you answer, and it will show how well your confidence matches reality." : sure.v! >= 85 ? "When you say you are certain, you usually are. That is good judgement." : sure.v! >= 65 ? "You are sometimes certain and wrong. Slow down on the ones that feel obvious." : "You are often certain and wrong. Treat a strong hunch as a reason to check.";
  return (
    <Card title="Confidence check" hint={verdict}>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.k} className="flex items-center gap-3 text-sm">
            <span className="w-28 shrink-0 font-semibold text-navy-900">{CONFIDENCE_LABEL[r.k]}</span>
            <span className="flex-1">
              <Meter value={r.v ?? 0} color={r.k === "sure" ? "#3f9b5a" : r.k === "think" ? "#2d86cc" : "#9aa7b8"} />
            </span>
            <span className="w-24 shrink-0 text-right text-xs font-semibold text-navy-700">{r.v === null ? "no answers yet" : `${r.v}% right (${r.n})`}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function WeekReport({ offset = 0 }: { offset?: 0 | -1 }) {
  const { player } = useGame();
  const now = localNow();
  const c = careerOf(player);
  // week keys are computed in the player's local day, so the shifted clocks keep the offset
  const back = (weeks: number) => new GameClock(now.getTime() - weeks * 7 * 86400000, now.offsetMin);
  const key = weekKey(back(offset ? 1 : 0));
  const prevKey = weekKey(back(offset ? 2 : 1));
  const w = c.weeks?.[key] ?? emptyWeek();
  const p = c.weeks?.[prevKey];
  const acc = w.answered ? Math.round((w.right / w.answered) * 100) : null;
  const recall = w.reviews ? Math.round((w.recall / w.reviews) * 100) : null;
  const items: [string, string, string][] = [
    ["Days active", `${w.days.length} of 7`, p ? `${p.days.length} last week` : ""],
    ["XP earned", w.xp.toLocaleString(), p ? `${p.xp.toLocaleString()} last week` : ""],
    ["Stories learned", String(w.stories), ""],
    ["Lessons", String(w.lessons), ""],
    ["Missions finished", String(w.missions), ""],
    ["Accuracy", acc === null ? "–" : `${acc}%`, w.answered ? `${w.answered} answers` : ""],
    ["Remembered on review", recall === null ? "–" : `${recall}%`, w.reviews ? `${w.reviews} cards` : ""],
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(([k, v, sub]) => (
        <div key={k} className="rounded-2xl bg-parchment-100 px-3 py-2.5">
          <dt className="text-xs font-semibold text-navy-700">{k}</dt>
          <dd className="font-display text-xl font-bold tabular-nums text-navy-900">{v}</dd>
          {sub && <dd className="text-[11px] text-navy-700/70">{sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

function Countries() {
  const { player, go, flyToCountry, openCountry } = useGame();
  const c = careerOf(player);
  const ids = [...new Set([...Object.keys(c.countries ?? {}), ...player.countriesExplored])];
  const rows = ids
    .map((id) => ({ id, info: COUNTRY_BY_ID.get(id), stars: countryStars(c.countries?.[id]) }))
    .filter((r) => r.info)
    .sort((a, b) => b.stars - a.stars || a.info!.name.localeCompare(b.info!.name));
  const mastered = rows.filter((r) => r.stars === MASTERY_ASPECTS.length).length;
  return (
    <Card title={`Countries (${rows.length})`} hint={rows.length ? `${mastered} fully known. A country earns a star for each of: ${MASTERY_ASPECTS.map((a) => a.label.toLowerCase()).join(", ")}.` : "Open a country on the map, or finish a map check, to start your atlas."}>
      <div className="flex flex-wrap gap-1.5">
        {rows.slice(0, 60).map((r) => (
          <button
            key={r.id}
            className="flex items-center gap-1.5 rounded-full bg-parchment-100 py-1 pl-2.5 pr-2 text-sm font-semibold text-navy-900 ring-1 ring-parchment-200 hover:ring-ocean-400"
            onClick={() => {
              go("map");
              flyToCountry(r.id);
              openCountry(r.id);
            }}
            aria-label={`${r.info!.name}: ${r.stars} of ${MASTERY_ASPECTS.length} stars`}
          >
            <span aria-hidden>{r.info!.flag}</span>
            {r.info!.name}
            <span className="flex" aria-hidden>
              {MASTERY_ASPECTS.map((_, i) => (
                <span key={i} className={i < r.stars ? "text-[#e0a520]" : "text-navy-900/15"}>
                  <NavIcon.star size={12} />
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/** Stars a country needs before its stamp goes in the passport. */
const STAMP_STARS = 2;
const STAMP_INK = ["#2f6f9f", "#b4532a", "#3d7d4b", "#7a4a9e", "#a0782a", "#2a7f86"];

function Passport() {
  const { player, go, flyToCountry, openCountry } = useGame();
  const c = careerOf(player);
  const regions = new Map<string, { total: number; got: { id: string; name: string; flag: string; full: boolean }[] }>();
  for (const info of COUNTRY_BY_ID.values()) {
    if (!info.unMember || !info.region) continue;
    const r = regions.get(info.region) ?? { total: 0, got: [] };
    r.total += 1;
    const stars = countryStars(c.countries?.[info.id]);
    if (stars >= STAMP_STARS) r.got.push({ id: info.id, name: info.name, flag: info.flag, full: stars === MASTERY_ASPECTS.length });
    regions.set(info.region, r);
  }
  const rows = [...regions.entries()].sort((a, b) => b[1].got.length - a[1].got.length || a[0].localeCompare(b[0]));
  const total = rows.reduce((n, [, r]) => n + r.got.length, 0);
  return (
    <Card title={`Passport (${total} ${total === 1 ? "stamp" : "stamps"})`} hint={`A country stamps your passport once you hold ${STAMP_STARS} of its ${MASTERY_ASPECTS.length} knowledge stars. A gold ring means all ${MASTERY_ASPECTS.length}.`}>
      <div className="space-y-3" data-testid="passport">
        {rows.map(([region, r], ri) => (
          <div key={region}>
            <p className="flex items-baseline justify-between text-sm font-bold text-navy-900">
              {region}
              <span className="text-xs font-semibold tabular-nums text-navy-700">
                {r.got.length} of {r.total}
              </span>
            </p>
            <Meter value={(r.got.length / r.total) * 100} color={STAMP_INK[ri % STAMP_INK.length]} />
            {r.got.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {r.got
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((g, i) => (
                    <button
                      key={g.id}
                      title={g.name}
                      aria-label={`${g.name} stamp${g.full ? ", fully known" : ""}`}
                      className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-dashed bg-parchment-100 text-lg leading-none hover:bg-white"
                      style={{ borderColor: g.full ? "#e0a520" : STAMP_INK[ri % STAMP_INK.length], transform: `rotate(${((i * 7 + ri * 3) % 13) - 6}deg)` }}
                      onClick={() => {
                        go("map");
                        flyToCountry(g.id);
                        openCountry(g.id);
                      }}
                    >
                      <span aria-hidden>{g.flag}</span>
                      <span className="mt-0.5 max-w-[3rem] truncate text-[8px] font-bold uppercase tracking-wide" style={{ color: STAMP_INK[ri % STAMP_INK.length] }}>
                        {g.name}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ProfileSection() {
  const { player, me, backend, go } = useGame();
  const info = levelFromXp(player.xp);
  const sv = streakView(player, localNow());
  const [studio, setStudio] = useState(false);
  const [ledger, setLedger] = useState<LedgerRow[] | null>(null);
  const [allLedger, setAllLedger] = useState(false);

  useEffect(() => {
    backend
      .ledger()
      .then(setLedger)
      .catch(() => setLedger([]));
  }, [backend, player.version]);

  const acc = player.stats.questionsAnswered ? `${Math.round((player.stats.correctAnswers / player.stats.questionsAnswered) * 100)}%` : "–";
  const stats: [string, string | number][] = [
    ["Stories completed", player.stats.quizzesCompleted],
    ["Perfect scores", player.stats.perfectQuizzes],
    ["Accuracy", acc],
    ["Missions finished", careerOf(player).missionStats?.done ?? 0],
    ["Best streak", `${sv.best} ${sv.best === 1 ? "day" : "days"}`],
    ["Items owned", player.inventory.length],
  ];
  const title = careerTitle(player);
  const today = dayKey(localNow());

  return (
    <SectionPanel title="Profile" subtitle={`Member since ${fmtDay(me.user.createdAt)}`}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl bg-white p-5 ring-1 ring-parchment-200">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-br from-navy-800 via-ocean-700 to-navy-700" aria-hidden />
            <div className="relative flex flex-col items-center text-center">
              <AvatarFigure avatar={player.avatar} equipped={player.equipped} size={150} />
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-900">{player.username}</h2>
              <p className="flex items-center gap-1.5 font-semibold text-ocean-700">
                <RankBadge index={info.rankIndex} size={22} /> {info.rank.name} · Level {info.level}
              </p>
              {title && <p className="mt-0.5 text-sm text-navy-700">{title}</p>}
              <div className="mt-2 w-full">
                <XPBar xp={player.xp} />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">
              <div className={`rounded-2xl px-2 py-2.5 ${sv.doneToday ? "bg-[#fff0df] text-[#c85a0c]" : "bg-navy-900/5 text-navy-700"}`}>
                <p className="flex items-center justify-center gap-1 font-display text-xl font-bold">
                  <NavIcon.flame size={18} /> {sv.count}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wide">day streak</p>
              </div>
              <div className="rounded-2xl bg-ocean-400/10 px-2 py-2.5 text-ocean-700">
                <p className="flex items-center justify-center gap-1 font-display text-xl font-bold">
                  <XpIcon size={16} /> {player.xp.toLocaleString()}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wide">total XP</p>
              </div>
            </div>
            <button className="btn btn-primary mt-4 w-full" onClick={() => setStudio(true)}>
              Customize avatar
            </button>
            <button className="mt-3 w-full text-sm font-semibold text-ocean-700 hover:underline" onClick={() => go("hq")}>
              Visit your Headquarters
            </button>
            <AvatarStudio open={studio} onClose={() => setStudio(false)} />
          </div>
          <Card title="Lifetime">
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
              {stats.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold text-navy-700">{k}</dt>
                  <dd className="font-display text-lg font-bold tabular-nums text-navy-900">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Ladder />
          <Card title="This week" hint="Your report resets every Monday. Last week's numbers are shown for comparison.">
            <WeekReport />
          </Card>
          <Strengths />
          <Calibration />
          <Countries />
          <Passport />
          <Card title="Reward history">
            {ledger === null ? (
              <p className="text-sm text-navy-700/70">Loading…</p>
            ) : ledger.length === 0 ? (
              <p className="text-sm text-navy-700/70">No activity yet.</p>
            ) : (
              <>
                <ul className="divide-y divide-parchment-200">
                  {ledger.slice(0, allLedger ? 40 : 6).map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-navy-900">{r.note}</span>
                        <span className="text-xs text-navy-700/70">{r.at.slice(0, 10) === today ? `Today, ${new Date(r.at).toLocaleTimeString(undefined, { timeStyle: "short" })}` : fmtDate(r.at)}</span>
                      </span>
                      <span className="shrink-0 text-right text-xs font-semibold">
                        {r.coins !== 0 && (
                          <span className={`flex items-center justify-end gap-1 ${r.coins > 0 ? "text-land-600" : "text-[#c2373c]"}`}>
                            <Coin size={12} /> {r.coins > 0 ? "+" : ""}
                            {r.coins}
                          </span>
                        )}
                        {r.xp > 0 && (
                          <span className="flex items-center justify-end gap-1 text-ocean-700">
                            <XpIcon size={12} /> +{r.xp} XP
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                {ledger.length > 6 && !allLedger && (
                  <button className="mt-2 text-sm font-semibold text-ocean-600 hover:underline" onClick={() => setAllLedger(true)}>
                    Show more
                  </button>
                )}
              </>
            )}
          </Card>
        </div>
      </div>
    </SectionPanel>
  );
}
