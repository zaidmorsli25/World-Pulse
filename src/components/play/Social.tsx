"use client";
// Friends, duels and private groups. Players are shown by name only; everything here is opt-in
// and can be switched off in Settings.
import { useCallback, useEffect, useState } from "react";
import type { CareerPayload, SocialAction } from "@/lib/client/backend";
import { sound } from "@/lib/client/sound";
import { LEAGUE_TIERS, type PublicDailyQuestion } from "@/lib/game/daily";
import { DESKS_BY_ID, type DeskId } from "@/lib/game/desks";
import { DUEL_REWARD, DUEL_SIZE, DUEL_TOPICS, MAX_FRIENDS, MAX_GROUPS } from "@/lib/game/social";
import { GlassCard } from "../career/ui";
import { useGame } from "../game/GameProvider";
import { ActionBar, ChoiceButton, FocusShell, Kicker, Slide, useChoiceKeys, type Verdict } from "../lesson/kit";
import { Guide } from "../ui/Guide";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { RankBadge } from "../ui/RankBadge";
import { Cells, TierPill } from "./Daily";

interface FriendRow {
  name: string;
  rank: number;
  level: number;
  streak: number;
  weekXp: number;
  tier: number;
  daily: string | null;
  hidden: boolean;
  me?: boolean;
}
interface DuelRow {
  id: string;
  topic: string;
  at: string;
  rival: string;
  incoming: boolean;
  mine: string;
  theirs: number | null;
  theirsDone: boolean;
  status: "your-turn" | "waiting" | "won" | "lost" | "tied";
}
interface Overview {
  open: boolean;
  friends: FriendRow[];
  duels: DuelRow[];
  duelCoins: number;
  groups: { code: string; name: string }[];
}
interface GroupView {
  group: { code: string; name: string; owner: boolean; size: number };
  table: FriendRow[];
}

const score = (r: string) => r.split("").filter((x) => x === "1").length;
const topicName = (id: string) => DUEL_TOPICS.find((t) => t.id === id)?.name ?? "Mixed";

/** Runs a social action; applies the player update and reports errors as toasts. */
function useSocial() {
  const { backend, apply, toast } = useGame();
  return useCallback(
    async (a: SocialAction, quiet = false): Promise<CareerPayload | null> => {
      try {
        const r = await backend.social(a);
        apply(r);
        return r;
      } catch (e) {
        if (!quiet) toast({ kind: "error", title: (e as Error).message ?? "Something went wrong." });
        return null;
      }
    },
    [backend, apply, toast],
  );
}

