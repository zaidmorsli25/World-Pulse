"use client";
import { AnimatePresence, motion } from "framer-motion";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { useMemo, useState } from "react";
import { distanceAndBearing, MYSTERY_CHOICES, MYSTERY_MAX_GUESSES, MYSTERY_REWARDS, mysteryClues, mysteryCountry, mysteryOf, mysteryTarget } from "@/lib/game/mystery";
import { dayKey } from "@/lib/game/engine";
import { useWorld } from "@/lib/client/world";
import { sound } from "@/lib/client/sound";
import { useGame } from "../game/GameProvider";
import { Confetti } from "../ui/bits";
import { Coin, XpIcon } from "../ui/icons";
import { GlassCard } from "./ui";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "");

/** Warm when close, cold when far. */
function heat(km: number) {
  if (km === 0) return "#22c55e";
  if (km < 800) return "#ef4444";
  if (km < 2000) return "#f97316";
  if (km < 4000) return "#eab308";
  if (km < 8000) return "#38bdf8";
  return "#6366f1";
}

function untilMidnightUtc() {
  const now = new Date();
  const ms = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m`;
}

export function MysteryCard({ wide = false }: { wide?: boolean }) {
  const g = useGame();
  const { player } = g;
  const day = dayKey(new Date());
  const m = mysteryOf(player);
  const clues = useMemo(() => mysteryClues(day), [day]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const shown = m.done ? clues.length : Math.min(clues.length, m.guesses.length + 1);
  const target = m.done ? mysteryTarget(day) : null;

  const matches = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return [];
    return MYSTERY_CHOICES.filter((c) => !m.guesses.includes(c.id) && norm(c.name).includes(n))
      .sort((a, b) => Number(!norm(b.name).startsWith(n)) - Number(!norm(a.name).startsWith(n)) || a.name.localeCompare(b.name))
      .slice(0, 6);
  }, [q, m.guesses]);

  const guess = async (id: string) => {
    if (busy) return;
    setBusy(true);
    setQ("");
    const r = await g.career({ action: "mystery", guess: id });
    setBusy(false);
    if (r) {
      if (r.data.correct) {
        sound.play("levelup");
        setWon(true);
      } else sound.play(r.data.done ? "wrong" : "click");
    }
  };

  const reward = MYSTERY_REWARDS[Math.min(m.guesses.length, MYSTERY_MAX_GUESSES - 1)];

  return (
    <GlassCard className="p-5" glow="#38bdf8">
      {won && <Confetti />}
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-300">Daily puzzle</div>
          <h3 className="font-display text-xl font-bold">Mystery Country</h3>
          <p className="mt-0.5 text-sm text-white/65">Same country for everyone today. Each miss reveals a clue and shows how far off you were.</p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-black/25 px-3 py-2 text-sm">
          {m.done ? (
            <span className="text-white/70">Next in {untilMidnightUtc()}</span>
          ) : (
            <>
              <span className="text-white/60">Solve now:</span>
              <span className="flex items-center gap-1 font-bold">
                <Coin size={16} /> {reward.coins}
              </span>
              <span className="flex items-center gap-1 font-bold">
                <XpIcon size={16} /> {reward.xp}
              </span>
            </>
          )}
        </div>
      </div>

      <div className={`relative mt-4 grid gap-4 ${wide ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}>
        <div>
          <ol className="space-y-2">
            {clues.map((c, i) => (
              <li key={c.label} className={`flex gap-3 rounded-xl px-3 py-2 ring-1 ${i < shown ? "bg-white/[0.07] ring-white/10" : "bg-black/20 ring-white/5"}`}>
                <span className="text-lg" aria-hidden>
                  {i < shown ? c.icon : "🔒"}
                </span>
                <div className="min-w-0 text-sm">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                    Clue {i + 1} · {c.label}
                  </div>
                  {i < shown ? <div className="text-white/90">{c.text}</div> : <div className="text-white/35">Revealed after {i} wrong {i === 1 ? "guess" : "guesses"}</div>}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-3">
          <GuessMap guesses={m.guesses} target={target?.id ?? null} />
          {!m.done && (
            <div className="relative">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matches[0]) guess(matches[0].id);
                }}
                disabled={busy}
                placeholder={`Type a country… (${MYSTERY_MAX_GUESSES - m.guesses.length} guesses left)`}
                aria-label="Guess a country"
                className="w-full rounded-2xl bg-white/10 px-4 py-3 text-white outline-none ring-1 ring-white/15 placeholder:text-white/40 focus:ring-2 focus:ring-sky-400"
              />
              {matches.length > 0 && (
                <ul className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-2xl bg-[#0f1f38] shadow-2xl ring-1 ring-white/15" role="listbox">
                  {matches.map((c) => (
                    <li key={c.id}>
                      <button onClick={() => guess(c.id)} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-white/10" role="option" aria-selected={false}>
                        <span className="text-lg">{c.flag}</span> {c.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <ul className="space-y-1.5">
            <AnimatePresence initial={false}>
              {m.guesses.map((id) => {
                const c = mysteryCountry(id);
                const d = distanceAndBearing(id, mysteryTarget(day).id);
                const right = m.solved && target?.id === id;
                return (
                  <motion.li key={id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2 text-sm ring-1 ring-white/10">
                    <span className="text-lg">{c?.flag}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{c?.name}</span>
                    {right ? <span className="font-bold text-emerald-300">Correct!</span> : d && <Distance km={d.km} arrow={d.arrow} />}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {m.done && target && (
            <div className={`rounded-2xl p-4 ring-1 ${m.solved ? "bg-emerald-500/15 ring-emerald-400/40" : "bg-white/5 ring-white/10"}`}>
              <div className="font-display text-lg font-bold">
                {target.flag} {m.solved ? `Solved in ${m.guesses.length}!` : `It was ${target.name}.`}
              </div>
              <p className="mt-1 text-sm text-white/75">
                {target.name}: capital {target.capital}, {target.subregion ?? target.region}. {m.solved ? "Come back tomorrow for a new country." : "You still earned a little XP. A new country arrives at midnight UTC."}
              </p>
              <button
                className="mt-3 rounded-xl bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20"
                onClick={() => {
                  g.go("map");
                  g.flyToCountry(target.id);
                  g.openCountry(target.id);
                }}
              >
                🗺️ Explore {target.name} on the map
              </button>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

function Distance({ km, arrow }: { km: number; arrow: string }) {
  return (
    <span className="flex items-center gap-2 tabular-nums">
      <span className="h-2 w-2 rounded-full" style={{ background: heat(km) }} />
      {km.toLocaleString("en-US")} km <span aria-hidden>{arrow}</span>
    </span>
  );
}

function GuessMap({ guesses, target }: { guesses: string[]; target: string | null }) {
  const { world } = useWorld();
  const day = dayKey(new Date());
  const paths = useMemo(() => {
    if (!world) return null;
    const proj = geoNaturalEarth1().fitExtent(
      [
        [4, 4],
        [476, 246],
      ],
      { type: "Sphere" },
    );
    const path = geoPath(proj);
    return { sphere: path({ type: "Sphere" }) ?? "", land: world.features.filter((f) => String(f.id) !== "ATA").map((f) => ({ id: String(f.id), d: path(f) ?? "" })) };
  }, [world]);
  if (!paths) return <div className="aspect-[48/25] rounded-2xl bg-black/20" />;
  const t = mysteryTarget(day).id;
  return (
    <svg viewBox="0 0 480 250" className="block w-full rounded-2xl" style={{ background: "radial-gradient(80% 80% at 50% 40%, #12305a, #081427)" }} aria-label="Map of your guesses">
      <path d={paths.sphere} fill="none" stroke="rgba(120,180,255,.15)" />
      {paths.land.map((c) => {
        const gi = guesses.indexOf(c.id);
        const d = gi >= 0 ? distanceAndBearing(c.id, t) : null;
        const fill = target === c.id ? "#22c55e" : d ? heat(d.km) : "#24426e";
        return <path key={c.id} d={c.d} fill={fill} stroke="#0b1a31" strokeWidth={0.4} style={target === c.id ? { filter: "drop-shadow(0 0 6px #22c55e)" } : undefined} />;
      })}
    </svg>
  );
}
