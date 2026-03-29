import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useQuiz } from '@/context/QuizContext';
import { useTranslation } from '@/i18n';
import { Btn, ProgressBar, Badge } from '@/components/ui';
import { formatTime } from '@/utils/scoreCalculator';
import { OptionKey } from '@/types';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function QuizContainer() {
  const { state, lang, navigate, selectAnswer, toggleFlag, submitQuiz } = useQuiz();
  const t = useTranslation(lang);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Keyboard navigation
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (['A','B','C','D'].includes(e.key.toUpperCase())) {
      const q = state.config.questions[state.currentIndex];
      if (q) selectAnswer(q.id, e.key.toUpperCase() as OptionKey);
    }
    if (e.key === 'ArrowRight') navigate(state.currentIndex + 1);
    if (e.key === 'ArrowLeft')  navigate(state.currentIndex - 1);
    if (e.key.toLowerCase() === 'f') {
      const q = state.config.questions[state.currentIndex];
      if (q) toggleFlag(q.id);
    }
  }, [state.currentIndex, state.config.questions, selectAnswer, navigate, toggleFlag]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  if (!state || state.questions.length === 0) return null;

  const { config, answers, currentIndex } = state;
  const timeRemaining = state.timeLeft;
  const questions = config.questions;
  const question = questions[currentIndex];
  const userAnswer = answers[question.id];
  const selectedOption = userAnswer?.selected ?? null;
  const isFlagged = state.flagged.includes(question.id);
  const isInstant = config.mode === 'practice';

  const answeredCount = useMemo(
    () => Object.values(answers).filter(a => a.selected !== null).length,
    [answers]
  );

  const timerIsLow = timeRemaining !== null && timeRemaining < 60;
  const timerIsMid = timeRemaining !== null && timeRemaining < 300;
  const timerColor = timeRemaining === null ? 'var(--text3)'
    : timerIsLow ? 'var(--red)'
    : timerIsMid ? 'var(--yellow)'
    : 'var(--green)';

  const handleSubmit = () => {
    if (window.confirm(t.submitConfirm)) submitQuiz();
  };

  const progressPct = Math.round((answeredCount / questions.length) * 100);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>

      {/* ── Sticky Topbar ──────────────────────────────────────────── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}>
        {/* Progress strip */}
        <div style={{ height: 3, background: 'var(--bg3)' }}>
          <div style={{
            height: '100%',
            width: `${progressPct}%`,
            background: 'linear-gradient(90deg, var(--accent), #a78bfa)',
            transition: 'width 0.5s cubic-bezier(0.22,1,0.36,1)',
          }} />
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 16px', height: 56,
        }}>
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14,
            }}>⚡</div>
            <span style={{
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13,
              color: 'var(--accent)', display: 'none',
            }} className="sm-show">ExamPortal</span>
          </div>

          {/* Progress info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
              <span>{answeredCount} / {questions.length} {t.answered}</span>
              <span>{progressPct}%</span>
            </div>
            <ProgressBar value={answeredCount} max={questions.length} height={5} />
          </div>

          {/* Timer */}
          {timeRemaining !== null && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: timerIsLow ? 'rgba(239,68,68,0.08)' : 'var(--bg2)',
              border: `1.5px solid ${timerIsLow ? 'rgba(239,68,68,0.35)' : 'var(--border)'}`,
              borderRadius: 10,
              padding: '5px 12px',
              animation: timerIsLow ? 'pulseRing 1.5s ease infinite' : 'none',
              flexShrink: 0,
            }}>
              <span style={{ fontSize: 12 }}>⏱</span>
              <span style={{
                fontFamily: 'var(--font-mono)', fontWeight: 800,
                fontSize: 15, color: timerColor,
                letterSpacing: '0.05em',
              }}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <Btn variant="ghost" size="sm" onClick={() => setPaletteOpen(p => !p)}
              style={{ fontSize: 12, padding: '7px 12px' }}>
              📊 <span style={{ display: 'none' }} className="sm-inline">{t.palette}</span>
            </Btn>
            <Btn variant="danger" size="sm" onClick={handleSubmit}
              style={{ fontSize: 12, padding: '7px 14px' }}>
              {t.submit}
            </Btn>
          </div>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <main style={{
          flex: 1, overflowY: 'auto',
          padding: 'clamp(16px, 4vw, 40px) clamp(16px, 4vw, 32px)',
          maxWidth: 760, margin: '0 auto', width: '100%',
        }}>

          {/* Question Meta */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{
                fontFamily: 'var(--font-display)', fontWeight: 900,
                fontSize: 'clamp(28px, 5vw, 36px)',
                color: 'var(--accent)', letterSpacing: '-0.03em', lineHeight: 1,
              }}>
                Q{currentIndex + 1}
              </span>
              <span style={{ color: 'var(--text3)', fontSize: 13 }}>/ {questions.length}</span>
              {question.subject && <Badge color="indigo">{question.subject}</Badge>}
              {question.difficulty && (
                <Badge color={question.difficulty === 'easy' ? 'emerald' : question.difficulty === 'medium' ? 'amber' : 'red'}>
                  {question.difficulty}
                </Badge>
              )}
              {isFlagged && <Badge color="amber">🚩 {t.flagged}</Badge>}
            </div>
            <button
              onClick={() => toggleFlag(question.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 14px',
                border: `1.5px solid ${isFlagged ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`,
                borderRadius: 10, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                background: isFlagged ? 'rgba(245,158,11,0.08)' : 'transparent',
                color: isFlagged ? 'var(--yellow)' : 'var(--text3)',
                transition: 'all 0.2s ease',
                fontFamily: 'var(--font-display)',
              }}
            >
              {isFlagged ? '🚩 ' : '⚑ '}{isFlagged ? t.unflag : t.flag}
            </button>
          </div>

          {/* Question Text */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'clamp(18px, 4vw, 28px)',
            marginBottom: 20,
            boxShadow: 'var(--shadow)',
          }}>
            <p className={question.language === 'hi' ? 'hi' : ''}
              style={{
                fontSize: 'clamp(15px, 2.5vw, 18px)',
                lineHeight: 1.75, color: 'var(--text)',
                fontWeight: 500,
              }}>
              {question.text}
            </p>
          </div>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {OPTION_KEYS.map((key, idx) => {
              const text = question.options[key];
              if (!text) return null;
              const isSelected = selectedOption === key;
              const showResult = isInstant && selectedOption !== null;
              const isCorrect = key === question.correctAnswer;

              let borderColor = 'var(--border)';
              let bgColor = 'var(--surface)';
              let keyBg = 'var(--bg3)';
              let keyColor = 'var(--text3)';
              let glow = 'none';

              if (isSelected && !showResult) {
                borderColor = 'var(--accent)';
                bgColor = 'var(--accent-glow)';
                keyBg = 'var(--accent)';
                keyColor = '#fff';
                glow = '0 0 0 4px var(--accent-glow)';
              }
              if (showResult && isCorrect) {
                borderColor = 'var(--green)';
                bgColor = 'rgba(34,197,94,0.06)';
                keyBg = 'var(--green)';
                keyColor = '#fff';
              }
              if (showResult && isSelected && !isCorrect) {
                borderColor = 'var(--red)';
                bgColor = 'rgba(239,68,68,0.06)';
                keyBg = 'var(--red)';
                keyColor = '#fff';
              }

              return (
                <button
                  key={key}
                  disabled={showResult}
                  onClick={() => !showResult && selectAnswer(question.id, key)}
                  style={{
                    width: '100%',
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: 'clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)',
                    borderRadius: 'var(--radius-xl)',
                    border: `2px solid ${borderColor}`,
                    background: bgColor,
                    cursor: showResult ? 'default' : 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s cubic-bezier(0.22,1,0.36,1)',
                    boxShadow: glow,
                    outline: 'none',
                    animation: `slideRight 0.3s cubic-bezier(0.22,1,0.36,1) ${idx * 0.05}s both`,
                  }}
                  onMouseEnter={e => {
                    if (!showResult && !isSelected) {
                      e.currentTarget.style.borderColor = 'var(--border2)';
                      e.currentTarget.style.transform = 'translateX(3px)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!showResult && !isSelected) {
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.transform = '';
                    }
                  }}
                >
                  <span style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: keyBg, color: keyColor,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13,
                    transition: 'all 0.2s ease',
                  }}>
                    {key}
                  </span>
                  <span className={question.language === 'hi' ? 'hi' : ''} style={{
                    flex: 1, fontSize: 'clamp(13px, 2vw, 15px)', lineHeight: 1.6,
                    color: 'var(--text)', fontWeight: 500,
                  }}>
                    {text}
                  </span>
                  {showResult && isCorrect && (
                    <span style={{ fontSize: 18, flexShrink: 0 }}>✅</span>
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <span style={{ fontSize: 18, flexShrink: 0 }}>❌</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation (practice mode) */}
          {isInstant && selectedOption !== null && question.explanation && (
            <div className="slide-right" style={{
              padding: 'clamp(14px, 3vw, 20px)',
              borderRadius: 'var(--radius-xl)',
              background: 'rgba(99,102,241,0.06)',
              border: '1.5px solid rgba(99,102,241,0.2)',
              marginBottom: 20,
            }}>
              <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent)', marginBottom: 10, fontFamily: 'var(--font-display)' }}>
                💡 {t.explanation}
              </p>
              <p className={question.language === 'hi' ? 'hi' : ''} style={{
                color: 'var(--text2)', fontSize: 14, lineHeight: 1.8,
              }}>
                {question.explanation}
              </p>
            </div>
          )}

          {/* Keyboard hint */}
          <p style={{
            textAlign: 'center', fontSize: 11, color: 'var(--text3)',
            marginBottom: 24, fontFamily: 'var(--font-mono)',
            display: 'none',
          }} className="keyboard-hint">
            {t.keyboardHint}
          </p>

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <Btn
              variant="secondary"
              size="md"
              onClick={() => navigate(currentIndex - 1)}
              disabled={currentIndex === 0}
              style={{ minWidth: 100 }}
            >
              {t.prev}
            </Btn>
            {currentIndex === questions.length - 1 ? (
              <Btn variant="danger" size="md" onClick={handleSubmit} style={{ minWidth: 120 }}>
                {t.submit}
              </Btn>
            ) : (
              <Btn size="md" onClick={() => navigate(currentIndex + 1)} style={{ minWidth: 100 }}>
                {t.next}
              </Btn>
            )}
          </div>
        </main>

        {/* ── Question Palette Drawer ─────────────────────────────── */}
        {paletteOpen && (
          <>
            {/* Backdrop */}
            <div
              onClick={() => setPaletteOpen(false)}
              style={{
                position: 'fixed', inset: 0, zIndex: 39,
                background: 'rgba(0,0,0,0.3)',
                backdropFilter: 'blur(2px)',
                animation: 'fadeIn 0.2s ease',
              }}
            />
            <aside style={{
              position: 'fixed', right: 0, top: 0, bottom: 0,
              width: 'min(310px, 90vw)',
              zIndex: 40,
              background: 'var(--surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: 'var(--shadow-lg)',
              overflowY: 'auto',
              animation: 'slideRight 0.3s cubic-bezier(0.22,1,0.36,1)',
            }}>
              {/* Palette header */}
              <div style={{
                position: 'sticky', top: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 20px',
                background: 'var(--surface)',
                borderBottom: '1px solid var(--border)',
                zIndex: 1,
              }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--text)' }}>
                  📊 {t.palette}
                </h2>
                <button
                  onClick={() => setPaletteOpen(false)}
                  style={{
                    width: 30, height: 30, borderRadius: 8, border: '1px solid var(--border)',
                    background: 'var(--bg2)', cursor: 'pointer', fontSize: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)',
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{ padding: 16 }}>
                {/* Legend */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                  {[
                    { bg: 'var(--green)', label: t.answered },
                    { bg: '#8b5cf6', label: t.flagged },
                    { bg: 'var(--accent)', label: 'Current' },
                    { bg: 'var(--bg3)', label: t.notVisited },
                  ].map(({ bg, label }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: 'var(--text2)', fontWeight: 600 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: bg, flexShrink: 0 }} />
                      {label}
                    </div>
                  ))}
                </div>

                {/* Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 20 }}>
                  {questions.map((q, idx) => {
                    const a = answers[q.id];
                    const isAnswered = a?.selected != null;
                    const isFlag = state.flagged.includes(q.id);
                    const isCurrent = idx === currentIndex;

                    let bg = 'var(--bg3)';
                    let color = 'var(--text3)';
                    if (isAnswered) { bg = 'var(--green)'; color = '#fff'; }
                    if (isFlag)     { bg = '#8b5cf6';      color = '#fff'; }
                    if (isCurrent)  { bg = 'var(--accent)'; color = '#fff'; }

                    return (
                      <button
                        key={q.id}
                        onClick={() => { navigate(idx); setPaletteOpen(false); }}
                        style={{
                          aspectRatio: '1',
                          borderRadius: 10,
                          border: isCurrent ? '2px solid rgba(99,102,241,0.4)' : '1.5px solid transparent',
                          background: bg,
                          color,
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 800, fontSize: 12,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          boxShadow: isCurrent ? '0 0 0 3px var(--accent-glow)' : 'none',
                          transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                        }}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                {/* Stats */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  padding: '14px',
                  background: 'var(--bg2)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                }}>
                  {[
                    { label: t.answered, val: answeredCount, color: 'var(--green)' },
                    { label: t.flagged, val: state.flagged.length, color: '#8b5cf6' },
                    { label: t.notVisited, val: questions.length - state.visited.length, color: 'var(--text3)' },
                    { label: 'Total', val: questions.length, color: 'var(--accent)' },
                  ].map(({ label, val, color }) => (
                    <div key={label}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 900, fontSize: 22, color, lineHeight: 1 }}>{val}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>

                <Btn variant="danger" size="sm" style={{ width: '100%', marginTop: 16 }} onClick={handleSubmit}>
                  {t.submit}
                </Btn>
              </div>
            </aside>
          </>
        )}
      </div>

      <style>{`
        @media (min-width: 640px) {
          .sm-show { display: inline !important; }
          .keyboard-hint { display: block !important; }
        }
      `}</style>
    </div>
  );
}
