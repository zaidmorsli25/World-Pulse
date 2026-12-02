import { toPublicCourses } from "@/data/academy";
import { handler, json } from "@/lib/server/http";

// Lesson text and questions without answer keys. Static, so browsers may cache it for an hour.
const courses = toPublicCourses();
export const GET = handler({ limit: 60 }, async () => json({ courses }, { headers: { "Cache-Control": "public, max-age=3600" } }));
