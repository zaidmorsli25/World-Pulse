"use client";
import { verifiedRangeLabel } from "@/data/figures";
import { AMBIENCES, MUSIC_TRACKS, sound } from "@/lib/client/sound";
import { useState } from "react";
import { DESKS } from "@/lib/game/desks";
import { COMMITMENTS, DEFAULT_MINUTES } from "@/lib/game/mission";
import { useGame } from "../game/GameProvider";
import { fmtDay, SectionPanel, timeAgo } from "../ui/bits";

function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2.5">
      <span>
        <span className="block font-semibold text-navy-900">{label}</span>
        {hint && <span className="block text-xs text-navy-700/70">{hint}</span>}
      </span>
      <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-land-500" : "bg-parchment-200"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
        <span className="sr-only">{label}</span>
      </button>
    </label>
  );
}

function Slider({ label, value, onChange, disabled }: { label: string; value: number; onChange: (v: number) => void; disabled?: boolean }) {
  return (
    <label className={`flex items-center gap-4 py-2 ${disabled ? "opacity-50" : ""}`}>
      <span className="w-28 shrink-0 text-sm font-semibold text-navy-800">{label}</span>
      <input type="range" min={0} max={1} step={0.05} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-ocean-500" />
      <span className="w-10 text-right text-xs tabular-nums text-navy-700">{Math.round(value * 100)}%</span>
    </label>
  );
}

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-3xl bg-white p-5 ring-1 ring-parchment-200">
    <h2 className="mb-1 font-display text-lg font-bold text-navy-900">{title}</h2>
    <div className="divide-y divide-parchment-200">{children}</div>
  </section>
);

/** A daily repeating calendar event that links back to the game: a reminder that needs no notification permission. */
function reminderFile(time: string, origin: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const start = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
  const end = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h + (m >= 50 ? 1 : 0))}${pad((m + 10) % 60)}00`;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WorldPulse//Daily reminder//EN", "BEGIN:VEVENT", `UID:worldpulse-daily-${Date.now()}@worldpulse`, `DTSTAMP:${start}`, `DTSTART:${start}`, `DTEND:${end}`, "RRULE:FREQ=DAILY", "SUMMARY:WorldPulse: today's mission", `DESCRIPTION:A few minutes to understand today's news. ${origin}`, `URL:${origin}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:WorldPulse: today's mission", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const seg = (on: boolean) => `rounded-xl py-1.5 text-sm font-semibold ${on ? "bg-white shadow" : "text-navy-700"}`;

