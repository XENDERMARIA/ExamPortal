import * as XLSX from 'xlsx';
import { Question, OptionKey, ParseResult } from '@/types';
export type { ParseResult };

// ─── Constants ────────────────────────────────────────────────────────────────

const REQUIRED_COLUMNS = ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer'];
const VALID_ANSWERS: OptionKey[] = ['A', 'B', 'C', 'D'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function clean(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function generateId(index: number): string {
  return `q_${Date.now()}_${index}`;
}

function detectLanguage(text: string): 'hi' | 'en' | 'mixed' {
  // Unicode range for Devanagari script: U+0900–U+097F
  const devanagariPattern = /[\u0900-\u097F]/;
  const latinPattern = /[a-zA-Z]/;
  const hasDevanagari = devanagariPattern.test(text);
  const hasLatin = latinPattern.test(text);
  if (hasDevanagari && hasLatin) return 'mixed';
  if (hasDevanagari) return 'hi';
  return 'en';
}

// ─── Main Parser ─────────────────────────────────────────────────────────────

export function parseExcelFile(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;

        // Force UTF-8 encoding — critical for Devanagari / Indic scripts
        const workbook = XLSX.read(buffer, {
          type: 'array',
          codepage: 65001, // UTF-8
          cellText: true,
          cellDates: true,
        });

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // sheet_to_json with raw: false ensures text cells are read as strings
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
          defval: '',
          raw: false,
        });

        const result = validateAndTransform(rows);
        resolve(result);
      } catch (err) {
        resolve({
          questions: [],
          errors: [`Failed to parse file: ${err instanceof Error ? err.message : 'Unknown error'}`],
          warnings: [],
        });
      }
    };

    reader.onerror = () => {
      resolve({ questions: [], errors: ['Could not read the file.'], warnings: [] });
    };

    // Read as ArrayBuffer to preserve encoding
    reader.readAsArrayBuffer(file);
  });
}

// ─── Validate & Transform ────────────────────────────────────────────────────

function validateAndTransform(rows: Record<string, unknown>[]): ParseResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const questions: Question[] = [];

  if (!rows || rows.length === 0) {
    errors.push('File is empty or contains no data rows.');
    return { questions, errors, warnings };
  }

  // Check required columns
  const headers = Object.keys(rows[0]);
  const missingCols = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
  if (missingCols.length > 0) {
    errors.push(`Missing required columns: ${missingCols.join(', ')}`);
    errors.push(`Found columns: ${headers.join(', ')}`);
    return { questions, errors, warnings };
  }

  const seen = new Set<string>();

  rows.forEach((row, idx) => {
    const rowNum = idx + 2; // +2 because row 1 is header
    const questionText = clean(row['Question']);

    // Skip empty rows silently
    if (!questionText) return;

    // Duplicate detection
    if (seen.has(questionText.toLowerCase())) {
      warnings.push(`Row ${rowNum}: Duplicate question skipped.`);
      return;
    }
    seen.add(questionText.toLowerCase());

    // Validate options
    const options: Record<OptionKey, string> = {
      A: clean(row['Option A']),
      B: clean(row['Option B']),
      C: clean(row['Option C']),
      D: clean(row['Option D']),
    };

    const emptyOptions = (Object.entries(options) as [OptionKey, string][])
      .filter(([, v]) => !v)
      .map(([k]) => k);

    if (emptyOptions.length > 0) {
      warnings.push(`Row ${rowNum}: Empty options for ${emptyOptions.join(', ')} — skipped.`);
      return;
    }

    // Validate correct answer
    const rawAnswer = clean(row['Correct Answer']).toUpperCase() as OptionKey;
    let correctAnswer: OptionKey = 'A';

    if (!VALID_ANSWERS.includes(rawAnswer)) {
      warnings.push(`Row ${rowNum}: Invalid correct answer "${rawAnswer}" — defaulted to A.`);
    } else {
      correctAnswer = rawAnswer;
    }

    // Optional fields
    const explanation = clean(row['Explanation']);
    const subject = clean(row['Subject'] ?? row['Topic'] ?? '');
    const rawDiff = clean(row['Difficulty'] ?? '').toLowerCase();
    const difficulty = (['easy', 'medium', 'hard'].includes(rawDiff)
      ? rawDiff
      : undefined) as Question['difficulty'];

    questions.push({
      id: generateId(idx),
      text: questionText,
      options,
      correctAnswer,
      explanation: explanation || undefined,
      subject: subject || undefined,
      difficulty,
      language: detectLanguage(questionText),
    });
  });

  if (questions.length === 0) {
    errors.push('No valid questions found after parsing.');
  }

  return { questions, errors, warnings };
}
