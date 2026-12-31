/**
 * API contract v1 types — aligned strictly with docs/API.md.
 * Shared response types; do not diverge from docs/API.md without coordination.
 */

export type GoalLevel = 'N5' | 'N4' | 'N3';
export type CurriculumLevel = 'starter' | 'N5' | 'N4' | 'N3';
export type PlacementChoice = 'zero' | 'test';
export type TodayItemType = 'learn' | 'review' | 'quiz';
export type TodayItemStatus = 'ready' | 'done' | 'locked';
export type LessonType = 'kana' | 'lesson' | 'review' | 'exam';
export type SectionType =
  | 'kana'
  | 'vocab'
  | 'grammar'
  | 'kanji'
  | 'dialogue'
  | 'listening'
  | 'reading'
  | 'speaking'
  | 'writing';
export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface SessionRequest {
  goal: GoalLevel;
  examDate?: string;
  minutesPerDay: number;
  placement: PlacementChoice;
}

export interface SessionResponse {
  learnerId: string;
  goal: GoalLevel;
  examDate?: string | null;
  minutesPerDay: number;
  placement: PlacementChoice;
  timezone: 'Asia/Ho_Chi_Minh' | string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
}

export interface PlacementResponse {
  questions: QuizQuestion[];
}

export interface PlacementSubmitRequest {
  answers: Array<{ questionId: string; optionId: string }>;
}

export interface PlacementSubmitResponse {
  startingLevel: CurriculumLevel;
  recommendationVi: string;
}

export interface TodayPlanItem {
  lessonId: string;
  title: string;
  type: TodayItemType;
  minutes: number;
  status: TodayItemStatus;
}

export interface TodayResponse {
  date: string;
  minutes: number;
  items: TodayPlanItem[];
}

export interface PlanRecalculateRequest {
  date: string;
  minutesPerDay?: number;
}

export interface LessonSummary {
  id: string;
  level: CurriculumLevel;
  order: number;
  type: LessonType;
  title: string;
  description: string;
  locked: boolean;
  completed: boolean;
}

export interface LessonsResponse {
  items: LessonSummary[];
}

export interface LessonItem {
  id: string;
  japanese: string;
  reading: string;
  meaningVi: string;
  exampleJa?: string;
  exampleVi?: string;
  audioUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  subtitles?: string;
  grammarPattern?: string;
  notesVi?: string;
  kanji?: string;
  hanViet?: string;
  on?: string;
  kun?: string;
  radical?: string;
  strokeOrder?: string;
  mnemonicVi?: string;
}

export interface LessonSection {
  id: string;
  type: SectionType;
  title: string;
  items: LessonItem[];
}

export interface LessonDetail {
  id: string;
  level: CurriculumLevel;
  order: number;
  title: string;
  objectives: string[];
  sections: LessonSection[];
}

export interface LessonQuizResponse {
  questions: QuizQuestion[];
}

export interface QuizAttemptRequest {
  lessonId: string;
  attemptId: string;
  answers: Array<{ questionId: string; optionId: string }>;
}

export interface QuizAttemptResultItem {
  questionId: string;
  correct: boolean;
  explanationVi: string;
}

export interface QuizAttemptResponse {
  scorePercent: number;
  correctCount: number;
  total: number;
  passed: boolean;
  results: QuizAttemptResultItem[];
  unlockedLessonId?: string;
}

export interface ProgressResponse {
  completedLessonIds: string[];
  attemptCount: number;
  dueReviewCount: number;
  streakDays: number;
  badges: string[];
}

export interface ReviewDueItem {
  id: string;
  lessonId: string;
  japanese: string;
  reading: string;
  meaningVi: string;
  dueAt: string;
}

export interface ReviewDueResponse {
  items: ReviewDueItem[];
}

export interface ReviewAnswerRequest {
  id: string;
  rating: ReviewRating;
}

export interface ReviewAnswerResponse {
  id: string;
  nextDueAt: string;
}

export interface ErrorItem {
  questionId: string;
  lessonId: string;
  prompt: string;
  explanationVi: string;
  wrongCount: number;
}

export interface ErrorsResponse {
  items: ErrorItem[];
}

export interface DictionaryItem {
  japanese: string;
  reading: string;
  meaningVi: string;
}

export interface DictionaryResponse {
  items: DictionaryItem[];
}
