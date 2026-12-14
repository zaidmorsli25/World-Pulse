import { after } from "next/server";
import { z } from "zod";
import { toPublicDaily } from "@/lib/game/daily";
import { cleanGroupName, DUEL_SIZE, duelQuiz, duelSettled, finishDuel, isDuelTopic, MAX_FRIENDS, MAX_GROUPS, setFriends, setGroups, winDuel } from "@/lib/game/social";
import { handler, HttpError, json } from "@/lib/server/http";
import { requestClock, withPlayer } from "@/lib/server/players";
import { addToInbox, bumpMetric, duelRow, friendRows, groupFull, newDuelId, newGroupCode, pushCard, pushLeague, readCard, readDuel, readGroup, readInbox, saveDuel, saveGroup, type Duel } from "@/lib/server/social";
import { getStore } from "@/lib/server/store";
import type { GameEvents, PlayerState } from "@/lib/types";

const name = z.string().min(2).max(40);
const duelId = z.string().min(6).max(24).regex(/^[a-z0-9]+$/);
const code = z.string().length(6).regex(/^[A-Za-z0-9]+$/);
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("overview") }),
  z.object({ action: z.literal("friend_add"), name }),
  z.object({ action: z.literal("friend_remove"), name }),
  z.object({ action: z.literal("duel_create"), name, topic: z.string().max(20) }),
  z.object({ action: z.literal("duel_open"), id: duelId }),
  z.object({ action: z.literal("duel_answer"), id: duelId, index: z.number().int().min(0).max(DUEL_SIZE - 1), choice: z.number().int().min(0).max(5) }),
  z.object({ action: z.literal("group_create"), name: z.string().min(3).max(40) }),
  z.object({ action: z.literal("group_join"), code }),
  z.object({ action: z.literal("group_leave"), code }),
  z.object({ action: z.literal("group_view"), code }),
]);
type Action = z.infer<typeof Body>;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const noEvents = (): GameEvents => ({ achievements: [], coins: 0, xp: 0 });
const off = () => new HttpError(403, "Friends and challenges are turned off in your settings. Turn them on to use this.", "social_off");

