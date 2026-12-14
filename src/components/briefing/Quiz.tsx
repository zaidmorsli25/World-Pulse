"use client";
import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import type { AnswerPayload, CompletePayload } from "@/lib/client/backend";
import { sound } from "@/lib/client/sound";
import { levelFromXp } from "@/lib/game/progression";
import type { NewsEvent, PublicQuiz, QuestionSkill } from "@/lib/types";
import { SKILL_REWARDS } from "@/lib/config";
import { useGame } from "../game/GameProvider";
import { AnimatedNumber, Confetti, XPBar } from "../ui/bits";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { QuestionBody, TYPE_LABEL } from "../lesson/QuestionBody";

export const SKILL_STYLE: Record<QuestionSkill, { cls: string; icon: keyof typeof NavIcon }> = {
  recall: { cls: "bg-ocean-400/15 text-ocean-700", icon: "cards" },
  inference: { cls: "bg-[#8e4ec6]/15 text-[#6b2fa3]", icon: "search" },
  critical: { cls: "bg-gold-400/30 text-[#8a5a00]", icon: "scale" },
};

function SkillIcon({ skill }: { skill: QuestionSkill }) {
  const Ico = NavIcon[SKILL_STYLE[skill].icon];
  return <Ico size={13} className="inline-block align-[-2px]" />;
}

export function SkillTag({ skill, replay }: { skill: QuestionSkill; replay: boolean }) {
  const k = SKILL_REWARDS[skill];
  return (
    <span className={`chip inline-flex items-center gap-1 ${SKILL_STYLE[skill].cls}`} title={k.tip}>
      <SkillIcon skill={skill} /> {k.label}
      {!replay && (
        <span className="ml-1 inline-flex items-center gap-0.5 font-bold">
          · <Coin size={13} /> {k.coins}
        </span>
      )}
    </span>
  );
}

