"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COURSE_COMPLETE, LESSON_REWARDS, MAX_EXERCISE_TRIES, careerOf } from "@/lib/game/career";
import { DESKS_BY_ID, type DeskId } from "@/lib/game/desks";
import type { Grade } from "@/lib/learn/grade";
import type { PublicCourse, PublicLesson } from "@/lib/learn/types";
import { sound } from "@/lib/client/sound";
import { useFocusTrap, useLayer } from "../ui/Modal";
import { useGame } from "../game/GameProvider";
import { Confetti } from "../ui/bits";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { Bar, DeskGlyph, GlassCard, GradeSeal } from "./ui";

const LEVEL_STYLE: Record<PublicCourse["level"], string> = { Foundations: "bg-land-400/20 text-[#a8f0b5]", Core: "bg-ocean-400/20 text-[#a9d6ff]", Advanced: "bg-[#c08bff]/20 text-[#dcc2ff]" };

export function CourseCover({ course, done, total }: { course: PublicCourse; done: number; total: number }) {
  const d = DESKS_BY_ID.get(course.desk as DeskId)!;
  const globe = course.cover === "globe";
  return (
    <div className="relative h-32 overflow-hidden rounded-2xl" style={{ background: globe ? "linear-gradient(135deg, #ff9a5a -20%, #b4233a 40%, #2a0f2f 85%, #0b1424 120%)" : `linear-gradient(135deg, ${d.glow} -20%, ${d.color} 45%, #0b1424 120%)` }}>
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={i} cx={160} cy={20} r={14 + i * 14} fill="none" stroke="#fff" strokeWidth="0.6" />
        ))}
      </svg>
      <div className="absolute -bottom-4 -right-2 text-white/90 drop-shadow-[0_6px_14px_rgba(0,0,0,.4)]">
        {globe ? (
          <svg width="112" height="112" viewBox="0 0 32 32" fill="none" stroke="rgba(255,255,255,.9)" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
            <circle cx="16" cy="16" r="12" />
            <path d="M4 16h24M16 4c-4 4-4 20 0 24M16 4c4 4 4 20 0 24" />
            <circle cx="21" cy="11" r="2.2" fill="#ffd76a" stroke="none" />
            <circle cx="10" cy="19" r="1.6" fill="#ff6b6b" stroke="none" />
            <circle cx="19" cy="21" r="1.3" fill="#ff6b6b" stroke="none" />
          </svg>
        ) : (
          <DeskGlyph desk={course.desk} size={104} color="rgba(255,255,255,.9)" />
        )}
      </div>
      <div className="absolute left-3 top-3 flex gap-1.5">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide backdrop-blur ${LEVEL_STYLE[course.level]}`}>{course.level}</span>
        <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">{d.short}</span>
      </div>
      {done === total && (
        <span className="absolute bottom-3 left-3 rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold text-navy-900 shadow"><NavIcon.academy size={10} className="inline-block align-[-2px]" /> Certified</span>
      )}
    </div>
  );
}

export function CoursesTab() {
  const g = useGame();
  const { courses, loadCourses, player } = g;
  const [open, setOpen] = useState<string | null>(null);
  useEffect(loadCourses, [loadCourses]);
  const c = careerOf(player);
  if (!courses) return <div className="grid h-40 place-items-center text-white/60">Loading the Academy...</div>;
  const course = courses.find((x) => x.id === open);
  if (course) return <CourseView course={course} onBack={() => setOpen(null)} />;
  const totalLessons = courses.reduce((n, x) => n + x.lessons.length, 0);
  const doneLessons = courses.reduce((n, x) => n + x.lessons.filter((l) => c.lessons[l.id]).length, 0);
  // suggest the next lesson: specialisation first, then any started course
  const next = (() => {
    const order = [...courses].sort((a, b) => (a.desk === c.major?.desk ? -1 : 0) - (b.desk === c.major?.desk ? -1 : 0));
    for (const x of order) {
      const l = x.lessons.find((y) => !c.lessons[y.id]);
      if (l && x.lessons.some((y) => c.lessons[y.id])) return { course: x, lesson: l };
    }
    for (const x of order) {
      const l = x.lessons.find((y) => !c.lessons[y.id]);
      if (l) return { course: x, lesson: l };
    }
    return null;
  })();
  return (
    <div className="space-y-5">
      <GlassCard className="flex flex-wrap items-center gap-4 p-4" glow="#4da3e0">
        <div className="min-w-[min(100%,16rem)] flex-1">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">Curriculum progress</div>
          <div className="font-display text-xl font-bold">
            {doneLessons} of {totalLessons} lessons · {Object.keys(c.certs).length} of {courses.length} certificates
          </div>
          <Bar value={doneLessons / totalLessons} color="linear-gradient(90deg,#4da3e0,#57d3c9,#8cf0b0)" className="mt-2 max-w-md" />
        </div>
        {next && (
          <button className="btn btn-primary" onClick={() => g.openLesson(next.lesson.id)}>
            ▶ Continue: {next.lesson.title}
          </button>
        )}
      </GlassCard>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((x) => {
          const done = x.lessons.filter((l) => c.lessons[l.id]).length;
          return (
            <motion.button key={x.id} whileHover={{ y: -3 }} onClick={() => setOpen(x.id)} className="group rounded-3xl bg-white/[0.05] p-2 text-left ring-1 ring-white/10 transition hover:bg-white/[0.09] hover:ring-white/25">
              <CourseCover course={x} done={done} total={x.lessons.length} />
              <div className="px-2 pb-2 pt-3">
                <div className="font-display text-lg font-semibold leading-tight">{x.title}</div>
                <p className="mt-1 line-clamp-2 text-xs text-white/60">{x.tagline}</p>
                <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-white/60">
                  <span>{x.lessons.length} lessons</span>
                  <span>·</span>
                  <span>{x.lessons.reduce((n, l) => n + l.minutes, 0)} min</span>
                  <span className="ml-auto">
                    {done}/{x.lessons.length}
                  </span>
                </div>
                <Bar value={done / x.lessons.length} color={DESKS_BY_ID.get(x.desk as DeskId)!.color} className="mt-1.5" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function CourseView({ course, onBack }: { course: PublicCourse; onBack: () => void }) {
  const g = useGame();
  const c = careerOf(g.player);
  const d = DESKS_BY_ID.get(course.desk as DeskId)!;
  const done = course.lessons.filter((l) => c.lessons[l.id]).length;
  useLayer(true, onBack); // Back returns to the list of courses
  return (
    <div className="space-y-4">
      <button className="text-sm font-semibold text-white/70 hover:text-white" onClick={onBack}>
        ← All courses
      </button>
      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        <div>
          <CourseCover course={course} done={done} total={course.lessons.length} />
          <h2 className="mt-3 font-display text-2xl font-bold">{course.title}</h2>
          <p className="mt-1 text-sm text-white/70">{course.tagline}</p>
          <div className="mt-3 rounded-2xl bg-white/5 p-3 text-xs text-white/70 ring-1 ring-white/10">
            <div className="font-bold text-white">Certificate reward</div>
            Finish every lesson for <b className="text-gold-300">{COURSE_COMPLETE.coins} coins</b>, <b className="text-[#8cf0b0]">{COURSE_COMPLETE.xp} XP</b> and a framed certificate for your office. Each lesson also adds its key terms to your intel cards.
          </div>
        </div>
        <ol className="space-y-2">
          {course.lessons.map((l, i) => {
            const rec = c.lessons[l.id];
            const locked = i > 0 && !l.timely && !c.lessons[course.lessons[i - 1].id];
            return (
              <li key={l.id}>
                <button disabled={locked} onClick={() => g.openLesson(l.id)} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left ring-1 transition ${locked ? "bg-white/[0.02] opacity-50 ring-white/5" : "bg-white/[0.05] ring-white/10 hover:bg-white/10"}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display font-bold" style={{ background: rec ? d.color : "rgba(255,255,255,.08)" }}>
                    {rec ? "✓" : locked ? <NavIcon.lock size={16} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {l.title}
                      {l.timely && !rec && <span className="ml-2 inline-block rounded-full bg-gold-300/20 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-gold-300">In the news</span>}
                    </span>
                    <span className="block text-xs text-white/55">
                      {l.minutes} min read · {l.questions.length} questions{l.exercise ? " · written exercise" : ""}
                    </span>
                  </span>
                  {rec && (
                    <span className="text-right text-xs">
                      <span className="block font-bold text-white">
                        {rec.correct}/{rec.total}
                      </span>
                      {rec.exercise !== undefined && <span className="block text-white/55">essay {rec.exercise}</span>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Lesson player (full screen)

type Stage = "read" | "quiz" | "result" | "exercise";

export function LessonPlayer() {
  const g = useGame();
  const { lessonId, openLesson, courses } = g;
  const found = useMemo(() => {
    for (const c of courses ?? []) {
      const i = c.lessons.findIndex((l) => l.id === lessonId);
      if (i >= 0) return { course: c, lesson: c.lessons[i], next: c.lessons[i + 1] ?? null };
    }
    return null;
  }, [courses, lessonId]);
  useEffect(() => {
    if (lessonId && !courses) g.loadCourses();
  }, [lessonId, courses, g]);
  useLayer(!!found, () => openLesson(null));
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(!!found, box);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {found && (
        <motion.div ref={box} tabIndex={-1} key={found.lesson.id} className="fixed inset-0 z-[70] flex flex-col bg-[#08111f] text-white outline-none" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} role="dialog" aria-modal="true" aria-label={found.lesson.title}>
          <Player course={found.course} lesson={found.lesson} next={found.next} onClose={() => openLesson(null)} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Player({ course, lesson, next, onClose }: { course: PublicCourse; lesson: PublicLesson; next: PublicLesson | null; onClose: () => void }) {
  const g = useGame();
  const d = DESKS_BY_ID.get(course.desk as DeskId)!;
  const [stage, setStage] = useState<Stage>("read");
  const [result, setResult] = useState<{ correct: number; total: number; coins: number; xp: number; first: boolean; courseDone: boolean } | null>(null);
  const rec = careerOf(g.player).lessons[lesson.id];
  return (
    <>
      <div className="relative flex items-center gap-3 border-b border-white/10 px-4 py-3 sm:px-6" style={{ background: `linear-gradient(90deg, ${d.color}33, transparent 60%)` }}>
        <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close lesson">
          <NavIcon.close size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[11px] font-bold uppercase tracking-widest text-white/55">{course.title}</div>
          <div className="truncate font-display font-semibold">{lesson.title}</div>
        </div>
        <div className="hidden gap-1 sm:flex">
          {(["read", "quiz", "result", "exercise"] as Stage[]).filter((s) => s !== "exercise" || lesson.exercise).map((s, i) => (
            <span key={s} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${stage === s ? "bg-white text-navy-900" : "bg-white/10 text-white/60"}`}>
              {i + 1}. {s === "read" ? "Read" : s === "quiz" ? "Check" : s === "result" ? "Results" : "Write"}
            </span>
          ))}
        </div>
      </div>
      <div className="scroll-thin flex-1 overflow-y-auto" style={{ scrollbarColor: "rgba(255,255,255,.2) transparent" }}>
        {stage === "read" && <Reader course={course} lesson={lesson} onQuiz={() => setStage("quiz")} done={!!rec} />}
        {stage === "quiz" && (
          <LessonQuiz
            lesson={lesson}
            color={d.color}
            onDone={(r) => {
              setResult(r);
              setStage("result");
            }}
          />
        )}
        {stage === "result" && result && (
          <LessonResult
            result={result}
            lesson={lesson}
            next={next}
            onExercise={() => setStage("exercise")}
            onNext={() => next && g.openLesson(next.id)}
            onRetry={() => setStage("read")}
            onClose={onClose}
          />
        )}
        {stage === "exercise" && lesson.exercise && <ExerciseView lesson={lesson} onClose={onClose} onNext={next ? () => g.openLesson(next.id) : null} />}
      </div>
    </>
  );
}

