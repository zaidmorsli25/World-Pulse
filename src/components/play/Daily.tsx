"use client";
// The Daily 5 (the same 5 questions for everyone, once a day) and the weekly XP league.
import { useCallback, useEffect, useState } from "react";
import { sound } from "@/lib/client/sound";
import { DAILY_REWARD, DAILY_SIZE, LEAGUE_TIERS, leagueReward, ordinal, promotionLine, tierOf, type PublicDailyQuestion } from "@/lib/game/daily";
import { DESKS_BY_ID, type DeskId } from "@/lib/game/desks";
import { dayKey, localNow } from "@/lib/game/engine";
import { GlassCard } from "../career/ui";
import { useGame } from "../game/GameProvider";
import { ActionBar, ChoiceButton, FocusShell, Kicker, Slide, useChoiceKeys, type Verdict } from "../lesson/kit";
import { Confetti, untilReset } from "../ui/bits";
import { Guide } from "../ui/Guide";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { RankBadge } from "../ui/RankBadge";

interface DailyData {
  day: string;
  questions: PublicDailyQuestion[];
  progress: string;
  answers: { answer: number; why: string }[];
  stats?: number[];
}

export const todayResult = (dailies: Record<string, string> | undefined) => dailies?.[dayKey(localNow())] ?? "";

export function Cells({ result, size = 28 }: { result: string; size?: number }) {
  return (
    <span className="flex gap-1.5" role="img" aria-label={`${result.split("").filter((x) => x === "1").length} of ${DAILY_SIZE} right`}>
      {Array.from({ length: DAILY_SIZE }, (_, i) => (
        <span key={i} className={`grid place-items-center rounded-lg ${result[i] === "1" ? "bg-land-500 text-white" : result[i] === "0" ? "bg-[#9aa7b8] text-white" : "border-2 border-dashed border-current opacity-30"}`} style={{ width: size, height: size }}>
          {result[i] === "1" ? <NavIcon.check size={size * 0.55} /> : result[i] === "0" ? <NavIcon.close size={size * 0.45} /> : null}
        </span>
      ))}
    </span>
  );
}

/** "Better than 64% of today's players", once enough people have played for that to mean something. */
function standing(stats: number[] | undefined, right: number): string | null {
  if (!stats) return null;
  const total = stats.reduce((a, b) => a + b, 0);
  if (total < 5) return total === 1 ? "You are the first to finish today." : total > 0 ? `You are one of the first ${total} to finish today.` : null;
  const below = stats.slice(0, right).reduce((a, b) => a + b, 0);
  const same = stats[right] ?? 0;
  const pct = Math.round(((below + same / 2) / total) * 100);
  return `Better than ${Math.max(1, Math.min(99, pct))}% of the ${total} players who finished today.`;
}

