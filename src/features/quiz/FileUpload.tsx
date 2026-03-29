import React, { useState, useRef, useCallback } from 'react';
import { Question } from '../../types';
import { parseExcelFile, ParseResult } from '../../utils/excelParser';
import { useQuiz } from '../../context/QuizContext';
import { useTranslation } from '../../i18n';
import { Btn, Badge, Spinner } from '../../components/ui';

interface Props { onParsed: (questions: Question[]) => void; }
type UploadState = 'idle' | 'loading' | 'success' | 'error';

export default function FileUpload({ onParsed }: Props) {
  const { lang, setLang, darkMode, toggleDark } = useQuiz();
  const t = useTranslation(lang);
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [result, setResult] = useState<ParseResult | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name); setFileSize(file.size);
    setUploadState('loading'); setResult(null);
    try {
      const res = await parseExcelFile(file);
      setResult(res);
      setUploadState(res.errors.length > 0 ? 'error' : 'success');
    } catch {
      setResult({ questions: [], errors: ['Unexpected parsing error.'], warnings: [] });
      setUploadState('error');
    }
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Top nav */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: 60,
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, boxShadow: '0 2px 8px rgba(99,102,241,0.35)',
          }}>⚡</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em', color: 'var(--text)' }}>
            ExamPortal
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn size="xs" variant="ghost" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>
            {lang === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 English'}
          </Btn>
          <Btn size="xs" variant="ghost" onClick={toggleDark}
            style={{ width: 34, padding: '5px', justifyContent: 'center' }}>
            {darkMode ? '☀️' : '🌙'}
          </Btn>
        </div>
      </nav>

      {/* Hero section */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 20px 60px', minHeight: '100vh' }}>

        {/* Headings */}
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 48, maxWidth: 580 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 28,
            background: 'var(--accent-glow2)', border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 999, padding: '6px 16px',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
              JEE · NEET · Competitive Exams
            </span>
          </div>

          <h1 className={lang === 'hi' ? 'hi' : ''} style={{
            fontSize: 'clamp(32px, 6vw, 60px)',
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 20,
            letterSpacing: '-0.03em',
            color: 'var(--text)',
          }}>
            {lang === 'hi' ? (
              <>आपके प्रश्न,<br />
                <span style={{ background: 'linear-gradient(135deg, var(--accent) 0%, #a78bfa 50%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  आपकी परीक्षा।
                </span>
              </>
            ) : (
              <>Your Questions,<br />
                <span style={{ background: 'linear-gradient(135deg, var(--accent) 0%, #a78bfa 50%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Your Exam.
                </span>
              </>
            )}
          </h1>

          <p className={lang === 'hi' ? 'hi' : ''} style={{
            color: 'var(--text2)', fontSize: 'clamp(14px, 2vw, 17px)',
            lineHeight: 1.8, maxWidth: 440, margin: '0 auto',
          }}>
            {t.uploadSubtitle}
          </p>
        </div>

        {/* Upload card */}
        <div className="fade-up delay-1" style={{ width: '100%', maxWidth: 560 }}>
          <div
            role="button"
            tabIndex={0}
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onClick={() => uploadState !== 'loading' && inputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
            style={{
              border: `2px dashed ${
                dragActive ? 'var(--accent)' :
                uploadState === 'success' ? 'var(--green)' :
                uploadState === 'error' ? 'var(--red)' :
                'var(--border2)'
              }`,
              borderRadius: 'var(--radius-2xl)',
              padding: '48px 32px',
              textAlign: 'center',
              cursor: uploadState === 'loading' ? 'wait' : 'pointer',
              background: dragActive ? 'var(--accent-glow2)' :
                          uploadState === 'success' ? 'rgba(34,197,94,0.04)' :
                          uploadState === 'error' ? 'rgba(239,68,68,0.04)' :
                          'var(--surface)',
              transition: 'all 0.25s ease',
              boxShadow: dragActive ? '0 0 0 6px var(--accent-glow), var(--shadow-md)' : 'var(--shadow)',
              outline: 'none',
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
            />

            {uploadState === 'loading' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <Spinner size={48} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 4 }}>Parsing your file…</p>
                  <p style={{ color: 'var(--text3)', fontSize: 13 }}>{fileName}</p>
                </div>
              </div>
            )}

            {uploadState === 'success' && result && (
              <div className="pop-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'rgba(34,197,94,0.12)',
                  border: '2px solid rgba(34,197,94,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 36,
                }}>✅</div>
                <div>
                  <p style={{ fontWeight: 800, fontSize: 17, color: 'var(--text)', marginBottom: 3 }}>{fileName}</p>
                  <p style={{ color: 'var(--text3)', fontSize: 12 }}>{(fileSize / 1024).toFixed(1)} KB</p>
                </div>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
                  borderRadius: 999, padding: '6px 16px',
                }}>
                  <span style={{ color: 'var(--green)', fontWeight: 800, fontSize: 20, fontFamily: 'var(--font-mono)' }}>{result.questions.length}</span>
                  <span style={{ color: 'var(--green)', fontSize: 13, fontWeight: 600 }}>{t.uploadSuccess}</span>
                </div>
                <p style={{ color: 'var(--text3)', fontSize: 12, marginTop: 4 }}>Click to choose a different file</p>
              </div>
            )}

            {uploadState === 'error' && (
              <div className="pop-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'rgba(239,68,68,0.1)',
                  border: '2px solid rgba(239,68,68,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36,
                }}>⚠️</div>
                <div>
                  <p style={{ fontWeight: 700, color: 'var(--red)', fontSize: 15, marginBottom: 8 }}>Upload failed</p>
                  {result?.errors.slice(0, 3).map((e, i) => (
                    <p key={i} style={{ color: 'var(--text2)', fontSize: 12, lineHeight: 1.6 }}>• {e}</p>
                  ))}
                </div>
                <Btn size="sm" variant="outline">Try Again</Btn>
              </div>
            )}

            {uploadState === 'idle' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <div className="float" style={{
                  width: 76, height: 76, borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--accent-glow2), var(--bg3))',
                  border: '1.5px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34,
                }}>
                  {dragActive ? '📥' : '📂'}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 6, color: 'var(--text)' }}>
                    {dragActive ? 'Drop it here!' : t.uploadDragText}
                  </p>
                  <p style={{ color: 'var(--text3)', fontSize: 13 }}>or</p>
                </div>
                <Btn size="sm" variant="secondary" style={{ pointerEvents: 'none' }}>{t.uploadBrowse}</Btn>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {['.xlsx', '.xls', '.csv'].map(e => <Badge key={e} color="zinc">{e}</Badge>)}
                </div>
              </div>
            )}
          </div>

          {/* Warnings */}
          {result && result.warnings.length > 0 && (
            <details style={{ marginTop: 10 }}>
              <summary style={{
                cursor: 'pointer', color: 'var(--yellow)', fontSize: 12, fontWeight: 700,
                padding: '8px 12px', listStyle: 'none', display: 'flex', alignItems: 'center', gap: 6,
              }}>
                ⚠️ {result.warnings.length} warning{result.warnings.length > 1 ? 's' : ''}
              </summary>
              <div style={{
                marginTop: 8, background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '12px 16px',
              }}>
                {result.warnings.map((w, i) => (
                  <p key={i} style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7, marginBottom: 4 }}>• {w}</p>
                ))}
              </div>
            </details>
          )}

          {/* CTA button */}
          {uploadState === 'success' && result && (
            <Btn
              size="lg"
              style={{ width: '100%', marginTop: 16 }}
              onClick={() => onParsed(result.questions)}
            >
              {t.configureTest} →
            </Btn>
          )}

          {/* Format reference */}
          <details style={{ marginTop: 24 }}>
            <summary style={{
              cursor: 'pointer', color: 'var(--text3)', fontSize: 12, fontWeight: 600,
              padding: '6px 0', listStyle: 'none', display: 'flex', alignItems: 'center', gap: 6,
            }}>
              📋 Expected column format (Hindi + English supported)
            </summary>
            <div style={{
              marginTop: 10, background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: 16, overflowX: 'auto',
            }}>
              <table style={{ borderCollapse: 'collapse', fontSize: 11, fontFamily: 'var(--font-mono)', width: '100%', whiteSpace: 'nowrap' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct', 'Explanation', 'Subject', 'Difficulty'].map(h => (
                      <th key={h} style={{ padding: '6px 10px', color: 'var(--accent)', textAlign: 'left', fontWeight: 700 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)', fontFamily: 'var(--font-indic)' }}>बल का मात्रक?</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)', fontFamily: 'var(--font-indic)' }}>जूल</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)', fontFamily: 'var(--font-indic)' }}>न्यूटन</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)', fontFamily: 'var(--font-indic)' }}>वाट</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)', fontFamily: 'var(--font-indic)' }}>पास्कल</td>
                    <td style={{ padding: '5px 10px', color: 'var(--green)', fontWeight: 700 }}>B</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)' }}>F=ma</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)' }}>Physics</td>
                    <td style={{ padding: '5px 10px', color: 'var(--text2)' }}>easy</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
        </div>

        {/* Trust badges */}
        <div className="fade-up delay-2" style={{
          display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center',
          marginTop: 48, paddingTop: 32, borderTop: '1px solid var(--border)',
          maxWidth: 500, width: '100%',
        }}>
          {[
            { icon: '🔒', text: 'No data stored' },
            { icon: '⚡', text: 'Instant parsing' },
            { icon: '📱', text: 'Mobile friendly' },
          ].map(({ icon, text }) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text3)', fontSize: 12, fontWeight: 600 }}>
              <span>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
