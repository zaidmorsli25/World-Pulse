"use client";
// A sample lesson for visitors who have no account yet. It runs entirely in the browser from the
// public news feed: reading cards and practice exercises, no quiz (answers to quizzes are held by
// the server for signed-in players). Nothing is saved, and the end invites the visitor to sign up.
import { useEffect, useMemo, useState } from "react";
import type { Backend } from "@/lib/client/backend";
import { ping } from "@/lib/client/metric";
import { sound } from "@/lib/client/sound";
import { buildExercises, isSensitive, splitHeadline, type Exercise } from "@/lib/learn/newsLesson";
import type { Claim, NewsEvent } from "@/lib/types";
import { ClaimList } from "../briefing/Claims";
import { ExerciseView } from "../lesson/Exercises";
import { ActionBar, FocusShell, Kicker, Slide, type Verdict } from "../lesson/kit";
import { Guide } from "../ui/Guide";
import { CATEGORY_META, CategoryIcon, NavIcon } from "../ui/icons";

type Card = { kind: "headline"; claims: Claim[] } | { kind: "term"; term: string; meaning: string } | { kind: "why"; claims: Claim[] } | { kind: "exercise"; exercise: Exercise };

/** The best story for a first taste: an important one with a map exercise and a key idea, and not a tragedy. */
export function pickSample(events: NewsEvent[]): NewsEvent | null {
  const ok = events.filter((e) => e.briefing.whatHappened.length && buildExercises(e).length >= 2);
  const calm = ok.filter((e) => !isSensitive(e));
  const pool = calm.length ? calm : ok;
  return [...pool].sort((a, b) => b.importance.score - a.importance.score)[0] ?? null;
}

export function sampleCards(e: NewsEvent): Card[] {
  const ex = buildExercises(e);
  const get = (id: string) => ex.find((x) => x.id === id);
  const cards: Card[] = [{ kind: "headline", claims: e.briefing.whatHappened.slice(0, 2) }];
  const push = (x?: Exercise) => x && cards.push({ kind: "exercise", exercise: x });
  push(get("locate"));
  const term = (e.briefing.keyTerms ?? []).find((k) => k.term && k.meaning);
  if (term) cards.push({ kind: "term", term: term.term, meaning: term.meaning });
  if (e.briefing.whyItMatters.length) cards.push({ kind: "why", claims: e.briefing.whyItMatters.slice(0, 1) });
  push(get("term:0"));
  push(get("label"));
  return cards;
}

