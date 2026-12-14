"use client";
// First-run onboarding: 4 quick choices, then straight into the first mission. Players who
// already had an account before the daily mission existed see a short "what's new" note instead.
import { useEffect, useState } from "react";
import { careerOf } from "@/lib/game/career";
import { DESKS } from "@/lib/game/desks";
import { COMMITMENTS, DEFAULT_MINUTES } from "@/lib/game/mission";
import { DeskGlyph } from "../career/ui";
import { ActionBar, FocusShell, Slide } from "../lesson/kit";
import { Guide, GUIDE_NAME, GuideSays } from "../ui/Guide";
import { NavIcon } from "../ui/icons";
import { Modal } from "../ui/Modal";
import { useGame } from "./GameProvider";

const seenKey = (userId: string) => `worldpulse-intro-${userId}`;
const newsKey = (userId: string) => `worldpulse-whatsnew-2-${userId}`;

const FAMILIARITY = [
  { title: "I rarely follow the news", blurb: "Start me with the basics" },
  { title: "I skim the headlines", blurb: "I know the big stories, not the background" },
  { title: "I follow world news most days", blurb: "I want the why behind events" },
  { title: "I study or work in this field", blurb: "Challenge me" },
];

function Option({ on, onClick, children, role = "radio" }: { on: boolean; onClick: () => void; children: React.ReactNode; role?: "radio" | "checkbox" }) {
  return (
    <button role={role} aria-checked={on} onClick={onClick} className={`choice flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${on ? "border-ocean-500 bg-ocean-400/10" : "border-parchment-200 bg-white hover:border-ocean-400"}`}>
      {children}
      <span className={`ml-auto grid h-6 w-6 shrink-0 place-items-center ${role === "checkbox" ? "rounded-lg" : "rounded-full"} border-2 ${on ? "border-ocean-500 bg-ocean-500 text-white" : "border-navy-900/20"}`}>{on && <NavIcon.check size={14} />}</span>
    </button>
  );
}

