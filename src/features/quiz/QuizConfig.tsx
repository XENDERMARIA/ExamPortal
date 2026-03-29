import React, { useState } from 'react';
import { Question, QuizConfig as QuizConfigType, QuizMode } from '../../types';
import { useQuiz } from '../../context/QuizContext';
import { useTranslation } from '../../i18n';
import { Btn, Toggle, Divider, SectionLabel } from '../../components/ui';

interface Props {
  questions: Question[];
  onStart: (config: QuizConfigType) => void;
  onBack: () => void;
}

const TIMER_PRESETS = [15, 30, 60, 90, 120];

export default function QuizConfigStep({ questions, onStart, onBack }: Props) {
  const { lang, darkMode, toggleDark, setLang } = useQuiz();
  const t = useTranslation(lang);

  const [mode, setMode] = useState<QuizMode>('exam');
  const [shuffle, setShuffle] = useState(false);
  const [timerOn, setTimerOn] = useState(true);
  const [timerPreset, setTimerPreset] = useState(30);
  const [customMins, setCustomMins] = useState('');

  const effectiveMins = customMins ? (parseInt(customMins) || 30) : timerPreset;
  const timerSeconds = timerOn ? effectiveMins * 60 : null;
  const subjects = Array.from(new Set(questions.map(q => q.subject).filter(Boolean)));

  const modeCard = (m: QuizMode, icon: string, title: string, desc: string) => {
    const isSelected = mode === m;
    return (
      <div
        role="radio"
        aria-checked={isSelected}
        tabIndex={0}
        onClick={() => setMode(m)}
        onKeyDown={(e) => e.key === 'Enter' && setMode(m)}
        style={{
          flex: 1, minWidth: '140px',
          border: `2px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: '20px 18px',
          cursor: 'pointer',
          transition: 'all 0.2s cubic-bezier(0.22,1,0.36,1)',
          background: isSelected ? 'var(--accent-glow)' : 'var(--surface2)',
          boxShadow: isSelected ? '0 0 0 4px var(--accent-glow), var(--shadow-sm)' : 'var(--shadow-sm)',
          outline: 'none',
          position: 'relative' as const,
          overflow: 'hidden',
        }}
      >
        {isSelected && (
          <div style={{
            position: 'absolute', top: 10, right: 10,
            width: 18, height: 18, borderRadius: '50%',
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, color: '#fff', fontWeight: 900,
          }}>✓</div>
        )}
        <div style={{ fontSize: 28, marginBottom: 10 }}>{icon}</div>
        <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 5, color: isSelected ? 'var(--accent)' : 'var(--text)', fontFamily: 'var(--font-display)' }}>{title}</div>
        <div className={lang === 'hi' ? 'hi' : ''} style={{ color: 'var(--text2)', fontSize: 12, lineHeight: 1.6 }}>{desc}</div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: 60,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Btn size="sm" variant="ghost" onClick={onBack} style={{ gap: 5 }}>
            ← {t.back}
          </Btn>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--text)' }}>ExamPortal</span>
        </div>
        <div style={{ display: 'flex', gap: 7 }}>
          <Btn size="xs" variant="ghost" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>
            {lang === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 English'}
          </Btn>
          <Btn size="xs" variant="ghost" onClick={toggleDark} style={{ width: 32, padding: '5px', justifyContent: 'center' }}>
            {darkMode ? '☀️' : '🌙'}
          </Btn>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 20px 60px' }}>
        <div style={{ width: '100%', maxWidth: 640 }} className="fade-up">

          {/* Header */}
          <div style={{ marginBottom: 36 }}>
            <h1 className={lang === 'hi' ? 'hi' : ''} style={{
              fontWeight: 900, fontSize: 'clamp(26px, 5vw, 38px)',
              letterSpacing: '-0.03em', marginBottom: 8, color: 'var(--text)',
            }}>
              {t.configTitle}
            </h1>
            <p style={{ color: 'var(--text2)', fontSize: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <span>
                <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: 15, fontFamily: 'var(--font-mono)' }}>{questions.length}</span>
                {' '}{t.questionsLoaded}
              </span>
              {subjects.length > 0 && (
                <span style={{ color: 'var(--text3)' }}>
                  · {subjects.slice(0, 4).join(', ')}{subjects.length > 4 ? `…` : ''}
                </span>
              )}
            </p>
          </div>

          {/* Test Mode */}
          <section style={{ marginBottom: 28 }}>
            <SectionLabel>01 — {t.testMode}</SectionLabel>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {modeCard('practice', '✅', t.practiceMode, t.practiceModeDesc)}
              {modeCard('exam', '📝', t.examMode, t.examModeDesc)}
            </div>
          </section>

          {/* Options Card */}
          <section style={{ marginBottom: 28 }}>
            <SectionLabel>02 — {t.options}</SectionLabel>
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow)',
            }}>
              {/* Shuffle */}
              <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span>🔀</span> {t.shuffleQuestions}
                  </div>
                  <div className={lang === 'hi' ? 'hi' : ''} style={{ color: 'var(--text3)', fontSize: 12 }}>{t.shuffleDesc}</div>
                </div>
                <Toggle checked={shuffle} onChange={setShuffle} />
              </div>

              <Divider />

              {/* Timer */}
              <div style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: timerOn ? 20 : 0 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span>⏱️</span> {t.enableTimer}
                    </div>
                    <div className={lang === 'hi' ? 'hi' : ''} style={{ color: 'var(--text3)', fontSize: 12 }}>{t.timerDesc}</div>
                  </div>
                  <Toggle checked={timerOn} onChange={setTimerOn} />
                </div>

                {timerOn && (
                  <div className="slide-right">
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                      {TIMER_PRESETS.map(p => {
                        const isActive = timerPreset === p && !customMins;
                        return (
                          <button
                            key={p}
                            onClick={() => { setTimerPreset(p); setCustomMins(''); }}
                            style={{
                              padding: '7px 16px', borderRadius: 999,
                              border: `1.5px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                              background: isActive ? 'var(--accent-glow)' : 'var(--bg2)',
                              color: isActive ? 'var(--accent)' : 'var(--text2)',
                              fontSize: 12, fontWeight: 700, cursor: 'pointer',
                              transition: 'all 0.15s ease',
                              fontFamily: 'var(--font-display)',
                            }}
                          >
                            {p} min
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={customMins}
                      onChange={(e) => setCustomMins(e.target.value)}
                      placeholder={t.customMinutes}
                      style={{
                        width: '100%', padding: '11px 16px',
                        borderRadius: 'var(--radius)',
                        border: `1.5px solid ${customMins ? 'var(--accent)' : 'var(--border)'}`,
                        background: 'var(--bg2)', color: 'var(--text)', fontSize: 13,
                        outline: 'none', fontFamily: 'var(--font-body)',
                        transition: 'border-color 0.15s ease',
                      }}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = customMins ? 'var(--accent)' : 'var(--border)'}
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Summary */}
          <section style={{ marginBottom: 28 }}>
            <SectionLabel>03 — Summary</SectionLabel>
            <div style={{
              background: 'var(--accent-glow2)',
              border: '1.5px solid rgba(99,102,241,0.2)',
              borderRadius: 'var(--radius-xl)',
              padding: '20px 24px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
              gap: 20,
            }}>
              {[
                { label: 'Questions', val: questions.length },
                { label: 'Mode', val: mode === 'practice' ? '✅ Practice' : '📝 Exam' },
                { label: 'Shuffle', val: shuffle ? 'Yes' : 'No' },
                { label: 'Timer', val: timerOn ? `${effectiveMins}m` : 'Off' },
              ].map(({ label, val }) => (
                <div key={label}>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text3)', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--accent)', fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em' }}>{val}</div>
                </div>
              ))}
            </div>
          </section>

          <Btn
            size="lg"
            style={{ width: '100%', fontSize: 16, letterSpacing: '-0.01em' }}
            onClick={() => onStart({ mode, shuffle, timerSeconds, questions })}
          >
            🚀 {t.startTest}
          </Btn>
        </div>
      </div>
    </div>
  );
}