export function DailyFive({ open, onClose }: { open: boolean; onClose: () => void }) {
  const g = useGame();
  const [data, setData] = useState<DailyData | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [res, setRes] = useState<{ correct: boolean; answer: number; why: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [earned, setEarned] = useState({ coins: 0, xp: 0, bonus: 0 });
  const [fresh, setFresh] = useState(false);
  const [copied, setCopied] = useState(false);
  const career = g.career;

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setData(null);
    setPick(null);
    setRes(null);
    setEarned({ coins: 0, xp: 0, bonus: 0 });
    setFresh(false);
    void career({ action: "daily" }).then((r) => {
      if (alive && r) setData(r.data as unknown as DailyData);
      else if (alive) onClose();
    });
    return () => {
      alive = false;
    };
    // load once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const i = data ? data.progress.length - (res ? 1 : 0) : 0;
  const q = data?.questions[i];
  const finished = !!data && data.progress.length >= data.questions.length && !res;
  const right = data ? data.progress.split("").filter((x) => x === "1").length : 0;

  const check = async () => {
    if (pick === null || !data) return;
    setBusy(true);
    const r = await career({ action: "daily_answer", index: i, choice: pick });
    setBusy(false);
    if (!r) return;
    const d = r.data as unknown as { correct: boolean; answer: number; why: string; result: string; done: boolean; coins: number; xp: number; bonus: number; stats?: number[] };
    sound.play(d.correct ? "correct" : "wrong");
    setRes(d);
    setEarned((e) => ({ coins: e.coins + d.coins + d.bonus, xp: e.xp + d.xp, bonus: d.bonus }));
    setData({ ...data, progress: d.result, stats: d.stats ?? data.stats });
    if (d.done) setFresh(true);
  };
  const next = () => {
    setPick(null);
    setRes(null);
  };
  const share = async () => {
    if (!data) return;
    const date = new Date(`${data.day}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const text = `WorldPulse Daily 5 · ${date}\n${data.progress.split("").map((x) => (x === "1" ? "🟩" : "⬜")).join("")} ${right}/${data.questions.length}\n${window.location.origin}`;
    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* sharing was cancelled */
    }
  };

  const desk = q ? DESKS_BY_ID.get(q.desk as DeskId) : undefined;
  useChoiceKeys(q?.choices.length ?? 0, open && !!q && !finished && !res && !busy, setPick);
  const verdict: Verdict = res ? { ok: res.correct, body: res.why } : null;
  return (
    <FocusShell
      open={open}
      label="Daily 5"
      progress={data ? (data.progress.length - (res ? 0.5 : 0)) / data.questions.length : 0}
      onClose={onClose}
      right={data && <Cells result={data.progress} size={20} />}
      footer={q && !finished ? <ActionBar verdict={verdict} label={res ? (data!.progress.length >= data!.questions.length ? "See result" : "Continue") : "Check"} onAction={res ? next : check} disabled={pick === null} busy={busy} secondary={<p className="text-sm text-navy-700">Question {i + 1} of {data!.questions.length} · the same for every player today</p>} /> : null}
    >
      {!data ? (
        <p className="py-16 text-center text-navy-700">Loading today&apos;s questions…</p>
      ) : finished ? (
        <div className="relative mx-auto max-w-md pb-6 pt-4 text-center">
          {fresh && right === data.questions.length && <Confetti count={36} />}
          <Guide mood={right >= 4 ? "cheer" : right >= 2 ? "happy" : "think"} size={110} className="mx-auto" />
          <h1 className="mt-2 font-display text-4xl font-bold text-navy-900">
            {right} of {data.questions.length}
          </h1>
          <p className="mt-1 text-navy-700">{right === data.questions.length ? "A perfect Daily 5." : right >= 3 ? "Solid work on today's Daily 5." : "Today's set was a tough one. A new one arrives tomorrow."}</p>
          <div className="mt-5 flex justify-center text-navy-900">
            <Cells result={data.progress} size={44} />
          </div>
          {standing(data.stats, right) && <p className="mt-4 text-sm font-semibold text-navy-800">{standing(data.stats, right)}</p>}
          {fresh && (earned.coins > 0 || earned.xp > 0) && (
            <p className="mt-3 flex items-center justify-center gap-4 font-display text-lg font-bold">
              <span className="flex items-center gap-1 text-[#9a6b00]">
                <Coin size={18} /> +{earned.coins}
              </span>
              <span className="flex items-center gap-1 text-[#2f6b23]">
                <XpIcon size={16} /> +{earned.xp}
              </span>
            </p>
          )}
          <p className="mt-3 text-xs text-navy-700/70">Next Daily 5 in {untilReset()}.</p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button className="btn btn-blue sm:min-w-[11rem]" onClick={() => void share()}>
              <NavIcon.share size={18} /> {copied ? "Copied" : "Share result"}
            </button>
            <button className="btn btn-green sm:min-w-[9rem]" onClick={onClose}>
              Done
            </button>
          </div>
          <p className="mt-3 text-xs text-navy-700/70">Sharing shows only the pattern of right and wrong, never the answers.</p>
        </div>
      ) : q ? (
        <Slide id={i}>
          <Kicker icon={<NavIcon.calendar size={15} />} color={desk?.color}>
            Daily 5 · {q.label}
          </Kicker>
          {q.context && (
            <div className="mt-3 rounded-2xl border-l-4 bg-white px-4 py-3.5 text-[15px] leading-relaxed text-navy-800 shadow-sm sm:text-base" style={{ borderColor: desk?.color ?? "#1a5c96" }}>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-navy-700/60">Fictional scenario</p>
              {q.context}
            </div>
          )}
          <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-navy-900 sm:text-3xl">{q.prompt}</h2>
          <div className="mt-5 space-y-2.5">
            {q.choices.map((t, n) => (
              <ChoiceButton key={n} hotkey={String(n + 1)} disabled={!!res || busy} onClick={() => setPick(n)} state={res ? (n === res.answer ? "right" : n === pick ? "wrong" : "dim") : pick === n ? "picked" : "idle"}>
                {t}
              </ChoiceButton>
            ))}
          </div>
        </Slide>
      ) : null}
    </FocusShell>
  );
}

/** The entry card for the Daily 5, shown on Play and Today. */
export function DailyCard({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const g = useGame();
  const [open, setOpen] = useState(false);
  const result = todayResult(g.player.career?.dailies);
  const done = result.length >= DAILY_SIZE;
  const started = result.length > 0;
  const dark = tone === "dark";
  const body = (
    <div className="flex flex-wrap items-center gap-4">
      <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${done ? "bg-land-500 text-white" : "bg-gradient-to-br from-[#ffb020] to-[#f97316] text-white"} shadow-pop`}>
        <NavIcon.calendar size={30} />
      </span>
      <div className="min-w-[11rem] flex-1">
        <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${dark ? "text-[#ffcf8a]" : "text-[#b4530a]"}`}>Daily 5</p>
        <h3 className={`font-display text-xl font-bold leading-tight ${dark ? "text-white" : "text-navy-900"}`}>{done ? `Today: ${result.split("").filter((x) => x === "1").length} of ${DAILY_SIZE}` : "5 questions, the same for everyone"}</h3>
        <p className={`text-sm ${dark ? "text-white/70" : "text-navy-700"}`}>{done ? `A new set arrives in ${untilReset()}.` : `About 2 minutes. Up to ${DAILY_SIZE * DAILY_REWARD.coins + DAILY_REWARD.perfectCoins} coins, and you can compare your result.`}</p>
      </div>
      <div className={`flex shrink-0 items-center gap-3 ${dark ? "text-white" : "text-navy-900"}`}>
        {started && <Cells result={result} size={22} />}
        <button className={`btn ${done ? "btn-ghost" : "btn-primary"}`} onClick={() => setOpen(true)} data-testid="daily-open">
          {done ? "See result" : started ? "Continue" : "Play"}
        </button>
      </div>
    </div>
  );
  return (
    <>
      {dark ? (
        <GlassCard className="p-5" glow="#f97316">
          {body}
        </GlassCard>
      ) : (
        <div className="rounded-3xl border-2 border-parchment-200 bg-white p-4">{body}</div>
      )}
      <DailyFive open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function TierPill({ tier }: { tier: number }) {
  const colors = ["#b0733c", "#9aa7b8", "#d9a514", "#58c4c0", "#6aa9ff", "#b58cff", "#ff8a5c"];
  return (
    <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-navy-950" style={{ background: colors[tier] ?? colors[0] }}>
      {LEAGUE_TIERS[tier] ?? LEAGUE_TIERS[0]}
    </span>
  );
}

interface LeagueData {
  week: string;
  board: { name: string; xp: number; rank: number; tier?: number; place: number; me: boolean }[];
  me: { place: number; xp: number } | null;
  total: number;
  tier?: number;
  last: { week: string; place: number; total: number; reward: number } | null;
  solo?: boolean;
}

function untilMonday(): string {
  const now = new Date();
  const days = (8 - now.getDay()) % 7 || 7;
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const h = Math.max(1, Math.round((end.getTime() - now.getTime()) / 3600_000));
  return h >= 48 ? `${Math.round(h / 24)} days` : `${h} h`;
}

export function LeagueCard() {
  const g = useGame();
  const [data, setData] = useState<LeagueData | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const { backend, apply } = g;
  const load = useCallback(() => {
    backend
      .career({ action: "league" })
      .then((r) => {
        apply(r);
        setData(r.data as unknown as LeagueData);
      })
      .catch(() => setFailed(true));
  }, [backend, apply]);
  useEffect(load, [load]);

  const claim = async () => {
    setBusy(true);
    const r = await g.career({ action: "league_claim" });
    setBusy(false);
    if (r) {
      sound.play("coin");
      setData((d) => (d ? { ...d, last: null } : d));
      if (r.data.promoted) g.toast({ kind: "achievement", title: `Promoted to the ${LEAGUE_TIERS[(r.data.tier as number) ?? 0]} league`, body: "A strong week moves you up a tier." });
    }
  };
  const tier = tierOf(g.player);
  const shown = data ? (data.me && data.me.place > 10 ? [...data.board.slice(0, 9), ...data.board.filter((b) => b.me)] : data.board.slice(0, 10)) : [];
  return (
    <GlassCard className="p-5" glow="#4da3e0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#a9d6ff]">Weekly league</p>
          <h3 className="font-display text-xl font-bold text-white">{data?.me ? `You are ${ordinal(data.me.place)} of ${data.total}` : "Earn XP this week to join"}</h3>
          <p className="text-sm text-white/70">
            Everyone is ranked by the XP they earn from Monday to Sunday. Ends in {untilMonday()}. Finish in the top {promotionLine(data?.total ?? 0)} to move up a tier{tier < LEAGUE_TIERS.length - 1 ? `, from ${LEAGUE_TIERS[tier]} to ${LEAGUE_TIERS[tier + 1]}` : ""}. Nobody is moved down.
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-white/70">
          <Coin size={14} /> {leagueReward(1)} for 1st · {leagueReward(3)} for top 3 · {leagueReward(10)} for top 10
        </p>
      </div>
      {data?.last && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gold-400/15 px-4 py-3 ring-1 ring-gold-400/50">
          <p className="text-sm font-semibold text-white">
            Last week you finished {ordinal(data.last.place)} of {data.last.total}.
          </p>
          <button className="btn btn-primary !py-1.5 text-sm" disabled={busy} onClick={() => void claim()}>
            Collect <Coin size={16} /> {data.last.reward}
          </button>
        </div>
      )}
      {failed ? (
        <p className="mt-4 text-sm text-white/60">The league could not load. It will be back when you are online.</p>
      ) : !data ? (
        <p className="mt-4 text-sm text-white/60">Loading standings…</p>
      ) : shown.length === 0 ? (
        <p className="mt-4 text-sm text-white/60">Nobody has earned XP yet this week. Finish a lesson and you lead the table.</p>
      ) : (
        <ol className="mt-4 space-y-1.5">
          {shown.map((b) => (
            <li key={`${b.place}-${b.name}`} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${b.me ? "bg-gold-400/20 ring-1 ring-gold-400/60" : "bg-white/[0.05]"}`}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${b.place === 1 ? "bg-gold-400 text-navy-900" : b.place <= 3 ? "bg-white/25 text-white" : "text-white/60"}`}>{b.place}</span>
              <RankBadge index={b.rank} size={22} />
              <span className="min-w-0 flex-1 truncate font-semibold text-white">
                {b.name}
                {b.me && <span className="ml-1.5 text-xs font-bold text-gold-300">you</span>}
              </span>
              <TierPill tier={b.tier ?? 0} />
              <span className="flex shrink-0 items-center gap-1 font-display font-bold tabular-nums text-[#8cf0b0]">
                <XpIcon size={14} /> {b.xp.toLocaleString()}
              </span>
            </li>
          ))}
        </ol>
      )}
      {data?.solo && <p className="mt-3 text-xs text-white/50">This demo runs on your device only, so you are the only player in the table.</p>}
    </GlassCard>
  );
}
