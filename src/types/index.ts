// ─── Core Domain Types ───────────────────────────────────────────────────────

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface Question {
  id: string;
  text: string;
  options: Record<OptionKey, string>;
  correctAnswer: OptionKey;
  explanation?: string;
  subject?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  language?: 'hi' | 'en' | 'mixed';
  index?: number;
}

export type QuizMode = 'practice' | 'exam';

export interface QuizConfig {
  mode: QuizMode;
  shuffle: boolean;
  timerSeconds: number | null;
  questions: Question[];
}

// ─── Answer & Progress Types ─────────────────────────────────────────────────

export interface UserAnswer {
  questionId: string;
  selected: OptionKey | null;
  timeSpentMs: number;
  answeredAt: number;
  flagged: boolean;
}

export interface QuizState {
  sessionId: string;
  questions: Question[];
  config: QuizConfig;
  answers: Record<string, UserAnswer>;
  flagged: string[];
  visited: string[];
  currentIndex: number;
  startedAt: number;
  timeLeft: number | null;
  submitted: boolean;
  questionStartTime: number;
}

// ─── Analytics / Results ────────────────────────────────────────────────────

export interface QuestionResult {
  question: Question;
  userAnswer: UserAnswer | null;
  isCorrect: boolean;
  isAttempted: boolean;
}

export interface SubjectStats {
  subject: string;
  total: number;
  correct: number;
  incorrect: number;
  skipped: number;
  unattempted: number;
}

export interface AnalyticsReport {
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  skipped: number;
  unattempted: number; // For compatibility with ResultScreen.tsx
  score: number;
  grade: string;
  totalTimeMs: number;
  averageTimePerQuestionMs: number;
  subjectBreakdown: SubjectStats[];
  questionResults: QuestionResult[];
}

// ─── Parse / Validation ─────────────────────────────────────────────────────

export interface ParseResult {
  questions: Question[];
  errors: string[];
  warnings: string[];
}

// ─── i18n ────────────────────────────────────────────────────────────────────
export type Language = 'en' | 'hi';

export interface Translations {
  [key: string]: any;
}
