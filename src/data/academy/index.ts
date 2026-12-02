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

export const COURSES: Course[] = [TRADECRAFT, DIPLOMACY, POWER, SECURITY, ECONOMY, ENERGY, TECH, HUMANITARIAN, HOTSPOTS];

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
