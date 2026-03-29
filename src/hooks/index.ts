import { useEffect, useCallback } from 'react';
import { useQuiz } from '../context/QuizContext';

export function useKeyboardNav() {
  const { state, navigate, selectAnswer, toggleFlag } = useQuiz();
  const handler = useCallback((e: KeyboardEvent) => {
    if (state.submitted) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const q = state.questions[state.currentIndex];
    if (!q) return;
    switch (e.key) {
      case 'ArrowRight': navigate(state.currentIndex + 1); break;
      case 'ArrowLeft':  navigate(state.currentIndex - 1); break;
      case 'a': case 'A': selectAnswer(q.id, 'A'); break;
      case 'b': case 'B': selectAnswer(q.id, 'B'); break;
      case 'c': case 'C': selectAnswer(q.id, 'C'); break;
      case 'd': case 'D': selectAnswer(q.id, 'D'); break;
      case 'f': case 'F': toggleFlag(q.id); break;
    }
  }, [state.submitted, state.currentIndex, state.questions, navigate, selectAnswer, toggleFlag]);
  useEffect(() => {
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler]);
}

export function useQuestionStatus(idx: number) {
  const { state } = useQuiz();
  const q = state.questions[idx];
  if (!q) return { color: '#3a3a5c', label: 'unvisited' };
  const isAnswered = state.answers[q.id] !== undefined;
  const isVisited  = state.visited.includes(q.id);
  const isFlagged  = state.flagged.includes(q.id);
  if (isFlagged)  return { color: '#ef4444', label: 'flagged' };
  if (isAnswered) return { color: '#22c55e', label: 'answered' };
  if (isVisited)  return { color: '#f59e0b', label: 'visited' };
  return { color: '#3a3a5c', label: 'unvisited' };
}
