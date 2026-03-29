import React from 'react';

export function GlobalStyles() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      :root {
        --bg: #f8fafc;
        --bg2: #f1f5f9;
        --bg3: #e2e8f0;
        --surface: #ffffff;
        --surface2: #f8fafc;
        --surface3: #f1f5f9;
        --text: #0f172a;
        --text2: #475569;
        --text3: #94a3b8;
        --border: #e2e8f0;
        --border2: #cbd5e1;
        --accent: #6366f1;
        --accent-light: #818cf8;
        --accent-glow: rgba(99, 102, 241, 0.12);
        --accent-glow2: rgba(99, 102, 241, 0.06);
        --red: #ef4444;
        --red-light: #fca5a5;
        --green: #22c55e;
        --green-light: #86efac;
        --yellow: #f59e0b;
        --yellow-light: #fcd34d;
        --purple: #8b5cf6;
        --radius-sm: 6px;
        --radius: 10px;
        --radius-lg: 14px;
        --radius-xl: 20px;
        --radius-2xl: 28px;
        --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
        --shadow: 0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07);
        --shadow-md: 0 8px 16px -4px rgb(0 0 0 / 0.1), 0 4px 8px -4px rgb(0 0 0 / 0.06);
        --shadow-lg: 0 20px 40px -8px rgb(0 0 0 / 0.12), 0 8px 16px -8px rgb(0 0 0 / 0.08);
        --shadow-accent: 0 8px 20px -4px rgba(99, 102, 241, 0.3);
        --transition: 0.2s ease;
        --transition-slow: 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        --font-display: 'Space Grotesk', sans-serif;
        --font-body: 'DM Sans', 'Noto Sans Devanagari', sans-serif;
        --font-mono: 'JetBrains Mono', monospace;
        --font-indic: 'Noto Sans Devanagari', sans-serif;
      }

      [data-theme='dark'] {
        --bg: #09090b;
        --bg2: #111113;
        --bg3: #18181b;
        --surface: #18181b;
        --surface2: #1e1e21;
        --surface3: #27272a;
        --text: #fafafa;
        --text2: #a1a1aa;
        --text3: #52525b;
        --border: #27272a;
        --border2: #3f3f46;
        --accent-glow: rgba(99, 102, 241, 0.18);
        --accent-glow2: rgba(99, 102, 241, 0.08);
        --shadow-sm: 0 1px 3px 0 rgb(0 0 0 / 0.4);
        --shadow: 0 4px 12px -2px rgb(0 0 0 / 0.5);
        --shadow-md: 0 12px 24px -6px rgb(0 0 0 / 0.6);
        --shadow-lg: 0 24px 48px -12px rgb(0 0 0 / 0.7);
        --shadow-accent: 0 8px 24px -4px rgba(99, 102, 241, 0.4);
      }

      html, body {
        background: var(--bg);
        color: var(--text);
        font-family: var(--font-body);
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        transition: background var(--transition-slow), color var(--transition);
        min-height: 100vh;
      }

      h1, h2, h3, h4, h5, h6 { font-family: var(--font-display); }
      .hi { font-family: var(--font-indic); letter-spacing: 0; }
      .font-mono { font-family: var(--font-mono); }

      * { box-sizing: border-box; }

      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(24px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      @keyframes popIn {
        0%   { transform: scale(0.8); opacity: 0; }
        70%  { transform: scale(1.04); }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes slideRight {
        from { opacity: 0; transform: translateX(-12px); }
        to   { opacity: 1; transform: translateX(0); }
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      @keyframes pulseRing {
        0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.45); }
        50%     { box-shadow: 0 0 0 10px rgba(239,68,68,0); }
      }
      @keyframes gradient-shift {
        0%, 100% { background-position: 0% 50%; }
        50%       { background-position: 100% 50%; }
      }
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(-8px); }
      }

      .fade-up      { animation: fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fade-in      { animation: fadeIn 0.4s ease both; }
      .pop-in       { animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
      .slide-right  { animation: slideRight 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .spin         { animation: spin 1s linear infinite; }
      .pulse-ring   { animation: pulseRing 1.5s ease infinite; }
      .float        { animation: float 3s ease-in-out infinite; }

      .delay-1 { animation-delay: 0.1s; }
      .delay-2 { animation-delay: 0.15s; }
      .delay-3 { animation-delay: 0.2s; }
      .delay-4 { animation-delay: 0.25s; }
      .delay-5 { animation-delay: 0.3s; }
    `}} />
  );
}