export const POST = handler({ auth: true, body: Body, limit: 90 }, async ({ userId, body }) => {
  const a = body as Action;
  const me = userId!;
  const clock = await requestClock();
  const store = getStore();
  let { state, events } = await withPlayer(me);
  const apply = async (mutate: (p: PlayerState, now: Date) => ReturnType<typeof setFriends>) => {
    const r = await withPlayer(me, mutate);
    state = r.state;
    events = r.events;
    return r;
  };
  const open = state.career?.prefs?.social !== "off";
  const friends = () => state.career?.friends ?? [];
  const groups = () => state.career?.groups ?? [];
  let data: Record<string, unknown> = {};

  /** Duels in the inbox, newest first. Pays any win or tie that has not been paid yet. */
  const duelList = async () => {
    const ids = await readInbox(me);
    const duels = (await Promise.all(ids.map((id) => readDuel(id)))).filter((d): d is Duel => !!d && (d.a.id === me || d.b.id === me));
    const rows = duels.map((d) => duelRow(d, me));
    let won = 0;
    for (const r of rows) {
      if ((r.status === "won" || r.status === "tied") && !duelSettled(state, r.id)) {
        const paid = await apply((p, now) => winDuel(p, r.id, r.status === "won" ? "win" : "tie", r.rival, now)).catch(() => null);
        won += (paid?.result as { coins?: number } | undefined)?.coins ?? 0;
      }
    }
    return { rows, won };
  };

  switch (a.action) {
    case "overview": {
      // the card is refreshed here too, so a player who only opens this page still shows up for friends
      await pushCard(state, clock);
      const [rows, list] = await Promise.all([friendRows(friends(), clock), duelList()]);
      data = { open, friends: rows, duels: list.rows, duelCoins: list.won, groups: groups() };
      break;
    }
    case "friend_add": {
      if (!open) throw off();
      if (same(a.name, state.username)) throw new HttpError(400, "That is your own name.", "self");
      if (friends().length >= MAX_FRIENDS) throw new HttpError(400, `You can follow up to ${MAX_FRIENDS} friends.`, "full");
      if (!/^[\p{L}\p{N} ._-]{2,40}$/u.test(a.name)) throw new HttpError(404, "No player has that name. Check the spelling.", "not_found");
      const user = await store.findUserByUsername(a.name.trim()).catch(() => null);
      const card = user ? await readCard(user.id) : null;
      // one answer for "no such player" and "that player keeps friends off", so names cannot be probed
      if (!user || !same(user.username, a.name) || (card && !card.open)) throw new HttpError(404, "No player with that name can be added. Check the spelling, or ask them to turn friends on in Settings.", "not_found");
      if (!friends().some((f) => f.id === user.id)) await apply((p, now) => setFriends(p, [...(p.career?.friends ?? []), { id: user.id, n: user.username }], now));
      after(() => bumpMetric("friend_added"));
      data = { friends: await friendRows(friends(), clock) };
      break;
    }
    case "friend_remove": {
      await apply((p, now) => setFriends(p, (p.career?.friends ?? []).filter((f) => !same(f.n, a.name)), now));
      data = { friends: await friendRows(friends(), clock) };
      break;
    }
    case "duel_create": {
      if (!open) throw off();
      if (!isDuelTopic(a.topic)) throw new HttpError(400, "Pick a topic for the duel.", "bad_topic");
      const friend = friends().find((f) => same(f.n, a.name));
      if (!friend) throw new HttpError(404, "Add this player as a friend first.", "not_friend");
      const card = await readCard(friend.id);
      if (card && !card.open) throw new HttpError(403, "This player is not accepting challenges.", "closed");
      const mine = (await Promise.all((await readInbox(me)).map((id) => readDuel(id)))).filter((d): d is Duel => !!d);
      if (mine.filter((d) => d.a.id === me && d.b.res.length < DUEL_SIZE).length >= 8) throw new HttpError(429, "You have 8 challenges waiting for an answer. Give your friends time to play them.", "too_many");
      const duel: Duel = { id: newDuelId(), topic: a.topic, at: clock.toISOString(), a: { id: me, n: state.username, res: "" }, b: { id: friend.id, n: card?.n ?? friend.n, res: "" } };
      await saveDuel(duel);
      await Promise.all([addToInbox(me, duel.id), addToInbox(friend.id, duel.id)]);
      after(() => bumpMetric("duel_created"));
      data = { duel: duelRow(duel, me) };
      break;
    }
    case "duel_open":
    case "duel_answer": {
      const duel = await readDuel(a.id);
      if (!duel || (duel.a.id !== me && duel.b.id !== me)) throw new HttpError(404, "That duel no longer exists.", "not_found");
      const side = duel.a.id === me ? duel.a : duel.b;
      const qs = duelQuiz(duel.id, duel.topic);
      if (a.action === "duel_answer") {
        if (a.index !== side.res.length || a.index >= qs.length) throw new HttpError(409, "That question was already answered.", "out_of_order");
        const q = qs[a.index];
        if (a.choice >= q.choices.length) throw new HttpError(400, "Invalid choice.", "bad_choice");
        const correct = a.choice === q.answer;
        side.res += correct ? "1" : "0";
        await saveDuel(duel);
        let xp = 0;
        if (side.res.length >= qs.length) {
          const r = await apply((p, now) => finishDuel(p, duel.id, duel.topic, side.res, now));
          xp = (r.result as { xp?: number } | undefined)?.xp ?? 0;
          after(() => bumpMetric("duel_finished"));
        }
        data = { correct, answer: q.answer, why: q.why, xp };
      }
      const list = side.res.length >= qs.length ? await duelList() : null;
      data = { ...data, duel: duelRow((await readDuel(duel.id)) ?? duel, me), questions: toPublicDaily(qs), answers: qs.slice(0, side.res.length).map((q) => ({ answer: q.answer, why: q.why })), duelCoins: list?.won ?? 0 };
      break;
    }
    case "group_create": {
      const clean = cleanGroupName(a.name);
      if (!clean) throw new HttpError(400, "Use 3 to 40 letters, numbers and spaces for the group name.", "bad_name");
      if (groups().length >= MAX_GROUPS) throw new HttpError(400, `You can be in up to ${MAX_GROUPS} groups.`, "full");
      let groupCode = newGroupCode();
      for (let i = 0; i < 4 && (await readGroup(groupCode)); i++) groupCode = newGroupCode();
      await saveGroup({ code: groupCode, name: clean, owner: me, at: clock.toISOString(), members: { [me]: state.username } });
      await apply((p, now) => setGroups(p, [...(p.career?.groups ?? []), { code: groupCode, name: clean }], now));
      after(() => bumpMetric("group_created"));
      data = { groups: groups(), code: groupCode };
      break;
    }
    case "group_join": {
      const groupCode = a.code.toUpperCase();
      const g = await readGroup(groupCode);
      if (!g) throw new HttpError(404, "No group has that code. Check it with whoever invited you.", "not_found");
      if (!g.members[me]) {
        if (groups().length >= MAX_GROUPS) throw new HttpError(400, `You can be in up to ${MAX_GROUPS} groups.`, "full");
        if (groupFull(g)) throw new HttpError(400, "That group is full.", "group_full");
        g.members[me] = state.username;
        await saveGroup(g);
      }
      if (!groups().some((x) => x.code === groupCode)) await apply((p, now) => setGroups(p, [...(p.career?.groups ?? []), { code: groupCode, name: g.name }], now));
      await pushCard(state, clock);
      data = { groups: groups(), code: groupCode };
      break;
    }
    case "group_leave": {
      const groupCode = a.code.toUpperCase();
      const g = await readGroup(groupCode);
      if (g?.members[me]) {
        delete g.members[me];
        await saveGroup(g);
      }
      await apply((p, now) => setGroups(p, (p.career?.groups ?? []).filter((x) => x.code !== groupCode), now));
      data = { groups: groups() };
      break;
    }
    case "group_view": {
      const groupCode = a.code.toUpperCase();
      const g = await readGroup(groupCode);
      if (!g || !g.members[me]) throw new HttpError(404, "You are not in that group.", "not_found");
      await pushCard(state, clock);
      const ids = Object.keys(g.members);
      const rows = await friendRows(ids.map((id) => ({ id, n: g.members[id] })), clock);
      // group members chose to join, so the table shows everyone; only the name is shown for players who keep friends off
      const table = rows.map((r, i) => ({ ...r, me: ids[i] === me })).sort((x, y) => y.weekXp - x.weekXp || x.name.localeCompare(y.name));
      data = { group: { code: g.code, name: g.name, owner: g.owner === me, size: ids.length }, table };
      break;
    }
  }
  // a finished duel can change weekly XP
  if (a.action === "duel_answer") after(async () => void (await pushLeague(state, clock)));
  if (a.action !== "overview") after(() => pushCard(state, clock));
  return json({ player: state, events: events ?? noEvents(), data });
});
