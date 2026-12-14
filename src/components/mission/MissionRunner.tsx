"use client";
// Today's mission: one guided session that fits the time the player committed to. The path
// screen shows every step; each step opens in the same full-screen frame (or in the lesson
// player, for stories), and finishing the last one pays the day's reward.
import { geoCircle, geoNaturalEarth1, geoPath } from "d3-geo";
import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sound } from "@/lib/client/sound";
import { COUNTRIES, COUNTRY_BY_ID, useWorld } from "@/lib/client/world";
import { careerOf, DRILLS } from "@/lib/game/career";
import { DESKS_BY_ID, type DeskId } from "@/lib/game/desks";
import { dayKey, localNow, streakView } from "@/lib/game/engine";
import { CHALLENGE_REWARD, COMMITMENTS, MAP_XP_EACH, missionReward, missionSecondsLeft, stepSeconds } from "@/lib/game/mission";
import { seeded, shuffled } from "@/lib/learn/newsLesson";
import type { Confidence, DailyMission, MissionStep } from "@/lib/types";
import { DrillRunner } from "../career/Drills";
import { distractors, hash, resolveCard, type CardFace } from "../career/IntelCards";
import { useGame } from "../game/GameProvider";
import { DEPTH_META } from "../lesson/LessonPlayer";
import { ActionBar, ChoiceButton, ConfidencePicker, FocusShell, fmtSeconds, Kicker, Slide, type Verdict } from "../lesson/kit";
import { AnimatedNumber, Confetti, untilReset } from "../ui/bits";
import { Guide } from "../ui/Guide";
import { Coin, NavIcon, XpIcon } from "../ui/icons";

type View = "path" | "review" | "map" | "challenge" | "goal";

export function useMission(): { mission: DailyMission | null; left: number; done: number; total: number; allDone: boolean; claimed: boolean; started: boolean } {
  const { player } = useGame();
  return useMemo(() => {
    const m = player.career?.mission;
    const mission = m && m.day === dayKey(localNow()) ? m : null;
    const done = mission?.steps.filter((s) => s.done).length ?? 0;
    const total = mission?.steps.length ?? 0;
    return { mission, left: mission ? missionSecondsLeft(mission) : 0, done, total, allDone: !!mission && done === total, claimed: !!mission?.claimed, started: done > 0 };
  }, [player]);
}

