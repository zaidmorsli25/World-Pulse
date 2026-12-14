import { handler, HttpError, json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

/** Everything stored about the signed-in player, as one JSON object they can download. */
export const GET = handler({ auth: true, limit: 10 }, async ({ userId }) => {
  const store = getStore();
  const [user, player, ledger] = await Promise.all([store.getUser(userId!), store.loadPlayer(userId!), store.listLedger(userId!, 1000)]);
  if (!user) throw new HttpError(401, "Account not found. Please log in again.", "unauthenticated");
  // friends are listed by name only: their account ids are not this player's data
  const career = player?.career ? { ...player.career, friends: (player.career.friends ?? []).map((f) => ({ n: f.n })) } : undefined;
  return json({
    exportedAt: new Date().toISOString(),
    about: "This is everything WorldPulse stores for your account: your sign-up details, your game progress and your coin and XP history.",
    account: { email: user.email, username: user.username, createdAt: user.createdAt },
    progress: player ? { ...player, career } : null,
    history: ledger.map(({ kind, coins, xp, note, at }) => ({ kind, coins, xp, note, at })),
  });
});
