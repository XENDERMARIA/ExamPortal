import React, { ReactNode, ButtonHTMLAttributes } from 'react';

// ─── Button ────────────────────────────────────────────────────────────────────

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
type BtnSize = 'xs' | 'sm' | 'md' | 'lg';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: BtnSize;
  children: ReactNode;
  loading?: boolean;
}

const sizeStyles: Record<BtnSize, React.CSSProperties> = {
  xs: { padding: '5px 12px', fontSize: 12, borderRadius: 8, gap: 5 },
  sm: { padding: '9px 18px', fontSize: 13, borderRadius: 10, gap: 6 },
  md: { padding: '11px 22px', fontSize: 14, borderRadius: 12, gap: 7 },
  lg: { padding: '14px 28px', fontSize: 16, borderRadius: 14, gap: 8 },
};

const variantStyles: Record<BtnVariant, React.CSSProperties> = {
  primary: {
    background: 'linear-gradient(135deg, var(--accent) 0%, #7c3aed 100%)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px -2px rgba(99,102,241,0.4), inset 0 1px 0 rgba(255,255,255,0.15)',
  },
  secondary: {
    background: 'var(--surface)',
    color: 'var(--text)',
    border: '1.5px solid var(--border2)',
    boxShadow: 'var(--shadow-sm)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text2)',
    border: '1.5px solid var(--border)',
  },
  danger: {
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px -2px rgba(239,68,68,0.35)',
  },
  success: {
    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 14px -2px rgba(34,197,94,0.35)',
  },
  outline: {
    background: 'transparent',
    color: 'var(--accent)',
    border: '1.5px solid var(--accent)',
  },
};

export function Btn({ variant = 'primary', size = 'md', className = '', children, loading, disabled, style, ...props }: BtnProps) {
  const hoverMap: Record<BtnVariant, string> = {
    primary: 'filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 6px 20px -2px rgba(99,102,241,0.5);',
    secondary: 'background: var(--bg2); border-color: var(--border2);',
    ghost: 'background: var(--surface2); color: var(--text);',
    danger: 'filter: brightness(1.1); transform: translateY(-1px);',
    success: 'filter: brightness(1.1); transform: translateY(-1px);',
    outline: 'background: var(--accent-glow2);',
  };
  void hoverMap;
  return (
    <button
      disabled={disabled || loading}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)', fontWeight: 700,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        transition: 'all 0.2s cubic-bezier(0.22,1,0.36,1)',
        outline: 'none',
        whiteSpace: 'nowrap',
        userSelect: 'none',
        letterSpacing: '-0.01em',
        ...sizeStyles[size],
        ...variantStyles[variant],
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          const el = e.currentTarget;
          if (variant === 'primary' || variant === 'danger' || variant === 'success') {
            el.style.filter = 'brightness(1.08)';
            el.style.transform = 'translateY(-1px)';
          } else {
            el.style.background = 'var(--surface2)';
          }
        }
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.filter = '';
        el.style.transform = '';
        el.style.background = (variantStyles[variant].background as string) || '';
      }}
      onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)'; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = ''; }}
      {...props}
    >
      {loading && (
        <span style={{ width: sizeStyles[size].fontSize as number, height: sizeStyles[size].fontSize as number, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
      )}
      {children}
    </button>
  );
}

// ─── Card ──────────────────────────────────────────────────────────────────────

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', style, hover = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={className}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow)',
        transition: 'all 0.2s ease',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
      onMouseEnter={hover && onClick ? (e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.borderColor = 'var(--border2)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      } : undefined}
      onMouseLeave={hover && onClick ? (e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow)';
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = '';
      } : undefined}
    >
      {children}
    </div>
  );
}

// ─── Badge ─────────────────────────────────────────────────────────────────────

