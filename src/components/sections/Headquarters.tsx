"use client";
// The HQ is a building: one floor per room. Office and Library are free; the rest are bought with coins.
import { useEffect, useMemo, useState } from "react";
import { useWorld } from "@/lib/client/world";
import { readSetting } from "@/lib/client/settings";
import dynamic from "next/dynamic";
import { hasWebGL } from "../hq3d/support";
import { AnimatePresence, motion } from "framer-motion";
import { CATALOG_BY_ID } from "@/lib/game/catalog";
import { RANKS } from "@/lib/config";
import { levelFromXp } from "@/lib/game/progression";
import { sound } from "@/lib/client/sound";
import { useGame } from "../game/GameProvider";
import { Building, FLOOR_ORDER, RoomDiorama, type FloorState, type RoomId } from "../hq/Building";
import { BriefingRoom, LibraryRoom, OfficeRoom, ROOM_INFO, RooftopRoom, SituationRoom } from "../hq/Rooms";
import { SectionPanel } from "../ui/bits";
import { useLayer } from "../ui/Modal";
import { BriefingScene, LibraryScene, OfficeScene, RooftopScene, SituationScene } from "../hq/Scenes";
import { Actor, RoomStage } from "../hq/Stage";

// If the 3D code can't load (offline before it was ever cached), fall back to the drawn rooms.
function Failed3D() {
  useEffect(() => {
    window.dispatchEvent(new Event("wp-3d-failed"));
  }, []);
  return null;
}
const Room3D = dynamic(() => import("../hq3d/Room3D").then((m) => m.Room3D).catch(() => Failed3D as unknown as typeof import("../hq3d/Room3D").Room3D), { ssr: false, loading: () => <div className="absolute inset-0 grid place-items-center bg-navy-950 text-sm font-semibold text-white/70">Opening the room…</div> });

const ROOM_PANEL: Record<RoomId, string> = { office: "Decorate", library: "Your trend books", situation: "Story tracker", briefing: "Fact or opinion?", rooftop: "Capital spotter" };
import { Coin, NavIcon } from "../ui/icons";

const ROOM_VIEW: Record<RoomId, () => React.ReactElement> = {
  office: OfficeRoom,
  library: LibraryRoom,
  briefing: BriefingRoom,
  situation: SituationRoom,
  rooftop: RooftopRoom,
};

