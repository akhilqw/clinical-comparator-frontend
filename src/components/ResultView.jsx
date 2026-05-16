import { useState } from 'react';

function pick(obj, keys) {
  for (const k of keys) {
    if (obj && obj[k] != null && obj[k] !== '') return obj[k];
  }
  return undefined;
}

function toPercent(value) {
  if (typeof value !== 'number') return null;
  return Math.round(value <= 1 ? value * 100 : value);
}

function ringColor(pct) {
  if (pct >= 75) return '#1fa971';
  if (pct >= 40) return '#e0a23d';
  return '#e0483d';
}

function SimilarityRing({ pct }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const color = ringColor(pct);
  return (
    <div className="ring">
      <svg width="110" height="110" viewBox="0 0 116 116">
        <circle cx="58" cy="58" r={r} fill="none" stroke="#eceef2" strokeWidth="11" />
        <circle
          cx="58"
          cy="58"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
      </svg>
      <div className="ring__center">
        <span className="ring__value" style={{ color }}>{pct}%</span>
        <span className="ring__label">Match</span>
      </div>
    </div>
  );
}

function toList(value) {
  if (Array.isArray(value)) return value;
  if (value == null || value === '') return [];
  return [value];
}

function ItemList({ items, variant }) {
  return (
    <ul className="itemlist">
      {items.map((item, i) => (
        <li key={i}>
          <span className={`dot dot--${variant}`} />
          <span>
            {typeof item === 'object' ? JSON.stringify(item) : String(item)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function ResultView({ result }) {
  const [showRaw, setShowRaw] = useState(false);
  if (result == null) return null;

  if (typeof result === 'string') {
    return (
      <section className="card">
        <div className="results__head">
          <span className="results__title">Analysis Report</span>
        </div>
        <div className="section">
          <p className="summary__text">{result}</p>
        </div>
      </section>
    );
  }

  const summary = pick(result, ['summary', 'overview', 'result', 'message']);
  const similarity = pick(result, ['similarity', 'similarity_score', 'score', 'match']);
  const differences = toList(pick(result, ['differences', 'diffs', 'changes']));
  const commonalities = toList(pick(result, ['commonalities', 'similarities', 'common']));
  const recommendation = pick(result, ['recommendation', 'suggestion', 'next_steps']);
  const pct = toPercent(similarity);

  const surfaced = new Set([
    'summary', 'overview', 'result', 'message',
    'similarity', 'similarity_score', 'score', 'match',
    'differences', 'diffs', 'changes',
    'commonalities', 'similarities', 'common',
    'recommendation', 'suggestion', 'next_steps',
  ]);
  const extra = Object.entries(result).filter(([k]) => !surfaced.has(k));

  return (
    <section className="card">
      <div className="results__head">
        <span className="results__title">Analysis Report</span>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setShowRaw((v) => !v)}
        >
          {showRaw ? 'Hide Raw Data' : 'View Raw Data'}
        </button>
      </div>

      {(pct != null || summary != null) && (
        <div className="results__top">
          {pct != null && <SimilarityRing pct={pct} />}
          {summary != null && (
            <div>
              <div className="summary__label">Executive Summary</div>
              <div className="summary__text">{String(summary)}</div>
            </div>
          )}
        </div>
      )}

      {differences.length > 0 && (
        <div className="section">
          <h3 className="section__title">Key Differences</h3>
          <ItemList items={differences} variant="diff" />
        </div>
      )}

      {commonalities.length > 0 && (
        <div className="section">
          <h3 className="section__title">Common Findings</h3>
          <ItemList items={commonalities} variant="same" />
        </div>
      )}

      {recommendation && (
        <div className="section">
          <div className="reco">
            <span className="reco__icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                strokeLinejoin="round">
                <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12c.5.5 1 1.5 1 3h6c0-1.5.5-2.5 1-3a7 7 0 0 0-4-12z" />
              </svg>
            </span>
            <span>{String(recommendation)}</span>
          </div>
        </div>
      )}

      {extra.map(([k, v]) => (
        <div className="section" key={k}>
          <h3 className="section__title">{k.replace(/_/g, ' ')}</h3>
          {Array.isArray(v) ? (
            <ItemList items={v} variant="diff" />
          ) : typeof v === 'object' ? (
            <pre className="codeblock">{JSON.stringify(v, null, 2)}</pre>
          ) : (
            <p className="summary__text">{String(v)}</p>
          )}
        </div>
      ))}

      {showRaw && (
        <div className="section">
          <pre className="codeblock">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </section>
  );
}
