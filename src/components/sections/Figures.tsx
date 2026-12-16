"use client";
import { useMemo, useState } from "react";
import { FIGURES, ROLE_LABEL, verifiedRangeLabel, type FigureRole } from "@/data/figures";
import { COUNTRY_BY_ID } from "@/lib/client/world";
import { FigureBadge } from "../figures/FigureBadge";
import { useGame } from "../game/GameProvider";
import { DRILLS } from "@/lib/game/career";
import { DrillRunner } from "../career/Drills";
import { fmtDay, SectionPanel } from "../ui/bits";
import { NavIcon } from "../ui/icons";

/** How well a leader is known: opening a profile is not the same as recalling it later. */
export function recallOf(cards: Record<string, { box: number; right: number; seen: number }> | undefined, id: string): { label: string; cls: string } | null {
  const k = cards?.[`F:${id}`];
  if (!k) return null;
  if (k.box >= 5) return { label: "Known", cls: "bg-land-500/15 text-land-600" };
  if (k.right > 0) return { label: `Recalled ${k.right}×`, cls: "bg-ocean-400/15 text-ocean-700" };
  return { label: "In review", cls: "bg-gold-300/40 text-[#8a5a00]" };
}

const GROUPS: { id: string; label: string; roles: FigureRole[] }[] = [
  { id: "all", label: "All", roles: [] },
  { id: "state", label: "Heads of state", roles: ["head_of_state", "head_of_state_and_government", "monarch"] },
  { id: "gov", label: "Heads of government", roles: ["head_of_government", "head_of_state_and_government"] },
  { id: "ministers", label: "Ministers & deputies", roles: ["foreign_minister", "minister", "deputy"] },
  { id: "opposition", label: "Opposition & party leaders", roles: ["opposition", "party_leader"] },
  { id: "orgs", label: "International organizations", roles: ["org_leader"] },
  { id: "business", label: "Business & technology", roles: ["business_leader"] },
];

export function FiguresSection() {
  const { openFigure, player } = useGame();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("all");
  const [practice, setPractice] = useState<string | null>(null);
  const cards = player.career?.cards;
  const known = FIGURES.filter((f) => (cards?.[`F:${f.id}`]?.box ?? 0) >= 5).length;
  const recalled = FIGURES.filter((f) => (cards?.[`F:${f.id}`]?.right ?? 0) > 0).length;
  const list = useMemo(() => {
    const roles = GROUPS.find((g) => g.id === group)!.roles;
    const n = q.toLowerCase();
    return FIGURES.filter((f) => (roles.length === 0 || roles.includes(f.role)) && (!n || `${f.name} ${f.position} ${f.organization ?? ""} ${f.country ? COUNTRY_BY_ID.get(f.country)?.name : ""}`.toLowerCase().includes(n)));
  }, [q, group]);

  return (
    <SectionPanel title="Political Figures" subtitle={`${FIGURES.length} leaders, officials and business figures · checked ${verifiedRangeLabel(fmtDay)} · ${player.figuresViewed.length} profiles opened`}>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-3xl bg-gradient-to-br from-navy-800 to-navy-700 p-4 text-white">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-gold-300">
          <NavIcon.figures size={26} />
        </span>
        <div className="min-w-[12rem] flex-1">
          <p className="font-display text-lg font-bold">Practise, don&apos;t just browse</p>
          <p className="text-sm text-white/75">
            Opened {player.figuresViewed.length} · recalled {recalled} · known {known} of {FIGURES.length}. A profile you open joins your review cards, and anyone you miss in a drill comes back until it sticks.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary !py-2 text-sm" onClick={() => setPractice("leader-lineup")} data-testid="figures-practice">
            Leader Lineup
          </button>
          <button className="btn btn-ghost !py-2 text-sm" onClick={() => setPractice("whos-who")}>
            Who&apos;s Who
          </button>
        </div>
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input className="input sm:max-w-xs" placeholder="Search by name, country or office…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search political figures" />
        <div className="scroll-thin flex gap-1.5 overflow-x-auto pb-1">
          {GROUPS.map((g) => (
            <button key={g.id} onClick={() => setGroup(g.id)} aria-pressed={group === g.id} className={`shrink-0 rounded-xl px-3 py-1.5 text-sm font-semibold ${group === g.id ? "bg-navy-800 text-white" : "bg-parchment-200 text-navy-800 hover:bg-parchment-100"}`}>
              {g.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((f) => {
          const c = f.country ? COUNTRY_BY_ID.get(f.country) : undefined;
          const seen = player.figuresViewed.includes(f.id);
          return (
            <button key={f.id} onClick={() => openFigure(f.id)} className="group flex items-center gap-3 rounded-2xl border-2 border-parchment-200 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-ocean-400 hover:shadow-md">
              <FigureBadge figure={f} size={52} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 font-display font-semibold text-navy-900">
                  <span className="truncate">{f.name}</span>
                  {seen && !recallOf(cards, f.id) && (
                    <span className="text-land-600" title="Profile opened">
                      <NavIcon.check size={13} />
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs text-navy-700/80">{f.position}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  <span className="chip bg-ocean-400/15 text-ocean-700">{ROLE_LABEL[f.role]}</span>
                  <span className="chip bg-parchment-200 text-navy-800">{c ? `${c.flag} ${c.name}` : f.organization}</span>
                  {recallOf(cards, f.id) && <span className={`chip ${recallOf(cards, f.id)!.cls}`}>{recallOf(cards, f.id)!.label}</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {list.length === 0 && <p className="py-10 text-center text-navy-700/70">No figures match your search.</p>}
      <p className="mt-6 text-xs text-navy-700/60">Photographs come from Wikimedia Commons under open licences; where none is available the profile shows initials. Leadership changes often, so each profile shows the date its office was last checked.</p>
      <DrillRunner drill={DRILLS.find((d) => d.id === practice) ?? null} onClose={() => setPractice(null)} />
    </SectionPanel>
  );
}
