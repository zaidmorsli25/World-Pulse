import type { QuestionSkill } from "../types";
import type { DeskId } from "../game/desks";

/** A question in an Academy lesson. The answer key stays on the server. */
export interface LessonQuestion {
  skill: QuestionSkill;
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
}

/** A short written exercise, graded instantly against a rubric of concepts to use. */
export interface Exercise {
  prompt: string;
  /** each group is a concept: the answer should use at least one of its word stems */
  concepts: { label: string; stems: string[] }[];
  minWords: number;
}

export interface LessonSection {
  heading: string;
  paras: string[];
  /** optional bullet list shown after the paragraphs */
  bullets?: string[];
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  hook: string;
  sections: LessonSection[];
  /** a worked real-world example */
  caseStudy?: { title: string; paras: string[] };
  keyTerms: { term: string; meaning: string }[];
  /** the 3 ideas to remember */
  takeaways: string[];
  questions: LessonQuestion[];
  exercise?: Exercise;
  /**
   * Set on lessons about a current storyline (YYYY-MM-DD of the news they cover). Such lessons
   * open without finishing earlier lessons in the course, so news stays readable while it is news.
   */
  timely?: string;
}

export interface Course {
  id: string;
  desk: DeskId;
  title: string;
  tagline: string;
  level: "Foundations" | "Core" | "Advanced";
  /** art key for the course cover */
  cover: string;
  lessons: Lesson[];
}

/** What the browser receives: everything except answer keys and explanations. */
export interface PublicLesson extends Omit<Lesson, "questions"> {
  courseId: string;
  questions: { skill: QuestionSkill; prompt: string; choices: string[] }[];
}
export interface PublicCourse extends Omit<Course, "lessons"> {
  lessons: PublicLesson[];
}
