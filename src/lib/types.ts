// Shared domain types for WorldPulse. Used by the client, the server and the news pipeline.
import type { UsTopic } from "./us";

export const CATEGORIES = [
  "conflict",
  "election",
  "diplomacy",
  "economy",
  "trade",
  "energy",
  "organizations",
  "security",
  "technology",
  "sanctions",
  "humanitarian",
  "leadership",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const TIERS = ["minor", "notable", "significant", "major", "global"] as const;
export type Tier = (typeof TIERS)[number];

export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania", "Antarctic"] as const;
export type Region = (typeof REGIONS)[number];

/** The only publications WorldPulse may use for current-events reporting. */
export const APPROVED_PUBLICATIONS = [
  "Bloomberg",
  "BBC News",
  "The Wall Street Journal",
  "Reuters",
  "NPR",
  "The New York Times",
  "UN News",
  "CBC News",
  "Associated Press",
] as const;
export type Publication = (typeof APPROVED_PUBLICATIONS)[number];

/** How certain a statement in a briefing is. Shown to players as a small label. */
export type ClaimKind = "fact" | "allegation" | "disputed" | "opinion" | "prediction";

export interface Claim {
  text: string;
  kind: ClaimKind;
  /** ids of SourceRef entries that support the claim (live events). */
  sources?: string[];
}

export interface SourceRef {
  id: string;
  /** An approved publication, or "Demo" for clearly-labelled illustrative content. */
  publication: Publication | "Demo";
  headline: string;
  url: string | null;
  publishedAt: string; // ISO
}

export interface Involved {
  name: string;
  kind: "country" | "figure" | "organization" | "group";
  /** country id (ISO3) or figure id when kind is country/figure */
  ref?: string;
  role: string;
}

export interface ImportanceBreakdown {
  coverage: number; // 0..1  distinct approved outlets
  prominence: number; // 0..1 frequency / placement
  consequences: number; // 0..1 international consequences
  recency: number; // 0..1
  significance: number; // 0..1 economic / humanitarian / diplomatic / political
}

export interface Importance {
  score: number; // 0..100
  tier: Tier;
  breakdown: ImportanceBreakdown;
}

/** A labelled link between 2 actors in the briefing's connection map (names from `involved`). */
export interface Connection {
  from: string;
  to: string;
  label: string;
}

export interface Briefing {
  whatHappened: Claim[];
  background: Claim[];
  involved: Involved[];
  whyItMatters: Claim[];
  whatNext: Claim[];
  readingMinutes: number;
  /** Visual learning aids (added Nov 2026; older briefings have none). */
  connections?: Connection[];
  /** key moments, oldest first; `when` is a short date such as "2014" or "Nov 2026" */
  timeline?: { when: string; text: string }[];
  /** plain-language definitions of the key terms a reader needs */
  keyTerms?: { term: string; meaning: string }[];
  /** how the main parties themselves see the story, attributed and sourced (added Dec 2026) */
  perspectives?: Perspective[];
  /** 2 or 3 ways the story could develop, each with an estimative likelihood and a signpost */
  scenarios?: Scenario[];
}

/** The estimative-language scale used across WorldPulse (US intelligence community, ICD 203). */
export const LIKELIHOODS = ["almost-certain", "very-likely", "likely", "even", "unlikely", "very-unlikely", "remote"] as const;
export type Likelihood = (typeof LIKELIHOODS)[number];

export interface Perspective {
  actor: string;
  view: string;
  sources?: string[];
}

export interface Scenario {
  name: string;
  likelihood: Likelihood;
  text: string;
  /** an observable sign that this scenario is unfolding */
  signpost: string;
}

export interface NewsEvent {
  id: string;
  title: string;
  category: Category;
  countries: string[]; // ISO3 ids, first = primary location
  figures: string[]; // figure ids
  location: { lat: number; lng: number };
  region: Region;
  eventDate: string; // ISO date the event happened
  updatedAt: string; // ISO time WorldPulse last updated the event
  importance: Importance;
  isDemo: boolean;
  briefing: Briefing;
  sources: SourceRef[];
  quizId: string;
  /** a story that has left the map, shown read-only by the map's time slider (never saved) */
  archived?: boolean;
  /** "us" marks a U.S. Focus story: it appears only on the U.S. map, never on the world map (Dec 2026) */
  focus?: "us";
  /** U.S. Focus: the state (USPS code, "DC" for federal Washington) the marker sits in */
  usState?: string;
  /** U.S. Focus: the topic filter the story is filed under */
  usTopic?: UsTopic;
  /** U.S. Focus: the place named on the marker, e.g. "Washington, DC" */
  place?: string;
}

export type QuestionType = "multiple_choice" | "true_false" | "country_id" | "figure_id" | "cause_effect" | "map";

/**
 * What a question asks of the player. Recall: something the briefing states. Inference: a
 * conclusion that follows from what it states. Critical: weighing evidence, labels, motives or
 * missing information. Deeper questions pay more.
 */
export const QUESTION_SKILLS = ["recall", "inference", "critical"] as const;
export type QuestionSkill = (typeof QUESTION_SKILLS)[number];

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  /** missing means recall (older quizzes) */
  skill?: QuestionSkill;
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  context?: string;
  /** For map / country_id questions: the country id for each choice (same order as choices). */
  countryIds?: string[];
  /** For figure_id questions: the figure id for each choice. */
  figureIds?: string[];
  /** Quote from the briefing that proves the answer. Used by the validator. */
  evidence: string;
}

