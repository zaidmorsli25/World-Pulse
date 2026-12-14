import { after } from "next/server";
import { z } from "zod";
import { handler, json } from "@/lib/server/http";
import { bumpMetric } from "@/lib/server/social";

/** Anonymous counters the browser may add to: a fixed list of names, nothing about who or what. */
const Body = z.object({ name: z.enum(["source_open", "try_lesson_start", "try_lesson_done", "try_signup_click"]) });

export const POST = handler({ body: Body, limit: 30 }, async ({ body }) => {
  after(() => bumpMetric(body.name));
  return json({ ok: true });
});
