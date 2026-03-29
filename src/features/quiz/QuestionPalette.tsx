import React from 'react';
import { useQuiz } from '../../context/QuizContext';
import { useTranslation } from '../../i18n';
import { useQuestionStatus } from '../../hooks';

interface Props {
  onClose: () => void;
}

export default function QuestionPalette({ onClose }: Props) {
  const { state, navigate, lang } = useQuiz();
  const t = useTranslation(lang);

  const answeredCount = Object.keys(state.answers).length;
  const flaggedCount  = state.flagged.length;
  const visitedCount  = state.visited.length - answeredCount;
  const unvisited     = state.questions.length - state.visited.length;

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, bottom: 0, width: 290, zIndex: 300,
      background: 'var(--bg1)', borderLeft: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      boxShadow: '-12px 0 48px rgba(0,0,0,0.5)',
      animation: 'slideRight 0.25s ease',
    }}>
      {/* Header */}
      <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>📋 {t.palette}</span>
        <button onClick={onClose} aria-label="Close palette" style={{ background: 'none', border: 'none', color: 'var(--text2)', fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>×</button>
      </div>

      {/* Legend */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
        {[
          { color: 'var(--green)',  label: t.answered,   count: answeredCount },
          { color: 'var(--yellow)', label: t.visited,    count: visitedCount },
          { color: 'var(--text3)',  label: t.notVisited, count: unvisited },
          { color: 'var(--red)',    label: t.flagged,    count: flaggedCount },
        ].map(({ color, label, count }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: color, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)', color }}>{count}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 7 }}>
          {state.questions.map((_, idx) => (
            <PaletteCell key={idx} idx={idx} onSelect={() => { navigate(idx); onClose(); }} />
          ))}
        </div>
      </div>

      {/* Footer stats */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '10px 12px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 20, color: 'var(--green)' }}>{answeredCount}</div>
          <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1 }}>{t.answered}</div>
        </div>
        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '10px 12px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 20, color: 'var(--text2)' }}>
            {state.questions.length - answeredCount}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1 }}>Remaining</div>
        </div>
      </div>
    </div>
  );
}

// Individual palette cell
function PaletteCell({ idx, onSelect }: { idx: number; onSelect: () => void }) {
  const { state } = useQuiz();
  const { color } = useQuestionStatus(idx);
  const isCurrent = idx === state.currentIndex;

  return (
    <button
      onClick={onSelect}
      aria-label={`Question ${idx + 1}`}
      style={{
        aspectRatio: '1', borderRadius: 8,
        background: color,
        border: isCurrent ? '2.5px solid var(--text)' : '2px solid transparent',
        color: color === 'var(--text3)' || color === '#3a3a5c' ? 'var(--text3)' : '#fff',
        fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 12,
        cursor: 'pointer', transition: 'all var(--transition)',
        opacity: isCurrent ? 1 : 0.85,
        transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
        boxShadow: isCurrent ? `0 0 0 2px var(--bg1), 0 0 0 4px ${color}` : 'none',
      }}
    >
      {idx + 1}
    </button>
  );
}