export function QuizView({ event, onExit, onDone }: { event: NewsEvent; onExit: () => void; onDone: () => void }) {
  const { backend, apply, toast, player, trends, openBigPicture } = useGame();
  const trend = trends.find((t) => t.status === "active" && t.links.some((l) => l.eventId === event.id));
  const [quiz, setQuiz] = useState<PublicQuiz | null>(null);
  const [replay, setReplay] = useState(false);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>([]);
  const [feedback, setFeedback] = useState<(AnswerPayload | null)[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CompletePayload | null>(null);
  const [xpBefore] = useState(player.xp);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await backend.startQuiz(event.quizId);
        if (!alive) return;
        setQuiz(r.quiz);
        setReplay(r.replay);
        const n = r.quiz.questions.length;
        const pk: (number | null)[] = Array(n).fill(null);
        const fb: (AnswerPayload | null)[] = Array(n).fill(null);
        if (r.resumed) {
          for (let i = 0; i < n; i++) {
            const a = r.resumed[i];
            if (a !== null && a !== undefined) {
              pk[i] = a;
              fb[i] = await backend.answer(event.quizId, i, a);
            }
          }
        }
        if (!alive) return;
        setPicked(pk);
        setFeedback(fb);
        const firstOpen = pk.findIndex((x) => x === null);
        setIdx(firstOpen === -1 ? n - 1 : firstOpen);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
    return () => {
      alive = false;
    };
  }, [backend, event.quizId]);

  const choose = useCallback(
    async (choice: number) => {
      if (!quiz || busy || feedback[idx]) return;
      setBusy(true);
      setPicked((p) => p.map((x, i) => (i === idx ? choice : x)));
      try {
        const r = await backend.answer(quiz.id, idx, choice);
        setFeedback((f) => f.map((x, i) => (i === idx ? r : x)));
        sound.play(r.correct ? "correct" : "wrong");
      } catch (e) {
        toast({ kind: "error", title: (e as Error).message });
        setPicked((p) => p.map((x, i) => (i === idx ? null : x)));
      } finally {
        setBusy(false);
      }
    },
    [quiz, busy, feedback, idx, backend, toast],
  );

  const finish = useCallback(async () => {
    if (!quiz) return;
    setBusy(true);
    try {
      const r = await backend.completeQuiz(quiz.id);
      setResult(r);
      if (r.coins > 0) sound.play("coin");
      setTimeout(() => apply(r), 900);
    } catch (e) {
      toast({ kind: "error", title: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [quiz, backend, apply, toast]);

  // keyboard: 1-5 to answer, Enter for next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!quiz || result) return;
      const q = quiz.questions[idx];
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= q.choices.length && !feedback[idx]) {
        e.preventDefault();
        void choose(n - 1);
      }
      if (e.key === "Enter" && feedback[idx]) {
        e.preventDefault();
        if (idx < quiz.questions.length - 1) setIdx(idx + 1);
        else void finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiz, idx, feedback, result, choose, finish]);

  if (error)
    return (
      <div className="p-8 text-center">
        <p className="text-navy-800">{error}</p>
        <button className="btn btn-ghost mt-4" onClick={onExit}>
          Back to briefing
        </button>
      </div>
    );
  if (!quiz) return <div className="grid flex-1 place-items-center p-10 font-display text-navy-700">Preparing your quiz…</div>;
  if (result) return <QuizResults eventId={event.id} result={result} xpBefore={xpBefore} replay={replay} onDone={onDone} onReview={onExit} skills={quiz.questions.map((x, i) => ({ skill: x.skill ?? "recall", correct: !!feedback[i]?.correct }))} />;

  const q = quiz.questions[idx];
  const fb = feedback[idx];
  const sel = picked[idx];
  const last = idx === quiz.questions.length - 1;

  return (
    <div className="scroll-thin flex-1 overflow-y-auto px-6 py-6 sm:px-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <button className="text-sm font-semibold text-ocean-700 hover:underline" onClick={onExit}>
            ← Re-read briefing
          </button>
          {trend && (
            <button className="text-sm font-semibold text-ocean-700 hover:underline" onClick={() => openBigPicture(trend.id)} title="Opens on top of your quiz. Close it to come straight back here.">
              <NavIcon.link size={14} className="inline-block align-[-2px]" /> The big picture
            </button>
          )}
        </span>
        <div className="flex gap-1.5" aria-label={`Question ${idx + 1} of ${quiz.questions.length}`}>
          {quiz.questions.map((_, i) => (
            <span key={i} className={`h-2.5 w-8 rounded-full ${feedback[i] ? (feedback[i]!.correct ? "bg-land-500" : "bg-[#e5484d]") : i === idx ? "bg-gold-400" : "bg-parchment-200"}`} />
          ))}
        </div>
      </div>
      {replay && <p className="mb-3 rounded-xl bg-ocean-400/10 px-3 py-2 text-sm text-ocean-700">Practice replay: rewards for this quiz were already collected.</p>}

      <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-ocean-700">
            Question {idx + 1} of {quiz.questions.length} · {TYPE_LABEL[q.type]}
          </p>
          <SkillTag skill={q.skill ?? "recall"} replay={replay} />
        </div>
        <h3 className="mt-1 font-display text-xl font-bold text-navy-900 sm:text-2xl">{q.prompt}</h3>

        <QuestionBody q={q} sel={sel} fb={fb} busy={busy} onChoose={choose} />

        {fb && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-2xl p-4 ${fb.correct ? "bg-land-500/15" : "bg-[#fff4e5]"}`} role="status">
            <p className="font-display text-lg font-bold text-navy-900">{fb.correct ? "Correct!" : "Not quite, but now you know."}</p>
            {(q.skill ?? "recall") !== "recall" && <p className="mt-2 text-xs font-bold uppercase tracking-wider text-navy-700/70">How to reason it out</p>}
            <p className="mt-1 text-navy-800">{fb.explanation}</p>
            {fb.context && <p className="mt-2 text-sm text-navy-700/80"><NavIcon.bulb size={14} className="inline-block align-[-2px]" /> {fb.context}</p>}
          </motion.div>
        )}
      </motion.div>

      <div className="mt-6 flex justify-end">
        {fb && (
          <button className="btn btn-primary" onClick={() => (last ? finish() : setIdx(idx + 1))} disabled={busy}>
            {last ? "See results" : "Next question"} →
          </button>
        )}
      </div>
    </div>
  );
}

function QuizResults({ eventId, result, xpBefore, replay, onDone, onReview, skills }: { eventId: string; result: CompletePayload; xpBefore: number; replay: boolean; onDone: () => void; onReview: () => void; skills: { skill: QuestionSkill; correct: boolean }[] }) {
  const bySkill = (["recall", "inference", "critical"] as const).map((k) => ({ k, total: skills.filter((s) => s.skill === k).length, right: skills.filter((s) => s.skill === k && s.correct).length })).filter((x) => x.total > 0);
  const info = levelFromXp(xpBefore + result.xp);
  const stars = result.perfect ? 3 : result.correct / result.total >= 0.6 ? 2 : result.correct > 0 ? 1 : 0;
  const { news, openEvent } = useGame();
  // keep the reading streak going: the most important story you haven't quizzed yet
  const next = [...(news?.events ?? [])].sort((a, b) => b.importance.score - a.importance.score).find((e) => e.id !== eventId && !result.player.quizRecords[e.quizId]);
  return (
    <div className="relative flex-1 overflow-y-auto px-6 py-8 text-center sm:px-8">
      {result.perfect && <Confetti count={40} />}
      <div className="flex justify-center gap-2">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.2 + i * 0.18, type: "spring", stiffness: 300, damping: 12 }} className={i < stars ? "text-[#e0a520] [&_path]:fill-current" : "text-navy-900/15"}>
            <NavIcon.star size={52} />
          </motion.span>
        ))}
      </div>
      <h3 className="mt-3 font-display text-3xl font-bold text-navy-900">{result.perfect ? "Perfect briefing!" : result.correct >= result.total / 2 ? "Well done, analyst!" : "Good effort. Keep learning!"}</h3>
      <p className="mt-1 text-lg text-navy-700">
        You scored <b>{result.correct}</b> out of <b>{result.total}</b>
      </p>

      {bySkill.length > 1 && (
        <div className="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2">
          {bySkill.map((x) => (
            <span key={x.k} className={`chip ${SKILL_STYLE[x.k].cls}`}>
              <SkillIcon skill={x.k} /> {SKILL_REWARDS[x.k].label}: {x.right}/{x.total}
            </span>
          ))}
        </div>
      )}

      <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="rounded-2xl bg-gold-300/30 p-4">
          <div className="flex items-center justify-center gap-1.5 font-display text-3xl font-bold text-navy-900">
            <Coin size={28} />+<AnimatedNumber value={result.coins} />
          </div>
          <div className="text-sm text-navy-700">coins earned</div>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.65 }} className="rounded-2xl bg-ocean-400/15 p-4">
          <div className="flex items-center justify-center gap-1.5 font-display text-3xl font-bold text-navy-900">
            <XpIcon size={28} />+<AnimatedNumber value={result.xp} /> XP
          </div>
          <div className="text-sm text-navy-700">experience</div>
        </motion.div>
      </div>
      {replay && <p className="mt-3 text-sm text-navy-700/80">Practice replays don&apos;t pay out again, but every replay sharpens your knowledge.</p>}

      <div className="mx-auto mt-6 max-w-sm text-left">
        <XPBar xp={result.player.xp} />
        <p className="mt-1 text-xs text-navy-700/80">
          {info.nextRank ? `Next rank: ${info.nextRank.name} at level ${info.nextRank.level}` : "Top rank reached!"}
        </p>
      </div>

      <ReportPrompt eventId={eventId} />

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button className="btn btn-ghost" onClick={onReview}>
          Review briefing
        </button>
        <button className={next ? "btn btn-ghost" : "btn btn-primary"} onClick={onDone} autoFocus={!next}>
          Back to the map
        </button>
        {next && (
          <button className="btn btn-primary" onClick={() => openEvent(next.id)} autoFocus title={next.title}>
            Next briefing →
          </button>
        )}
      </div>
    </div>
  );
}

/** After a quiz: invite the player to write their own analysis of the story for big rewards. */
function ReportPrompt({ eventId }: { eventId: string }) {
  const { player, openReport } = useGame();
  if (player.career?.reports[eventId]) return null;
  return (
    <div className="mx-auto mt-6 max-w-md rounded-3xl bg-gradient-to-br from-navy-800 to-navy-900 p-4 text-left text-white shadow-game ring-2 ring-gold-400/60">
      <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">Analyst assignment</div>
      <div className="mt-0.5 font-display text-lg font-semibold">File a field report on this story</div>
      <p className="mt-1 text-sm text-white/75">Write your own bottom line, pick the evidence, forecast what happens next. Graded instantly: up to 120 coins and 90 XP.</p>
      <button className="btn btn-primary mt-3 w-full" onClick={() => openReport(eventId)}>
        <NavIcon.pencil size={14} className="inline-block align-[-2px]" /> Write field report
      </button>
    </div>
  );
}