function PlayerLine({ f, action }: { f: FriendRow; action?: React.ReactNode }) {
  return (
    <li className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl px-3 py-2 ${f.me ? "bg-gold-400/20 ring-1 ring-gold-400/60" : "bg-white/[0.05]"}`}>
      <RankBadge index={f.rank} size={24} />
      <span className="min-w-[7.5rem] flex-1 truncate font-semibold text-white">
        {f.name}
        {f.me && <span className="ml-1.5 text-xs font-bold text-gold-300">you</span>}
      </span>
      {f.hidden ? (
        <span className="text-xs text-white/50">keeps their progress private</span>
      ) : (
        <>
          <TierPill tier={f.tier} />
          {f.streak > 0 && (
            <span className="flex items-center gap-1 text-xs font-semibold text-orange-300" title="Streak in days">
              <NavIcon.flame size={13} /> {f.streak}
            </span>
          )}
          {f.daily && f.daily.length >= 5 && (
            <span className="text-white" title="Today's Daily 5">
              <Cells result={f.daily} size={14} />
            </span>
          )}
          <span className="flex shrink-0 items-center gap-1 font-display text-sm font-bold tabular-nums text-[#8cf0b0]" title="XP this week">
            <XpIcon size={13} /> {f.weekXp.toLocaleString()}
          </span>
        </>
      )}
      {action}
    </li>
  );
}

const STATUS: Record<DuelRow["status"], string> = { "your-turn": "Your turn", waiting: "Waiting for them", won: "You won", lost: "They won", tied: "A tie" };

export function SocialCard() {
  const g = useGame();
  const social = useSocial();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [duel, setDuel] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [code, setCode] = useState("");
  const [group, setGroup] = useState<GroupView | null>(null);
  const { backend, apply, toast } = g;

  const load = useCallback(() => {
    backend
      .social({ action: "overview" })
      .then((r) => {
        apply(r);
        const d = r.data as unknown as Overview;
        setData(d);
        if (d.duelCoins > 0) {
          sound.play("coin");
          toast({ kind: "coins", title: "Duel settled", body: `+${d.duelCoins} coins`, icon: "" });
        }
      })
      .catch((e: Error) => setFailed(e.message));
  }, [backend, apply, toast]);
  useEffect(load, [load]);

  const run = async (a: SocialAction) => {
    setBusy(true);
    const r = await social(a);
    setBusy(false);
    return r;
  };
  const addFriend = async () => {
    if (!name.trim()) return;
    const r = await run({ action: "friend_add", name: name.trim() });
    if (r) {
      setName("");
      setData((d) => (d ? { ...d, friends: r.data.friends as FriendRow[] } : d));
    }
  };
  const removeFriend = async (n: string) => {
    const r = await run({ action: "friend_remove", name: n });
    if (r) setData((d) => (d ? { ...d, friends: r.data.friends as FriendRow[] } : d));
  };
  const sendChallenge = async (topic: string) => {
    if (!challenge) return;
    const r = await run({ action: "duel_create", name: challenge, topic });
    if (r) {
      const row = r.data.duel as DuelRow;
      setChallenge(null);
      setData((d) => (d ? { ...d, duels: [row, ...d.duels] } : d));
      setDuel(row.id);
    }
  };
  const openGroup = async (c: string) => {
    const r = await run({ action: "group_view", code: c });
    if (r) setGroup(r.data as unknown as GroupView);
  };
  const createGroup = async () => {
    const r = await run({ action: "group_create", name: groupName });
    if (r) {
      setGroupName("");
      setData((d) => (d ? { ...d, groups: r.data.groups as Overview["groups"] } : d));
      void openGroup(r.data.code as string);
    }
  };
  const joinGroup = async () => {
    const r = await run({ action: "group_join", code: code.trim().toUpperCase() });
    if (r) {
      setCode("");
      setData((d) => (d ? { ...d, groups: r.data.groups as Overview["groups"] } : d));
      void openGroup(r.data.code as string);
    }
  };
  const leaveGroup = async (c: string) => {
    const r = await run({ action: "group_leave", code: c });
    if (r) {
      setGroup(null);
      setData((d) => (d ? { ...d, groups: r.data.groups as Overview["groups"] } : d));
    }
  };

  const input = "min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-gold-400 focus:outline-none";
  const small = "rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-40";
  const pending = data?.duels.filter((d) => d.status === "your-turn").length ?? 0;

  return (
    <GlassCard className="p-5" glow="#8cf0b0">
      <div data-testid="social-card">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b6f5cd]">Friends and groups</p>
        <h3 className="font-display text-xl font-bold text-white">{pending ? `${pending} duel${pending === 1 ? "" : "s"} waiting for you` : "Learn with people you know"}</h3>
        <p className="text-sm text-white/70">Add friends by their player name, send them a {DUEL_SIZE}-question duel, or start a private group for a class or a club. Others see only your name, rank, streak and weekly XP.</p>
      </div>

      {failed ? (
        <p className="mt-4 text-sm text-white/60">{failed}</p>
      ) : !data ? (
        <p className="mt-4 text-sm text-white/60">Loading…</p>
      ) : !data.open ? (
        <p className="mt-4 rounded-2xl bg-white/[0.06] p-3 text-sm text-white/75">
          Friends and challenges are turned off for your account. You can turn them on in{" "}
          <button className="font-semibold text-gold-300 underline decoration-dotted underline-offset-4" onClick={() => g.go("settings")}>
            Settings
          </button>
          .
        </p>
      ) : (
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <section aria-label="Friends">
            <h4 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <NavIcon.users size={18} /> Friends
              <span className="text-xs font-semibold text-white/50">
                {data.friends.length} of {MAX_FRIENDS}
              </span>
            </h4>
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void addFriend();
              }}
            >
              <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="A friend's player name" aria-label="A friend's player name" maxLength={40} data-testid="friend-name" />
              <button className="btn btn-primary !py-2 text-sm" disabled={busy || !name.trim()} data-testid="friend-add">
                Add
              </button>
            </form>
            {data.friends.length === 0 ? (
              <p className="mt-3 text-sm text-white/55">No friends yet. Your player name is {g.player.username}: share it so friends can add you.</p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {data.friends.map((f) => (
                  <PlayerLine
                    key={f.name}
                    f={f}
                    action={
                      <span className="flex gap-1.5">
                        {!f.hidden && (
                          <button className={small} disabled={busy} onClick={() => setChallenge(challenge === f.name ? null : f.name)} data-testid="friend-challenge">
                            Duel
                          </button>
                        )}
                        <button className={small} disabled={busy} onClick={() => void removeFriend(f.name)} aria-label={`Remove ${f.name}`}>
                          <NavIcon.close size={12} />
                        </button>
                      </span>
                    }
                  />
                ))}
              </ul>
            )}
            {challenge && (
              <div className="mt-3 rounded-2xl bg-white/[0.07] p-3 ring-1 ring-white/10">
                <p className="text-sm font-semibold text-white">Challenge {challenge} to a duel on:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DUEL_TOPICS.map((t) => (
                    <button key={t.id} className={small} disabled={busy} onClick={() => void sendChallenge(t.id)} data-testid={`duel-topic-${t.id}`}>
                      {t.name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-white/55">
                  You both get the same {DUEL_SIZE} questions and can play at any time. The winner earns {DUEL_REWARD.winCoins} coins.
                </p>
              </div>
            )}

            <h4 className="mt-5 flex items-center gap-2 font-display text-base font-bold text-white">
              <NavIcon.swords size={18} /> Duels
            </h4>
            {data.duels.length === 0 ? (
              <p className="mt-2 text-sm text-white/55">No duels yet. Press Duel next to a friend to start one.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {data.duels.slice(0, 8).map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-white/[0.05] px-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-white">
                        {d.incoming ? `${d.rival} challenged you` : `You challenged ${d.rival}`}
                      </span>
                      <span className="block text-xs text-white/60">
                        {topicName(d.topic)} · {STATUS[d.status]}
                        {d.mine.length >= DUEL_SIZE ? ` · you ${score(d.mine)}${d.theirs !== null ? `, ${d.rival} ${d.theirs}` : ""}` : ""}
                      </span>
                    </span>
                    <button className={d.status === "your-turn" ? "btn btn-primary !py-1.5 text-sm" : small} onClick={() => setDuel(d.id)} data-testid="duel-open">
                      {d.status === "your-turn" ? (d.mine.length ? "Continue" : "Play") : "Review"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Groups">
            <h4 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <NavIcon.academy size={18} /> Groups
              <span className="text-xs font-semibold text-white/50">
                {data.groups.length} of {MAX_GROUPS}
              </span>
            </h4>
            <p className="mt-1 text-xs text-white/55">A private table for a class, a club or a group of friends. Anyone with the 6-character code can join.</p>
            {data.groups.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {data.groups.map((x) => (
                  <button key={x.code} className={`${small} ${group?.group.code === x.code ? "!bg-gold-400 !text-navy-900" : ""}`} disabled={busy} onClick={() => void openGroup(x.code)}>
                    {x.name}
                  </button>
                ))}
              </div>
            )}
            {group && (
              <div className="mt-3 rounded-2xl bg-white/[0.07] p-3 ring-1 ring-white/10" data-testid="group-view">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display font-bold text-white">{group.group.name}</p>
                  <p className="text-xs text-white/70">
                    Invite code <b className="rounded bg-black/30 px-1.5 py-0.5 font-mono tracking-widest text-gold-300">{group.group.code}</b>
                  </p>
                </div>
                <p className="text-xs text-white/55">
                  {group.group.size} member{group.group.size === 1 ? "" : "s"}, ranked by XP earned this week
                </p>
                <ol className="mt-2 space-y-1.5">
                  {group.table.map((f) => (
                    <PlayerLine key={f.name} f={f} />
                  ))}
                </ol>
                <button className="mt-2 text-xs font-semibold text-white/50 underline decoration-dotted underline-offset-4 hover:text-white" disabled={busy} onClick={() => void leaveGroup(group.group.code)}>
                  Leave this group
                </button>
              </div>
            )}
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void joinGroup();
              }}
            >
              <input className={`${input} font-mono uppercase tracking-widest`} value={code} onChange={(e) => setCode(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 6))} placeholder="Invite code" aria-label="Group invite code" data-testid="group-code" />
              <button className={small} disabled={busy || code.length !== 6}>
                Join
              </button>
            </form>
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void createGroup();
              }}
            >
              <input className={input} value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Name a new group" aria-label="Name a new group" maxLength={40} data-testid="group-name" />
              <button className={small} disabled={busy || groupName.trim().length < 3} data-testid="group-create">
                Create
              </button>
            </form>
          </section>
        </div>
      )}
      <DuelPlayer
        id={duel}
        onClose={() => {
          setDuel(null);
          load();
        }}
      />
    </GlassCard>
  );
}

interface DuelData {
  duel: DuelRow;
  questions: PublicDailyQuestion[];
  answers: { answer: number; why: string }[];
  duelCoins: number;
}

/** Plays or reviews one duel. Each answer is checked by the server, so a result cannot be faked. */
function DuelPlayer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const social = useSocial();
  const [data, setData] = useState<DuelData | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [res, setRes] = useState<{ correct: boolean; answer: number; why: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    setData(null);
    setPick(null);
    setRes(null);
    setXp(0);
    void social({ action: "duel_open", id }).then((r) => {
      if (alive && r) setData(r.data as unknown as DuelData);
      else if (alive) onClose();
    });
    return () => {
      alive = false;
    };
    // load once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const mine = data?.duel.mine ?? "";
  const i = data ? mine.length - (res ? 1 : 0) : 0;
  const q = data?.questions[i];
  const total = data?.questions.length ?? DUEL_SIZE;
  const finished = !!data && mine.length >= total && !res;
  const check = async () => {
    if (pick === null || !data || !id) return;
    setBusy(true);
    const r = await social({ action: "duel_answer", id, index: i, choice: pick });
    setBusy(false);
    if (!r) return;
    const d = r.data as unknown as DuelData & { correct: boolean; answer: number; why: string; xp: number };
    sound.play(d.correct ? "correct" : "wrong");
    setRes(d);
    setXp(d.xp);
    setData({ duel: d.duel, questions: d.questions, answers: d.answers, duelCoins: d.duelCoins });
  };
  const next = () => {
    setPick(null);
    setRes(null);
  };
  const desk = q ? DESKS_BY_ID.get(q.desk as DeskId) : undefined;
  const verdict: Verdict = res ? { ok: res.correct, body: res.why } : null;
  const d = data?.duel;
  useChoiceKeys(q?.choices.length ?? 0, !!id && !!q && !finished && !res && !busy, setPick);
  return (
    <FocusShell open={!!id} label="Duel" progress={data ? (mine.length - (res ? 0.5 : 0)) / total : 0} onClose={onClose} right={d && <span className="rounded-full bg-navy-900/[0.06] px-2.5 py-1 text-xs font-semibold text-navy-700">vs {d.rival}</span>} footer={q && !finished ? <ActionBar verdict={verdict} label={res ? (mine.length >= total ? "See result" : "Continue") : "Check"} onAction={res ? next : check} disabled={pick === null} busy={busy} secondary={<p className="text-sm text-navy-700/70">Question {i + 1} of {total}. Your first answer counts.</p>} /> : null}>
      {!data || !d ? (
        <p className="py-16 text-center text-navy-700">Loading the duel…</p>
      ) : finished ? (
        <div className="mx-auto max-w-md pb-6 pt-4 text-center" data-testid="duel-done">
          <Guide mood={d.status === "won" ? "cheer" : d.status === "waiting" ? "happy" : "calm"} size={110} className="mx-auto" />
          <h1 className="mt-2 font-display text-4xl font-bold text-navy-900">
            {score(mine)} of {total}
          </h1>
          <p className="mt-1 text-navy-700">
            {d.status === "waiting"
              ? `${d.rival} has not played yet. You will see who won when they finish.`
              : d.status === "won"
                ? `You beat ${d.rival}, who scored ${d.theirs}.`
                : d.status === "lost"
                  ? `${d.rival} scored ${d.theirs} and takes this one. Send a rematch.`
                  : `A tie: ${d.rival} also scored ${d.theirs}.`}
          </p>
          {(xp > 0 || data.duelCoins > 0) && (
            <p className="mt-3 flex items-center justify-center gap-4 font-display text-lg font-bold">
              {data.duelCoins > 0 && (
                <span className="flex items-center gap-1 text-[#9a6b00]">
                  <Coin size={18} /> +{data.duelCoins}
                </span>
              )}
              {xp > 0 && (
                <span className="flex items-center gap-1 text-[#2f6b23]">
                  <XpIcon size={16} /> +{xp}
                </span>
              )}
            </p>
          )}
          <ol className="mt-5 space-y-1.5 text-left">
            {data.questions.map((x, n) => (
              <li key={n} className="flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-sm text-navy-800">
                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white ${mine[n] === "1" ? "bg-land-600" : "bg-[#9aa7b8]"}`}>{mine[n] === "1" ? <NavIcon.check size={12} /> : <NavIcon.close size={10} />}</span>
                <span>
                  {x.big ? `${x.big} ` : ""}
                  {x.prompt} <b>{x.choices[data.answers[n]?.answer ?? 0]}</b>
                </span>
              </li>
            ))}
          </ol>
          <button className="btn btn-green mt-6 sm:min-w-[9rem]" onClick={onClose}>
            Done
          </button>
        </div>
      ) : q ? (
        <Slide id={i}>
          <Kicker icon={<NavIcon.swords size={15} />} color={desk?.color}>
            Duel · {q.label}
          </Kicker>
          {q.context && (
            <div className="mt-3 rounded-2xl border-l-4 bg-white px-4 py-3.5 text-[15px] leading-relaxed text-navy-800 shadow-sm sm:text-base" style={{ borderColor: desk?.color ?? "#1a5c96" }}>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-navy-700/60">Fictional scenario</p>
              {q.context}
            </div>
          )}
          {q.big && <p className="mt-4 text-center text-[88px] leading-none">{q.big}</p>}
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
