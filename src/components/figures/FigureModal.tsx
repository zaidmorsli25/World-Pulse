"use client";
import { FIGURES, FIGURES_BY_ID, ROLE_LABEL, type FigureRole } from "@/data/figures";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { COUNTRY_BY_ID } from "@/lib/client/world";
import { useGame } from "../game/GameProvider";
import { fmtDay } from "../ui/bits";
import { CATEGORY_META, CategoryIcon, NavIcon } from "../ui/icons";
import { Modal, useFocusTrap, useLayer } from "../ui/Modal";
import { usePortrait } from "@/lib/client/portraits";
import { FigureBadge } from "./FigureBadge";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import type { Figure } from "@/data/figures";

/** Wikimedia thumbnails are 320px wide; ask for a sharper copy when the photo is enlarged. */
const bigger = (url: string) => url.replace(/\/(\d{2,4})px-([^/]+)$/, (_m, _w, rest) => `/800px-${rest}`);

/** Click the portrait to see it large; click anywhere (or press Escape) to close. */
function PhotoZoom({ f }: { f: Figure }) {
  const photo = usePortrait(f.id);
  const p = f.portrait ?? photo;
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useLayer(open, () => setOpen(false));
  useFocusTrap(open && !!src, box);
  if (!p) return <FigureBadge figure={f} size={76} />;
  return (
    <>
      <button
        onClick={() => {
          setSrc(bigger(p.url));
          setOpen(true);
        }}
        className="group relative shrink-0 rounded-2xl outline-none ring-gold-400 transition hover:scale-105 focus-visible:ring-4"
        aria-label={`Enlarge photo of ${f.name}`}
        title="Click to enlarge"
      >
        <FigureBadge figure={f} size={76} />
        <span className="absolute -left-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gold-400 text-navy-900 shadow transition group-hover:scale-110" aria-hidden>
          <NavIcon.search size={13} />
        </span>
      </button>
      <AnimatePresence>
        {open && src && (
          <motion.div
            ref={box}
            tabIndex={-1}
            className="fixed inset-0 z-[90] grid cursor-zoom-out place-items-center bg-navy-950/85 p-4 outline-none backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`Photo of ${f.name}`}
          >
            <motion.figure initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} transition={{ type: "spring", stiffness: 300, damping: 26 }} className="flex max-h-full flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={f.name} onError={() => src !== p.url && setSrc(p.url)} className="max-h-[78dvh] w-auto max-w-[min(92vw,640px)] rounded-3xl object-contain shadow-2xl ring-4 ring-white/80" />
              <figcaption className="mt-3 text-center text-white">
                <span className="block font-display text-xl font-bold">{f.name}</span>
                <span className="block text-sm text-white/75">{f.position}</span>
                <span className="mt-1 block text-xs text-white/55">
                  Photo: {p.credit} ({p.license}) · click anywhere to close
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function yearsSince(iso: string) {
  const ms = Date.now() - Date.parse(iso);
  const y = Math.floor(ms / (365.25 * 86400000));
  const m = Math.floor((ms % (365.25 * 86400000)) / (30.44 * 86400000));
  return y > 0 ? `${y} yr${y > 1 ? "s" : ""}${m ? ` ${m} mo` : ""}` : `${m} months`;
}

/** What an office of this kind does. General descriptions: the details differ by constitution. */
const OFFICE: Record<FigureRole, string> = {
  head_of_state: "The head of state represents the country, signs laws and treaties and often commands the armed forces. In a parliamentary system the role is mostly ceremonial and day-to-day power sits with the head of government.",
  head_of_government: "The head of government runs the cabinet and the daily business of the state, sets the policy agenda and answers to parliament, which can usually remove them.",
  head_of_state_and_government: "One person is both head of state and head of government: they represent the country, lead the executive, appoint ministers and usually command the armed forces.",
  monarch: "A monarch is a hereditary head of state. In a constitutional monarchy the role is ceremonial and elected ministers govern; in an absolute monarchy the monarch rules directly.",
  foreign_minister: "The foreign minister is the country's chief diplomat: they run the foreign ministry and its embassies, negotiate with other governments and speak for the country abroad.",
  minister: "A minister leads one government department, proposes its policies and budget and answers for it in cabinet and, in most systems, in parliament.",
  deputy: "A deputy leader stands in for the leader, often chairs parts of government business and is usually first in line if the leader can no longer serve.",
  opposition: "The opposition leader heads the largest party outside government. Their job is to challenge the government, offer an alternative and be ready to govern after the next election.",
  party_leader: "A party leader sets their party's direction and leads it in elections and coalition talks. They may hold great influence without holding a government office.",
  org_leader: "The head of an international organization runs its staff and speaks for it, but can act only within what the member states agree.",
  business_leader: "A business leader holds no public office. Their influence comes from investment, technology and jobs, which governments court and regulate.",
};

const HEAD_ROLES = new Set<FigureRole>(["head_of_state", "head_of_government", "head_of_state_and_government", "monarch"]);

/** A small, dated map of who this person works with: same government, opposition, and their country's main groupings. */
function Connections({ f, onOpen }: { f: Figure; onOpen: (id: string) => void }) {
  const peers = FIGURES.filter((o) => o.id !== f.id && ((f.country && o.country === f.country) || (!f.country && f.organization && o.organization === f.organization))).slice(0, 6);
  const memberships = f.country && HEAD_ROLES.has(f.role) ? (COUNTRY_PROFILES[f.country]?.memberships ?? []).slice(0, 5) : [];
  if (!peers.length && !memberships.length) return null;
  const relation = (o: Figure) => (o.role === "opposition" ? "opposes the government" : o.role === "party_leader" ? "leads a party" : HEAD_ROLES.has(o.role) ? ROLE_LABEL[o.role].toLowerCase() : o.role === "business_leader" ? "business figure" : "in the same government");
  return (
    <section>
      <h3 className="mb-1 font-display text-lg font-bold text-navy-900">Who they work with</h3>
      <p className="mb-2 text-xs text-navy-700/70">Roles as checked on {fmtDay(f.verifiedAsOf)}. Working relationships change with elections and reshuffles.</p>
      <div className="relative rounded-2xl bg-parchment-100 p-3">
        <div className="mx-auto mb-2 w-fit rounded-xl bg-navy-800 px-3 py-1.5 text-center text-sm font-bold text-white">{f.name}</div>
        {peers.length > 0 && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5 sm:grid-cols-2">
            {peers.map((o) => (
              <li key={o.id} className="min-w-0">
                <button onClick={() => onOpen(o.id)} className="flex w-full items-center gap-2 rounded-xl border-2 border-parchment-200 bg-white p-2 text-left transition hover:border-ocean-400">
                  <FigureBadge figure={o} size={34} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-navy-900">{o.name}</span>
                    <span className="block truncate text-[11px] text-navy-700/80">
                      {o.position} · {relation(o)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {memberships.length > 0 && (
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-navy-800">
            <span className="font-semibold">Sits at the table of:</span>
            {memberships.map((m) => (
              <span key={m} className="chip bg-white text-navy-800 ring-1 ring-parchment-200">
                {m}
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}

export function FigureModal() {
  const { figureId, openFigure, news, openEvent, flyToCountry, openCountry, go, player } = useGame();
  const f = figureId ? FIGURES_BY_ID.get(figureId) : undefined;
  const photo = usePortrait(f?.id);
  const country = f?.country ? COUNTRY_BY_ID.get(f.country) : undefined;
  const related = f ? (news?.events ?? []).filter((e) => e.figures.includes(f.id) || e.briefing.involved.some((i) => i.ref === f.id)) : [];
  return (
    <Modal open={!!f} onClose={() => openFigure(null)} label={f ? `Profile: ${f.name}` : "Profile"}>
      {f && (
        <div className="scroll-thin overflow-y-auto">
          <header className="flex items-center gap-4 bg-gradient-to-br from-navy-800 to-navy-600 px-6 pb-5 pt-7 text-white">
            <PhotoZoom f={f} />
            <div className="pr-8">
              <h2 className="font-display text-2xl font-bold leading-tight">{f.name}</h2>
              <p className="text-sm text-white/85">{f.position}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <span className="chip bg-gold-400 text-navy-900">{ROLE_LABEL[f.role]}</span>
                {country && (
                  <span className="chip bg-white/15 text-white">
                    {country.flag} {country.name}
                  </span>
                )}
                {f.organization && <span className="chip bg-white/15 text-white">{f.organization}</span>}
              </div>
            </div>
          </header>
          <div className="space-y-5 px-6 py-5">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-parchment-100 p-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-navy-700/70">Affiliation</dt>
                <dd className="mt-0.5 font-semibold text-navy-900">{f.affiliation ?? "Non-partisan / not applicable"}</dd>
              </div>
              <div className="rounded-2xl bg-parchment-100 p-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-navy-700/70">Time in role</dt>
                <dd className="mt-0.5 font-semibold text-navy-900">
                  {f.approxSince ? (
                    <>since {f.inOfficeSince.slice(0, 4)}</>
                  ) : (
                    <>
                      {yearsSince(f.inOfficeSince)} <span className="font-normal text-navy-700/80">(since {fmtDay(f.inOfficeSince)})</span>
                    </>
                  )}
                </dd>
              </div>
            </dl>
            {f.watch && <p className="rounded-xl bg-gold-300/30 px-3 py-2 text-sm text-navy-900">{f.watch}</p>}
            {(() => {
              const k = player.career?.cards?.[`F:${f.id}`];
              return (
                <p className="flex items-start gap-2 rounded-xl bg-ocean-400/10 px-3 py-2 text-sm text-navy-900">
                  <span className="mt-0.5 text-ocean-700">
                    <NavIcon.cards size={16} />
                  </span>
                  {k ? (k.box >= 5 ? "You know this one: you have recalled it over several weeks." : k.right > 0 ? `You have recalled this profile ${k.right} time${k.right === 1 ? "" : "s"}. It returns in your review cards until it sticks.` : "This profile is in your review cards. You will be asked about it soon.") : "Reading is a start. This profile is joining your review cards, so you will be asked to recall it later."}
                </p>
              );
            })()}
            <section>
              <h3 className="mb-1 font-display text-lg font-bold text-navy-900">What this office does</h3>
              <p className="leading-relaxed text-navy-900">{OFFICE[f.role]}</p>
              {country && COUNTRY_PROFILES[country.id]?.government && HEAD_ROLES.has(f.role) && (
                <p className="mt-1 text-sm text-navy-700">
                  {country.name}&apos;s system: <b>{COUNTRY_PROFILES[country.id].government}</b>.
                </p>
              )}
            </section>
            <section>
              <h3 className="mb-1 font-display text-lg font-bold text-navy-900">Biography</h3>
              <p className="leading-relaxed text-navy-900">{f.bio}</p>
            </section>
            <section>
              <h3 className="mb-1 font-display text-lg font-bold text-navy-900">Major policy positions</h3>
              <ul className="list-disc space-y-1 pl-5 text-navy-900">
                {f.policies.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-1 font-display text-lg font-bold text-navy-900">Why they matter now</h3>
              <p className="leading-relaxed text-navy-900">{f.relevance}</p>
            </section>
            <Connections f={f} onOpen={(id) => openFigure(id)} />
            {related.length > 0 && (
              <section>
                <h3 className="mb-2 font-display text-lg font-bold text-navy-900">Related news events</h3>
                <div className="space-y-2">
                  {related.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        openFigure(null);
                        go("map");
                        openEvent(e.id);
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left text-white"
                      style={{ background: `linear-gradient(135deg, ${CATEGORY_META[e.category].color}, ${CATEGORY_META[e.category].dark})` }}
                    >
                      <CategoryIcon category={e.category} size={24} />
                      <span className="text-sm font-semibold">
                        {e.title}
                        {e.isDemo && <span className="font-normal text-white/80"> · demo scenario</span>}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-parchment-200 pt-4">
              <p className="text-xs text-navy-700/70">
                Office details verified as of {fmtDay(f.verifiedAsOf)}.
                {photo && (
                  <>
                    {" "}
                    Photo:{" "}
                    <a href={photo.source} target="_blank" rel="noreferrer" className="underline">
                      {photo.credit}
                    </a>
                    , {photo.license}, via Wikimedia Commons.
                  </>
                )}
              </p>
              {country && (
                <button
                  className="btn btn-blue !py-2 text-sm"
                  onClick={() => {
                    openFigure(null);
                    flyToCountry(country.id);
                    openCountry(country.id);
                  }}
                >
                  Show {country.name} on map
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