type BadgeColor = 'indigo' | 'emerald' | 'red' | 'amber' | 'zinc' | 'purple' | 'sky';
const badgeMap: Record<BadgeColor, React.CSSProperties> = {
  indigo:  { background: 'rgba(99,102,241,0.1)',  color: '#6366f1',  border: '1px solid rgba(99,102,241,0.25)' },
  emerald: { background: 'rgba(34,197,94,0.1)',   color: '#22c55e',  border: '1px solid rgba(34,197,94,0.25)' },
  red:     { background: 'rgba(239,68,68,0.1)',   color: '#ef4444',  border: '1px solid rgba(239,68,68,0.25)' },
  amber:   { background: 'rgba(245,158,11,0.1)',  color: '#f59e0b',  border: '1px solid rgba(245,158,11,0.25)' },
  zinc:    { background: 'var(--bg3)',           color: 'var(--text3)', border: '1px solid var(--border)' },
  purple:  { background: 'rgba(139,92,246,0.1)', color: '#8b5cf6',  border: '1px solid rgba(139,92,246,0.25)' },
  sky:     { background: 'rgba(14,165,233,0.1)', color: '#0ea5e9',  border: '1px solid rgba(14,165,233,0.25)' },
};

export function Badge({ children, color = 'indigo' }: { children: ReactNode; color?: BadgeColor }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 10px',
      borderRadius: 999,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.02em',
      fontFamily: 'var(--font-display)',
      whiteSpace: 'nowrap',
      ...badgeMap[color],
    }}>
      {children}
    </span>
  );
}

// ─── Toggle ────────────────────────────────────────────────────────────────────

export function Toggle({ checked, onChange, ariaLabel }: { checked: boolean; onChange: (v: boolean) => void; ariaLabel?: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        width: 52,
        height: 28,
        borderRadius: 999,
        border: 'none',
        background: checked ? 'var(--accent)' : 'var(--bg3)',
        cursor: 'pointer',
        transition: 'background 0.3s ease',
        outline: 'none',
        flexShrink: 0,
        boxShadow: checked ? 'var(--shadow-accent)' : 'inset 0 1px 3px rgba(0,0,0,0.1)',
      }}
    >
      <span style={{
        position: 'absolute',
        left: checked ? 26 : 3,
        width: 22,
        height: 22,
        borderRadius: '50%',
        background: '#fff',
        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
        transition: 'left 0.25s cubic-bezier(0.34,1.56,0.64,1)',
      }} />
    </button>
  );
}

// ─── ProgressBar ───────────────────────────────────────────────────────────────

export function ProgressBar({ value, max, color, height = 6, showLabel = false }: {
  value: number; max: number; color?: string; height?: number; showLabel?: boolean;
}) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const grad = color === 'var(--green)' ? 'linear-gradient(90deg, #22c55e, #4ade80)'
    : color === 'var(--red)' ? 'linear-gradient(90deg, #ef4444, #f87171)'
    : color === 'var(--yellow)' ? 'linear-gradient(90deg, #f59e0b, #fcd34d)'
    : 'linear-gradient(90deg, var(--accent), #a78bfa)';
  return (
    <div style={{ width: '100%' }}>
      <div style={{
        width: '100%', height, background: 'var(--bg3)',
        borderRadius: 999, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: grad, borderRadius: 999,
          transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1)',
        }} />
      </div>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
          <span>{value}/{max}</span><span>{pct}%</span>
        </div>
      )}
    </div>
  );
}

// ─── Spinner ───────────────────────────────────────────────────────────────────

export function Spinner({ size = 32 }: { size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `3px solid var(--border2)`,
      borderTopColor: 'var(--accent)',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}

// ─── StatTile ──────────────────────────────────────────────────────────────────

export function StatTile({ icon, label, value, color }: { icon: string; label: string; value: string | number; color: string }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '18px 16px',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      textAlign: 'center', gap: 6,
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ fontSize: 24 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text3)', fontFamily: 'var(--font-display)' }}>{label}</div>
    </div>
  );
}

// ─── Divider ───────────────────────────────────────────────────────────────────

export function Divider() {
  return <div style={{ height: 1, background: 'var(--border)', margin: '0' }} />;
}

// ─── SectionLabel ──────────────────────────────────────────────────────────────

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 800, textTransform: 'uppercase',
      letterSpacing: '0.1em', color: 'var(--text3)',
      fontFamily: 'var(--font-display)',
      marginBottom: 14,
    }}>
      {children}
    </div>
  );
}

export * from './GlobalStyles';
