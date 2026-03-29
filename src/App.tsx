import React, { useState } from 'react';
import { Question, QuizConfig } from './types';
import { QuizProvider, useQuiz } from './context/QuizContext';
import { GlobalStyles } from './components/ui';
import FileUpload from './features/quiz/FileUpload';
import QuizConfigStep from './features/quiz/QuizConfig';
import { QuizContainer } from './features/quiz/QuizContainer';
import ResultScreen from './features/quiz/ResultScreen';

type Screen = 'upload' | 'config' | 'quiz' | 'result';

function AppInner() {
  const { state, startQuiz, resetQuiz } = useQuiz();
  const [screen, setScreen] = useState<Screen>(() => {
    // If there's a live session in context (restored from localStorage), jump to quiz
    if (state.sessionId && !state.submitted && state.questions.length > 0) return 'quiz';
    return 'upload';
  });
  const [parsedQuestions, setParsedQuestions] = useState<Question[]>([]);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  // Track auto-submit (timer expiry)
  React.useEffect(() => {
    if (state.submitted && screen === 'quiz') {
      const autoSubmit = state.timeLeft === 0;
      setWasAutoSubmitted(autoSubmit);
      setScreen('result');
    }
  }, [state.submitted]);

  const handleParsed = (questions: Question[]) => {
    setParsedQuestions(questions);
    setScreen('config');
  };

  const handleStart = (config: QuizConfig) => {
    startQuiz(parsedQuestions, config);
    setScreen('quiz');
  };

  const handleRetake = () => {
    resetQuiz();
    setScreen('config');
  };

  const handleNew = () => {
    resetQuiz();
    setParsedQuestions([]);
    setScreen('upload');
  };

  return (
    <>
      <GlobalStyles />
      {screen === 'upload' && (
        <FileUpload onParsed={handleParsed} />
      )}
      {screen === 'config' && (
        <QuizConfigStep
          questions={parsedQuestions.length > 0 ? parsedQuestions : state.questions}
          onStart={handleStart}
          onBack={() => setScreen('upload')}
        />
      )}
      {screen === 'quiz' && (
        <QuizContainer />
      )}
      {screen === 'result' && (
        <ResultScreen
          onRetake={handleRetake}
          onNew={handleNew}
          wasAutoSubmitted={wasAutoSubmitted}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <QuizProvider>
      <AppInner />
    </QuizProvider>
  );
}