export function MissionRunner() {
  const g = useGame();
  const { missionOpen, openMission, player, refreshMission } = g;
  const { mission, left, done, total, allDone, claimed } = useMission();
  const [view, setView] = useState<View>("path");
  const [drillId, setDrillId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reward, setReward] = useState<{ coins: number; xp: number; streak: number } | null>(null);
  const close = useCallback(() => openMission(false), [openMission]);

  useEffect(() => {
    if (!missionOpen) return;
    setView("path");
    void refreshMission();
  }, [missionOpen, refreshMission]);

  const idx = mission ? mission.steps.findIndex((s) => !s.done) : -1;
  const step = idx >= 0 ? mission!.steps[idx] : null;

  const start = () => {
    if (!step) return;
    sound.play("whoosh");
    if (step.kind === "review") setView("review");
    else if (step.kind === "map") setView("map");
    else if (step.kind === "challenge") setView("challenge");
    else if (step.kind === "story") {
      if (!g.eventsById.has(step.eventId)) void refreshMission();
      else g.startNewsLesson(step.eventId, step.depth, { onContinue: g.closeNewsLesson, continueLabel: "Continue mission" });
    } else if (step.kind === "lesson") g.openLesson(step.lessonId);
    else if (step.kind === "drill") setDrillId(step.drillId);
  };

  const claim = async () => {
    setBusy(true);
    const r = await g.career({ action: "mission_claim" });
    setBusy(false);
    if (r) {
      sound.play("levelup");
      setReward(r.data as unknown as { coins: number; xp: number; streak: number });
    }
  };

  const back = useCallback(() => setView("path"), []);
  const progress = total ? (done + (claimed ? 1 : 0)) / (total + 1) : 0;
  const drill = DRILLS.find((d) => d.id === drillId) ?? null;

  let body: React.ReactNode;
  let footer: React.ReactNode = null;
  if (!mission) {
    body = <p className="py-16 text-center text-navy-700">Preparing today&apos;s mission…</p>;
  } else if (view === "goal") {
    body = <GoalPicker current={mission.minutes} locked={done > 0} onBack={back} />;
  } else if (view === "review" && step?.kind === "review") {
    return <ReviewRun key={mission.day} open={missionOpen} progress={progress} ids={step.cards} onClose={back} onDone={back} />;
  } else if (view === "map" && step?.kind === "map") {
    return <MapCheck open={missionOpen} ids={step.countries} progress={progress} onClose={back} onDone={back} />;
  } else if (view === "challenge" && step?.kind === "challenge") {
    return <ChallengeRun open={missionOpen} id={step.id} progress={progress} onClose={back} onDone={back} />;
  } else if (claimed) {
    body = <Finished mission={mission} reward={reward ?? { coins: mission.claimed!.coins, xp: mission.claimed!.xp, streak: streakView(player, localNow()).count }} fresh={!!reward} onClose={close} />;
  } else {
    body = <Path mission={mission} current={idx} left={left} onGoal={() => setView("goal")} />;
    footer = (
      <ActionBar
        label={allDone ? "Collect reward" : done > 0 ? "Continue" : "Start"}
        onAction={allDone ? claim : start}
        busy={busy}
        secondary={
          <p className="text-sm font-semibold text-navy-700">
            {allDone ? "Every step is done. Your reward is waiting." : step ? `Next: ${stepTitle(step, g.challenges)} · ${fmtSeconds(stepSeconds(step))}` : ""}
          </p>
        }
      />
    );
  }

  return (
    <>
      <FocusShell open={missionOpen} label="Today's mission" progress={progress} onClose={view === "goal" ? back : close} footer={footer}>
        {body}
      </FocusShell>
      <DrillRunner drill={missionOpen ? drill : null} onClose={() => setDrillId(null)} />
    </>
  );
}

/* ------------------------------------------------------------------ path */

function stepTitle(s: MissionStep, challenges: { id: string; concept: string }[]): string {
  switch (s.kind) {
    case "review":
      return "Quick review";
    case "story":
      return s.title;
    case "map":
      return "Map check";
    case "challenge":
      return challenges.find((c) => c.id === s.id) ? "Analyst challenge" : "Analyst challenge";
    case "lesson":
      return s.title;
    case "drill":
      return DRILLS.find((d) => d.id === s.drillId)?.name ?? "Training drill";
  }
}

function stepMeta(s: MissionStep): { icon: React.ReactNode; kind: string; detail: string } {
  switch (s.kind) {
    case "review":
      return { icon: <NavIcon.cards size={22} />, kind: "Review", detail: `${s.cards.length} ${s.cards.length === 1 ? "card" : "cards"} you learned before` };
    case "story":
      return { icon: <NavIcon.briefing size={22} />, kind: DEPTH_META[s.depth].name, detail: DEPTH_META[s.depth].blurb };
    case "map":
      return { icon: <NavIcon.pin size={22} />, kind: "Map", detail: s.done && s.score !== undefined ? `${s.score} of ${s.countries.length} found` : `Find ${s.countries.length} countries from the news` };
    case "challenge":
      return { icon: <NavIcon.bulb size={22} />, kind: "Challenge", detail: s.done ? (s.correct ? "Solved on the first try" : "Answered, worth another look") : "Apply an idea to a new situation" };
    case "lesson":
      return { icon: <NavIcon.academy size={22} />, kind: "Academy lesson", detail: "Read, then a short quiz" };
    case "drill":
      return { icon: <NavIcon.bolt size={22} />, kind: "Drill", detail: DRILLS.find((d) => d.id === s.drillId)?.blurb ?? "A fast round against the clock" };
  }
}