function Reader({ course, lesson, onQuiz, done }: { course: PublicCourse; lesson: PublicLesson; onQuiz: () => void; done: boolean }) {
  const d = DESKS_BY_ID.get(course.desk as DeskId)!;
  return (
    <article className="mx-auto max-w-3xl px-5 pb-16 pt-8 sm:px-8">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: d.glow }}>
        <DeskGlyph desk={course.desk} size={16} /> {d.name} · {lesson.minutes} min
      </div>
      <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{lesson.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-white/80">{lesson.hook}</p>
      {lesson.sections.map((s, i) => (
        <section key={i} className="mt-8">
          <h2 className="font-display text-xl font-semibold" style={{ color: d.glow }}>
            {s.heading}
          </h2>
          {s.paras.map((p, j) => (
            <p key={j} className="mt-3 text-[15.5px] leading-[1.75] text-white/85">
              {p}
            </p>
          ))}
          {s.bullets && (
            <ul className="mt-3 space-y-1.5">
              {s.bullets.map((b, j) => (
                <li key={j} className="flex gap-2.5 text-[15px] leading-relaxed text-white/85">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: d.glow }} />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {lesson.caseStudy && (
        <aside className="mt-10 overflow-hidden rounded-3xl ring-1 ring-white/15" style={{ background: `linear-gradient(135deg, ${d.color}30, rgba(255,255,255,.03))` }}>
          <div className="border-b border-white/10 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">Case study</div>
          <div className="px-5 py-4">
            <h3 className="font-display text-lg font-semibold">{lesson.caseStudy.title}</h3>
            {lesson.caseStudy.paras.map((p, j) => (
              <p key={j} className="mt-2 text-[15px] leading-relaxed text-white/85">
                {p}
              </p>
            ))}
          </div>
        </aside>
      )}
      <h2 className="mt-10 font-display text-xl font-semibold">Key terms</h2>
      <p className="text-xs text-white/55">These become intel cards when you finish the lesson.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {lesson.keyTerms.map((k) => (
          <div key={k.term} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
            <div className="font-display font-semibold" style={{ color: d.glow }}>
              {k.term}
            </div>
            <div className="mt-1 text-sm text-white/80">{k.meaning}</div>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-3xl bg-gold-400/10 p-5 ring-1 ring-gold-400/30">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">Remember</div>
        <ol className="mt-2 space-y-1.5">
          {lesson.takeaways.map((t, i) => (
            <li key={i} className="flex gap-2 text-[15px]">
              <b className="text-gold-300">{i + 1}.</b> {t}
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
        <div>
          <div className="font-display text-lg font-semibold">Knowledge check</div>
          <div className="text-sm text-white/65">
            {lesson.questions.length} questions{done ? " · practice mode (already completed)" : ` · up to ${lesson.questions.reduce((n, q) => n + LESSON_REWARDS[q.skill].coins, 0) + 25} coins`}
          </div>
        </div>
        <button className="btn btn-primary" onClick={onQuiz}>
          Start the check →
        </button>
      </div>
    </article>
  );
}

const SKILL_LABEL = { recall: "Recall", inference: "Inference", critical: "Critical thinking" } as const;

function LessonQuiz({ lesson, color, onDone }: { lesson: PublicLesson; color: string; onDone: (r: { correct: number; total: number; coins: number; xp: number; first: boolean; courseDone: boolean }) => void }) {
  const g = useGame();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>(lesson.questions.map(() => null));
  const [fb, setFb] = useState<({ correct: boolean; answer: number; why: string } | null)[]>(lesson.questions.map(() => null));
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      const r = await g.career({ action: "lesson_start", lessonId: lesson.id });
      if (!alive || !r) return;
      const resumed = (r.data.resumed as (number | null)[] | null) ?? null;
      if (resumed) {
        const pk = [...picked];
        const f = [...fb];
        for (let i = 0; i < resumed.length; i++) {
          if (resumed[i] === null || resumed[i] === undefined) continue;
          const a = await g.backend.career({ action: "lesson_answer", lessonId: lesson.id, index: i, choice: resumed[i]! });
          pk[i] = resumed[i];
          f[i] = a.data as { correct: boolean; answer: number; why: string };
        }
        if (!alive) return;
        setPicked(pk);
        setFb(f);
        const open = pk.findIndex((x) => x === null);
        setIdx(open === -1 ? pk.length - 1 : open);
      }
      setReady(true);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);
  const q = lesson.questions[idx];
  const choose = async (i: number) => {
    if (busy || fb[idx]) return;
    setBusy(true);
    setPicked((p) => p.map((x, j) => (j === idx ? i : x)));
    const r = await g.career({ action: "lesson_answer", lessonId: lesson.id, index: idx, choice: i });
    if (r) {
      const f = r.data as { correct: boolean; answer: number; why: string };
      setFb((x) => x.map((y, j) => (j === idx ? f : y)));
      sound.play(f.correct ? "correct" : "wrong");
    } else setPicked((p) => p.map((x, j) => (j === idx ? null : x)));
    setBusy(false);
  };
  const finish = async () => {
    setBusy(true);
    const r = await g.career({ action: "lesson_complete", lessonId: lesson.id });
    setBusy(false);
    if (r) {
      const d = r.data as { correct: number; total: number; coins: number; xp: number; first: boolean; courseDone: boolean };
      if (d.coins) sound.play("coin");
      onDone(d);
    }
  };
  if (!ready) return <div className="grid h-64 place-items-center text-white/60">Preparing your check...</div>;
  const f = fb[idx];
  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <div className="flex items-center gap-2">
        {lesson.questions.map((_, i) => (
          <span key={i} className="h-2 flex-1 rounded-full" style={{ background: fb[i] ? (fb[i]!.correct ? "#73b25f" : "#e5484d") : i === idx ? color : "rgba(255,255,255,.12)" }} />
        ))}
      </div>
      <div className="mt-6 text-xs font-bold uppercase tracking-widest text-white/55">
        Question {idx + 1} of {lesson.questions.length} · {SKILL_LABEL[q.skill]}
      </div>
      <h2 className="mt-2 font-display text-2xl font-semibold leading-snug">{q.prompt}</h2>
      <div className="mt-5 space-y-2.5">
        {q.choices.map((c, i) => {
          const isPicked = picked[idx] === i;
          const isAnswer = f && f.answer === i;
          const cls = f ? (isAnswer ? "bg-land-500/25 ring-2 ring-land-400" : isPicked ? "bg-[#e5484d]/20 ring-2 ring-[#e5484d]" : "bg-white/[0.03] ring-white/10 opacity-60") : "bg-white/[0.06] ring-white/15 hover:bg-white/10 hover:ring-white/30";
          return (
            <button key={i} disabled={!!f || busy} onClick={() => choose(i)} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left ring-1 transition ${cls}`}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 font-display font-bold">{"ABCDE"[i]}</span>
              <span className="text-[15px]">{c}</span>
              {f && isAnswer && <span className="ml-auto font-bold text-land-300">✓</span>}
              {f && isPicked && !isAnswer && <span className="ml-auto font-bold text-[#ff8a8d]">✗ Your answer</span>}
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {f && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-5 rounded-2xl p-4 ring-1 ${f.correct ? "bg-land-500/15 ring-land-400/40" : "bg-[#e5484d]/10 ring-[#e5484d]/40"}`}>
            <div className="font-display font-semibold">{f.correct ? "Correct" : "Not quite"}</div>
            <p className="mt-1 text-sm text-white/85">{f.why}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-6 flex justify-between">
        <button className="text-sm font-semibold text-white/60 disabled:opacity-30" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
          ← Back
        </button>
        {f &&
          (idx < lesson.questions.length - 1 ? (
            <button className="btn btn-blue" onClick={() => setIdx(idx + 1)}>
              Next →
            </button>
          ) : (
            <button className="btn btn-primary" disabled={busy || fb.some((x) => !x)} onClick={finish}>
              Finish lesson
            </button>
          ))}
      </div>
    </div>
  );
}

function LessonResult({ result, lesson, next, onExercise, onNext, onRetry, onClose }: { result: { correct: number; total: number; coins: number; xp: number; first: boolean; courseDone: boolean }; lesson: PublicLesson; next: PublicLesson | null; onExercise: () => void; onNext: () => void; onRetry: () => void; onClose: () => void }) {
  const g = useGame();
  const rec = careerOf(g.player).lessons[lesson.id];
  const exDone = (rec?.exercise ?? 0) >= 50;
  const pct = result.correct / result.total;
  return (
    <div className="relative mx-auto max-w-xl px-5 py-10 text-center">
      {pct === 1 && <Confetti count={40} />}
      <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }} className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-gold-300 to-gold-500 font-display text-4xl font-bold text-navy-900 shadow-[0_0_60px_-10px_#f7c552]">
        {result.correct}/{result.total}
      </motion.div>
      <h2 className="mt-4 font-display text-3xl font-bold">{pct === 1 ? "Perfect!" : pct >= 0.6 ? "Lesson complete" : "Lesson complete, worth a reread"}</h2>
      {result.first ? (
        <div className="mt-3 flex items-center justify-center gap-5 font-display text-xl font-bold">
          <span className="flex items-center gap-1.5 text-gold-300">
            <Coin size={22} /> +{result.coins}
          </span>
          <span className="flex items-center gap-1.5 text-[#8cf0b0]">
            <XpIcon size={20} /> +{result.xp}
          </span>
        </div>
      ) : (
        <p className="mt-2 text-sm text-white/60">Practice run. Rewards are paid on the first completion only.</p>
      )}
      {result.first && <p className="mt-2 text-sm text-white/65">{lesson.keyTerms.length} new intel cards added to your deck.</p>}
      {result.courseDone && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mx-auto mt-5 max-w-sm rounded-3xl bg-gradient-to-b from-[#fff5d6] to-[#f2dfa8] p-5 text-navy-900 shadow-[0_20px_60px_-20px_#f7c552]">
          <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#8a5a00]">Certificate earned</div>
          <div className="mt-1 font-display text-xl font-bold">Course complete</div>
          <div className="text-sm">+{COURSE_COMPLETE.coins} coins and +{COURSE_COMPLETE.xp} XP included above. It now hangs in your profile.</div>
        </motion.div>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        {lesson.exercise && !exDone && (rec?.exerciseTries ?? 0) < MAX_EXERCISE_TRIES && (
          <button className="btn btn-primary" onClick={onExercise}>
            <NavIcon.pencil size={14} className="inline-block align-[-2px]" /> Written exercise (bonus)
          </button>
        )}
        {next && (
          <button className="btn btn-blue" onClick={onNext}>
            Next lesson →
          </button>
        )}
        {pct < 0.6 && (
          <button className="btn btn-ghost" onClick={onRetry}>
            Reread the lesson
          </button>
        )}
        <button className="btn btn-dark" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}

const stemHit = (t: string, stem: string) => new RegExp(`(^|[^a-z])${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(t);

function ExerciseView({ lesson, onClose, onNext }: { lesson: PublicLesson; onClose: () => void; onNext: (() => void) | null }) {
  const g = useGame();
  const ex = lesson.exercise!;
  const key = `wp-ex-draft-${lesson.id}`;
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  });
  const [busy, setBusy] = useState(false);
  const [grade, setGrade] = useState<{ grade: Grade; coins: number; xp: number } | null>(null);
  const rec = careerOf(g.player).lessons[lesson.id];
  const tries = rec?.exerciseTries ?? 0;
  useEffect(() => {
    try {
      localStorage.setItem(key, text);
    } catch {
      /* ignore */
    }
  }, [key, text]);
  const words = (text.match(/[A-Za-zÀ-ÿ0-9'’-]+/g) ?? []).length;
  const submit = async () => {
    setBusy(true);
    const r = await g.career({ action: "exercise", lessonId: lesson.id, text });
    setBusy(false);
    if (r) {
      const d = r.data as { grade: Grade; coins: number; xp: number };
      setGrade(d);
      sound.play(d.grade.score >= 50 ? "achievement" : "wrong");
      if (d.grade.score >= 50) {
        try {
          localStorage.removeItem(key);
        } catch {
          /* ignore */
        }
      }
    }
  };
  if (grade) {
    const passed = grade.grade.score >= 50;
    return (
      <div className="mx-auto max-w-2xl px-5 py-8">
        <div className="flex items-center gap-5">
          <GradeSeal letter={grade.grade.letter} score={grade.grade.score} />
          <div>
            <h2 className="font-display text-2xl font-bold">{passed ? "Exercise passed" : "Not passed yet"}</h2>
            <div className="mt-1 flex gap-4 font-display font-bold">
              {grade.coins > 0 && (
                <span className="flex items-center gap-1 text-gold-300">
                  <Coin size={18} /> +{grade.coins}
                </span>
              )}
              {grade.xp > 0 && (
                <span className="flex items-center gap-1 text-[#8cf0b0]">
                  <XpIcon size={16} /> +{grade.xp}
                </span>
              )}
            </div>
            {!passed && <p className="text-sm text-white/65">Score 50 or more to pass. {MAX_EXERCISE_TRIES - tries === 1 ? "1 attempt left." : `${MAX_EXERCISE_TRIES - tries} attempts left.`}</p>}
          </div>
        </div>
        <RubricList grade={grade.grade} />
        <div className="mt-6 flex flex-wrap gap-2">
          {!passed && tries < MAX_EXERCISE_TRIES && (
            <button className="btn btn-primary" onClick={() => setGrade(null)}>
              Revise and resubmit
            </button>
          )}
          {onNext && (
            <button className="btn btn-blue" onClick={onNext}>
              Next lesson →
            </button>
          )}
          <button className="btn btn-dark" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <div className="text-xs font-bold uppercase tracking-widest text-gold-300">Written exercise · graded instantly</div>
      <h2 className="mt-2 font-display text-2xl font-semibold leading-snug">{ex.prompt}</h2>
      <p className="mt-2 text-sm text-white/60">
        At least {ex.minWords} words. Use the ideas from the lesson in your own words, explain causes, and weigh a counterpoint. Attempt {tries + 1} of {MAX_EXERCISE_TRIES}.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {ex.concepts.map((c) => {
          const hit = c.stems.some((s) => stemHit(text, s));
          return (
            <span key={c.label} className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${hit ? "bg-land-500/20 text-[#a8f0b5] ring-land-400/50" : "bg-white/5 text-white/60 ring-white/15"}`}>
              {hit ? "✓ " : ""}
              {c.label}
            </span>
          );
        })}
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 2500))} rows={10} className="mt-3 w-full rounded-2xl bg-white/[0.06] p-4 text-[15px] leading-relaxed text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus:ring-gold-400" placeholder="Write your answer here..." />
      <div className="mt-2 flex items-center justify-between text-xs text-white/55">
        <span className={words >= ex.minWords ? "text-[#a8f0b5]" : ""}>
          {words} / {ex.minWords}+ words
        </span>
        <span>Drafts save on this device</span>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn btn-dark" onClick={onClose}>
          Later
        </button>
        <button className="btn btn-primary" disabled={busy || words < 5} onClick={submit}>
          Submit for grading
        </button>
      </div>
    </div>
  );
}

export function RubricList({ grade }: { grade: Grade }) {
  return (
    <div className="mt-5 space-y-2">
      {grade.flags.map((f) => (
        <div key={f} className="rounded-2xl bg-[#e5484d]/15 px-4 py-2.5 text-sm text-[#ffc9c9] ring-1 ring-[#e5484d]/40">
          <NavIcon.info size={12} className="inline-block align-[-2px]" /> {f}
        </div>
      ))}
      {grade.lines.map((l) => {
        const full = l.points >= l.max - 0.01;
        return (
          <div key={l.id} className="rounded-2xl bg-white/[0.05] px-4 py-2.5 ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">{l.label}</span>
              <span className={`font-display text-sm font-bold ${full ? "text-[#8cf0b0]" : l.points > 0 ? "text-gold-300" : "text-[#ff9b9b]"}`}>
                {Math.round(l.points)}/{Math.round(l.max)}
              </span>
            </div>
            <Bar value={l.max ? l.points / l.max : 0} color={full ? "#73b25f" : l.points > 0 ? "#f7c552" : "#e5484d"} className="mt-1.5 !h-1.5" />
            <div className="mt-1 text-xs text-white/65">{l.tip}</div>
          </div>
        );
      })}
    </div>
  );
}
