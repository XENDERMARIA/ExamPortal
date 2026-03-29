/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"DM Sans"', '"Noto Sans Devanagari"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: { 50:'#eef2ff',100:'#e0e7ff',500:'#6366f1',600:'#4f46e5',700:'#4338ca',900:'#1e1b4b' },
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'pop-in': 'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both',
        'slide-in': 'slideIn 0.25s ease both',
        'pulse-ring': 'pulseRing 1s ease infinite',
      },
      keyframes: {
        fadeUp: { from:{opacity:'0',transform:'translateY(16px)'}, to:{opacity:'1',transform:'translateY(0)'} },
        popIn: { '0%':{transform:'scale(0.85)',opacity:'0'}, '70%':{transform:'scale(1.03)'}, '100%':{transform:'scale(1)',opacity:'1'} },
        slideIn: { from:{opacity:'0',transform:'translateX(-8px)'}, to:{opacity:'1',transform:'translateX(0)'} },
        pulseRing: { '0%,100%':{boxShadow:'0 0 0 0 rgba(239,68,68,0.4)'}, '50%':{boxShadow:'0 0 0 8px rgba(239,68,68,0)'} },
      }
    }
  },
  plugins: []
}
