import { Question, UserAnswer, AnalyticsReport, QuestionResult, SubjectStats } from '@/types';

export function computeAnalytics(
  questions: Question[],
  answers: Record<string, UserAnswer>,
  startedAt: number,
  submittedAt: number
): AnalyticsReport {
  const totalTimeMs = submittedAt - startedAt;
  const questionResults: QuestionResult[] = [];

  let correct = 0, incorrect = 0, skipped = 0;

  questions.forEach(q => {
    const ua = answers[q.id] ?? null;
    const isAttempted = ua !== null && ua.selected !== null;
    const isCorrect = isAttempted && ua!.selected === q.correctAnswer;

    if (!isAttempted) skipped++;
    else if (isCorrect) correct++;
    else incorrect++;

    questionResults.push({ question: q, userAnswer: ua, isCorrect, isAttempted });
  });

  const attempted = correct + incorrect;
  const score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
  const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B+' : score >= 60 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F';

  const averageTimePerQuestionMs = attempted > 0
    ? Math.round(Object.values(answers).reduce((sum, a) => sum + a.timeSpentMs, 0) / attempted)
    : 0;

  // Subject breakdown
  const subjectMap = new Map<string, SubjectStats>();
  questionResults.forEach(({ question, isCorrect, isAttempted }) => {
    const subject = question.subject ?? 'General';
    if (!subjectMap.has(subject)) {
      subjectMap.set(subject, { subject, total: 0, correct: 0, incorrect: 0, skipped: 0, unattempted: 0 });
    }
    const s = subjectMap.get(subject)!;
    s.total++;
    if (!isAttempted) {
      s.skipped++;
      s.unattempted++;
    }
    else if (isCorrect) s.correct++;
    else s.incorrect++;
  });

  return {
    totalQuestions: questions.length,
    attempted,
    correct,
    incorrect,
    skipped,
    unattempted: skipped,
    score,
    grade,
    totalTimeMs,
    averageTimePerQuestionMs,
    subjectBreakdown: Array.from(subjectMap.values()),
    questionResults,
  };
}

// Legacy alias for compatibility if needed
export const calculateReport = computeAnalytics;

export function formatTime(seconds: number): string {
  if (seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function formatMs(ms: number): string {
  return formatTime(Math.round(ms / 1000));
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const LS_KEY = 'examforge_quiz_state';

