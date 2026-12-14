import { z } from "zod";
import { signIn } from "@/lib/server/auth";
import { handler, HttpError, json } from "@/lib/server/http";
import { destroySession } from "@/lib/server/session";
import { readGroup, saveGroup } from "@/lib/server/social";
import { getStore } from "@/lib/server/store";
import { weekKey } from "@/lib/game/career";

const Body = z.object({ password: z.string().min(1).max(200) });

/** Deletes the signed-in account for good. The password is asked again so a borrowed session cannot do it. */
export const POST = handler({ auth: true, body: Body, limit: 5 }, async ({ userId, body }) => {
  const store = getStore();
  const user = await store.getUser(userId!);
  if (!user) throw new HttpError(401, "Account not found. Please log in again.", "unauthenticated");
  const checked = await signIn(user.email, body.password).catch((e: unknown) => {
    if (e instanceof HttpError && e.status === 401) throw new HttpError(401, "That password is not correct, so nothing was deleted.", "bad_credentials");
    throw e;
  });
  if (checked !== userId) throw new HttpError(401, "That password is not correct, so nothing was deleted.", "bad_credentials");
  // take the player out of shared records first: groups, the public card and the duel inbox
  const player = await store.loadPlayer(userId!).catch(() => null);
  for (const g of player?.career?.groups ?? []) {
    const group = await readGroup(g.code);
    if (group?.members[userId!]) {
      delete group.members[userId!];
      await saveGroup(group).catch(() => {});
    }
  }
  const week = `league:${weekKey(new Date())}`;
  const board = await store.getMeta<Record<string, unknown>>(week).catch(() => null);
  if (board && userId! in board) {
    delete board[userId!];
    await store.setMeta(week, board).catch(() => {});
  }
  await Promise.all([store.setMeta(`card:${userId}`, null).catch(() => {}), store.setMeta(`inbox:${userId}`, null).catch(() => {})]);
  await store.deleteUser(userId!);
  await destroySession();
  return json({ ok: true });
});
