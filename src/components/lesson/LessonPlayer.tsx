"use client";
// A news lesson: the story told as a short run of cards, each ending in something to do.
// Quick (about 1 minute) asks 1 quiz question, Standard asks 3, Deep asks all of them. Answers
// are locked in on the server as they are given, so closing the lesson never loses progress and
// reopening it resumes where the player stopped.
import { chapterFor } from "@/lib/game/storyLinks";
import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerPayload } from "@/lib/client/backend";
import { sound } from "@/lib/client/sound";
import { SKILL_REWARDS } from "@/lib/config";
import { deskOf, DESKS_BY_ID } from "@/lib/game/desks";
import { lessonQuestions, PRACTICE_XP } from "@/lib/game/engine";
import { buildLesson, isSensitive, lessonMinutes, splitHeadline, type LessonCard } from "@/lib/learn/newsLesson";
import type { Confidence, LessonDepth, NewsEvent, PublicQuiz } from "@/lib/types";
import { ClaimList } from "../briefing/Claims";
import { SkillTag } from "../briefing/Quiz";
import { Perspectives, Scenarios } from "../briefing/Visuals";
import { useGame } from "../game/GameProvider";
import { TIER_LABEL } from "../map/Markers";
import { AnimatedNumber, Confetti, timeAgo } from "../ui/bits";
import { CATEGORY_META, CategoryIcon, Coin, NavIcon, XpIcon } from "../ui/icons";
import { ExerciseView } from "./Exercises";
import { ActionBar, ConfidencePicker, FocusShell, Kicker, Slide, type Verdict } from "./kit";
import { QuestionBody, TYPE_LABEL } from "./QuestionBody";

export const DEPTH_META: Record<LessonDepth, { name: string; blurb: string }> = {
  quick: { name: "Quick Brief", blurb: "The essential facts and 1 check" },
  standard: { name: "Standard Brief", blurb: "Context, consequences and practice" },
  deep: { name: "Deep Dive", blurb: "Every angle, evidence and scenario" },
};

interface BankData {
  correct: number;
  total: number;
  perfect: boolean;
  firstCompletion: boolean;
  coins: number;
  xp: number;
  done: boolean;
  practiceXp: number;
}

const READ_ICON = { background: <NavIcon.scroll size={15} />, why: <NavIcon.globe size={15} />, next: <NavIcon.telescope size={15} />, views: <NavIcon.users size={15} /> };

export function LessonPlayer({
  event,
  depth,
  open,
  onClose,
  onContinue,
  continueLabel,
  onFullBriefing,
  onDeeper,
  onApply,
}: {
  event: NewsEvent;
  depth: LessonDepth;
  open: boolean;
  onClose: () => void;
  /** what the main button on the finish screen does (defaults to closing) */
  onContinue?: () => void;
  continueLabel?: string;
  onFullBriefing?: () => void;
  /** offered on the finish screen when there is more of the story to learn */
  onDeeper?: (d: LessonDepth) => void;
  /** opens a Story Mode crisis that applies the lesson; leave out to hide the suggestion */
  onApply?: (chapterId: string) => void;
}) {
  return (
    <LessonShell key={`${event.id}:${depth}:${open ? 1 : 0}`} event={event} depth={depth} open={open} onClose={onClose} onContinue={onContinue} continueLabel={continueLabel} onFullBriefing={onFullBriefing} onDeeper={onDeeper} onApply={onApply} />
  );
}

