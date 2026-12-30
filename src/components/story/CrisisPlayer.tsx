"use client";
import { chapterFor, CONCEPT_LESSON } from "@/lib/game/storyLinks";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CHAPTER_BY_ID } from "@/data/story";
import { CONCEPT_BY_ID, CONCEPT_LEVEL_NAMES, conceptLevel, GOALS, TOOL_BY_ID } from "@/data/story/concepts";
import { meterResult, storyOf, visibleChoices, type StoryOutcome } from "@/lib/game/story";
import { sound } from "@/lib/client/sound";
import type { Chapter, StoryChoice } from "@/lib/story/types";
import { useGame } from "../game/GameProvider";
import { Confetti } from "../ui/bits";
import { Coin, NavIcon, XpIcon } from "../ui/icons";
import { useFocusTrap, useLayer } from "../ui/Modal";
import { mapStateFor, StoryMap } from "./StoryMap";
import { Chamber, Meters, RippleWeb, Ticker } from "./Visuals";

type Stage = "intro" | "warmup" | "round" | "result" | "debrief" | "reflect" | "summary";

export function CrisisPlayer({ chapterId, onClose, onNext }: { chapterId: string | null; onClose: () => void; onNext: (id: string) => void }) {
  const ch = chapterId ? CHAPTER_BY_ID.get(chapterId) ?? null : null;
  useLayer(!!ch, onClose);
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(!!ch, box);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {ch && (
        <motion.div ref={box} tabIndex={-1} key={ch.id} className="fixed inset-0 z-[55] flex flex-col bg-[#07101d] text-white outline-none" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} role="dialog" aria-modal="true" aria-label={ch.title}>
          <Player ch={ch} onClose={onClose} onNext={onNext} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Player({ ch, onClose, onNext }: { ch: Chapter; onClose: () => void; onNext: (id: string) => void }) {
  const g = useGame();
  const story = storyOf(g.player);
  const firstEver = Object.keys(story.chapters).length === 0;
  const [stage, setStage] = useState<Stage>("intro");
  const [round, setRound] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [intel, setIntel] = useState<string | null>(null);
  const [warm, setWarm] = useState<{ picked: string | null; correct: boolean }>({ picked: null, correct: false });
  const [outcome, setOutcome] = useState<StoryOutcome | null>(null);
  const [busy, setBusy] = useState(false);

  const picked: StoryChoice[] = choices.map((id, i) => ch.rounds[i].choices.find((c) => c.id === id)!);
  const meters = useMemo(() => meterResult(ch, choices), [ch, choices]);
  const metersBefore = useMemo(() => meterResult(ch, choices.slice(0, -1)), [ch, choices]);
  const mapState = useMemo(() => mapStateFor(ch.map, picked.map((c) => c.map)), [ch, picked]);
  const headlines = picked.map((c) => c.headline);

  const echoChoice = ch.echo ? story.chapters[ch.echo.chapter]?.last[0] : undefined;
  const echoLine = ch.echo && echoChoice ? ch.echo.byChoice[echoChoice] : null;

  const steps: Stage[] = ["intro", "warmup", "round", "debrief", "reflect"];
  const stepIndex = stage === "result" ? 2 : stage === "summary" ? 5 : steps.indexOf(stage);

  async function submit(reflection: string | null) {
    setBusy(true);
    const r = await g.career({ action: "story", chapterId: ch.id, choices, intel, warmup: warm.correct, reflection });
    setBusy(false);
    if (!r) return;
    setOutcome(r.data as unknown as StoryOutcome);
    sound.play("levelup");
    setStage("summary");
  }

  return (
    <>
      {/* header */}
      <div className="relative flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-[#3b1f5c]/50 via-[#12233d] to-transparent px-3 py-2.5 sm:px-6">
        <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Leave the crisis">
          <NavIcon.close size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[11px] font-bold uppercase tracking-widest text-gold-300">
            Crisis {ch.n} · {ch.role}
          </div>
          <div className="truncate font-display text-lg font-bold leading-tight sm:text-xl">{ch.title}</div>
        </div>
        <div className="hidden items-center gap-1 sm:flex" aria-label="Progress">
          {["Briefing", "Warm-up", "Decisions", "Debrief", "Reflect"].map((l, i) => (
            <span key={l} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${i === stepIndex ? "bg-gold-400 text-navy-900" : i < stepIndex ? "bg-white/15 text-white" : "bg-white/5 text-white/40"}`}>
              {l}
            </span>
          ))}
        </div>
      </div>

      <div className="scroll-thin flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
          <AnimatePresence mode="wait">
            <motion.div key={`${stage}-${round}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              {stage === "intro" && (
                <Intro
                  ch={ch}
                  echoLine={echoLine}
                  onGo={() => {
                    sound.play("whoosh");
                    // First five minutes: the very first crisis drops straight into the decision.
                    setStage(firstEver ? "round" : "warmup");
                  }}
                />
              )}
              {stage === "warmup" && <WarmupStage ch={ch} warm={warm} setWarm={setWarm} onDone={() => setStage("round")} />}
              {stage === "round" && (
                <RoundStage
                  ch={ch}
                  round={round}
                  intel={intel}
                  setIntel={setIntel}
                  prevChoice={choices[round - 1] ?? null}
                  meters={meters}
                  mapState={mapState}
                  headlines={headlines}
                  onDecide={(id) => {
                    sound.play("click");
                    setChoices((c) => [...c.slice(0, round), id]);
                    setStage("result");
                  }}
                />
              )}
              {stage === "result" && picked[round] && (
                <ResultStage
                  ch={ch}
                  choice={picked[round]}
                  meters={meters}
                  before={metersBefore}
                  mapState={mapState}
                  headlines={headlines}
                  last={round === ch.rounds.length - 1}
                  onNext={() => {
                    if (round < ch.rounds.length - 1) {
                      setRound(round + 1);
                      setStage("round");
                    } else setStage("debrief");
                  }}
                />
              )}
              {stage === "debrief" && <DebriefStage ch={ch} picked={picked} meters={meters} onNext={() => setStage("reflect")} />}
              {stage === "reflect" && <ReflectStage ch={ch} busy={busy} onSubmit={submit} />}
              {stage === "summary" && outcome && (
                <SummaryStage
                  ch={ch}
                  outcome={outcome}
                  onClose={onClose}
                  onReplay={() => {
                    setStage("intro");
                    setRound(0);
                    setChoices([]);
                    setIntel(null);
                    setWarm({ picked: null, correct: false });
                    setOutcome(null);
                  }}
                  onNext={onNext}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- stages

function SettingTag({ ch }: { ch: Chapter }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${ch.setting === "fictional" ? "bg-[#c49bff]/15 text-[#dcc2ff] ring-[#c49bff]/30" : "bg-[#4fd1c5]/15 text-[#9ff0e6] ring-[#4fd1c5]/30"}`} title={ch.settingNote}>
      {ch.setting === "fictional" ? "Fictional scenario" : "Real country · simulated decisions"}
    </span>
  );
}

function GoalChips({ ch }: { ch: Chapter }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ch.goals.map((n) => (
        <span key={n} className="rounded-full bg-white/8 px-2 py-0.5 text-[11px] font-semibold text-white/70 ring-1 ring-white/10" title={GOALS[n].text}>
          Goal {n}: {GOALS[n].short}
        </span>
      ))}
    </div>
  );
}

function Intro({ ch, echoLine, onGo }: { ch: Chapter; echoLine: string | null; onGo: () => void }) {
  return (
    <div className="grid items-start grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <StoryMap spec={ch.map} state={mapStateFor(ch.map, [])} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <SettingTag ch={ch} />
          {ch.switchSideOf && <span className="rounded-full bg-gold-400/15 px-2.5 py-1 text-[11px] font-bold text-gold-300 ring-1 ring-gold-400/30"><NavIcon.refresh size={12} className="inline-block align-[-2px]" /> The other side of “{CHAPTER_BY_ID.get(ch.switchSideOf)?.title}”</span>}
          <span className="text-xs font-semibold text-white/55">⏱ {ch.minutes}</span>
        </div>
        <div className="rounded-3xl bg-gradient-to-br from-[#1b2c47] to-[#101b2e] p-5 ring-1 ring-white/10">
          <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">Your role</div>
          <div className="font-display text-2xl font-bold">{ch.role}</div>
          <div className="mt-3 space-y-2 text-[15px] leading-relaxed text-white/85">
            {ch.situation.map((p, i) => (
              <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.35 }}>
                {p}
              </motion.p>
            ))}
          </div>
          {echoLine && (
            <div className="mt-4 rounded-2xl bg-gold-400/10 p-3 text-sm text-gold-200 ring-1 ring-gold-400/25">
              <span className="font-bold">The world remembers: </span>
              {echoLine}
            </div>
          )}
          <p className="mt-3 text-xs text-white/50">{ch.settingNote}</p>
        </div>
        <GoalChips ch={ch} />
        <button onClick={onGo} className="btn btn-primary mt-auto w-full !py-3.5 font-display text-lg">
          Take the chair →
        </button>
      </div>
    </div>
  );
}

function WarmupStage({ ch, warm, setWarm, onDone }: { ch: Chapter; warm: { picked: string | null; correct: boolean }; setWarm: (w: { picked: string | null; correct: boolean }) => void; onDone: () => void }) {
  const [left, setLeft] = useState(60);
  const answered = warm.picked !== null;
  useEffect(() => {
    if (answered) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [answered]);
  useEffect(() => {
    if (left === 0 && !answered) setWarm({ picked: "", correct: false });
  }, [left, answered, setWarm]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <StoryMap
        spec={ch.map}
        state={mapStateFor(ch.map, [])}
        warmup={{
          options: ch.warmup.options,
          picked: warm.picked,
          answer: ch.warmup.answer,
          onPick: (id) => {
            const correct = id === ch.warmup.answer;
            sound.play(correct ? "correct" : "wrong");
            setWarm({ picked: id, correct });
          },
        }}
      />
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white/70">Map warm-up</span>
          <span className={`font-display text-2xl font-bold tabular-nums ${left <= 10 && !answered ? "text-[#ff8a8a]" : "text-gold-300"}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
        </div>
        <p className="text-lg font-semibold leading-snug">{ch.warmup.prompt}</p>
        {answered ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl p-4 ring-1 ${warm.correct ? "bg-[#4ade80]/10 ring-[#4ade80]/30" : "bg-white/5 ring-white/10"}`}>
            <div className="font-display text-lg font-bold">{warm.correct ? "Spot on." : warm.picked !== "" ? "Not quite." : left === 0 ? "Time's up." : "Here is the answer."}</div>
            <p className="mt-1 text-sm leading-relaxed text-white/80">{ch.warmup.explain}</p>
          </motion.div>
        ) : (
          <p className="text-sm text-white/55">Tap a lettered marker on the map. No penalty for a miss.</p>
        )}
        <div className="mt-auto flex gap-2">
          {!answered && (
            <button onClick={() => setWarm({ picked: "", correct: false })} className="btn btn-dark flex-1 !text-white/70">
              Skip
            </button>
          )}
          {answered && (
            <button onClick={onDone} className="btn btn-primary flex-1 !py-3 font-display text-lg">
              Into the situation room →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RoundStage({
  ch,
  round,
  intel,
  setIntel,
  prevChoice,
  meters,
  mapState,
  headlines,
  onDecide,
}: {
  ch: Chapter;
  round: number;
  intel: string | null;
  setIntel: (id: string) => void;
  prevChoice: string | null;
  meters: Record<string, number>;
  mapState: ReturnType<typeof mapStateFor>;
  headlines: string[];
  onDecide: (id: string) => void;
}) {
  const r = ch.rounds[round];
  const [sel, setSel] = useState<string | null>(null);
  const [showData, setShowData] = useState(false);
  const choices = visibleChoices(ch, round, intel);
  const setup = (prevChoice && r.byPrev?.[prevChoice]) || r.setup;
  const backs = (id: string) => ch.rounds[0].choices.find((c) => c.id === id)?.label ?? "";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-3 lg:sticky lg:top-0 lg:self-start">
        <StoryMap spec={ch.map} state={mapState} />
        <Meters meters={ch.meters} values={meters} />
        <Ticker lines={headlines} />
      </div>
      <div className="space-y-4">
        <div className="rounded-3xl bg-gradient-to-br from-[#2a1d45] to-[#141f35] p-4 ring-1 ring-white/10 sm:p-5">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#dcc2ff]">
            {ch.rounds.length > 1 ? `Decision ${round + 1} of ${ch.rounds.length}` : "The decision"}
          </div>
          <p className="mt-1 text-[15px] leading-relaxed text-white/90">{setup}</p>
        </div>

        {round === 0 && (
          <>
            <section aria-label="Advisor memos">
              <h3 className="mb-2 font-display text-base font-semibold text-white/85">Your advisors disagree</h3>
              <div className="grid gap-2 sm:grid-cols-3">
                {ch.advisors.map((a, i) => (
                  <motion.div key={a.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }} className="rounded-2xl bg-[#f3ead7] p-3 text-[#2b2113] shadow-[0_10px_24px_-14px_rgba(0,0,0,.8)]">
                    <div className="flex items-center gap-2">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#2b2113]/10 text-xl">{a.face}</span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold leading-tight">{a.name}</div>
                        <div className="truncate text-[11px] text-[#2b2113]/65">{a.title}</div>
                      </div>
                    </div>
                    <span className="mt-2 inline-block rounded-full bg-[#2b2113]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">{a.persona}</span>
                    <p className="mt-1.5 text-[13px] leading-snug">“{a.says}”</p>
                    <p className="mt-1.5 text-[11px] font-semibold text-[#7a4b00]">Recommends: {backs(a.backs)}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            <section aria-label="Intel">
              <h3 className="mb-1 font-display text-base font-semibold text-white/85">Request 1 intel brief {intel ? "" : <span className="text-xs font-normal text-white/50">(optional; you get only one)</span>}</h3>
              <div className="grid gap-2 sm:grid-cols-3">
                {ch.intel.map((b) => {
                  const open = intel === b.id;
                  const locked = intel !== null && !open;
                  return (
                    <button
                      key={b.id}
                      disabled={intel !== null}
                      onClick={() => {
                        sound.play("page");
                        setIntel(b.id);
                      }}
                      className={`rounded-2xl p-3 text-left ring-1 transition ${open ? "bg-[#12406e] ring-[#7cc4ff]/50 sm:col-span-3" : locked ? "bg-white/[0.03] opacity-40 ring-white/5" : "bg-white/[0.06] ring-white/10 hover:bg-white/10"}`}
                    >
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <NavIcon.layers size={14} className={open ? "text-gold-300" : "opacity-60"} /> {b.title}
                      </div>
                      {open && (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1.5 text-sm leading-relaxed text-white/85">
                          {b.body}
                        </motion.p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section aria-label="Data desk">
              <button onClick={() => setShowData((s) => !s)} className="flex w-full items-center justify-between rounded-2xl bg-white/[0.05] px-3 py-2 text-left text-sm font-semibold ring-1 ring-white/10" aria-expanded={showData}>
                <span><NavIcon.trends size={14} className="inline-block align-[-2px]" /> Data desk: {ch.data.length} numbers</span>
                <span className="text-white/50">{showData ? "Hide" : "Show"}</span>
              </button>
              {showData && (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {ch.data.map((d) => (
                    <div key={d.label} className="rounded-2xl bg-white/[0.05] p-3 ring-1 ring-white/10">
                      <div className="text-[11px] font-semibold text-white/60">{d.label}</div>
                      <div className="font-display text-base font-bold leading-snug">{d.value}</div>
                      <div className={`mt-0.5 text-[10px] ${d.fictional ? "text-[#dcc2ff]" : "text-white/45"}`}>
                        {d.fictional ? "Fictional figure" : `Source: ${d.source}, ${d.year}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <section aria-label="Options">
          <h3 className="mb-2 font-display text-lg font-semibold">{r.question}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {choices.map((c, i) => (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                onClick={() => setSel(c.id)}
                aria-pressed={sel === c.id}
                className={`relative rounded-2xl p-3.5 text-left ring-2 transition ${sel === c.id ? "bg-gold-400/15 ring-gold-400" : "bg-white/[0.06] ring-white/10 hover:bg-white/10"} ${c.needsIntel ? "ring-[#7cc4ff]/60" : ""}`}
              >
                {c.needsIntel && <span className="absolute -top-2 right-3 rounded-full bg-[#7cc4ff] px-2 py-0.5 text-[10px] font-bold text-navy-900">Unlocked by your intel</span>}
                <div className="font-display text-[15px] font-bold leading-snug">{c.label}</div>
                <div className="mt-1.5 text-[13px] leading-snug text-[#9ff0b8]">＋ {c.upside}</div>
                <div className="mt-0.5 text-[13px] leading-snug text-[#ffb0b0]">－ {c.cost}</div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {c.tools.map((t) => (
                    <span key={t} className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/70">
                      {TOOL_BY_ID.get(t)?.icon} {TOOL_BY_ID.get(t)?.name}
                    </span>
                  ))}
                </div>
              </motion.button>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/45">There is no right answer. Every option helps someone and hurts someone.</p>
          <button disabled={!sel} onClick={() => sel && onDecide(sel)} className="btn btn-primary mt-3 w-full !py-3.5 font-display text-lg disabled:opacity-40">
            {sel ? "Make the call" : "Choose an option"}
          </button>
        </section>
      </div>
    </div>
  );
}

function ResultStage({ ch, choice, meters, before, mapState, headlines, last, onNext }: { ch: Chapter; choice: StoryChoice; meters: Record<string, number>; before: Record<string, number>; mapState: ReturnType<typeof mapStateFor>; headlines: string[]; last: boolean; onNext: () => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        {choice.vote ? <Chamber vote={choice.vote} /> : null}
        <StoryMap spec={ch.map} state={mapState} />
        <Ticker lines={[...headlines].reverse()} />
      </div>
      <div className="flex flex-col gap-4">
        <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">Consequences</div>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-display text-2xl font-bold leading-tight">
          “{choice.headline}”
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-[15px] leading-relaxed text-white/85">
          {choice.outcome}
        </motion.p>
        <Meters meters={ch.meters} values={meters} before={before} />
        <button onClick={onNext} className="btn btn-primary mt-auto w-full !py-3.5 font-display text-lg">
          {last ? "Debrief →" : "Weeks pass… →"}
        </button>
      </div>
    </div>
  );
}

function DebriefStage({ ch, picked, meters, onNext }: { ch: Chapter; picked: StoryChoice[]; meters: Record<string, number>; onNext: () => void }) {
  const d = ch.debrief;
  const last = picked[picked.length - 1];
  const intros = ch.concepts.filter((c) => c.kind === "intro").map((c) => CONCEPT_BY_ID.get(c.id)!);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const lenses = [
    { k: "Realism", sub: "power & security", icon: "♜", color: "#ff9f6b", text: d.lenses.realism },
    { k: "Liberalism", sub: "trade & institutions", icon: "⚖", color: "#4fd1c5", text: d.lenses.liberalism },
    { k: "Constructivism", sub: "identity & ideas", icon: "✦", color: "#c49bff", text: d.lenses.constructivism },
  ];
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-[#3a2a07] via-[#2a1f0b] to-[#141f35] p-5 ring-1 ring-gold-400/30">
        <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">Debrief</div>
        <p className="mt-1 text-[16px] leading-relaxed">{d.named}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {intros.map((c) => (
            <div key={c.id} className="max-w-sm rounded-2xl bg-black/25 p-3 ring-1 ring-gold-400/25">
              <div className="font-display text-base font-bold text-gold-200">
                {c.icon} {c.name}
              </div>
              <p className="mt-0.5 text-[13px] leading-snug text-white/80">{c.short}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-3xl bg-white/[0.04] p-4 ring-1 ring-white/10">
          <h3 className="font-display text-lg font-semibold">How your choice rippled</h3>
          <p className="mb-2 text-xs text-white/55">Glowing links are the chain your last decision (“{last.label}”) set off.</p>
          <div className="scroll-thin -mx-1 overflow-x-auto px-1">
            <div className="min-w-[540px]">
              <RippleWeb ripple={d.ripple} lit={d.ripple.lit[last.id] ?? []} />
            </div>
          </div>
        </div>
        <div className="rounded-3xl bg-white/[0.04] p-4 ring-1 ring-white/10">
          <h3 className="font-display text-lg font-semibold">Where you ended up</h3>
          <div className="mt-2">
            <Meters meters={ch.meters} values={meters} />
          </div>
          <ol className="mt-3 space-y-1.5 text-sm text-white/80">
            {picked.map((c, i) => (
              <li key={c.id}>
                <span className="font-semibold text-white">Decision {i + 1}:</span> {c.label}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-white/50">Experts would argue over whether this was the best call. Replay to see where the other paths lead.</p>
        </div>
      </div>

      <div>
        <h3 className="mb-2 font-display text-lg font-semibold">3 lenses on what just happened</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {lenses.map((l, i) => (
            <motion.div key={l.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 * i }} className="rounded-2xl bg-white/[0.05] p-4 ring-1" style={{ boxShadow: `inset 0 3px 0 ${l.color}`, borderColor: l.color }}>
              <div className="font-display text-base font-bold" style={{ color: l.color }}>
                {l.icon} {l.k}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">{l.sub}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-white/85">{l.text}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-2 text-xs text-white/50">Experts disagree about which lens fits best. That disagreement is part of the lesson.</p>
      </div>

      <div className="rounded-3xl bg-[#12406e]/40 p-4 ring-1 ring-[#7cc4ff]/25">
        <div className="text-[11px] font-bold uppercase tracking-widest text-[#a9d6ff]">Seen from another capital · {d.otherSide.capital}</div>
        <p className="mt-1 text-[15px] leading-relaxed">{d.otherSide.view}</p>
      </div>

      <div>
        <h3 className="mb-2 font-display text-lg font-semibold">The real world</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {d.cases.map((c, i) => (
            <button key={c.title} onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))} className="group relative min-h-[190px] text-left [perspective:1000px]" aria-label={`${c.title}: tap to flip`}>
              <motion.div className="relative h-full min-h-[190px] w-full [transform-style:preserve-3d]" animate={{ rotateY: flipped[i] ? 180 : 0 }} transition={{ duration: 0.5 }}>
                <div className="absolute inset-0 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#7a1f2b] to-[#3b0f19] p-4 ring-1 ring-white/15 [backface-visibility:hidden]">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-white/60">Real case · {c.years}</div>
                    <div className="mt-1 font-display text-xl font-bold">{c.title}</div>
                  </div>
                  <div className="text-xs font-semibold text-white/60">Tap to flip for the history and sources ↻</div>
                </div>
                <div className="absolute inset-0 overflow-y-auto rounded-2xl bg-[#f3ead7] p-4 text-[#2b2113] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <p className="text-[13px] leading-snug">{c.summary}</p>
                  <ul className="mt-2 space-y-0.5 text-[11px]">
                    {c.sources.map((s) => (
                      <li key={s.label}>
                        {s.url ? (
                          <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold underline" onClick={(e) => e.stopPropagation()}>
                            {s.label}
                          </a>
                        ) : (
                          <span className="font-semibold">{s.label}</span>
                        )}{" "}
                        ({s.year})
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white/[0.04] p-3 text-sm text-white/70 ring-1 ring-white/10">
        <span className="font-semibold text-white">Where the game simplifies: </span>
        {d.caveat}
      </div>

      <button onClick={onNext} className="btn btn-primary w-full !py-3.5 font-display text-lg">
        One last question →
      </button>
    </div>
  );
}

function ReflectStage({ ch, busy, onSubmit }: { ch: Chapter; busy: boolean; onSubmit: (r: string | null) => void }) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">30-second reflection</div>
      <h2 className="mt-2 font-display text-2xl font-bold leading-snug">{ch.reflection.prompt}</h2>
      <div className="mt-5 grid gap-2">
        {ch.reflection.options.map((o) => (
          <button key={o} disabled={busy} onClick={() => onSubmit(o)} className="rounded-2xl bg-white/[0.07] px-4 py-3 text-left font-semibold ring-1 ring-white/10 transition hover:bg-gold-400/15 hover:ring-gold-400 disabled:opacity-50">
            {o}
          </button>
        ))}
      </div>
      <button disabled={busy} onClick={() => onSubmit(null)} className="mt-3 text-sm text-white/50 underline disabled:opacity-50">
        Skip
      </button>
      {busy && <p className="mt-3 text-sm text-white/60">Filing your decision…</p>}
    </div>
  );
}

/** News categories each crisis speaks to, for the "in the real news now" links. */
const CATEGORY_HINT: Record<string, string[]> = { canal: ["trade"], gas: ["energy"], vote: ["election"], grain: ["humanitarian"], strait: ["security", "conflict"], supplier: ["sanctions"], chips: ["technology"], swing: ["organizations", "diplomacy"], port: ["trade"] };

function SummaryStage({ ch, outcome, onClose, onReplay, onNext }: { ch: Chapter; outcome: StoryOutcome; onClose: () => void; onReplay: () => void; onNext: (id: string) => void }) {
  const g = useGame();
  const story = storyOf(g.player);
  const next = useMemo(() => {
    const ids = [...CHAPTER_BY_ID.values()].filter((c) => !story.chapters[c.id] && c.requires.every((r) => story.chapters[r]));
    return ids[0] ?? null;
  }, [story]);
  return (
    <div className="relative mx-auto max-w-3xl space-y-5 py-2">
      {outcome.first && <Confetti />}
      <div className="text-center">
        <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">{outcome.first ? "Crisis handled" : "Replay filed"}</div>
        <h2 className="font-display text-3xl font-bold">{ch.title}</h2>
        <div className="mt-3 flex items-center justify-center gap-4 font-display text-xl font-bold">
          <span className="flex items-center gap-1.5 text-gold-300">
            <Coin size={24} /> +{outcome.coins}
          </span>
          <span className="flex items-center gap-1.5 text-[#a9d6ff]">
            <XpIcon size={24} /> +{outcome.xp} XP
          </span>
        </div>
        {!outcome.first && !outcome.newPaths.length && !outcome.spotted.length && <p className="mt-1 text-sm text-white/55">No new paths this time. Try a different option to earn more.</p>}
        {!outcome.first && outcome.newPaths.length > 0 && <p className="mt-1 text-sm text-white/70">You explored {outcome.newPaths.length} new path{outcome.newPaths.length > 1 ? "s" : ""}.</p>}
      </div>

      {outcome.clearanceUp && (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl bg-gradient-to-r from-gold-400 to-[#ff8a3d] p-4 text-center text-navy-900 shadow-pop">
          <div className="text-xs font-bold uppercase tracking-widest">Clearance raised</div>
          <div className="font-display text-2xl font-bold">{outcome.clearanceUp}</div>
        </motion.div>
      )}

      {outcome.spotted.length > 0 && (
        <div className="rounded-2xl bg-[#4ade80]/10 p-4 ring-1 ring-[#4ade80]/30">
          <div className="font-display text-lg font-bold text-[#a8f0b5]">Pattern spotted</div>
          <p className="text-sm text-white/85">You asked for exactly the intel that an earlier crisis taught you to look for: {outcome.spotted.map((id) => CONCEPT_BY_ID.get(id)?.name).join(", ")}. That is the idea carrying over to a new place.</p>
        </div>
      )}

      {outcome.concepts.length > 0 && (
        <div className="rounded-3xl bg-white/[0.04] p-4 ring-1 ring-white/10">
          <h3 className="font-display text-lg font-semibold">Concept map</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {outcome.concepts.map((c) => {
              const k = CONCEPT_BY_ID.get(c.id)!;
              const a = conceptLevel(c.from);
              const b = conceptLevel(c.to);
              return (
                <div key={c.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.05] p-2.5">
                  <span className="text-2xl">{k.icon}</span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{k.name}</div>
                    <div className="text-xs text-white/60">{a === b ? CONCEPT_LEVEL_NAMES[b] : `${CONCEPT_LEVEL_NAMES[a]} → `}{a !== b && <span className="font-bold text-gold-300">{CONCEPT_LEVEL_NAMES[b]}</span>}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(() => {
        const intro = ch.concepts.filter((c) => c.kind === "intro");
        const lessons = [...new Map(ch.concepts.flatMap((c) => (CONCEPT_LESSON[c.id] ? [[CONCEPT_LESSON[c.id].id, { ...CONCEPT_LESSON[c.id], concept: CONCEPT_BY_ID.get(c.id)?.name ?? "" }] as const] : []))).values()].slice(0, 3);
        const related = (g.news?.events ?? []).filter((e) => chapterFor(g.player, e.category)?.chapter.id === ch.id || (CATEGORY_HINT[ch.id] ?? []).includes(e.category)).slice(0, 2);
        return (
          <div className="rounded-3xl bg-white/[0.04] p-4 ring-1 ring-white/10" data-testid="story-links">
            <h3 className="font-display text-lg font-semibold">Keep it</h3>
            {outcome.first && intro.length > 0 && (
              <p className="mt-1 flex items-start gap-2 text-sm text-white/80">
                <span className="mt-0.5 text-gold-300">
                  <NavIcon.cards size={16} />
                </span>
                {intro.map((c) => CONCEPT_BY_ID.get(c.id)?.name).join(", ")} {intro.length === 1 ? "has" : "have"} joined your review cards. You will be asked about {intro.length === 1 ? "it" : "them"} tomorrow and again at growing gaps.
              </p>
            )}
            {lessons.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wider text-white/55">The ideas, in depth</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {lessons.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => {
                        onClose();
                        g.openAcademy("courses", l.id);
                      }}
                      className="rounded-2xl bg-white/[0.07] px-3 py-2 text-left text-sm ring-1 ring-white/15 transition hover:bg-white/15"
                    >
                      <span className="block font-semibold text-white">{l.title}</span>
                      <span className="block text-xs text-white/60">Academy lesson on {l.concept.toLowerCase()}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {related.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wider text-white/55">In the real news now</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {related.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        onClose();
                        g.go("map");
                        g.openEvent(e.id);
                      }}
                      className="max-w-full rounded-2xl bg-white/[0.07] px-3 py-2 text-left text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
                    >
                      {e.title}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-white/50">This crisis was a simulation. Those stories are reported events, with their sources.</p>
              </div>
            )}
          </div>
        );
      })()}

      <div className="rounded-3xl bg-[#2a1d45] p-5 text-center ring-1 ring-[#c49bff]/30">
        <div className="text-[11px] font-bold uppercase tracking-widest text-[#dcc2ff]">Next time…</div>
        <p className="mt-1 font-display text-lg leading-snug">{ch.teaser}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {next && next.id !== ch.id ? (
          <button onClick={() => onNext(next.id)} className="btn btn-primary !py-3 font-display sm:col-span-1">
            Next: {next.title} →
          </button>
        ) : (
          <button onClick={onClose} className="btn btn-primary !py-3 font-display">
            Back to the campaign
          </button>
        )}
        <button onClick={onReplay} className="btn btn-dark !py-3 !text-white">
          Replay with other choices
        </button>
        <button onClick={onClose} className="btn btn-dark !py-3 !text-white/70">
          Done for now
        </button>
      </div>
    </div>
  );
}