export function HeadquartersSection() {
  const { player, backend, run, go, trends, toast, news, openBook, openEvent } = useGame();
  const [room, setRoom] = useState<RoomId | null>(null);
  useLayer(!!room, () => setRoom(null)); // Back leaves the room, not the building
  const [hover, setHover] = useState<RoomId | null>(null);
  const [busy, setBusy] = useState(false);
  const [askN, setAsk] = useState(0);
  const rank = levelFromXp(player.xp).rankIndex;
  const { world } = useWorld();
  const [three, setThree] = useState(false);
  useEffect(() => {
    setThree(hasWebGL() && readSetting("rooms3d"));
    const off = () => setThree(false);
    window.addEventListener("wp-3d-failed", off);
    return () => window.removeEventListener("wp-3d-failed", off);
  }, []);
  const hour = new Date().getHours();
  const now = useMemo(() => new Date(), [hour]); // eslint-disable-line react-hooks/exhaustive-deps
  const books = trends.filter((t) => player.trendBooks?.[t.id]?.following).map((t) => t.color);

  const state = (r: RoomId) => {
    const id = ROOM_INFO[r].item;
    const item = id ? CATALOG_BY_ID.get(id) : undefined;
    const locked = !!item && !player.inventory.includes(item.id);
    const rankLocked = !!item && rank < item.minRank;
    return { item, locked, rankLocked };
  };
  const floors: FloorState[] = FLOOR_ORDER.map((r) => {
    const { item, locked, rankLocked } = state(r);
    return { room: r, name: ROOM_INFO[r].name, locked, lockLabel: locked && item ? (rankLocked ? `Rank: ${RANKS[item.minRank].name}` : `${item.price} coins`) : undefined };
  });

  const unlock = async (r: RoomId) => {
    const { item } = state(r);
    if (!item || busy) return;
    setBusy(true);
    const res = await run(backend.buy(item.id));
    setBusy(false);
    if (res) {
      sound.play("purchase");
      toast({ kind: "coins", title: `${ROOM_INFO[r].name} unlocked`, body: "Step inside to try it." });
      setRoom(r);
    }
  };
  const enter = (r: RoomId) => {
    sound.play("open");
    setAsk(0);
    setRoom(r);
  };

  if (room && !state(room).locked) {
    const View = ROOM_VIEW[room];
    const stageFloors = FLOOR_ORDER.map((r) => ({ id: r, name: ROOM_INFO[r].name, locked: state(r).locked }));
    const ask = () => setAsk((n) => n + 1);
    const scene =
      room === "office" ? (
        <OfficeScene player={player} onDesk={() => go("briefing")} onMap={() => go("map")} onShelf={() => enter("library")} onDecorate={ask} onProfile={() => go("profile")} />
      ) : room === "library" ? (
        <LibraryScene player={player} trends={trends} onBook={(id) => openBook(id)} onFollow={ask} onMap={() => go("map")} />
      ) : room === "situation" ? (
        <SituationScene events={news?.events ?? []} player={player} onEvent={(id) => openEvent(id)} onMap={() => go("map")} onPanel={ask} />
      ) : room === "briefing" ? (
        <BriefingScene events={news?.events ?? []} onEvent={(id) => openEvent(id)} onPanel={ask} />
      ) : (
        <RooftopScene onTelescope={ask} onMap={() => go("map")} />
      );
    const actor =
      room === "office" ? { left: 6, bottom: 4, width: 13 } : room === "library" ? { left: 51, bottom: 5, width: 11 } : room === "situation" ? { left: 64, bottom: 4, width: 11 } : room === "briefing" ? { left: 5, bottom: 4, width: 11 } : { left: 74, bottom: 6, width: 10 };
    return (
      <SectionPanel
        title={ROOM_INFO[room].name}
        subtitle={ROOM_INFO[room].learn}
        actions={
          <button className="btn btn-ghost" onClick={() => setRoom(null)}>
            ← Back to the building
          </button>
        }
      >
        <RoomStage
          key={room}
          room={room}
          name={ROOM_INFO[room].name}
          floors={stageFloors}
          onGo={(id) => enter(id as RoomId)}
          scene={scene}
          overlay={<Actor player={player} {...actor} />}
          panel={<View />}
          panelLabel={ROOM_PANEL[room]}
          sky={room === "rooftop" ? "#0b1430" : room === "situation" ? "#0b121c" : "#1b1410"}
          openPanel={askN}
          stage3d={
            three
              ? (hints) => (
                  <Room3D
                    room={room}
                    hints={hints}
                    data={{ player, world, trends, events: news?.events ?? [], now }}
                    onHot={(key, arg) => {
                      if (key === "briefing") go("briefing");
                      else if (key === "map") go("map");
                      else if (key === "library") enter("library");
                      else if (key === "profile") go("profile");
                      else if (key === "book" && arg) openBook(arg);
                      else if (key === "event" && arg) openEvent(arg);
                      else if (key === "decorate" || key === "follow" || key === "panel") ask();
                    }}
                  />
                )
              : undefined
          }
        />
      </SectionPanel>
    );
  }

  return (
    <SectionPanel
      title="Headquarters"
      subtitle="Your building. Every floor teaches you something about the world."
      actions={
        <button className="btn btn-primary" onClick={() => go("shop")}>
          Visit shop
        </button>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="relative min-w-0 rounded-3xl bg-gradient-to-b from-[#bfe0f5] via-[#e6f2f8] to-parchment-100 p-2">
          <div className="mx-auto aspect-[5/6] w-full max-w-[22rem] sm:max-w-[34rem]">
            <Building floors={floors} hover={hover} onHover={setHover} onPick={(r) => (state(r).locked ? setHover(r) : enter(r))} books={books} />
          </div>
          <p className="pb-1 text-center text-xs font-semibold text-navy-700/70">Tap a floor to go inside</p>
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] content-start gap-2.5">
          {[...FLOOR_ORDER].reverse().map((r) => {
            const { item, locked, rankLocked } = state(r);
            const short = !!item && player.coins < item.price;
            return (
              <li key={r}>
                <motion.div layout onPointerEnter={() => setHover(r)} onPointerLeave={() => setHover(null)} className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-2.5 transition ${hover === r ? "border-gold-400 shadow-pop" : "border-parchment-200"}`}>
                  <div className={`h-14 w-16 shrink-0 max-[340px]:hidden ${locked ? "opacity-60 grayscale" : ""}`}>
                    <RoomDiorama room={r} books={books} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-navy-900">{ROOM_INFO[r].name}</div>
                    <p className="line-clamp-2 text-xs text-navy-700/80">{ROOM_INFO[r].learn}</p>
                  </div>
                  {!locked ? (
                    <button className="btn btn-blue shrink-0 !px-3 !py-1.5 text-sm" onClick={() => enter(r)}>
                      Enter
                    </button>
                  ) : rankLocked ? (
                    <span className="chip shrink-0 bg-parchment-100 text-navy-700"><NavIcon.lock size={11} className="inline-block align-[-2px]" /> {RANKS[item!.minRank].name}</span>
                  ) : (
                    <button className="btn btn-primary shrink-0 !px-3 !py-1.5 text-sm" disabled={busy || short} onClick={() => unlock(r)} title={short ? `You need ${item!.price - player.coins} more coins` : undefined}>
                      <span className="inline-flex items-center gap-1">
                        Unlock <Coin size={16} /> {item!.price}
                      </span>
                    </button>
                  )}
                </motion.div>
              </li>
            );
          })}
          <AnimatePresence>
            {hover && state(hover).locked && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-navy-700/70">
                {state(hover).rankLocked ? "Earn XP from quizzes and briefings to reach the rank this floor needs." : "Earn coins from quizzes to unlock this floor."}
              </motion.p>
            )}
          </AnimatePresence>
        </ul>
      </div>
    </SectionPanel>
  );
}
