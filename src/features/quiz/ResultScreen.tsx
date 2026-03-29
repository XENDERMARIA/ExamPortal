import React, { useState, useMemo } from 'react';
import { OptionKey, QuestionResult } from '../../types';
import { useQuiz } from '../../context/QuizContext';
import { useTranslation } from '../../i18n';
import { computeAnalytics, formatMs } from '../../utils/scoreCalculator';
import { Btn, Card, ProgressBar, StatTile, Badge } from '../../components/ui';

interface Props {
  onRetake: () => void;
  onNew: () => void;
  wasAutoSubmitted: boolean;
}

type FilterType = 'all' | 'correct' | 'wrong' | 'skipped' | 'flagged';

export default function ResultScreen({ onRetake, onNew, wasAutoSubmitted }: Props) {
  const { state, lang, darkMode, toggleDark } = useQuiz();
  const t = useTranslation(lang);
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const analytics = useMemo(() =>
    computeAnalytics(state.questions, state.answers, state.startedAt, Date.now()),
    [state.questions, state.answers, state.startedAt]
  );

  const filtered = useMemo((): QuestionResult[] => {
    return analytics.questionResults.filter(r => {
      if (filter === 'correct') return r.isCorrect;
      if (filter === 'wrong')   return !r.isCorrect && r.userAnswer !== undefined && r.userAnswer?.selected !== null;
      if (filter === 'skipped') return !r.userAnswer || r.userAnswer.selected === null;
      if (filter === 'flagged') return state.flagged.includes(r.question.id);
      return true;
    });
  }, [analytics, filter, state.flagged]);

  const scoreColor = analytics.score >= 75 ? 'var(--green)'
    : analytics.score >= 50 ? 'var(--yellow)'
    : 'var(--red)';

  const scoreEmoji = analytics.score >= 90 ? '🏆'
    : analytics.score >= 75 ? '🎉'
    : analytics.score >= 50 ? '📊'
    : '💪';

  const filterBtns: { key: FilterType; label: string; count: number; dot: string }[] = [
    { key: 'all',     label: t.filterAll,     count: analytics.totalQuestions, dot: 'var(--accent)' },
    { key: 'correct', label: t.filterCorrect, count: analytics.correct,        dot: 'var(--green)' },
    { key: 'wrong',   label: t.filterWrong,   count: analytics.incorrect,      dot: 'var(--red)' },
    { key: 'skipped', label: t.filterSkipped, count: analytics.unattempted,    dot: 'var(--text3)' },
    { key: 'flagged', label: t.filterFlagged, count: state.flagged.length,     dot: '#8b5cf6' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', height: 56,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
          }}>⚡</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--text)' }}>ExamPortal</span>
        </div>
        <Btn size="xs" variant="ghost" onClick={toggleDark} style={{ width: 32, padding: '5px', justifyContent: 'center' }}>
          {darkMode ? '☀️' : '🌙'}
        </Btn>
      </nav>

      <div style={{ maxWidth: 900, margin: '0 auto', width: '100%', padding: 'clamp(24px, 5vw, 48px) clamp(16px, 4vw, 24px) 80px' }}>

        {/* ── Hero ────────────────────────────────────────────────── */}
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 36 }}>
          {wasAutoSubmitted && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: 999, padding: '6px 16px', marginBottom: 16,
              color: 'var(--yellow)', fontWeight: 700, fontSize: 13,
            }}>
              ⚠️ {t.timeUp}
            </div>
          )}
          <div style={{ fontSize: 'clamp(52px, 10vw, 80px)', marginBottom: 12, lineHeight: 1, animation: 'popIn 0.5s ease' }}>
            {scoreEmoji}
          </div>
          <h1 className={lang === 'hi' ? 'hi' : ''} style={{
            fontWeight: 900, fontSize: 'clamp(26px, 5vw, 42px)',
            letterSpacing: '-0.03em', color: 'var(--text)',
          }}>
            {t.testComplete}
          </h1>
        </div>

        {/* ── Score Card ──────────────────────────────────────────── */}
        <div className="fade-up delay-1" style={{
          background: 'var(--surface)',
          border: `1.5px solid ${scoreColor}44`,
          borderRadius: 'var(--radius-2xl)',
          padding: 'clamp(24px, 5vw, 40px)',
          marginBottom: 20,
          boxShadow: `var(--shadow-md), 0 0 40px ${scoreColor}0a`,
          textAlign: 'center',
        }}>
          {/* Main scores */}
          <div style={{
            display: 'flex', justifyContent: 'center',
            alignItems: 'center', gap: 'clamp(16px, 4vw, 40px)',
            flexWrap: 'wrap', marginBottom: 28,
          }}>
            <div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontWeight: 900,
                fontSize: 'clamp(52px, 12vw, 80px)',
                color: scoreColor, lineHeight: 1,
                letterSpacing: '-0.04em',
              }}>
                {analytics.score}%
              </div>
              <div className={lang === 'hi' ? 'hi' : ''} style={{ color: 'var(--text3)', fontSize: 12, marginTop: 6, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {t.overallScore}
              </div>
            </div>

            <div style={{ width: 1, height: 72, background: 'var(--border)', flexShrink: 0 }} />

            <div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontWeight: 900,
                fontSize: 'clamp(52px, 12vw, 80px)',
                color: scoreColor, lineHeight: 1,
              }}>
                {analytics.grade}
              </div>
              <div className={lang === 'hi' ? 'hi' : ''} style={{ color: 'var(--text3)', fontSize: 12, marginTop: 6, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {t.grade}
              </div>
            </div>

            <div style={{ width: 1, height: 72, background: 'var(--border)', flexShrink: 0 }} />

            <div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontWeight: 900,
                fontSize: 'clamp(28px, 6vw, 44px)',
                color: 'var(--text2)', lineHeight: 1,
              }}>
                {analytics.correct}/{analytics.totalQuestions}
              </div>
              <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 6, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Score
              </div>
            </div>
          </div>

          <ProgressBar value={analytics.correct} max={analytics.totalQuestions} color={scoreColor} height={8} showLabel />
        </div>

        {/* ── Stat Tiles ──────────────────────────────────────────── */}
        <div className="fade-up delay-2" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: 12, marginBottom: 28,
        }}>
          <StatTile icon="✅" label={t.correctAnswers} value={analytics.correct}    color="var(--green)" />
          <StatTile icon="❌" label={t.wrongAnswers}   value={analytics.incorrect}  color="var(--red)" />
          <StatTile icon="⚪" label={t.unattempted}    value={analytics.unattempted} color="var(--text3)" />
          <StatTile icon="🚩" label={t.flagged}        value={state.flagged.length} color="#8b5cf6" />
          <StatTile icon="⏱️" label="Time Taken"       value={formatMs(analytics.totalTimeMs)} color="var(--accent)" />
        </div>

        {/* ── Subject Breakdown ───────────────────────────────────── */}
        {analytics.subjectBreakdown.length > 1 && (
          <section className="fade-up delay-3" style={{ marginBottom: 28 }}>
            <h2 className={lang === 'hi' ? 'hi' : ''} style={{
              fontWeight: 900, fontSize: 'clamp(16px, 3vw, 20px)',
              marginBottom: 14, letterSpacing: '-0.02em', color: 'var(--text)',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              📚 {t.subjectBreakdown}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {analytics.subjectBreakdown.map(s => {
                const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                const col = pct >= 75 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)';
                return (
                  <div key={s.subject} style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '16px 20px',
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{s.subject}</span>
                      <div style={{ display: 'flex', gap: 12, fontSize: 12, alignItems: 'center' }}>
                        <span style={{ color: 'var(--green)', fontWeight: 700 }}>✓ {s.correct}</span>
                        <span style={{ color: 'var(--red)', fontWeight: 700 }}>✗ {s.incorrect}</span>
                        <span style={{ color: 'var(--text3)' }}>○ {s.unattempted}</span>
                        <span style={{ color: col, fontWeight: 900, fontFamily: 'var(--font-mono)', fontSize: 14 }}>{pct}%</span>
                      </div>
                    </div>
                    <ProgressBar value={s.correct} max={s.total} color={col} height={6} />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Detailed Review ─────────────────────────────────────── */}
        <section className="fade-up delay-4">
          {/* Header + filters */}
          <div style={{ marginBottom: 16 }}>
            <h2 className={lang === 'hi' ? 'hi' : ''} style={{
              fontWeight: 900, fontSize: 'clamp(16px, 3vw, 20px)',
              marginBottom: 12, letterSpacing: '-0.02em', color: 'var(--text)',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              🔍 {t.detailedReview}
            </h2>

            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {filterBtns.map(({ key, label, count, dot }) => {
                const isActive = filter === key;
                return (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 14px', borderRadius: 999,
                      border: `1.5px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                      background: isActive ? 'var(--accent-glow)' : 'var(--surface)',
                      color: isActive ? 'var(--accent)' : 'var(--text2)',
                      fontWeight: 700, fontSize: 12, cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, flexShrink: 0 }} />
                    {label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(({ question: q, userAnswer, isCorrect }, idx) => {
              const isSkipped  = !userAnswer || userAnswer.selected === null;
              const isFlagged  = state.flagged.includes(q.id);
              const isExpanded = expandedId === q.id;
              const isHindi    = q.language === 'hi';

              const statusColor = isCorrect ? 'var(--green)' : isSkipped ? 'var(--text3)' : 'var(--red)';
              const statusIcon  = isCorrect ? '✅' : isSkipped ? '⚪' : '❌';

              return (
                <div
                  key={q.id}
                  style={{
                    background: 'var(--surface)',
                    border: `1.5px solid ${isExpanded ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-xl)',
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                    boxShadow: isExpanded ? '0 0 0 3px var(--accent-glow), var(--shadow)' : 'var(--shadow-sm)',
                    animation: `fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) ${Math.min(idx, 8) * 0.04}s both`,
                  }}
                >
                  {/* Question row (clickable) */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : q.id)}
                    style={{
                      width: '100%', padding: '14px 18px',
                      background: 'none', border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'flex-start', gap: 12, textAlign: 'left',
                    }}
                    aria-expanded={isExpanded}
                  >
                    {/* Index badge */}
                    <span style={{
                      width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                      background: `${statusColor}18`, color: statusColor,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 12,
                      marginTop: 1,
                    }}>
                      {(q.index ?? 0) + 1}
                    </span>

                    {/* Text */}
                    <span className={isHindi ? 'hi' : ''} style={{
                      flex: 1, color: 'var(--text)', fontSize: 13, lineHeight: 1.65,
                    }}>
                      {q.text.length > 130 && !isExpanded ? q.text.slice(0, 130) + '…' : q.text}
                    </span>

                    {/* Tags + status */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
                      {q.subject && <Badge color="indigo">{q.subject}</Badge>}
                      {isFlagged && <span style={{ fontSize: 13 }}>🚩</span>}
                      <span style={{ fontSize: 14 }}>{statusIcon}</span>
                      <span style={{ color: 'var(--text3)', fontSize: 10, fontWeight: 700 }}>
                        {isExpanded ? '▲' : '▼'}
                      </span>
                    </div>
                  </button>

                  {/* Expanded */}
                  {isExpanded && (
                    <div className="slide-right" style={{ borderTop: '1px solid var(--border)', padding: '18px 18px' }}>

                      {/* Options */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                        {(['A', 'B', 'C', 'D'] as OptionKey[]).map(key => {
                          const isCorrectKey = key === q.correctAnswer;
                          const isUserKey    = key === userAnswer?.selected;

                          let bg    = 'var(--bg2)';
                          let border = 'var(--border)';
                          let color  = 'var(--text)';

                          if (isCorrectKey)          { bg = 'rgba(34,197,94,0.08)';  border = 'var(--green)'; color = 'var(--green)'; }
                          else if (isUserKey)         { bg = 'rgba(239,68,68,0.08)';  border = 'var(--red)';   color = 'var(--red)'; }

                          return (
                            <div key={key} style={{
                              display: 'flex', alignItems: 'flex-start', gap: 10,
                              padding: '10px 14px',
                              borderRadius: 'var(--radius)',
                              background: bg,
                              border: `1.5px solid ${border}`,
                            }}>
                              <span style={{
                                fontFamily: 'var(--font-mono)', fontWeight: 800,
                                width: 22, flexShrink: 0, paddingTop: 1, fontSize: 12, color,
                              }}>
                                {key}
                              </span>
                              <span className={isHindi ? 'hi' : ''} style={{ flex: 1, fontSize: 13, lineHeight: 1.7, color: 'var(--text)' }}>
                                {q.options[key]}
                              </span>
                              {isCorrectKey && (
                                <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: 'var(--green)' }}>✅ {t.correct}</span>
                              )}
                              {isUserKey && !isCorrectKey && (
                                <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: 'var(--red)' }}>❌ {t.yourAnswer}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Answer summary */}
                      <div style={{
                        padding: '10px 14px',
                        background: 'var(--bg3)',
                        borderRadius: 'var(--radius)',
                        fontSize: 12, lineHeight: 1.7,
                        marginBottom: q.explanation ? 12 : 0,
                        display: 'flex', flexWrap: 'wrap', gap: 8,
                      }}>
                        <span>
                          <strong style={{ color: 'var(--accent)' }}>{t.correct}:</strong>
                          {' '}<span style={{ color: 'var(--text2)' }}>{q.correctAnswer} — {q.options[q.correctAnswer]}</span>
                        </span>
                        {!isSkipped && userAnswer && (
                          <span>
                            <strong style={{ color: isCorrect ? 'var(--green)' : 'var(--red)' }}>{t.yourAnswer}:</strong>
                            {' '}<span style={{ color: 'var(--text2)' }}>{userAnswer.selected}</span>
                            <span style={{ color: 'var(--text3)', marginLeft: 6 }}>({formatMs(userAnswer.timeSpentMs)})</span>
                          </span>
                        )}
                        {isSkipped && <span style={{ color: 'var(--text3)' }}>{t.notAttempted}</span>}
                      </div>

                      {/* Explanation */}
                      {q.explanation && (
                        <div style={{
                          padding: '14px 16px',
                          background: 'rgba(99,102,241,0.05)',
                          borderRadius: 'var(--radius)',
                          border: '1.5px solid rgba(99,102,241,0.15)',
                        }}>
                          <div style={{ fontWeight: 800, color: 'var(--accent)', fontSize: 10, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'var(--font-display)' }}>
                            💡 {t.explanation}
                          </div>
                          <p className={isHindi ? 'hi' : ''} style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.8 }}>
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)', fontSize: 14 }}>
                No questions match this filter.
              </div>
            )}
          </div>
        </section>

        {/* ── CTA Buttons ─────────────────────────────────────────── */}
        <div style={{
          display: 'flex', gap: 12, marginTop: 48,
          justifyContent: 'center', flexWrap: 'wrap',
        }}>
          <Btn size="lg" variant="secondary" onClick={onRetake} style={{ minWidth: 160 }}>
            🔄 {t.retakeTest}
          </Btn>
          <Btn size="lg" onClick={onNew} style={{ minWidth: 160 }}>
            📂 {t.newFile}
          </Btn>
        </div>
      </div>
    </div>
  );
}
