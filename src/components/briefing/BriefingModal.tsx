"use client";
import { useMemo, useState } from "react";
import { FIGURES_BY_ID } from "@/data/figures";
import { IMPORTANCE_WEIGHTS, REWARDS } from "@/lib/config";
import { COUNTRY_BY_ID } from "@/lib/client/world";
import type { NewsEvent } from "@/lib/types";
import { CLAIM_KIND, ClaimList } from "./Claims";
import { buildLesson, isSensitive, lessonMinutes, splitHeadline, updatedSinceStudied } from "@/lib/learn/newsLesson";
import { LESSON_DEPTHS, type LessonDepth } from "@/lib/types";
import { useGame } from "../game/GameProvider";
import { DEPTH_META } from "../lesson/LessonPlayer";
import { TIER_LABEL } from "../map/Markers";
import { fmtDate, timeAgo } from "../ui/bits";
import { CATEGORY_META, CategoryIcon, Coin, NavIcon, XpIcon } from "../ui/icons";
import { Modal } from "../ui/Modal";
import { EventTrends } from "../trends/TrendPanels";
import { QuizView } from "./Quiz";
import { ConnectionMap, KeyIdeas, Perspectives, Scenarios, StoryTimeline } from "./Visuals";

export { CLAIM_KIND };

function Section({ title, icon, children }: { title: string; icon: keyof typeof NavIcon; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="mb-2.5 flex items-center gap-2 font-display text-lg font-bold text-navy-900">
        {(() => {
          const Ico = NavIcon[icon];
          return <Ico size={20} className="text-ocean-600" />;
        })()}
        {title}
      </h3>
      {children}
    </section>
  );
}

export function BriefingModal() {
  const { openEventId, openEvent, eventsById } = useGame();
  const e = openEventId ? eventsById.get(openEventId) : undefined;
  return (
    <Modal open={!!e} onClose={() => openEvent(null)} label={e ? `Briefing: ${e.title}` : "Briefing"} wide>
      {e && <BriefingBody key={e.id} e={e} />}
    </Modal>
  );
}