export function TryLesson({ backend, open, onClose, onSignup }: { backend: Backend; open: boolean; onClose: () => void; onSignup: () => void }) {
  const [event, setEvent] = useState<NewsEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pos, setPos] = useState(0);
  const [practice, setPractice] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open || event) return;
    let alive = true;
    backend
      .news()
      .then((n) => {
        if (!alive) return;
        const e = pickSample(n.events);
        if (e) {
          setEvent(e);
          ping("try_lesson_start");
        }
        else setError("There is no sample lesson right now. Create an account to see today's stories.");
      })
      .catch(() => alive && setError("The sample lesson could not load. Check your connection and try again."));
    return () => {
      alive = false;
    };
  }, [open, backend, event]);

  const cards = useMemo(() => (event ? sampleCards(event) : null), [event]);
  const card = cards?.[pos];
  const total = cards?.length ?? 1;
  const next = () => {
    if (!cards) return;
    if (pos + 1 < cards.length) {
      setPos(pos + 1);
      sound.play("page");
    } else {
      setDone(true);
      ping("try_lesson_done");
    }
  };

  let verdict: Verdict = null;
  let canContinue = true;
  let hint: React.ReactNode = null;
  if (card?.kind === "exercise") {
    const answered = card.exercise.id in practice;
    canContinue = answered;
    if (answered) verdict = { ok: practice[card.exercise.id], title: practice[card.exercise.id] ? undefined : "Here is how it goes", body: card.exercise.why };
    else
      hint = (
        <button className="text-sm font-semibold text-navy-700/70 underline decoration-dotted underline-offset-4 hover:text-navy-900" onClick={next}>
          Skip this one
        </button>
      );
  }
  const right = Object.values(practice).filter(Boolean).length;
  const asked = cards?.filter((c) => c.kind === "exercise").length ?? 0;
  const term = cards?.find((c) => c.kind === "term");
  const meta = event ? CATEGORY_META[event.category] : null;
  const title = event ? splitHeadline(event.title) : null;

  return (
    <FocusShell open={open} label="Sample lesson" progress={done ? 1 : cards ? pos / total : 0} onClose={onClose} right={<span className="rounded-full bg-navy-900/[0.06] px-2.5 py-1 text-xs font-semibold text-navy-700">Sample · about 1 min</span>} footer={done || error || !cards ? null : <ActionBar verdict={verdict} quiet={event ? isSensitive(event) : false} label={pos + 1 < total ? "Continue" : "Finish"} onAction={next} disabled={!canContinue} secondary={hint} />}>
      {error ? (
        <div className="py-16 text-center">
          <p className="text-navy-800">{error}</p>
          <button className="btn btn-primary mt-4" onClick={onSignup}>
            Create an account
          </button>
        </div>
      ) : !cards || !event || !card ? (
        <div className="grid place-items-center py-24 font-display text-navy-700/70">Preparing a sample lesson…</div>
      ) : done ? (
        <div className="mx-auto max-w-lg py-6 text-center" data-testid="try-done">
          <div className="flex justify-center">
            <Guide mood="cheer" size={120} />
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold text-navy-900">That was a WorldPulse lesson</h2>
          <p className="mt-2 text-navy-700">
            {asked ? `You got ${right} of ${asked} right. ` : ""}In about a minute you read a real story from today&apos;s news{term && term.kind === "term" ? `, learned what “${term.term}” means` : ""} and practised reading a claim like an analyst.
          </p>
          <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left text-[15px] text-navy-800">
            {["A daily mission sized to the time you have, from 3 to 20 minutes", "Quizzes, coins, ranks and a streak that grows as you learn", "Review cards that bring ideas back just before you forget them"].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-land-600 text-white">
                  <NavIcon.check size={12} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <button
            className="btn btn-primary mt-6 w-full text-lg"
            onClick={() => {
              ping("try_signup_click");
              onSignup();
            }}
            data-testid="try-signup"
          >
            Create a free account to keep going
          </button>
          <button className="mt-3 text-sm font-semibold text-navy-700/70 underline decoration-dotted underline-offset-4" onClick={onClose}>
            Not now
          </button>
        </div>
      ) : (
        <Slide id={pos}>
          {card.kind === "headline" && meta && title && (
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white" style={{ background: meta.dark }}>
                <CategoryIcon category={event.category} size={14} /> {meta.label}
              </span>
              {event.isDemo && <span className="ml-2 text-xs font-semibold text-navy-700/70">demo scenario, not real news</span>}
              <h1 className="mt-3 font-display text-[1.7rem] font-bold leading-[1.15] text-navy-900 sm:text-4xl">{title.head}</h1>
              {title.sub && <p className="mt-2 text-lg leading-snug text-navy-700">{title.sub}</p>}
              <div className="mt-5 rounded-3xl border-2 border-parchment-200 bg-white p-4 sm:p-5">
                <Kicker icon={<NavIcon.pin size={15} />}>What happened</Kicker>
                <div className="mt-3">
                  <ClaimList claims={card.claims} sources={event.sources} size="lg" />
                </div>
              </div>
              <p className="mt-3 text-sm text-navy-700/70">
                {event.sources.length} source{event.sources.length === 1 ? "" : "s"} · tap a label to see where a statement comes from
              </p>
            </div>
          )}
          {card.kind === "why" && (
            <div>
              <Kicker icon={<NavIcon.bulb size={15} />}>Why it matters</Kicker>
              <div className="mt-4 rounded-3xl border-2 border-parchment-200 bg-white p-4 sm:p-5">
                <ClaimList claims={card.claims} sources={event.sources} size="lg" />
              </div>
            </div>
          )}
          {card.kind === "term" && (
            <div>
              <Kicker icon={<NavIcon.bulb size={15} />} color="#8a5a00">
                Key idea
              </Kicker>
              <div className="mt-4 rounded-3xl bg-gradient-to-br from-navy-800 to-navy-700 p-6 text-white shadow-game sm:p-8">
                <p className="font-display text-3xl font-bold leading-tight text-gold-300 sm:text-4xl">{card.term}</p>
                <p className="mt-3 text-lg leading-relaxed text-white/90">{card.meaning}</p>
              </div>
            </div>
          )}
          {card.kind === "exercise" && (
            <ExerciseView
              key={card.exercise.id}
              x={card.exercise}
              answered={card.exercise.id in practice}
              onResult={(ok) => {
                sound.play(ok ? "correct" : "wrong");
                setPractice((p) => ({ ...p, [card.exercise.id]: ok }));
              }}
            />
          )}
        </Slide>
      )}
    </FocusShell>
  );
}
