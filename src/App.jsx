import { useState } from 'react';
import FileUploader from './components/FileUploader.jsx';
import FileList from './components/FileList.jsx';
import ResultView from './components/ResultView.jsx';
import AiDiffView from './components/AiDiffView.jsx';
import SideBySide from './components/SideBySide.jsx';
import { compareFiles } from './api/client.js';
import { fileKey } from './utils/format.js';

export default function App() {
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState('');
  const [provider, setProvider] = useState('anthropic');
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const busy = status === 'loading';
  const canCompare = files.length >= 2 && !busy;

  function addFiles(incoming) {
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => f.key));
      const next = [...prev];
      for (const file of incoming) {
        const key = fileKey(file);
        if (!seen.has(key)) {
          seen.add(key);
          next.push({ key, file });
        }
      }
      return next;
    });
  }

  function removeFile(key) {
    setFiles((prev) => prev.filter((f) => f.key !== key));
  }

  async function handleCompare() {
    setStatus('loading');
    setError('');
    setResult(null);
    try {
      const data = await compareFiles(files.map((f) => f.file), { note, provider });
      setResult(data);
      setStatus('done');
    } catch (err) {
      setError(err.message || 'Comparison failed.');
      setStatus('error');
    }
  }

  return (
    <>
      <header className="appbar">
        <div className="appbar__inner">
          <div className="logo" aria-hidden>P</div>
          <div className="appbar__titles">
            <span className="appbar__product">
              Clinical Comparator
              <svg className="appbar__pulse" width="34" height="14" viewBox="0 0 34 14"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M1 7h6l3-5 5 10 3-5h12" />
              </svg>
            </span>
            <span className="appbar__org">Persistent Systems · Healthcare Division</span>
          </div>
          <span className="appbar__tag">AI-Powered</span>
        </div>
      </header>

      <main className="page">
        <div className="hero">
          <svg className="hero__pulse" viewBox="0 0 320 120" fill="none"
            stroke="currentColor" strokeWidth="3" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden>
            <path d="M0 60h70l16-34 26 70 18-46 14 24 16-14h150" />
          </svg>
          <p className="hero__eyebrow">Clinical Document Intelligence</p>
          <h1 className="hero__title">
            Intelligent Patient Record <em>Analysis</em>
          </h1>
          <p className="hero__subtitle">
            Upload clinical documents — discharge summaries, lab reports, care
            plans, or referral letters — and let the AI engine identify
            semantic similarities, critical differences, and clinical
            significance across your files.
          </p>
        </div>

        {status === 'loading' && (
          <div className="banner banner--info" role="status">
            <span className="spinner" aria-hidden />
            Processing documents — AI analysis in progress…
          </div>
        )}
        {status === 'error' && (
          <div className="banner banner--error" role="alert">
            <span aria-hidden>⚠</span>
            {error}
          </div>
        )}

        <section className="card">
          <div className="card__head">
            <span className="step">1</span>
            <span className="card__title">Document Upload</span>
            <span className="card__sub">2+ files required</span>
          </div>
          <div className="card__body">
            <FileUploader onAdd={addFiles} disabled={busy} />
            <FileList
              files={files}
              onRemove={removeFile}
              onClear={() => setFiles([])}
              disabled={busy}
            />
          </div>
        </section>

        <div className="steps-row steps-row--3col">
          <section className="card">
            <div className="card__head">
              <span className="step">2</span>
              <span className="card__title">AI Engine</span>
            </div>
            <div className="card__body">
              <label className="note__label">Select provider</label>
              <div className="provider-toggle">
                <button
                  type="button"
                  className={`provider-btn${provider === 'anthropic' ? ' provider-btn--active' : ''}`}
                  onClick={() => setProvider('anthropic')}
                  disabled={busy}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5"/>
                    <path d="M2 12l10 5 10-5"/>
                  </svg>
                  Claude
                </button>
                <button
                  type="button"
                  className={`provider-btn${provider === 'gemini' ? ' provider-btn--active' : ''}`}
                  onClick={() => setProvider('gemini')}
                  disabled={busy}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  Gemini
                </button>
              </div>
              <span className="provider-hint">
                {provider === 'anthropic' ? 'Using Claude Haiku 4.5' : 'Using Gemini 2.5 Flash'}
              </span>
            </div>
          </section>

          <section className="card">
            <div className="card__head">
              <span className="step">3</span>
              <span className="card__title">Analysis Parameters</span>
              <span className="card__sub">optional</span>
            </div>
            <div className="card__body">
              <label className="note__label" htmlFor="note">
                Custom instructions{' '}
                <span className="note__optional">(optional)</span>
              </label>
              <textarea
                id="note"
                className="note__input"
                placeholder="e.g. Focus on medication changes, dosage adjustments, and allergy updates…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={busy}
                rows={2}
              />
            </div>
          </section>

          <section className="card">
            <div className="card__head">
              <span className="step">4</span>
              <span className="card__title">Execute Comparison</span>
            </div>
            <div className="card__body">
              <div className="actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={handleCompare}
                  disabled={!canCompare}
                >
                  {busy ? 'Analyzing…' : 'Run Analysis'}
                </button>
                {files.length === 0 && (
                  <span className="actions__hint">Upload at least two documents to proceed.</span>
                )}
                {files.length === 1 && (
                  <span className="actions__hint">One more document required for comparison.</span>
                )}
              </div>
            </div>
          </section>
        </div>

        {status === 'done' && (
          <>
            <ResultView result={result} />
            <AiDiffView result={result} />
            {files.length >= 2 && <SideBySide files={files} />}
          </>
        )}
      </main>

      <footer className="footer">
        Persistent Systems · Clinical Comparator ·{' '}
        Endpoint: <code>{import.meta.env.VITE_COMPARE_ENDPOINT || '/api/compare'}</code>
      </footer>
    </>
  );
}