function Path({ mission, current, left, onGoal }: { mission: DailyMission; current: number; left: number; onGoal: () => void }) {
  const g = useGame();
  const reward = missionReward(mission.minutes);
  const sv = streakView(g.player, localNow());
  const date = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const allDone = current < 0;
  return (
    <div>
      <div className="flex items-start gap-4">
        <Guide mood={allDone ? "cheer" : "happy"} size={84} className="hidden shrink-0 min-[420px]:block" />
        <div className="min-w-0 flex-1">
          <Kicker icon={<NavIcon.target size={15} />}>{date}</Kicker>
          <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">Today&apos;s mission</h1>
          <p className="mt-1 text-[15px] text-navy-700">
            {allDone ? "All steps complete." : `About ${fmtSeconds(left)} left.`}{" "}
            <button onClick={onGoal} className="font-semibold text-ocean-600 underline decoration-ocean-400/50 underline-offset-2 hover:text-ocean-500">
              Daily goal: {mission.minutes} min
            </button>
          </p>
        </div>
        <div className={`flex shrink-0 flex-col items-center rounded-2xl px-3 py-2 ${sv.doneToday ? "bg-[#fff0df] text-[#c85a0c]" : "bg-navy-900/5 text-navy-700/60"}`} title={sv.doneToday ? "Streak extended today" : "Finish a step to extend your streak"}>
          <NavIcon.flame size={24} />
          <span className="font-display text-lg font-bold leading-none">{sv.count}</span>
          <span className="text-[10px] font-bold uppercase tracking-wide">streak</span>
        </div>
      </div>

      <ol className="mt-7">
        {mission.steps.map((s, i) => {
          const meta = stepMeta(s);
          const now = i === current;
          return (
            <li key={i} className="relative flex gap-4 pb-5">
              <span aria-hidden className={`absolute left-[25px] top-[52px] h-[calc(100%-52px)] w-1 rounded-full ${s.done ? "bg-land-400" : "bg-navy-900/10"}`} />
              <span className={`relative grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-[3px] ${s.done ? "border-land-500 bg-land-500 text-white" : now ? "border-gold-500 bg-gold-400 text-navy-900 shadow-pop" : "border-navy-900/10 bg-white text-navy-700/50"}`}>
                {s.done ? <NavIcon.check size={24} /> : meta.icon}
                {now && <span className="wp-ring absolute inset-[-7px] rounded-full border-2 border-gold-400" aria-hidden />}
              </span>
              <div className={`min-w-0 flex-1 rounded-2xl border-2 px-4 py-3 ${now ? "border-gold-400 bg-white shadow-sm" : "border-transparent"} ${s.done ? "opacity-70" : ""}`}>
                <p className="flex flex-wrap items-center gap-x-2 text-xs font-bold uppercase tracking-wider text-navy-700/70">
                  {meta.kind}
                  {!s.done && <span className="font-semibold normal-case tracking-normal text-navy-700/60">· {fmtSeconds(stepSeconds(s))}</span>}
                  {s.done && <span className="sr-only">done</span>}
                </p>
                <p className={`mt-0.5 font-display text-lg font-semibold leading-snug text-navy-900 ${s.done ? "line-through decoration-navy-900/25" : ""}`}>{stepTitle(s, g.challenges)}</p>
                <p className="text-sm text-navy-700">{meta.detail}</p>
              </div>
            </li>
          );
        })}
        <li className="flex gap-4">
          <span className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-[3px] ${allDone ? "border-gold-500 bg-gold-400 text-navy-900 shadow-pop" : "border-navy-900/10 bg-white text-navy-700/50"}`}>
            <NavIcon.chest size={24} />
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            <p className="font-display text-lg font-semibold text-navy-900">Mission reward</p>
            <span className="flex items-center gap-1 font-display font-bold text-[#9a6b00]">
              <Coin size={18} /> +{reward.coins}
            </span>
            <span className="flex items-center gap-1 font-display font-bold text-[#2f6b23]">
              <XpIcon size={16} /> +{reward.xp}
            </span>
          </div>
        </li>
      </ol>
    </div>
  );
}

function GoalPicker({ current, locked, onBack }: { current: number; locked: boolean; onBack: () => void }) {
  const g = useGame();
  const want = g.player.career?.prefs?.minutes ?? current;
  const [busy, setBusy] = useState<number | null>(null);
  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm font-semibold text-ocean-600 hover:text-ocean-500">
        <NavIcon.arrowLeft size={16} /> Back to the mission
      </button>
      <h1 className="mt-3 font-display text-3xl font-bold text-navy-900">Your daily goal</h1>
      <p className="mt-1 text-[15px] text-navy-700">{locked ? "You already started today's mission, so a new goal begins tomorrow." : "Pick how long you want to spend each day. You can change it at any time."}</p>
      <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Daily goal">
        {COMMITMENTS.map((c) => {
          const r = missionReward(c.minutes);
          const on = want === c.minutes;
          return (
            <button
              key={c.minutes}
              role="radio"
              aria-checked={on}
              disabled={busy !== null}
              onClick={async () => {
                setBusy(c.minutes);
                await g.refreshMission(c.minutes);
                setBusy(null);
                onBack();
              }}
              className={`choice flex w-full items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left transition ${on ? "border-ocean-500 bg-ocean-400/10" : "border-parchment-200 bg-white hover:border-ocean-400"}`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900/[0.06] font-display text-xl font-bold text-navy-900">{c.minutes}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-semibold text-navy-900">
                  {c.name} <span className="text-sm font-medium text-navy-700">· {c.minutes} min a day</span>
                </span>
                <span className="block text-sm text-navy-700">{c.blurb}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1 font-display text-sm font-bold text-[#9a6b00] sm:flex">
                <Coin size={16} /> +{r.coins}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ review */

function ReviewRun({ open, progress, ids, onClose, onDone }: { open: boolean; progress: number; ids: string[]; onClose: () => void; onDone: () => void }) {
  const g = useGame();
  const { courses, loadCourses, player } = g;
  useEffect(loadCourses, [loadCourses]);
  // the deck as it was when the step opened, so answered cards do not shuffle the run
  const deck = useRef(careerOf(player).cards).current;
  const needCourses = ids.some((id) => id.startsWith("L:"));
  const ready = !needCourses || !!courses;
  const faces = useMemo(() => (ready ? ids.map((id) => resolveCard(id, deck[id], courses)).filter((f): f is CardFace => !!f && deck[f.id] !== undefined) : []), [ready, ids, deck, courses]);
  const pool = useMemo(() => (ready ? Object.keys(deck).map((id) => resolveCard(id, deck[id], courses)).filter((f): f is CardFace => !!f) : []), [ready, deck, courses]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
  const [res, setRes] = useState<{ correct: boolean; nextDays: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [right, setRight] = useState(0);
  const face = faces[i];
  const options = useMemo(() => {
    if (!face) return [];
    return [face, ...distractors(face, pool, courses)].map((o) => ({ o, k: hash(`${o.id}:${face.id}`) })).sort((a, b) => a.k - b.k).map((x) => x.o);
  }, [face, pool, courses]);

  const finished = ready && i >= faces.length;
  const skipped = useRef(false);
  useEffect(() => {
    if (!finished || skipped.current) return;
    skipped.current = true;
    // cards that could not be shown would otherwise hold the mission open forever
    if (faces.length < ids.length) void g.career({ action: "mission_skip" });
  }, [finished, faces.length, ids.length, g]);

  const shell = (body: React.ReactNode, footer?: React.ReactNode) => (
    <FocusShell open={open} label="Today's mission: review" progress={progress} onClose={onClose} footer={footer}>
      {body}
    </FocusShell>
  );
  if (!ready) return shell(<p className="py-16 text-center text-navy-700">Loading your cards…</p>);
  if (finished) {
    return shell(<StepDone title="Review complete" line={faces.length ? `${right} of ${faces.length} remembered. Each card comes back just before you would forget it.` : "Those cards are no longer in your deck."} onDone={onDone} />);
  }
  const desk = DESKS_BY_ID.get(face.desk as DeskId);
  const check = async () => {
    if (!pick) return;
    setBusy(true);
    const r = await g.career({ action: "review", cardId: face.id, choiceId: pick, ...(conf ? { confidence: conf } : {}) });
    setBusy(false);
    if (!r) return;
    const correct = r.data.correct as boolean;
    sound.play(correct ? "correct" : "wrong");
    if (correct) setRight((n) => n + 1);
    setRes({ correct, nextDays: (r.data.nextDays as number) ?? 1 });
  };
  const next = () => {
    setPick(null);
    setConf(null);
    setRes(null);
    setI(i + 1);
  };
  const verdict: Verdict = res ? { ok: res.correct, body: res.correct ? `You will see this card again in ${res.nextDays} ${res.nextDays === 1 ? "day" : "days"}.` : <>The answer is <b>{face.back}</b>. This card comes back tomorrow.</> } : null;
  return shell(
    <Slide id={face.id}>
      <Kicker icon={<NavIcon.cards size={15} />} color={desk?.color}>
        Review · card {i + 1} of {faces.length}
      </Kicker>
      <p className="mt-4 text-sm font-semibold text-navy-700">{face.ask}</p>
      <h2 className="mt-1 font-display text-3xl font-bold leading-tight text-navy-900">{face.front}</h2>
      <div className="mt-5 space-y-2.5">
        {options.map((o, n) => (
          <ChoiceButton key={o.id} hotkey={String(n + 1)} disabled={!!res || busy} onClick={() => setPick(o.id)} state={res ? (o.id === face.id ? "right" : o.id === pick ? "wrong" : "dim") : pick === o.id ? "picked" : "idle"}>
            {o.back}
          </ChoiceButton>
        ))}
      </div>
    </Slide>,
    <ActionBar verdict={verdict} label={res ? "Continue" : "Check"} onAction={res ? next : check} disabled={!pick} busy={busy} secondary={<ConfidencePicker value={conf} onChange={setConf} disabled={busy} />} />,
  );
}

function StepDone({ title, line, onDone, children }: { title: string; line: string; onDone: () => void; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-land-500 text-white shadow-pop">
        <NavIcon.check size={40} />
      </motion.div>
      <h2 className="mt-5 font-display text-3xl font-bold text-navy-900">{title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-navy-700">{line}</p>
      {children}
      <button className="btn btn-green mt-7 w-full text-lg sm:w-auto sm:min-w-[12rem]" autoFocus onClick={onDone}>
        Continue
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ map */

const MW = 720;
const MH = 440;

function MapCheck({ open, ids, progress, onClose, onDone }: { open: boolean; ids: string[]; progress: number; onClose: () => void; onDone: () => void }) {
  const g = useGame();
  const { world } = useWorld();
  const targets = useMemo(() => ids.filter((id) => COUNTRY_BY_ID.get(id)?.latlng), [ids]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const found = useRef<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ right: number; total: number; xp: number } | null>(null);
  const id = targets[i];
  const c = id ? COUNTRY_BY_ID.get(id)! : null;

  const options = useMemo(() => {
    if (!c) return [];
    const rnd = seeded(`map:${c.id}:${dayKey(localNow())}`);
    const near = COUNTRIES.filter((x) => x.id !== c.id && x.independent && x.unMember && x.subregion === c.subregion);
    const far = COUNTRIES.filter((x) => x.id !== c.id && x.independent && x.unMember && x.region === c.region && x.subregion !== c.subregion);
    const wrong = [...shuffled(near, rnd), ...shuffled(far, rnd)].slice(0, 3);
    return shuffled([c, ...wrong], rnd);
  }, [c]);

  const view = useMemo(() => {
    if (!world || !c?.latlng) return null;
    const [lat, lng] = c.latlng;
    const radius = Math.max(13, Math.min(34, (Math.sqrt(c.areaKm2 ?? 50000) / 111) * 2.4));
    const proj = geoNaturalEarth1()
      .rotate([-lng, 0])
      .fitExtent(
        [
          [0, 0],
          [MW, MH],
        ],
        geoCircle().center([lng, lat]).radius(radius)(),
      );
    const path = geoPath(proj);
    const at = proj([lng, lat]) ?? [MW / 2, MH / 2];
    return { at, small: (c.areaKm2 ?? 0) < 60000, shapes: world.features.map((f) => ({ id: String(f.id), d: path(f) ?? "" })).filter((s) => s.d) };
  }, [world, c]);

  const finish = async () => {
    setBusy(true);
    const send: Record<string, boolean> = {};
    for (const t of ids) send[t] = found.current[t] === true;
    const r = await g.career({ action: "mission_map", found: send });
    setBusy(false);
    if (r) setResult(r.data as unknown as { right: number; total: number; xp: number });
    else onDone();
  };
  const check = () => {
    if (!pick || !c) return;
    const ok = pick === c.id;
    found.current[c.id] = ok;
    sound.play(ok ? "correct" : "wrong");
    setChecked(true);
  };
  const next = () => {
    setPick(null);
    setChecked(false);
    if (i + 1 >= targets.length) void finish();
    else setI(i + 1);
  };
  // a plan with no drawable country still has to finish
  useEffect(() => {
    if (open && targets.length === 0 && !busy && !result) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, targets.length]);

  const ok = checked && pick === c?.id;
  const verdict: Verdict = checked && c ? { ok, body: ok ? `${c.name}${c.capital ? `, capital ${c.capital}` : ""}.` : <>This is <b>{c.name}</b>{c.capital ? `, capital ${c.capital}` : ""}.</> } : null;
  return (
    <FocusShell
      open={open}
      label="Today's mission: map check"
      progress={progress}
      onClose={onClose}
      footer={result || !c ? null : <ActionBar verdict={verdict} label={checked ? "Continue" : "Check"} onAction={checked ? next : check} disabled={!pick} busy={busy} secondary={<p className="text-sm text-navy-700">Country {i + 1} of {targets.length}</p>} />}
    >
      {result ? (
        <StepDone title="Map check complete" line={`${result.right} of ${result.total} named on the first try.`} onDone={onDone}>
          {result.xp > 0 && (
            <p className="mt-3 flex items-center justify-center gap-1 font-display text-lg font-bold text-[#2f6b23]">
              <XpIcon size={18} /> +{result.xp} XP
            </p>
          )}
        </StepDone>
      ) : !c ? (
        <p className="py-16 text-center text-navy-700">Loading the map…</p>
      ) : (
        <Slide id={c.id}>
          <Kicker icon={<NavIcon.pin size={15} />}>Map check · {MAP_XP_EACH} XP each</Kicker>
          <h2 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">Which country is highlighted?</h2>
          <div className="mt-4 overflow-hidden rounded-3xl border-2 border-parchment-200" style={{ background: "#bfe0f5" }}>
            {view ? (
              <svg viewBox={`0 0 ${MW} ${MH}`} className="block w-full" role="img" aria-label="A map with one country highlighted">
                {view.shapes.map((s) => (
                  <path key={s.id} d={s.d} fill={s.id === c.id ? "#f2a71b" : "#e9efd8"} stroke={s.id === c.id ? "#8a5200" : "#9fb39a"} strokeWidth={s.id === c.id ? 1.6 : 0.7} strokeLinejoin="round" />
                ))}
                {view.small && <circle cx={view.at[0]} cy={view.at[1]} r={22} fill="none" stroke="#c2410c" strokeWidth={3} strokeDasharray="5 4" />}
              </svg>
            ) : (
              <div className="grid place-items-center text-navy-700" style={{ aspectRatio: `${MW}/${MH}` }}>
                Loading the map…
              </div>
            )}
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {options.map((o, n) => (
              <ChoiceButton key={o.id} hotkey={String(n + 1)} disabled={checked} onClick={() => setPick(o.id)} state={checked ? (o.id === c.id ? "right" : o.id === pick ? "wrong" : "dim") : pick === o.id ? "picked" : "idle"}>
                {o.flag} {o.name}
              </ChoiceButton>
            ))}
          </div>
        </Slide>
      )}
    </FocusShell>
  );
}

/* ------------------------------------------------------------------ challenge */

interface ChallengeResult {
  correct: boolean;
  answer: number;
  why: string;
  concept: string;
  coins: number;
  xp: number;
}

export function ChallengeRun({ open, id, progress, onClose, onDone }: { open: boolean; id: string; progress?: number; onClose: () => void; onDone: () => void }) {
  const g = useGame();
  const ch = g.challenges.find((c) => c.id === id);
  const [pick, setPick] = useState<number | null>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
  const [res, setRes] = useState<ChallengeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const asked = useRef(false);
  useEffect(() => {
    if (open && !ch && !asked.current) {
      asked.current = true;
      void g.refreshMission();
    }
  }, [open, ch, g]);
  const desk = ch ? DESKS_BY_ID.get(ch.desk as DeskId) : undefined;
  const check = async () => {
    if (pick === null || !ch) return;
    setBusy(true);
    const r = await g.career({ action: "challenge", id: ch.id, choice: pick, ...(conf ? { confidence: conf } : {}) });
    setBusy(false);
    if (!r) return;
    const d = r.data as unknown as ChallengeResult;
    sound.play(d.correct ? "correct" : "wrong");
    setRes(d);
  };
  const verdict: Verdict = res
    ? {
        ok: res.correct,
        title: res.correct ? "Good analysis" : "Not quite",
        body: (
          <>
            {res.why}
            {(res.coins > 0 || res.xp > 0) && (
              <span className="mt-1 flex items-center gap-3 font-display font-bold">
                {res.coins > 0 && (
                  <span className="flex items-center gap-1 text-[#9a6b00]">
                    <Coin size={16} /> +{res.coins}
                  </span>
                )}
                {res.xp > 0 && (
                  <span className="flex items-center gap-1 text-[#2f6b23]">
                    <XpIcon size={15} /> +{res.xp}
                  </span>
                )}
              </span>
            )}
          </>
        ),
      }
    : null;
  return (
    <FocusShell
      open={open}
      label="Analyst challenge"
      progress={progress}
      onClose={onClose}
      footer={ch ? <ActionBar verdict={verdict} label={res ? "Continue" : "Check"} onAction={res ? onDone : check} disabled={pick === null} busy={busy} secondary={<ConfidencePicker value={conf} onChange={setConf} disabled={busy} />} /> : null}
    >
      {!ch ? (
        <p className="py-16 text-center text-navy-700">Loading the challenge…</p>
      ) : (
        <div>
          <Kicker icon={<NavIcon.bulb size={15} />} color={desk?.color}>
            Analyst challenge · {ch.concept}
          </Kicker>
          <div className="mt-3 rounded-2xl border-l-4 bg-white px-4 py-3.5 text-[15px] leading-relaxed text-navy-800 shadow-sm sm:text-base" style={{ borderColor: desk?.color ?? "#1a5c96" }}>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-navy-700/60">Fictional scenario</p>
            {ch.scenario}
          </div>
          <h2 className="mt-5 font-display text-xl font-bold leading-snug text-navy-900 sm:text-2xl">{ch.question}</h2>
          <div className="mt-4 space-y-2.5">
            {ch.choices.map((t, n) => (
              <ChoiceButton key={n} hotkey={String(n + 1)} disabled={!!res || busy} onClick={() => setPick(n)} state={res ? (n === res.answer ? "right" : n === pick ? "wrong" : "dim") : pick === n ? "picked" : "idle"}>
                {t}
              </ChoiceButton>
            ))}
          </div>
          {!res && (
            <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy-700/70">
              <Coin size={14} /> {CHALLENGE_REWARD.coins} coins and {CHALLENGE_REWARD.xp} XP for solving it on the first try
            </p>
          )}
        </div>
      )}
    </FocusShell>
  );
}

/* ------------------------------------------------------------------ finish */

function Finished({ mission, reward, fresh, onClose }: { mission: DailyMission; reward: { coins: number; xp: number; streak: number }; fresh: boolean; onClose: () => void }) {
  const g = useGame();
  const stories = mission.steps.filter((s): s is Extract<MissionStep, { kind: "story" }> => s.kind === "story");
  const map = mission.steps.find((s): s is Extract<MissionStep, { kind: "map" }> => s.kind === "map");
  const review = mission.steps.find((s): s is Extract<MissionStep, { kind: "review" }> => s.kind === "review");
  const solved = mission.steps.filter((s) => s.kind === "challenge" && s.correct).length;
  const challenges = mission.steps.filter((s) => s.kind === "challenge").length;
  const unread = (g.news?.events ?? []).filter((e) => !g.player.quizRecords[e.quizId]).length;
  const learned: string[] = [
    ...stories.map((s) => s.title),
    ...(map ? [`Placed ${map.score ?? 0} of ${map.countries.length} countries on the map`] : []),
    ...(review ? [`Refreshed ${review.cards.length} cards from earlier days`] : []),
    ...(challenges ? [`Solved ${solved} of ${challenges} analyst ${challenges === 1 ? "challenge" : "challenges"}`] : []),
  ];
  const leave = (then: () => void) => {
    onClose();
    then();
  };
  return (
    <div className="relative mx-auto max-w-lg pb-6 pt-2 text-center">
      {fresh && <Confetti count={36} />}
      <Guide mood="cheer" size={120} className="mx-auto" />
      <h1 className="mt-3 font-display text-4xl font-bold text-navy-900">Mission complete</h1>
      <p className="mt-1 text-[15px] text-navy-700">You are done for today. A new mission is ready in {untilReset()}.</p>
      <div className="mt-6 grid grid-cols-3 gap-2.5">
        <Stat label="Streak" tone="#c85a0c" bg="#fff0df" icon={<NavIcon.flame size={22} />} value={reward.streak} suffix={reward.streak === 1 ? " day" : " days"} />
        <Stat label="Coins" tone="#9a6b00" bg="#fff6d9" icon={<Coin size={22} />} value={reward.coins} prefix="+" />
        <Stat label="XP" tone="#2f6b23" bg="#e6f4df" icon={<XpIcon size={20} />} value={reward.xp} prefix="+" />
      </div>
      {learned.length > 0 && (
        <div className="mt-6 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-parchment-200">
          <p className="text-xs font-bold uppercase tracking-wider text-navy-700/70">What you covered today</p>
          <ul className="mt-2 space-y-1.5">
            {learned.map((t, i) => (
              <li key={i} className="flex gap-2 text-[15px] leading-snug text-navy-800">
                <span className="mt-0.5 shrink-0 text-land-600">
                  <NavIcon.check size={16} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <button className="btn btn-green text-lg sm:min-w-[10rem]" onClick={onClose}>
          Done
        </button>
        {unread > 0 && (
          <button className="btn btn-ghost whitespace-nowrap ring-1 ring-navy-900/10" onClick={() => leave(() => g.go("briefing"))}>
            More stories ({unread})
          </button>
        )}
        <button className="btn btn-ghost whitespace-nowrap ring-1 ring-navy-900/10" onClick={() => leave(() => g.go("academy"))}>
          Keep learning
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, icon, tone, bg, prefix = "", suffix = "" }: { label: string; value: number; icon: React.ReactNode; tone: string; bg: string; prefix?: string; suffix?: string }) {
  return (
    <div className="rounded-2xl px-2 py-3" style={{ background: bg, color: tone }}>
      <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold">
        {icon}
        <span>
          {prefix}
          <AnimatedNumber value={value} />
        </span>
      </div>
      <p className="mt-0.5 text-xs font-bold uppercase tracking-wide opacity-80">
        {label}
        {suffix && <span className="sr-only">{suffix}</span>}
      </p>
    </div>
  );
}