function LessonShell({ event: e, depth, open, onClose, onContinue, continueLabel, onFullBriefing, onDeeper, onApply }: Parameters<typeof LessonPlayer>[0]) {
  const g = useGame();
  const { backend, toast } = g;
  const [quiz, setQuiz] = useState<PublicQuiz | null>(null);
  const [cards, setCards] = useState<LessonCard[] | null>(null);
  const [pos, setPos] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // quiz answers given in this sitting, by question index
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState<Record<number, AnswerPayload>>({});
  // practice exercises answered in this sitting, by exercise id
  const [practice, setPractice] = useState<Record<string, boolean>>({});
  const [conf, setConf] = useState<Confidence | null>(null);
  const confidence = useRef<Record<number, Confidence>>({});
  const [result, setResult] = useState<BankData | null>(null);
  const streakBefore = useRef(g.player.streak.count);
  const activeBefore = useRef(g.player.streak.lastActiveDay);
  const sensitive = useMemo(() => isSensitive(e), [e]);
  const meta = CATEGORY_META[e.category];

  useEffect(() => {
    if (!open) return;
    let alive = true;
    backend
      .startQuiz(e.quizId)
      .then((r) => {
        if (!alive) return;
        setQuiz(r.quiz);
        const answered = (r.resumed ?? []).flatMap((a, i) => (a === null || a === undefined ? [] : [i]));
        setCards(buildLesson(e, depth, lessonQuestions(r.quiz, depth), answered));
      })
      .catch((err: Error) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [open, backend, e, depth]);

  const card = cards?.[pos];
  const total = cards?.length ?? 1;

  const finish = useCallback(async () => {
    if (!quiz) return;
    setBusy(true);
    const right = Object.entries(practice).flatMap(([id, ok]) => (ok ? [id] : []));
    const r = await g.career({ action: "news_bank", quizId: quiz.id, depth, practice: right, confidence: Object.fromEntries(Object.entries(confidence.current).map(([k, v]) => [String(k), v])) });
    setBusy(false);
    if (!r) return;
    const d = r.data as unknown as BankData;
    setResult(d);
    if (!sensitive && d.coins > 0) sound.play("coin");
  }, [quiz, practice, g, depth, sensitive]);

  const next = useCallback(() => {
    if (!cards) return;
    setConf(null);
    if (pos + 1 < cards.length) {
      setPos(pos + 1);
      sound.play("page");
    } else void finish();
  }, [cards, pos, finish]);

  const choose = useCallback(
    async (choice: number) => {
      if (!quiz || !card || card.kind !== "question" || busy || feedback[card.index]) return;
      const idx = card.index;
      setBusy(true);
      setPicked((p) => ({ ...p, [idx]: choice }));
      try {
        const r = await backend.answer(quiz.id, idx, choice);
        if (conf) confidence.current[idx] = conf;
        setFeedback((f) => ({ ...f, [idx]: r }));
        sound.play(r.correct ? "correct" : "wrong");
      } catch (err) {
        toast({ kind: "error", title: (err as Error).message });
        setPicked((p) => {
          const { [idx]: _drop, ...rest } = p;
          void _drop;
          return rest;
        });
      } finally {
        setBusy(false);
      }
    },
    [quiz, card, busy, feedback, backend, conf, toast],
  );

  // number keys answer the current question
  useEffect(() => {
    if (!open || !card || card.kind !== "question" || !quiz || feedback[card.index]) return;
    const n = quiz.questions[card.index].choices.length;
    const on = (ev: KeyboardEvent) => {
      const k = parseInt(ev.key, 10);
      if (k >= 1 && k <= n) {
        ev.preventDefault();
        void choose(k - 1);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open, card, quiz, feedback, choose]);

  // ---- what the action bar shows for the current card
  let verdict: Verdict = null;
  let canContinue = true;
  let hint: React.ReactNode = null;
  if (card?.kind === "question") {
    const fb = feedback[card.index];
    canContinue = !!fb;
    if (fb) verdict = { ok: fb.correct, title: fb.correct ? undefined : "Not quite, but now you know", body: <>{fb.explanation}{fb.context && <span className="mt-1 block text-sm text-navy-700/80">{fb.context}</span>}</> };
    else hint = <span className="text-sm text-navy-700/70">Pick an answer. Your first answer counts.</span>;
  } else if (card?.kind === "exercise") {
    const done = card.exercise.id in practice;
    canContinue = done;
    if (done) verdict = { ok: practice[card.exercise.id], title: practice[card.exercise.id] ? undefined : "Here is how it goes", body: card.exercise.why };
    else
      hint = (
        <button className="text-sm font-semibold text-navy-700/70 underline decoration-dotted underline-offset-4 hover:text-navy-900" onClick={next}>
          Skip this exercise
        </button>
      );
  }

  const minutes = cards ? lessonMinutes(cards) : null;
  const { head, sub } = splitHeadline(e.title);

  return (
    <FocusShell
      open={open}
      label={`${DEPTH_META[depth].name}: ${e.title}`}
      progress={result ? 1 : cards ? pos / total : 0}
      onClose={onClose}
      right={
        !result && minutes ? (
          <span className="flex items-center gap-1 rounded-full bg-navy-900/[0.06] px-2.5 py-1 text-xs font-semibold text-navy-700">
            <NavIcon.clock size={13} /> {DEPTH_META[depth].name}
          </span>
        ) : undefined
      }
      footer={
        result ? null : error ? null : (
          <ActionBar verdict={verdict} quiet={sensitive} label={!cards ? "…" : pos + 1 < total ? "Continue" : "Finish"} onAction={next} disabled={!cards || !canContinue} busy={busy && card?.kind !== "question"} secondary={hint} />
        )
      }
    >
      {error ? (
        <div className="py-16 text-center">
          <p className="text-navy-800">{error}</p>
          <button className="btn btn-ghost mt-4" onClick={onClose}>
            Close
          </button>
        </div>
      ) : !cards || !quiz ? (
        <div className="grid place-items-center py-24 font-display text-navy-700/70">Preparing your lesson…</div>
      ) : result ? (
        <LessonDone e={e} depth={depth} result={result} practice={practice} sensitive={sensitive} streakGrew={g.player.streak.lastActiveDay !== activeBefore.current && g.player.streak.count > 0} streakWas={streakBefore.current} onContinue={onContinue ?? onClose} continueLabel={continueLabel ?? "Done"} onFullBriefing={onFullBriefing} onDeeper={onDeeper} onApply={onApply} />
      ) : (
        <Slide id={pos}>
          {card!.kind === "headline" && (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white" style={{ background: meta.dark }}>
                  <CategoryIcon category={e.category} size={14} /> {meta.label}
                </span>
                <span className="text-xs font-semibold text-navy-700/70">
                  {TIER_LABEL[e.importance.tier]} story · {timeAgo(e.eventDate)}
                  {e.isDemo ? " · demo scenario, not real news" : ""}
                </span>
              </div>
              <h1 className="mt-3 font-display text-[1.7rem] font-bold leading-[1.15] text-navy-900 sm:text-4xl">{head}</h1>
              {sub && <p className="mt-2 text-lg leading-snug text-navy-700">{sub}</p>}
              <div className="mt-5 rounded-3xl border-2 border-parchment-200 bg-white p-4 sm:p-5">
                <Kicker icon={<NavIcon.pin size={15} />}>What happened</Kicker>
                <div className="mt-3">
                  <ClaimList claims={card!.claims} sources={e.sources} size="lg" />
                </div>
              </div>
              <p className="mt-3 text-sm text-navy-700/70">
                About {minutes} min · {cards.filter((c) => c.kind === "question").length} question{cards.filter((c) => c.kind === "question").length === 1 ? "" : "s"} · {e.sources.length} source{e.sources.length === 1 ? "" : "s"}
                {onFullBriefing && (
                  <>
                    {" · "}
                    <button className="font-semibold text-ocean-700 underline decoration-dotted underline-offset-4" onClick={onFullBriefing}>
                      Read the full briefing instead
                    </button>
                  </>
                )}
              </p>
            </div>
          )}

          {card!.kind === "read" && (
            <div>
              <Kicker icon={READ_ICON[card!.icon]}>{card!.title}</Kicker>
              <div className="mt-4 rounded-3xl border-2 border-parchment-200 bg-white p-4 sm:p-5">
                <ClaimList claims={card!.claims} sources={e.sources} size="lg" />
              </div>
              {card!.note && <p className="mt-3 text-sm text-navy-700/70">{card!.note}</p>}
            </div>
          )}

          {card!.kind === "term" && (
            <div>
              <Kicker icon={<NavIcon.bulb size={15} />} color="#8a5a00">
                Key idea
              </Kicker>
              <motion.div initial={{ scale: 0.96 }} animate={{ scale: 1 }} className="mt-4 rounded-3xl bg-gradient-to-br from-navy-800 to-navy-700 p-6 text-white shadow-game sm:p-8">
                <p className="font-display text-3xl font-bold leading-tight text-gold-300 sm:text-4xl">{card!.term}</p>
                <p className="mt-3 text-lg leading-relaxed text-white/90">{card!.meaning}</p>
              </motion.div>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-navy-700/70">
                <NavIcon.cards size={15} /> Finish the lesson and this joins your review cards, so you see it again just before you would forget it.
              </p>
            </div>
          )}

          {card!.kind === "exercise" && <ExerciseView key={card!.exercise.id} x={card!.exercise} answered={card!.exercise.id in practice} onResult={(ok) => {
            sound.play(ok ? "correct" : "wrong");
            setPractice((p) => ({ ...p, [card!.kind === "exercise" ? card!.exercise.id : ""]: ok }));
          }} />}

          {card!.kind === "question" &&
            (() => {
              const q = quiz.questions[card!.index];
              const fb = feedback[card!.index] ?? null;
              return (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Kicker icon={<NavIcon.target size={15} />}>{TYPE_LABEL[q.type]}</Kicker>
                    <SkillTag skill={q.skill ?? "recall"} replay={false} />
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold leading-snug text-navy-900 sm:text-2xl">{q.prompt}</h2>
                  {!fb && (
                    <div className="mt-3">
                      <ConfidencePicker value={conf} onChange={setConf} disabled={busy} />
                    </div>
                  )}
                  <QuestionBody q={q} sel={picked[card!.index] ?? null} fb={fb} busy={busy} onChoose={choose} />
                </div>
              );
            })()}

          {card!.kind === "views" && (
            <div>
              <Kicker icon={READ_ICON.views}>How each side sees it</Kicker>
              <p className="mb-3 mt-1 text-sm text-navy-700/80">These are the parties&apos; own positions, attributed to them. Reading them side by side is how analysts separate interests from facts.</p>
              <Perspectives e={e} />
            </div>
          )}
          {card!.kind === "scenarios" && (
            <div>
              <Kicker icon={READ_ICON.next}>Think ahead</Kicker>
              <p className="mb-3 mt-1 text-sm text-navy-700/80">Possible paths, each with a rough likelihood and a sign to watch for. None is certain.</p>
              <Scenarios e={e} />
            </div>
          )}
        </Slide>
      )}
    </FocusShell>
  );
}

function LessonDone({
  e,
  depth,
  result,
  practice,
  sensitive,
  streakGrew,
  streakWas,
  onContinue,
  continueLabel,
  onFullBriefing,
  onDeeper,
  onApply,
}: {
  e: NewsEvent;
  depth: LessonDepth;
  result: BankData;
  practice: Record<string, boolean>;
  sensitive: boolean;
  streakGrew: boolean;
  streakWas: number;
  onContinue: () => void;
  continueLabel: string;
  onFullBriefing?: () => void;
  onDeeper?: (d: LessonDepth) => void;
  onApply?: (chapterId: string) => void;
}) {
  const { player, news } = useGame();
  const desk = DESKS_BY_ID.get(deskOf(e.category))!;
  // not after a tragedy: a game about it would strike the wrong note
  const apply = !onApply || sensitive || e.focus === "us" ? null : chapterFor(player, e.category);
  const terms = (e.briefing.keyTerms ?? []).filter((k) => k.term && k.meaning).slice(0, 4);
  const practiceRight = Object.values(practice).filter(Boolean).length;
  const practiceTotal = Object.keys(practice).length;
  const rec = player.quizRecords[e.quizId];
  const left = rec?.partial ? (rec.answers ?? []).filter((a) => a === null).length : 0;
  const maxLeft = Math.max(0, (news?.maxCoins?.[e.id] ?? 0) - (rec?.coinsAwarded ?? 0));
  const nextDepth: LessonDepth | null = !result.done && depth !== "deep" ? (depth === "quick" ? "standard" : "deep") : null;
  const title = sensitive ? "Briefing complete" : result.total > 0 && result.correct === result.total ? "Lesson complete. Sharp work!" : "Lesson complete";
  return (
    <div className="relative mx-auto max-w-xl pb-6 pt-2 text-center">
      {!sensitive && result.total > 0 && result.correct === result.total && <Confetti count={30} />}
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="mx-auto grid h-20 w-20 place-items-center rounded-3xl text-white shadow-pop" style={{ background: `linear-gradient(160deg, ${desk.glow}, ${desk.color})` }}>
        <NavIcon.check size={40} />
      </motion.div>
      <h2 className="mt-4 font-display text-3xl font-bold text-navy-900">{title}</h2>
      <p className="mt-1 text-navy-700">
        {sensitive ? "Thank you for taking the time to understand this story." : null}
        {!sensitive && result.total > 0 && (
          <>
            You answered <b>{result.correct}</b> of <b>{result.total}</b> correctly
            {practiceTotal > 0 && (
              <>
                {" "}
                and got <b>{practiceRight}</b> of <b>{practiceTotal}</b> practice exercises
              </>
            )}
            .
          </>
        )}
      </p>

      <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-3">
        <div className="rounded-2xl bg-gold-300/30 p-3.5">
          <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold text-navy-900">
            <Coin size={24} />+<AnimatedNumber value={result.coins} />
          </div>
          <div className="text-xs font-semibold text-navy-700">coins</div>
        </div>
        <div className="rounded-2xl bg-ocean-400/15 p-3.5">
          <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold text-navy-900">
            <XpIcon size={24} />+<AnimatedNumber value={result.xp} />
          </div>
          <div className="text-xs font-semibold text-navy-700">
            XP · {desk.short} desk{result.practiceXp > PRACTICE_XP ? " · includes practice" : ""}
          </div>
        </div>
      </div>

      {streakGrew && (
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-[#fff1e0] px-4 py-2 font-display font-semibold text-[#b45309]">
          <NavIcon.flame size={20} /> {player.streak.count}-day streak{streakWas > 0 && player.streak.count > streakWas ? ` (was ${streakWas})` : ""}. Today is done.
        </motion.p>
      )}

      {result.firstCompletion && terms.length > 0 && (
        <div className="mt-5 rounded-3xl border-2 border-parchment-200 bg-white p-4 text-left">
          <Kicker icon={<NavIcon.cards size={15} />}>New in your review cards</Kicker>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {terms.map((k) => (
              <li key={k.term} className="rounded-full bg-navy-900/[0.06] px-3 py-1 text-sm font-semibold text-navy-800">
                {k.term}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-navy-700/80">You will be asked about them tomorrow, then after 2, 4, 8, 16 and 35 days. That spacing is what moves a fact into long-term memory.</p>
        </div>
      )}

      {nextDepth && onDeeper && (
        <button onClick={() => onDeeper(nextDepth)} className="mt-4 flex w-full items-center gap-3 rounded-3xl border-2 border-ocean-400/50 bg-ocean-400/[0.07] p-4 text-left transition hover:border-ocean-500">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ocean-500 text-white">
            <NavIcon.layers size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display font-semibold text-navy-900">Go deeper: {DEPTH_META[nextDepth].name}</span>
            <span className="block text-sm text-navy-700">
              {left} more question{left === 1 ? "" : "s"} on this story{maxLeft > 0 ? `, up to ${maxLeft} more coins` : ""}. Your answers so far are kept.
            </span>
          </span>
          <NavIcon.chevron size={18} className="shrink-0 text-ocean-700" />
        </button>
      )}

      {apply && (
        <button
          onClick={() => onApply?.(apply.chapter.id)}
          data-testid="apply-in-story"
          className="mt-4 flex w-full items-center gap-3 rounded-3xl border-2 border-[#9b6bff]/50 bg-[#9b6bff]/[0.08] p-4 text-left transition hover:border-[#7c4ddb]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#9b6bff] to-[#5a2fc2] text-white">
            <NavIcon.story size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display font-semibold text-navy-900">Apply it: {apply.chapter.title}</span>
            <span className="block text-sm text-navy-700">
              {apply.played ? "Replay this Story Mode crisis with today's story in mind." : "A Story Mode crisis that turns on the same idea."} You play {apply.chapter.role.charAt(0).toLowerCase() + apply.chapter.role.slice(1)}. About {apply.chapter.minutes}.
            </span>
          </span>
          <NavIcon.chevron size={18} className="shrink-0 text-[#5a2fc2]" />
        </button>
      )}

      <div className="mt-6 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        {onFullBriefing && (
          <button className="btn btn-ghost" onClick={onFullBriefing}>
            Read the full briefing
          </button>
        )}
        <button className="btn btn-green text-lg sm:min-w-[11rem]" onClick={onContinue} autoFocus>
          {continueLabel}
        </button>
      </div>
      <p className="mt-4 text-xs text-navy-700/60">
        Sources: {[...new Set(e.sources.map((s) => (s.publication === "Demo" ? "demo scenario (no real source)" : s.publication)))].join(", ")}. {SKILL_REWARDS.recall.label} questions pay {SKILL_REWARDS.recall.coins} coins, {SKILL_REWARDS.inference.label.toLowerCase()} {SKILL_REWARDS.inference.coins} and {SKILL_REWARDS.critical.label.toLowerCase()} {SKILL_REWARDS.critical.coins}.
      </p>
    </div>
  );
}