export interface Quiz {
  id: string;
  eventId: string;
  category: Category;
  questions: QuizQuestion[];
}

/** What the client receives: never the answer key. */
export type PublicQuizQuestion = Omit<QuizQuestion, "answerIndex" | "explanation" | "context" | "evidence">;
export interface PublicQuiz {
  id: string;
  eventId: string;
  questions: PublicQuizQuestion[];
}

// ---------------------------------------------------------------- players

export type Slot =
  | "outfit"
  | "headwear"
  | "accessory"
  | "background"
  | "desk"
  | "wallmap"
  | "monitor"
  | "bookshelf"
  | "flag"
  | "globe"
  | "display"
  | "room"
  // office decor added in the Nov 2026 HQ update; the pet follows you through every room
  | "plant"
  | "lamp"
  | "rug"
  | "pet";

export const RARITIES = ["common", "uncommon", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof RARITIES)[number];

export interface AvatarConfig {
  skin: number; // index into palette
  hair: number; // style index
  hairColor: number;
  backdrop: number;
  // Added in the avatar redraw (Nov 2026). Missing means the first option.
  face?: number;
  eyes?: number;
  eyeColor?: number;
  brows?: number;
  mouth?: number;
  facialHair?: number;
  glasses?: number;
  details?: number;
}

/** A trend the player follows: its book on the HQ library shelf. */
export interface TrendBook {
  followedAt: string;
  following: boolean;
  /** XP for following is paid once per trend */
  followRewarded?: boolean;
  /** connect-the-dots quiz, paid on the first completion */
  quiz?: { correct: number; total: number; at: string; coins: number; xp: number };
  /** "what happens next" answers, by prediction id */
  predictions?: Record<string, { choice: number; at: string; claimedAt?: string; correct?: boolean }>;
}

export interface QuizRecord {
  bestCorrect: number;
  total: number;
  attempts: number;
  perfect: boolean;
  coinsAwarded: number;
  xpAwarded: number;
  firstCompletedAt: string;
  lastAttemptAt: string;
  /**
   * Set while only some of the questions have been banked (a Quick or Standard lesson). The
   * banked answers are locked and already paid; the rest still pay when they are answered.
   */
  partial?: boolean;
  /** first answer per question while `partial` (null = not answered yet) */
  answers?: (number | null)[];
  /** deepest lesson finished on this story */
  depth?: LessonDepth;
  /** ids of the lesson's practice exercises already credited */
  ex?: string[];
}

/** How much of a story a lesson covers: Quick (1 question), Standard (3) or Deep (all of them). */
export const LESSON_DEPTHS = ["quick", "standard", "deep"] as const;
export type LessonDepth = (typeof LESSON_DEPTHS)[number];

/** How sure the player said they were before seeing the answer. */
export const CONFIDENCES = ["sure", "think", "guess"] as const;
export type Confidence = (typeof CONFIDENCES)[number];

export interface DailyCounters {
  day: string; // YYYY-MM-DD (UTC)
  briefingsCompleted: number;
  newCountries: number;
  diplomacyQuizzes: number;
  perfectQuizzes: number;
  continents: string[];
  figuresViewed: number;
  economyBriefings: number;
  correctAnswers: number;
}

