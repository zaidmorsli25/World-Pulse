// The Academy curriculum. Imported only by server code and the standalone demo backend, so the
// answer keys never ship in the normal browser bundle (the browser gets toPublicCourses()).
import type { Course, Lesson, PublicCourse } from "@/lib/learn/types";
import { DIPLOMACY } from "./diplomacy";
import { ECONOMY } from "./economy";
import { ENERGY } from "./energy";
import { HOTSPOTS } from "./hotspots";
import { HUMANITARIAN } from "./humanitarian";
import { POWER } from "./power";
import { SECURITY } from "./security";
import { TECH } from "./tech";
import { TRADECRAFT } from "./tradecraft";

export const COURSES: Course[] = [TRADECRAFT, DIPLOMACY, POWER, SECURITY, ECONOMY, ENERGY, TECH, HUMANITARIAN, HOTSPOTS].map(withShuffledChoices);

/** small string hash (FNV-1a), so every question gets the same layout on every server and in the demo */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * The lessons were written with the right answer almost always second, so a player could pass by
 * always picking B. Lay each question's choices out in a fixed, well-mixed order instead and move
 * the answer key with them. Every question's order depends only on its lesson id and position.
 */
function withShuffledChoices(course: Course): Course {
  return {
    ...course,
    lessons: course.lessons.map((l) => ({
      ...l,
      questions: l.questions.map((q, qi) => {
        let seed = hash(`${l.id}#${qi}`) || 1;
        const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) ^ Math.imul(seed ^ (seed >>> 13), 3266489909)) >>> 0) / 4294967296;
        const order = q.choices.map((_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [order[i], order[j]] = [order[j]!, order[i]!];
        }
        return { ...q, choices: order.map((i) => q.choices[i]!), answer: order.indexOf(q.answer) };
      }),
    })),
  };
}

const LESSONS = new Map<string, { course: Course; lesson: Lesson }>();
for (const c of COURSES) for (const l of c.lessons) LESSONS.set(l.id, { course: c, lesson: l });

export function findLesson(id: string): { course: Course; lesson: Lesson } | null {
  return LESSONS.get(id) ?? null;
}

export function toPublicCourses(): PublicCourse[] {
  return COURSES.map((c) => ({
    ...c,
    lessons: c.lessons.map((l) => ({ ...l, courseId: c.id, questions: l.questions.map(({ skill, prompt, choices }) => ({ skill, prompt, choices })) })),
  }));
}