export function WelcomeIntro() {
  const g = useGame();
  const { player } = g;
  const [mode, setMode] = useState<"none" | "onboard" | "whatsnew">("none");
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [familiarity, setFamiliarity] = useState<number | null>(null);
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const c = careerOf(player);
      if (c.prefs?.onboarded) return;
      const veteran = player.stats.quizzesCompleted > 0 || Object.keys(c.lessons).length > 0 || !!localStorage.getItem(seenKey(player.userId));
      if (!veteran) setMode("onboard");
      else if (!localStorage.getItem(newsKey(player.userId))) setMode("whatsnew");
    } catch {
      /* storage unavailable: skip rather than show it on every visit */
    }
    // decided once per sign-in
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.userId]);

  const remember = () => {
    try {
      localStorage.setItem(seenKey(player.userId), "1");
      localStorage.setItem(newsKey(player.userId), "1");
    } catch {
      /* ignore */
    }
  };

  const finish = async (startMission: boolean) => {
    setBusy(true);
    await g.career({ action: "prefs", interests, ...(familiarity !== null ? { familiarity } : {}), minutes, onboarded: true });
    await g.refreshMission(minutes);
    setBusy(false);
    remember();
    setMode("none");
    if (startMission) g.openMission(true);
  };
  const skip = () => {
    remember();
    setMode("none");
    void g.career({ action: "prefs", onboarded: true });
  };

  if (mode === "whatsnew") {
    const close = (open: boolean) => {
      skip();
      if (open) g.openMission(true);
    };
    return (
      <Modal open onClose={() => close(false)} label="What's new in WorldPulse">
        <div className="p-6 text-navy-900 sm:p-8">
          <GuideSays mood="wave" size={84}>
            Welcome back, {player.username}. I&apos;m {GUIDE_NAME}, your new guide. A lot has changed.
          </GuideSays>
          <h2 className="mt-4 font-display text-2xl font-bold">What&apos;s new</h2>
          <ul className="mt-3 space-y-3 text-[15px] leading-snug text-navy-800">
            {[
              ["target", "Today's mission", "One guided session a day: a couple of stories, a map check and a challenge. It takes about 5 minutes, and you choose the length."],
              ["layers", "Stories in 1, 3 or 6 minutes", "Every story is now a short lesson with things to do, not just a page to read. Go deeper whenever you want, and your answers are kept."],
              ["flame", "A streak you earn", "Your streak now grows on days you finish a lesson, and the day follows your own clock."],
              ["explore", "5 places", "Explore, Today, Learn, Play and Headquarters. Everything you had is still here."],
              ["users", "Friends, duels and groups", "Add friends by player name, send a 10-question duel, or start a private group for a class or a club. Find them under Play."],
              ["clock", "More to practise", "7 new drills, a Leader Lineup for Political Figures, and a time slider on the map that brings back the past month of stories."],
            ].map(([icon, title, body]) => {
              const Icon = NavIcon[icon as keyof typeof NavIcon];
              return (
                <li key={title} className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ocean-400/15 text-ocean-600">
                    <Icon size={22} />
                  </span>
                  <span>
                    <b className="font-display text-base">{title}</b>
                    <span className="block text-navy-700">{body}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button className="btn btn-ghost ring-1 ring-navy-900/10" onClick={() => close(false)}>
              Look around
            </button>
            <button className="btn btn-primary" onClick={() => close(true)}>
              Start today&apos;s mission
            </button>
          </div>
        </div>
      </Modal>
    );
  }
  if (mode !== "onboard") return null;

  const steps = 5;
  const can = step === 1 ? interests.length > 0 : step === 2 ? familiarity !== null : true;
  const label = step === 0 ? "Get started" : step === steps - 1 ? "Start my first mission" : "Continue";
  const next = () => (step === steps - 1 ? void finish(true) : setStep(step + 1));
  const plan = COMMITMENTS.find((c) => c.minutes === minutes)!;
  return (
    <FocusShell
      open
      label="Welcome to WorldPulse"
      progress={(step + 1) / steps}
      onClose={step > 0 ? () => setStep(step - 1) : skip}
      footer={
        <ActionBar
          label={label}
          onAction={next}
          disabled={!can}
          busy={busy}
          secondary={
            step === steps - 1 ? (
              <button className="text-sm font-semibold text-ocean-600 hover:underline" onClick={() => void finish(false)} disabled={busy}>
                Explore the map first
              </button>
            ) : step === 0 ? (
              <button className="text-sm font-semibold text-navy-700 hover:underline" onClick={skip}>
                Skip the setup
              </button>
            ) : null
          }
        />
      }
    >
      <Slide id={step}>
        {step === 0 && (
          <div className="mx-auto max-w-lg pt-4 text-center sm:pt-10">
            <Guide mood="wave" size={170} className="mx-auto" />
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-navy-900">Welcome, {player.username}</h1>
            <p className="mt-3 text-lg leading-relaxed text-navy-700">
              I&apos;m {GUIDE_NAME}. In about 5 minutes a day I&apos;ll help you understand what is happening in the world, why it is happening and what could come next.
            </p>
            <p className="mt-3 text-sm text-navy-700/80">4 quick questions and your first mission is ready.</p>
          </div>
        )}
        {step === 1 && (
          <div>
            <GuideSays mood="happy">What do you want to understand better? Pick as many as you like.</GuideSays>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="group" aria-label="Topics">
              {DESKS.filter((d) => d.id !== "tradecraft").map((d) => {
                const on = interests.includes(d.id);
                return (
                  <Option key={d.id} role="checkbox" on={on} onClick={() => setInterests(on ? interests.filter((x) => x !== d.id) : [...interests, d.id])}>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: `${d.color}22` }}>
                      <DeskGlyph desk={d.id} size={24} color={d.color} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-base font-semibold text-navy-900">{d.name}</span>
                      <span className="block text-sm leading-snug text-navy-700">{d.blurb}</span>
                    </span>
                  </Option>
                );
              })}
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <GuideSays mood="think">How closely do you follow world news today? There is no wrong answer.</GuideSays>
            <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="How closely you follow the news">
              {FAMILIARITY.map((f, i) => (
                <Option key={i} on={familiarity === i} onClick={() => setFamiliarity(i)}>
                  <span className="min-w-0">
                    <span className="block font-display text-base font-semibold text-navy-900">{f.title}</span>
                    <span className="block text-sm text-navy-700">{f.blurb}</span>
                  </span>
                </Option>
              ))}
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <GuideSays mood="happy">How much time do you want to spend each day? A small goal you keep beats a big one you skip.</GuideSays>
            <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Daily goal">
              {COMMITMENTS.map((c) => (
                <Option key={c.minutes} on={minutes === c.minutes} onClick={() => setMinutes(c.minutes)}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-900/[0.06] font-display text-lg font-bold text-navy-900">{c.minutes}</span>
                  <span className="min-w-0">
                    <span className="block font-display text-base font-semibold text-navy-900">
                      {c.name} <span className="text-sm font-medium text-navy-700">· {c.minutes} min a day</span>
                    </span>
                    <span className="block text-sm text-navy-700">{c.blurb}</span>
                  </span>
                </Option>
              ))}
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="mx-auto max-w-lg">
            <div className="text-center">
              <Guide mood="cheer" size={130} className="mx-auto" />
              <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">Your first mission is ready</h1>
              <p className="mt-1 text-navy-700">
                {plan.minutes} minutes: {plan.blurb.charAt(0).toLowerCase() + plan.blurb.slice(1)}.
              </p>
            </div>
            <ul className="mt-6 space-y-3 text-[15px] leading-snug text-navy-800">
              {[
                ["pin", "Markers on the map are today's stories", "Bigger markers are bigger stories. Open any of them at any time."],
                ["layers", "Every story comes in 3 lengths", "A 1-minute brief, a 3-minute standard or a 6-minute deep dive."],
                ["flame", "Finish something each day to build a streak", "Missing a day never costs you coins or progress."],
              ].map(([icon, title, body]) => {
                const Icon = NavIcon[icon as keyof typeof NavIcon];
                return (
                  <li key={title} className="flex gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-parchment-200">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-300/40 text-[#8a5200]">
                      <Icon size={22} />
                    </span>
                    <span>
                      <b className="font-display text-base">{title}</b>
                      <span className="block text-navy-700">{body}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {g.news?.mode === "demo" && <p className="mt-4 rounded-xl bg-gold-300/30 px-3 py-2 text-sm text-navy-900">Live news isn&apos;t connected right now, so the map shows clearly labelled fictional demo scenarios.</p>}
          </div>
        )}
      </Slide>
    </FocusShell>
  );
}