export interface MissionState {
  day: string;
  ids: string[];
  claimed: string[];
}

export interface PlayerState {
  userId: string;
  username: string;
  avatar: AvatarConfig;
  coins: number;
  xp: number;
  streak: { count: number; best: number; lastActiveDay: string | null; shields: number };
  quizRecords: Record<string, QuizRecord>;
  inventory: string[];
  equipped: Partial<Record<Exclude<Slot, "display">, string>> & { display?: string[] };
  achievements: Record<string, string>; // id -> unlockedAt
  countriesExplored: string[];
  figuresViewed: string[];
  briefingsRead: string[];
  categoryQuizzes: Partial<Record<Category, number>>;
  daily: DailyCounters;
  missions: MissionState;
  stats: { quizzesCompleted: number; perfectQuizzes: number; correctAnswers: number; questionsAnswered: number };
  /** The quiz in progress. The first answer to each question is locked in server-side. */
  pendingQuiz?: { quizId: string; answers: (number | null)[] } | null;
  /** followed trends and their books in the HQ library */
  trendBooks?: Record<string, TrendBook>;
  /** analyst career (Dec 2026); missing on older saves until their first career action */
  career?: CareerState;
  createdAt: string;
  version: number;
}

export type LedgerKind = "quiz" | "explore" | "purchase" | "mission" | "achievement" | "streak" | "signup" | "trend" | "lesson" | "report" | "review" | "drill" | "dossier" | "course" | "story" | "practice" | "expedition" | "challenge" | "daily" | "league" | "duel";

/** One step of today's mission (the guided daily session). */
export type MissionStep =
  | { kind: "review"; cards: string[]; done: boolean }
  | { kind: "story"; eventId: string; quizId: string; title: string; depth: LessonDepth; done: boolean }
  | { kind: "map"; countries: string[]; done: boolean; score?: number }
  | { kind: "challenge"; id: string; done: boolean; correct?: boolean }
  | { kind: "lesson"; lessonId: string; title: string; done: boolean }
  | { kind: "drill"; drillId: string; done: boolean };

export interface DailyMission {
  day: string;
  /** the commitment the plan was built for */
  minutes: number;
  steps: MissionStep[];
  startedAt: string;
  /** set when the finish reward was collected */
  claimed?: { at: string; coins: number; xp: number };
}

/** What the player told us about themselves in onboarding (all optional, changeable in Settings). */
export interface LearnerPrefs {
  /** topics picked in onboarding (desk ids) */
  interests?: string[];
  /** 0 rarely follows news .. 3 studies international affairs */
  familiarity?: number;
  /** daily commitment in minutes: 3, 5, 10, 15 or 20 */
  minutes?: number;
  /** onboarding finished */
  onboarded?: string;
  /** "off" hides the player from friend search, friend lists and challenges (default: open) */
  social?: "open" | "off";
}

/** Right/total tallies. */
export type Tally = { r: number; t: number };

/** A spaced-repetition intel card. Static cards (lessons, figures, capitals) keep only progress; news cards carry their text. */
export interface CardState {
  /** Leitner box 1..6; 5 and up counts as mastered */
  box: number;
  /** YYYY-MM-DD the card is next due */
  due: string;
  seen: number;
  right: number;
  /** term and meaning, for cards collected from news briefings */
  t?: string;
  m?: string;
  /** desk the card belongs to */
  d?: string;
}

export interface ReportRecord {
  at: string;
  title: string;
  desk: string;
  score: number;
  letter: string;
  coins: number;
  xp: number;
  bluf: string;
  outlook: string;
  confidence: string;
}

