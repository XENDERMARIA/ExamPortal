# 🎯 ExamPortal v2 — Industry-Grade Competitive Exam Platform

A production-ready, multilingual (Hindi + English) exam portal built with **React + TypeScript + Vite**.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:5173
```

For production build:
```bash
npm run build
npm run preview
```

---

## 📁 Folder Structure

```
examportal/
├── index.html                        # Entry HTML with Google Fonts (Lexend + Noto Sans Devanagari)
├── vite.config.ts                    # Vite + React plugin config
├── tsconfig.json                     # TypeScript strict config
├── package.json
├── sample_bilingual.csv              # 20 sample questions (Hindi + English)
│
└── src/
    ├── main.tsx                      # React DOM root
    ├── App.tsx                       # Root screen router
    │
    ├── types/
    │   └── index.ts                  # All TypeScript interfaces
    │                                 #   Question, UserAnswer, QuizState,
    │                                 #   QuizConfig, QuizAnalytics, Translations
    │
    ├── i18n/
    │   └── index.ts                  # English + Hindi translation strings
    │                                 # useTranslation(lang) hook
    │
    ├── context/
    │   └── QuizContext.tsx           # Global state via useReducer
    │                                 # Actions: START_QUIZ, SELECT_ANSWER,
    │                                 #   NAVIGATE, TOGGLE_FLAG, TICK, SUBMIT, RESET
    │                                 # localStorage persistence + restore
    │                                 # Timer auto-tick + auto-submit
    │
    ├── hooks/
    │   └── index.ts                  # useKeyboardNav() — arrow + ABCD + F keys
    │                                 # useQuestionStatus(idx) — palette colors
    │
    ├── utils/
    │   ├── excelParser.ts            # parseFile(File) → ParseResult
    │                                 # UTF-8 / codepage 65001 for Devanagari
    │                                 # Validates columns, deduplicates, normalizes
    │   └── scoreCalculator.ts       # computeAnalytics() → QuizAnalytics
    │                                 # Subject breakdown, grade, time tracking
    │                                 # shuffleArray(), formatTime(), formatMs()
    │
    ├── components/
    │   └── ui/
    │       └── index.tsx             # Shared UI components:
    │                                 #   GlobalStyles (CSS vars, dark/light, animations)
    │                                 #   Btn, Card, Badge, ProgressBar, Toggle,
    │                                 #   Spinner, StatTile
    │
    └── features/
        └── quiz/
            ├── FileUpload.tsx        # Screen 1: Drag-drop upload + validation
            ├── QuizConfig.tsx        # Screen 2: Mode, shuffle, timer selection
            ├── QuizContainer.tsx     # Screen 3: Quiz engine (question + nav + timer)
            ├── QuestionPalette.tsx   # Sidebar: color-coded question grid
            └── ResultScreen.tsx      # Screen 4: Score + analytics + review
```

---

## 🗂️ TypeScript Schema (`src/types/index.ts`)

```typescript
interface Question {
  id: string;                              // UUID
  index: number;                           // 0-based position
  text: string;                            // Question text (supports Hindi Unicode)
  options: Record<'A'|'B'|'C'|'D', string>;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  subject: string;                         // e.g. "Physics", "भौतिकी"
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'en' | 'hi';                  // Auto-detected from Unicode range
}

interface UserAnswer {
  questionId: string;
  selected: 'A' | 'B' | 'C' | 'D';
  timeSpentMs: number;                     // Time on this question
  answeredAt: number;                      // Unix timestamp
}

interface QuizState {
  sessionId: string;
  questions: Question[];
  config: QuizConfig;
  answers: Record<string, UserAnswer>;
  flagged: string[];                       // questionIds
  visited: string[];                       // questionIds
  currentIndex: number;
  startedAt: number;
  timeLeft: number | null;
  submitted: boolean;
  questionStartTime: number;
}
```

---

## 📋 CSV/Excel Format

### Required Columns
| Column | Required | Notes |
|--------|----------|-------|
| Question | ✅ | Supports Hindi/Devanagari Unicode |
| Option A | ✅ | |
| Option B | ✅ | |
| Option C | ✅ | |
| Option D | ✅ | |
| Correct Answer | ✅ | Must be A, B, C, or D |
| Explanation | ⬜ | Optional but recommended |
| Subject | ⬜ | e.g. Physics, Chemistry, भौतिकी |
| Difficulty | ⬜ | easy / medium / hard |

### Sample Row (Hindi)
```
बल का SI मात्रक क्या है?,जूल,न्यूटन,वाट,पास्कल,B,बल का SI मात्रक न्यूटन है,Physics,easy
```

---

## ✨ Feature Checklist

| Feature | Status | Notes |
|---------|--------|-------|
| 📂 Drag-drop file upload | ✅ | .xlsx / .xls / .csv |
| 🔤 Hindi/Devanagari support | ✅ | UTF-8 codepage, Noto Sans Devanagari font |
| 🌐 English ↔ Hindi UI toggle | ✅ | Full i18n translation |
| 🏗️ TypeScript throughout | ✅ | Strict mode, typed interfaces |
| ⚙️ Practice Mode | ✅ | Instant feedback + explanation per question |
| 📝 Exam Mode | ✅ | Locked feedback until submit |
| 🔀 Shuffle questions | ✅ | Fisher-Yates algorithm |
| ⏱️ Countdown timer | ✅ | Presets + custom, red pulse warning |
| 🚨 Auto-submit on timeout | ✅ | Dispatches SUBMIT action |
| 🎯 Question Palette | ✅ | Green/Yellow/Gray/Red color coding |
| 🚩 Flag questions | ✅ | Toggle per question |
| ⌨️ Keyboard navigation | ✅ | ← → arrows, A/B/C/D select, F flag |
| 💾 localStorage persistence | ✅ | Full state saved, restored on refresh |
| 📊 Analytics dashboard | ✅ | Score, grade, subject breakdown |
| 🔍 Detailed review | ✅ | Filter by correct/wrong/skipped/flagged |
| ⏰ Per-question time tracking | ✅ | Shown in review |
| 🌙 Dark/Light mode | ✅ | CSS variables, persisted |
| ♿ Accessibility (ARIA) | ✅ | Labels, roles, keyboard nav |
| 📱 Responsive design | ✅ | Mobile + desktop |
| 🏫 Subject breakdown | ✅ | Per-subject analytics bars |

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `→` | Next question |
| `←` | Previous question |
| `A` / `B` / `C` / `D` | Select option |
| `F` | Flag / unflag current question |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| State | useReducer + Context API |
| Excel Parsing | SheetJS (xlsx) |
| Styling | CSS Variables (no Tailwind needed) |
| Fonts | Lexend (UI) + Noto Sans Devanagari (Hindi) |
| Persistence | localStorage |
| i18n | Custom hook pattern |

---

## 🌐 Adding More Languages

To add Marathi, Bengali, or any other language:

1. Add the language code to `src/types/index.ts`:
   ```typescript
   export type Language = 'en' | 'hi' | 'mr'; // add 'mr' for Marathi
   ```

2. Add the translation object in `src/i18n/index.ts`:
   ```typescript
   const mr: Translations = { ... }
   export const translations = { en, hi, mr };
   ```

3. Add the Unicode range detection in `src/utils/excelParser.ts`:
   ```typescript
   const MARATHI_REGEX = /[\u0900-\u097F]/; // same range as Hindi
   ```