export function SettingsSection() {
  const g = useGame();
  const { settings, setSettings, logout, me, news, player, backend, toast } = g;
  const prefs = player.career?.prefs ?? {};
  const [time, setTime] = useState("08:00");
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const interests = new Set(prefs.interests ?? []);

  const exportData = async () => {
    setBusy(true);
    try {
      download(`worldpulse-${me.user.username}.json`, JSON.stringify(await backend.exportData(), null, 2), "application/json");
    } catch (e) {
      toast({ kind: "error", title: (e as Error).message ?? "The download could not be prepared." });
    }
    setBusy(false);
  };
  const deleteAccount = async () => {
    setBusy(true);
    try {
      await backend.deleteAccount(password);
      window.location.reload();
    } catch (e) {
      toast({ kind: "error", title: (e as Error).message ?? "The account could not be deleted." });
      setBusy(false);
    }
  };

  return (
    <SectionPanel title="Settings" subtitle="Sound, display and map preferences are saved on this device. Your learning choices follow your account.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Sound">
          <Toggle
            label="Sound effects"
            hint="Clicks, coins, correct and incorrect answers"
            on={settings.sfxOn}
            onChange={(v) => {
              setSettings({ sfxOn: v });
              if (v) setTimeout(() => sound.play("coin"), 50);
            }}
          />
          <Slider label="Effects volume" value={settings.sfxVolume} disabled={!settings.sfxOn} onChange={(v) => setSettings({ sfxVolume: v })} />
          <Toggle label="Background music" hint="Original music generated as you play" on={settings.musicOn} onChange={(v) => setSettings({ musicOn: v })} />
          <div className={`py-2.5 ${settings.musicOn ? "" : "opacity-60"}`}>
            <span className="mb-1.5 block text-sm font-semibold text-navy-800">Track</span>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {MUSIC_TRACKS.map((t) => (
                <button key={t.id} onClick={() => setSettings({ musicTrack: t.id, musicOn: true })} aria-pressed={settings.musicTrack === t.id} className={`rounded-2xl border-2 px-3 py-2 text-left transition ${settings.musicTrack === t.id ? "border-gold-400 bg-gold-300/20" : "border-parchment-200 bg-white hover:border-ocean-400"}`}>
                  <span className="block text-sm font-bold text-navy-900">
                    {settings.musicTrack === t.id && settings.musicOn ? "♪ " : ""}
                    {t.name}
                  </span>
                  <span className="block text-xs text-navy-700/75">{t.mood}</span>
                </button>
              ))}
            </div>
          </div>
          <Slider label="Music volume" value={settings.musicVolume} disabled={!settings.musicOn} onChange={(v) => setSettings({ musicVolume: v })} />
          <div className="py-2.5">
            <span className="block font-semibold text-navy-900">Ambient sounds</span>
            <span className="mb-1.5 block text-xs text-navy-700/70">Soundscapes that play under the music. &quot;Match my HQ room&quot; changes with each Headquarters floor.</span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {AMBIENCES.map((a) => (
                <button key={a.id} onClick={() => setSettings({ ambience: a.id })} aria-pressed={settings.ambience === a.id} className={`flex flex-col items-center gap-0.5 rounded-2xl border-2 px-2 py-2 text-center transition ${settings.ambience === a.id ? "border-gold-400 bg-gold-300/20" : "border-parchment-200 bg-white hover:border-ocean-400"}`}>
                  <span className="text-xl" aria-hidden>
                    {a.icon}
                  </span>
                  <span className="text-xs font-bold leading-tight text-navy-900">{a.name}</span>
                </button>
              ))}
            </div>
          </div>
          <Slider label="Ambience volume" value={settings.ambienceVolume} disabled={settings.ambience === "off"} onChange={(v) => setSettings({ ambienceVolume: v })} />
        </Card>

        <Card title="Motion and map">
          <div className="py-2.5">
            <span className="mb-1.5 block font-semibold text-navy-900">Animations</span>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-parchment-200 p-1">
              {(
                [
                  ["system", "Match device"],
                  ["reduced", "Reduced"],
                  ["full", "Full"],
                ] as const
              ).map(([v, l]) => (
                <button key={v} onClick={() => setSettings({ motion: v })} aria-pressed={settings.motion === v} className={`rounded-xl py-1.5 text-sm font-semibold ${settings.motion === v ? "bg-white shadow" : "text-navy-700"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <Toggle label="Country labels" hint="Show names on the map as you zoom in" on={settings.showLabels} onChange={(v) => setSettings({ showLabels: v })} />
          <Toggle label="Map grid lines" hint="Latitude and longitude lines" on={settings.showGraticule} onChange={(v) => setSettings({ showGraticule: v })} />
          <Toggle label="Always show trend lines" hint="Keep the threads between linked stories on the map, not just while you hover a marker" on={settings.trendLinesAlways} onChange={(v) => setSettings({ trendLinesAlways: v })} />
          <Toggle label="3D Headquarters" hint="Real-time 3D rooms with lighting and animation. Turn off on slower devices for the illustrated rooms" on={settings.rooms3d} onChange={(v) => setSettings({ rooms3d: v })} />
        </Card>

        <Card title="Reading and display">
          <div className="py-2.5">
            <span className="mb-1.5 block font-semibold text-navy-900">Text size</span>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-parchment-200 p-1">
              {(["Normal", "Large", "Larger"] as const).map((l, i) => (
                <button key={l} onClick={() => setSettings({ textSize: i as 0 | 1 | 2 })} aria-pressed={settings.textSize === i} className={seg(settings.textSize === i)} data-testid={`text-size-${i}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <Toggle label="High contrast" hint="Solid text instead of faded text, and heavier outlines" on={settings.highContrast} onChange={(v) => setSettings({ highContrast: v })} />
          <Toggle label="Moving map details" hint="Slow ships, aircraft and clouds on the world map. They are decoration, not live tracking" on={settings.mapLife} onChange={(v) => setSettings({ mapLife: v })} />
        </Card>

        <Card title="Your learning">
          <div className="py-2.5">
            <span className="block font-semibold text-navy-900">Daily goal</span>
            <span className="mb-1.5 block text-xs text-navy-700/70">How long today&apos;s mission should take. A change applies from your next mission.</span>
            <div className="grid grid-cols-5 gap-1 rounded-2xl bg-parchment-200 p-1">
              {COMMITMENTS.map((c) => {
                const on = (prefs.minutes ?? DEFAULT_MINUTES) === c.minutes;
                return (
                  <button key={c.minutes} onClick={() => void g.career({ action: "prefs", minutes: c.minutes })} aria-pressed={on} className={seg(on)} title={`${c.name}: ${c.blurb}`}>
                    {c.minutes} min
                  </button>
                );
              })}
            </div>
          </div>
          <div className="py-2.5">
            <span className="block font-semibold text-navy-900">Topics you care about</span>
            <span className="mb-1.5 block text-xs text-navy-700/70">Your mission leans towards stories and challenges on these.</span>
            <div className="flex flex-wrap gap-1.5">
              {DESKS.filter((d) => d.id !== "tradecraft").map((d) => {
                const on = interests.has(d.id);
                return (
                  <button
                    key={d.id}
                    aria-pressed={on}
                    onClick={() => {
                      const next = new Set(interests);
                      if (on) next.delete(d.id);
                      else next.add(d.id);
                      void g.career({ action: "prefs", interests: [...next] });
                    }}
                    className={`rounded-full border-2 px-3 py-1 text-sm font-semibold transition ${on ? "border-ocean-500 bg-ocean-500 text-white" : "border-parchment-200 bg-white text-navy-800 hover:border-ocean-400"}`}
                  >
                    {d.short}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="py-2.5">
            <span className="block font-semibold text-navy-900">Daily reminder</span>
            <span className="mb-1.5 block text-xs text-navy-700/70">Adds a repeating event to your own calendar app, which reminds you at the time you pick. Remove it there whenever you like.</span>
            <div className="flex flex-wrap items-center gap-2">
              <input type="time" value={time} onChange={(e) => setTime(e.target.value || "08:00")} className="rounded-xl border-2 border-parchment-200 bg-white px-3 py-1.5 text-sm font-semibold text-navy-900" aria-label="Reminder time" />
              <button className="btn btn-ghost !py-1.5 text-sm" onClick={() => download("worldpulse-reminder.ics", reminderFile(time, window.location.origin), "text/calendar")}>
                Add to my calendar
              </button>
            </div>
          </div>
        </Card>

        {me.backend !== "browser" && (
          <Card title="Friends and privacy">
            <Toggle
              label="Friends and challenges"
              hint="When on, players who know your exact player name can add you and send duels. They see your name, rank, streak, weekly XP and Daily 5 pattern. When off, you are hidden from all of that"
              on={prefs.social !== "off"}
              onChange={(v) => void g.career({ action: "prefs", social: v ? "open" : "off" })}
            />
            <p className="py-2.5 text-xs text-navy-700/70">Your email address is never shown to other players. League and group tables show player names only.</p>
          </Card>
        )}

        <Card title="Account">
          <div className="py-2.5 text-sm">
            <p>
              Signed in as <b>{me.user.username}</b>
              {me.user.email && <span className="text-navy-700/80"> ({me.user.email})</span>}
            </p>
            {me.backend === "browser" && <p className="mt-1 rounded-xl bg-gold-300/30 px-3 py-2 text-navy-900">This is the standalone demo. Your account and progress are saved only in this browser.</p>}
          </div>
          <div className="flex flex-wrap gap-2 py-3">
            <button className="btn btn-dark" onClick={() => void logout()}>
              Log out
            </button>
            <button className="btn btn-ghost" disabled={busy} onClick={() => void exportData()} data-testid="export-data">
              Download my data
            </button>
          </div>
          <div className="py-3">
            {!confirming ? (
              <button className="text-sm font-semibold text-[#b4262b] underline decoration-dotted underline-offset-4" onClick={() => setConfirming(true)} data-testid="delete-start">
                Delete my account
              </button>
            ) : (
              <form
                className="rounded-2xl bg-[#fdecec] p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void deleteAccount();
                }}
              >
                <p className="text-sm font-semibold text-[#8f1f24]">This removes your account, progress, coins and items for good. It cannot be undone.</p>
                <label className="mt-2 block text-xs font-semibold text-navy-800">
                  Type your password to confirm
                  <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full rounded-xl border-2 border-parchment-200 bg-white px-3 py-2 text-sm" />
                </label>
                <div className="mt-2 flex gap-2">
                  <button className="btn !bg-[#b4262b] !py-1.5 text-sm text-white" disabled={busy || !password}>
                    Delete forever
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost !py-1.5 text-sm"
                    onClick={() => {
                      setConfirming(false);
                      setPassword("");
                    }}
                  >
                    Keep my account
                  </button>
                </div>
              </form>
            )}
          </div>
        </Card>

        <Card title="About the news">
          <div className="space-y-2 py-2.5 text-sm text-navy-800">
            <p>
              Mode: <b>{news?.mode === "live" ? "Live news" : "Demo scenarios"}</b> · updated {timeAgo(news?.updatedAt ?? null)}
            </p>
            <p>Live briefings are summaries of reporting from BBC News, NPR, The New York Times, The Wall Street Journal, Bloomberg, Reuters, the Associated Press, CBC News and UN News. Each briefing links to the original articles. WorldPulse never republishes full articles and does not bypass paywalls.</p>
            <p>Demo scenarios are fictional and are labelled as such everywhere they appear.</p>
            <p>Political figure profiles were checked {verifiedRangeLabel(fmtDay)}, and each profile shows its own date. Officeholders change, so check the linked sources for the latest.</p>
            <p className="text-xs text-navy-700/70">Map data: Natural Earth (public domain). Country facts: world-countries (ODbL). Borders and names shown do not imply endorsement of any territorial claim.</p>
          </div>
        </Card>
      </div>
    </SectionPanel>
  );
}
