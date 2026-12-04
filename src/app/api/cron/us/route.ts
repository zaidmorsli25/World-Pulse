import { z } from "zod";
import { FIGURES } from "@/data/figures";
import { BriefingSchema } from "@/lib/news/summarize";
import { getContent, invalidateContent } from "@/lib/server/content";
import { describeError, requireCronSecret } from "@/lib/server/cronAuth";
import { handler, json } from "@/lib/server/http";
import { loadUsNews, publishUs, UsPublishBody, US_MAX_AGE_DAYS, US_RULES, usCandidates } from "@/lib/server/usNews";
import { APPROVED_PUBLICATIONS } from "@/lib/types";
import { US_STATES, US_TOPIC_META, US_TOPICS } from "@/lib/us";

export const maxDuration = 60;

const STORY_SHAPE = {
  usState: "USPS code of where the story happens; \"DC\" for federal Washington stories",
  usTopic: `one of ${US_TOPICS.join(", ")}`,
  place: "short place name for the marker, e.g. \"Washington, DC\"",
  lat: "optional: exact latitude of a city inside the U.S. (omit to use the state's centre, or the Capitol for DC)",
  lng: "optional: exact longitude",
  replaces: "optional: ids of live U.S. stories this one updates (they are removed)",
  articles: "1 to 12 articles you read: {ref (label your claims cite, e.g. a1), publication (exact approved name), headline, url (on that publication's own domain), publishedAt (ISO), summary (what it reports, your own words), wireCopyOf (set to \"Associated Press\" when e.g. NPR runs an AP story)}",
  briefing: "the briefing + quiz, matching briefingJsonSchema; claims cite article refs in \"sources\"",
};

/**
 * U.S. Focus desk, step 1. The scheduled news task reads the house rules for U.S. stories, the
 * U.S. stories already live, and fresh U.S. candidates from the approved outlets' U.S. sections.
 */
export const GET = handler({ limit: 10 }, async ({ req }) => {
  requireCronSecret(req);
  const limit = Math.min(25, Math.max(1, Number(new URL(req.url).searchParams.get("limit")) || 12));
  try {
    const [us, c] = await Promise.all([loadUsNews(), getContent()]);
    const covered = new Set([...us.events, ...c.events].flatMap((e) => e.sources.map((s) => s.url).filter((u): u is string => !!u)));
    const candidates = await usCandidates(covered, limit);
    return json({
      rules: US_RULES,
      storyShape: STORY_SHAPE,
      approvedPublications: APPROVED_PUBLICATIONS,
      briefingJsonSchema: z.toJSONSchema(BriefingSchema),
      figureDirectory: FIGURES.map((f) => ({ id: f.id, name: f.name, position: f.position })),
      states: US_STATES.map((s) => ({ code: s.code, name: s.name })),
      topics: US_TOPICS.map((t) => ({ id: t, label: US_TOPIC_META[t].label })),
      keepDays: US_MAX_AGE_DAYS,
      liveUsStories: us.events.map((e) => ({ id: e.id, title: e.title, usState: e.usState, usTopic: e.usTopic, eventDate: e.eventDate, sources: e.sources.map((s) => ({ publication: s.publication, headline: s.headline, url: s.url })) })),
      worldStoriesOnMap: c.events.map((e) => ({ id: e.id, title: e.title, countries: e.countries })),
      feeds: candidates.feeds,
      candidates: candidates.stories,
    });
  } catch (e) {
    console.error("[us] candidates failed", e);
    return json({ error: "Could not prepare the U.S. desk.", cause: describeError(e) }, 500);
  }
});

/**
 * U.S. Focus desk, step 2: publish U.S. briefings (and optionally remove stories). Each story is
 * validated on its own; a rejected one does not block the others.
 */
export const POST = handler({ limit: 10, body: UsPublishBody }, async ({ req, body }) => {
  requireCronSecret(req);
  try {
    const report = await publishUs(body);
    invalidateContent();
    return json(report);
  } catch (e) {
    console.error("[us] publish failed", e);
    return json({ error: "Publishing failed.", cause: describeError(e) }, 500);
  }
});