/** Analyst career: specialisation desks, Academy progress, written work, intel cards, drills and the daily dossier. */
export interface CareerState {
  major?: { desk: string; since: string };
  deskXp: Record<string, number>;
  lessons: Record<string, { at: string; correct: number; total: number; coins: number; xp: number; exercise?: number; exerciseTries?: number }>;
  /** layout: which choice order the saved answers refer to (see LESSON_LAYOUT in game/career.ts) */
  pendingLesson?: { id: string; answers: (number | null)[]; layout?: number } | null;
  certs: Record<string, string>;
  reports: Record<string, ReportRecord>;
  cards: Record<string, CardState>;
  today: { day: string; lessons: number; reviews: number; reviewPaid: number; reports: number; drills: number; drillRuns: Record<string, number>; chests: string[]; mystery?: { guesses: string[]; done: boolean; solved: boolean } };
  drillBest: Record<string, number>;
  stats: { lessons: number; reports: number; reportPoints: number; bestReport: number; reviews: number; drills: number; chests: number; exercises: number; mysteries?: number };
  /** Story Mode ("The Advisor's Chair", Dec 2026); missing until the first crisis is played */
  story?: StoryState;
  /** today's mission: the guided daily session (2.0) */
  mission?: DailyMission;
  prefs?: LearnerPrefs;
  /** demonstrated accuracy by desk id and by skill ("recall", "inference", "critical", "geo") */
  acc?: Record<string, Tally>;
  /** how often the player is right at each confidence level */
  calib?: Partial<Record<Confidence, Tally>>;
  /** analyst challenges answered: id -> right (1) or wrong (0) on the first try */
  challenges?: Record<string, 0 | 1>;
  /** lifetime mission tallies */
  missionStats?: { done: number; lastDay?: string };
  /** XP earned per ISO week ("2026-W51"), kept for the last 6 weeks (leagues, weekly report) */
  weeks?: Record<string, WeekLog>;
  /** the daily challenge: day -> result string such as "10110" */
  dailies?: Record<string, string>;
  /** the last week ("2026-W50") whose league reward was collected */
  leagueClaimed?: string;
  /** league tier 0..6 (Bronze to Global Elite): moves up after a week finished near the top */
  leagueTier?: number;
  /** players followed as friends (ids stay on the server; the client is sent names only) */
  friends?: { id: string; n: string }[];
  /** private groups joined, by invite code */
  groups?: { code: string; name: string }[];
  /** duel rewards already paid: "<day>|<duel id>:f" (finished) or ":w" (won or tied) */
  duelPaid?: string[];
  /** country mastery: ISO3 -> tallies by aspect */
  countries?: Record<string, CountryMastery>;
}

/** What a player did in one week (for the weekly report and leagues). */
export interface WeekLog {
  xp: number;
  stories: number;
  lessons: number;
  reviews: number;
  /** review answers that were right (delayed recall) */
  recall: number;
  right: number;
  answered: number;
  missions: number;
  minutes: number;
  days: string[];
}

/** Demonstrated knowledge of one country, by aspect. Each aspect is right/total answers. */
export interface CountryMastery {
  /** found on the map / silhouette / neighbours */
  geo?: Tally;
  /** capital and flag */
  facts?: Tally;
  /** leaders */
  people?: Tally;
  /** news stories about it: questions answered */
  news?: Tally;
}

/** One played Story Mode crisis. */
export interface StoryChapterRecord {
  /** first completion */
  at: string;
  runs: number;
  /** choice ids of the latest run, one per round */
  last: string[];
  /** every choice id ever picked here (replays reward new paths) */
  paths: string[];
  /** every intel brief ever requested here */
  intel: string[];
  /** meter values at the end of the latest run */
  meters: Record<string, number>;
  warmup: boolean;
  reflection?: string;
}

export interface StoryState {
  chapters: Record<string, StoryChapterRecord>;
  /** concept id -> points (1 met, 2 practised, 3+ mastered) */
  concepts: Record<string, number>;
  /** "chapter:concept" pairs already credited for spotting a pattern */
  spotted: string[];
  /** statecraft tools used at least once */
  tools: string[];
  /** highest clearance level reached (bonus paid once per level) */
  clearance: number;
}

export interface LedgerEntry {
  id: string;
  userId: string;
  kind: LedgerKind;
  coins: number;
  xp: number;
  ref: string | null;
  note: string;
  at: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  eventId: string;
  answers: number[];
  correct: number;
  total: number;
  coins: number;
  xp: number;
  at: string;
}

/** Notifications the engine returns so the UI can celebrate. */
export interface GameEvents {
  levelUp?: { from: number; to: number };
  rankUp?: { from: string; to: string };
  achievements: string[];
  coins: number;
  xp: number;
  /** items granted by this action (desk mastery rewards) */
  items?: string[];
}
