import React, { createContext, useContext, useReducer, useEffect, useCallback, ReactNode } from 'react';
import { QuizState, QuizConfig, Question, OptionKey, Language } from '../types';
import { shuffleArray } from '../utils/scoreCalculator';

const LS_KEY = 'examportal_v2_state';

type Action =
  | { type: 'START_QUIZ'; payload: { questions: Question[]; config: QuizConfig } }
  | { type: 'SELECT_ANSWER'; payload: { questionId: string; option: OptionKey } }
  | { type: 'NAVIGATE'; payload: { index: number } }
  | { type: 'TOGGLE_FLAG'; payload: { questionId: string } }
  | { type: 'TICK' }
  | { type: 'SUBMIT' }
  | { type: 'RESET' };

function makeInitialState(): QuizState {
  return {
    sessionId: '', questions: [],
    config: { mode: 'exam', shuffle: false, timerSeconds: null, questions: [] },
    answers: {}, flagged: [], visited: [],
    currentIndex: 0, startedAt: 0,
    timeLeft: null, submitted: false, questionStartTime: Date.now(),
  };
}

function reducer(state: QuizState, action: Action): QuizState {
  switch (action.type) {
    case 'START_QUIZ': {
      const { questions: rawQs, config } = action.payload;
      const questions = config.shuffle ? shuffleArray(rawQs) : rawQs;
      const firstId = questions[0]?.id ?? '';
      return {
        sessionId: `s_${Date.now()}`, questions, config,
        answers: {}, flagged: [], visited: [firstId],
        currentIndex: 0, startedAt: Date.now(),
        timeLeft: config.timerSeconds, submitted: false, questionStartTime: Date.now(),
      };
    }
    case 'SELECT_ANSWER': {
      const { questionId, option } = action.payload;
      return {
        ...state, answers: {
          ...state.answers,
          [questionId]: { 
            questionId, 
            selected: option, 
            timeSpentMs: Date.now() - state.questionStartTime, 
            answeredAt: Date.now(),
            flagged: state.flagged.includes(questionId)
          },
        },
      };
    }
    case 'NAVIGATE': {
      const { index } = action.payload;
      if (index < 0 || index >= state.questions.length) return state;
      const newQId = state.questions[index].id;
      return {
        ...state, currentIndex: index,
        visited: state.visited.includes(newQId) ? state.visited : [...state.visited, newQId],
        questionStartTime: Date.now(),
      };
    }
    case 'TOGGLE_FLAG': {
      const { questionId } = action.payload;
      const isFlagged = state.flagged.includes(questionId);
      return { ...state, flagged: isFlagged ? state.flagged.filter(id => id !== questionId) : [...state.flagged, questionId] };
    }
    case 'TICK':
      return state.timeLeft === null || state.timeLeft <= 0 ? state : { ...state, timeLeft: state.timeLeft - 1 };
    case 'SUBMIT':
      return { ...state, submitted: true };
    case 'RESET':
      localStorage.removeItem(LS_KEY);
      return makeInitialState();
    default:
      return state;
  }
}

interface QuizContextValue {
  state: QuizState; lang: Language; setLang: (l: Language) => void;
  darkMode: boolean; toggleDark: () => void;
  startQuiz: (q: Question[], c: QuizConfig) => void;
  selectAnswer: (qId: string, opt: OptionKey) => void;
  navigate: (idx: number) => void;
  toggleFlag: (qId: string) => void;
  submitQuiz: () => void; resetQuiz: () => void;
}

const QuizContext = createContext<QuizContextValue | null>(null);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, makeInitialState(), () => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const p = JSON.parse(saved) as QuizState;
        if (p.sessionId && !p.submitted) return p;
      }
    } catch {}
    return makeInitialState();
  });

  const [lang, setLangState] = React.useState<Language>(() => (localStorage.getItem('ep_lang') as Language) ?? 'en');
  const [darkMode, setDarkMode] = React.useState(() => {
    const isDark = localStorage.getItem('ep_dark') !== 'false';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    return isDark;
  });

  useEffect(() => { if (state.sessionId && !state.submitted) localStorage.setItem(LS_KEY, JSON.stringify(state)); }, [state]);
  useEffect(() => { localStorage.setItem('ep_lang', lang); }, [lang]);
  useEffect(() => {
    localStorage.setItem('ep_dark', String(darkMode));
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (state.submitted || state.timeLeft === null || state.timeLeft <= 0) return;
    const id = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(id);
  }, [state.submitted, state.timeLeft]);

  useEffect(() => {
    if (state.timeLeft === 0 && !state.submitted && state.sessionId) dispatch({ type: 'SUBMIT' });
  }, [state.timeLeft, state.submitted, state.sessionId]);

  const setLang = useCallback((l: Language) => setLangState(l), []);
  const startQuiz = useCallback((questions: Question[], config: QuizConfig) => dispatch({ type: 'START_QUIZ', payload: { questions, config } }), []);
  const selectAnswer = useCallback((questionId: string, option: OptionKey) => dispatch({ type: 'SELECT_ANSWER', payload: { questionId, option } }), []);
  const navigate = useCallback((index: number) => dispatch({ type: 'NAVIGATE', payload: { index } }), []);
  const toggleFlag = useCallback((questionId: string) => dispatch({ type: 'TOGGLE_FLAG', payload: { questionId } }), []);
  const submitQuiz = useCallback(() => { dispatch({ type: 'SUBMIT' }); localStorage.removeItem(LS_KEY); }, []);
  const resetQuiz = useCallback(() => dispatch({ type: 'RESET' }), []);

  return (
    <QuizContext.Provider value={{ state, lang, setLang, darkMode, toggleDark: () => setDarkMode(d => !d), startQuiz, selectAnswer, navigate, toggleFlag, submitQuiz, resetQuiz }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error('useQuiz must be inside QuizProvider');
  return ctx;
}