function BriefingBody({ e }: { e: NewsEvent }) {
  const { player, news, openFigure, flyToCountry, openCountry, openEvent, startNewsLesson } = useGame();
  const record = player.quizRecords[e.quizId];
  const finished = !!record && !record.partial;
  // a finished story opens on the full briefing; a new or partly read one on the choice of lesson
  const [mode, setMode] = useState<"cover" | "read" | "quiz">(finished ? "read" : "cover");
  const [showWhy, setShowWhy] = useState(false);
  const meta = CATEGORY_META[e.category];
  const maxCoins = news?.maxCoins?.[e.id] ?? 5 * REWARDS.coinsPerCorrect + REWARDS.perfectBonusCoins;
  const { head, sub } = splitHeadline(e.title);
  const developing = !e.isDemo && Date.now() - Date.parse(e.eventDate) < 18 * 3600_000;

  return (
    <>
      <header className="relative shrink-0 px-5 pb-5 pt-6 text-white sm:px-8" style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.dark})` }}>
        <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #fff 0, transparent 40%)" }} />
        <div className="relative flex items-start gap-4 pr-10">
          <div className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-white/80 bg-white/15 shadow-pop sm:grid">
            <CategoryIcon category={e.category} size={32} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5">
                <span className="sm:hidden">
                  <CategoryIcon category={e.category} size={15} />
                </span>
                {meta.label}
              </span>
              <span className="rounded-full bg-white/20 px-2 py-0.5">{TIER_LABEL[e.importance.tier]}</span>
              {developing && <span className="rounded-full bg-white/20 px-2 py-0.5" title="Important facts may still change. Check the update time.">Developing</span>}
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold leading-[1.15] sm:text-[1.9rem]">{head}</h2>
            {sub && <p className="mt-1.5 text-base leading-snug text-white/90 sm:text-lg">{sub}</p>}
            <p className="mt-2 text-xs text-white/80 sm:text-sm">
              Happened {fmtDate(e.eventDate)} · briefing updated {timeAgo(e.updatedAt)}
            </p>
          </div>
        </div>
        {updatedSinceStudied(e, record) && (
          <div className="relative mt-4 rounded-xl bg-white/15 px-3 py-2 text-sm ring-1 ring-white/40" data-testid="story-updated">
            <b>Update to a story you studied.</b> This briefing was rewritten on {fmtDate(e.updatedAt)}, after you studied it on {fmtDate(record!.lastAttemptAt)}. Everything you earned is kept. Read it again to see what changed.
          </div>
        )}
        {e.isDemo && (
          <div className="relative mt-4 rounded-xl bg-navy-950/40 px-3 py-2 text-sm font-semibold text-gold-300 ring-1 ring-gold-300/50">
            Demo scenario: a fictional, illustrative event for trying out the game. It is not real news.
          </div>
        )}
      </header>

      {mode === "cover" && <StoryCover e={e} onRead={() => setMode("read")} onStart={(d) => startNewsLesson(e.id, d)} />}

      {mode === "quiz" && <QuizView event={e} onExit={() => setMode("read")} onDone={() => openEvent(null)} />}
      {mode === "read" && (
        <div className="scroll-thin flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <Section title="What happened?" icon="pin">
            <ClaimList claims={e.briefing.whatHappened} sources={e.sources} />
          </Section>
          <KeyIdeas e={e} />
          {(e.briefing.background.length > 0 || (e.briefing.timeline?.length ?? 0) > 1) && (
            <Section title="Background" icon="scroll">
              <ClaimList claims={e.briefing.background} sources={e.sources} />
              <StoryTimeline e={e} />
            </Section>
          )}
          <Section title="Who is involved?" icon="users">
            <ConnectionMap e={e} />
            <div className="flex flex-wrap gap-2">
              {e.briefing.involved.map((p, i) => {
                const fig = p.kind === "figure" && p.ref ? FIGURES_BY_ID.get(p.ref) : undefined;
                const country = p.kind === "country" && p.ref ? COUNTRY_BY_ID.get(p.ref) : undefined;
                const clickable = !!fig || !!country;
                return (
                  <button
                    key={i}
                    disabled={!clickable}
                    onClick={() => {
                      if (fig) openFigure(fig.id);
                      else if (country) {
                        openEvent(null);
                        flyToCountry(country.id);
                        openCountry(country.id);
                      }
                    }}
                    className={`flex items-center gap-2 rounded-2xl border-2 bg-white px-3 py-2 text-left transition ${clickable ? "border-ocean-400/40 hover:-translate-y-0.5 hover:border-ocean-400 hover:shadow-md" : "cursor-default border-parchment-200"}`}
                  >
                    <span className="text-xl">{country?.flag ?? (p.kind === "figure" ? "🧑‍💼" : p.kind === "organization" ? "🏛️" : "👥")}</span>
                    <span>
                      <span className="block text-sm font-semibold text-navy-900">{p.name}</span>
                      <span className="block text-xs text-navy-700/80">{p.role}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Section>
          <Perspectives e={e} />
          <Section title="Why does it matter?" icon="globe">
            <ClaimList claims={e.briefing.whyItMatters} sources={e.sources} />
          </Section>
          <Section title="What happens next?" icon="telescope">
            <ClaimList claims={e.briefing.whatNext} sources={e.sources} />
            <p className="mt-2 text-xs text-navy-700/70">Items marked &quot;Outlook&quot; are possibilities, not certainties.</p>
          </Section>
          <Scenarios e={e} />

          <EventTrends eventId={e.id} />

          <section className="mb-6 rounded-2xl bg-navy-900 p-5 text-white" aria-label="Information sources">
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
              <NavIcon.link size={20} /> Information sources
            </h3>
            <ul className="space-y-3">
              {e.sources.map((s) => (
                <li key={s.id} className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-gold-300">
                    <span>{s.publication === "Demo" ? "Demo (no real source)" : s.publication}</span>
                    <span className="font-medium normal-case tracking-normal text-white/70">Published {fmtDate(s.publishedAt)}</span>
                  </div>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 block font-semibold text-white underline decoration-white/30 underline-offset-2 hover:decoration-gold-300">
                      {s.headline} ↗
                    </a>
                  ) : (
                    <p className="mt-1 text-white/85">{s.headline}</p>
                  )}
                </li>
              ))}
            </ul>
            {!e.isDemo && <p className="mt-3 text-xs text-white/60">WorldPulse summaries are original educational writing based on reporting from approved publications. Read the originals for full detail.</p>}
          </section>

          <section className="mb-4 rounded-2xl border-2 border-parchment-200 p-4">
            <button className="flex w-full items-center justify-between text-left font-display font-semibold text-navy-900" onClick={() => setShowWhy((s) => !s)} aria-expanded={showWhy}>
              Why is this marker {TIER_LABEL[e.importance.tier].toLowerCase()}-sized?
              <span>{showWhy ? "▲" : "▼"}</span>
            </button>
            {showWhy && (
              <div className="mt-3 space-y-2 text-sm">
                {(
                  [
                    ["Approved outlets covering it", "coverage"],
                    ["Prominence and frequency", "prominence"],
                    ["International consequences", "consequences"],
                    ["Recency", "recency"],
                    ["Economic, humanitarian, diplomatic or political significance", "significance"],
                  ] as const
                ).map(([label, k]) => (
                  <div key={k}>
                    <div className="flex justify-between text-navy-700">
                      <span>
                        {label} <span className="text-navy-700/60">({Math.round(IMPORTANCE_WEIGHTS[k] * 100)}%)</span>
                      </span>
                      <span className="font-semibold">{Math.round(e.importance.breakdown[k] * 100)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-parchment-200">
                      <div className="h-2 rounded-full bg-ocean-500" style={{ width: `${e.importance.breakdown[k] * 100}%` }} />
                    </div>
                  </div>
                ))}
                <p className="pt-1 text-xs text-navy-700/70">Media coverage is an imperfect measure of importance. Humanitarian crises receive a minimum score so they are not buried.</p>
              </div>
            )}
          </section>
        </div>
      )}

      {mode === "read" && (
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-parchment-200 bg-parchment-100 px-5 py-3.5 sm:px-8">
          <div className="text-sm text-navy-700">
            {finished ? (
              <span>
                Completed · best score {record.bestCorrect}/{record.total}. Replays are practice.
              </span>
            ) : record ? (
              <span>
                {(record.answers ?? []).filter((a) => a !== null).length} of {record.total} questions banked. The rest still pay.
              </span>
            ) : (
              <span className="flex flex-wrap items-center gap-1.5">
                Earn up to <Coin size={16} /> <b>{maxCoins}</b> coins, plus <XpIcon size={16} /> XP and desk mastery
              </span>
            )}
          </div>
          {finished ? (
            <button className="btn btn-primary" onClick={() => setMode("quiz")}>
              Practice quiz
            </button>
          ) : (
            <button className="btn btn-green text-lg" onClick={() => setMode("cover")}>
              {record ? "Continue the lesson" : "Start the lesson"}
            </button>
          )}
        </footer>
      )}
    </>
  );
}

/** The first screen of a story: one sentence of what happened and a choice of how deep to go. */
function StoryCover({ e, onRead, onStart }: { e: NewsEvent; onRead: () => void; onStart: (d: LessonDepth) => void }) {
  const { player, news } = useGame();
  const record = player.quizRecords[e.quizId];
  const info = news?.depths?.[e.id];
  const n = info?.n ?? 3;
  const banked = (record?.answers ?? []).filter((a) => a !== null).length;
  const sensitive = isSensitive(e);
  const options = useMemo(
    () =>
      LESSON_DEPTHS.map((d) => {
        const count = d === "quick" ? 1 : d === "standard" ? Math.min(3, n) : n;
        const cards = buildLesson(e, d, Array.from({ length: count }, (_, i) => i));
        const coins = d === "quick" ? info?.quick : d === "standard" ? info?.standard : news?.maxCoins?.[e.id];
        return { d, count, minutes: lessonMinutes(cards), coins };
      }),
    [e, n, info, news],
  );
  const rank = (d?: LessonDepth) => (d ? LESSON_DEPTHS.indexOf(d) : -1);
  // the lesson we suggest: Standard for a new story, the next depth for one already started
  const fam = player.career?.prefs?.familiarity;
  const suggested: LessonDepth = record?.depth ? LESSON_DEPTHS[Math.min(2, rank(record.depth) + 1)] : fam === 0 ? "quick" : fam === 3 ? "deep" : "standard";
  const first = e.briefing.whatHappened[0];
  return (
    <>
      <div className="scroll-thin flex-1 overflow-y-auto px-5 py-5 sm:px-8">
        {first && <p className="text-[17px] leading-relaxed text-navy-900">{first.text}</p>}
        {sensitive && <p className="mt-2 text-sm text-navy-700/80">This story involves loss or suffering. The lesson keeps a respectful tone.</p>}
        <h3 className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-navy-700/70">{record ? `You have banked ${banked} of ${record.total} questions. Pick up where you left off` : "Choose how deep to go"}</h3>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
          {options.map((o) => {
            const done = rank(record?.depth) >= rank(o.d);
            const best = o.d === suggested;
            return (
              <button
                key={o.d}
                onClick={() => onStart(o.d)}
                disabled={done}
                className={`group relative flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition sm:flex-col sm:items-start sm:gap-1.5 ${done ? "border-parchment-200 bg-parchment-100 opacity-70" : best ? "border-land-500 bg-[#eef7e9] shadow-[0_4px_0_0_rgba(93,156,78,0.35)] hover:-translate-y-0.5" : "border-parchment-200 bg-white hover:-translate-y-0.5 hover:border-ocean-400"}`}
              >
                {best && !done && <span className="absolute -top-2.5 right-3 rounded-full bg-land-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Recommended</span>}
                <span className="min-w-0 flex-1 sm:flex-none">
                  <span className="block font-display text-lg font-bold leading-tight text-navy-900">{DEPTH_META[o.d].name}</span>
                  <span className="block text-sm text-navy-700">{DEPTH_META[o.d].blurb}</span>
                </span>
                <span className="shrink-0 text-right text-xs font-semibold text-navy-700 sm:mt-1 sm:text-left">
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-land-600">
                      <NavIcon.check size={14} /> Done
                    </span>
                  ) : (
                    <>
                      <span className="flex items-center justify-end gap-1 sm:justify-start">
                        <NavIcon.clock size={13} /> about {o.minutes} min · {o.count} question{o.count === 1 ? "" : "s"}
                      </span>
                      {o.coins ? (
                        <span className="mt-0.5 flex items-center justify-end gap-1 sm:justify-start">
                          <Coin size={13} /> up to {Math.max(0, o.coins - (record?.coinsAwarded ?? 0))} coins
                        </span>
                      ) : null}
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-navy-700/80">Each question pays once. Start short and come back for the rest whenever you like.</p>
      </div>
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-parchment-200 bg-parchment-100 px-5 py-3.5 sm:px-8">
        <button className="btn btn-ghost !py-2 text-sm" onClick={onRead}>
          <NavIcon.scroll size={16} /> Read the full briefing
        </button>
        <span className="text-xs text-navy-700/70">
          {e.sources.length} source{e.sources.length === 1 ? "" : "s"}: {[...new Set(e.sources.map((s) => (s.publication === "Demo" ? "demo" : s.publication)))].slice(0, 3).join(", ")}
        </span>
      </footer>
    </>
  );
}
