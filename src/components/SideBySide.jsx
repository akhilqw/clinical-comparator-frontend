import { useEffect, useMemo, useState } from 'react';
import { diffLines } from '../utils/diff.js';

// Treat as binary if it contains a NUL byte (charCode 0).
function isBinary(text) {
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 0) return true;
  }
  return false;
}

function Pane({ rows, side }) {
  return (
    <div className="sxs__pane">
      {rows.map((r, i) => {
        const line = side === 'left' ? r.left : r.right;
        const num = side === 'left' ? r.ln : r.rn;
        const cls =
          r.type === 'equal'
            ? ''
            : r.type === 'mod'
            ? ' sxs__row--mod'
            : side === 'left'
            ? r.type === 'del'
              ? ' sxs__row--del'
              : ' sxs__row--empty'
            : r.type === 'add'
            ? ' sxs__row--add'
            : ' sxs__row--empty';
        return (
          <div className={`sxs__row${cls}`} key={i}>
            <span className="sxs__ln">{num ?? ''}</span>
            <span className="sxs__code">{line ?? ''}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function SideBySide({ files }) {
  const options = files.map((f, i) => ({ i, name: f.file.name }));
  const [aIdx, setAIdx] = useState(0);
  const [bIdx, setBIdx] = useState(files.length > 1 ? 1 : 0);
  const [textA, setTextA] = useState(null);
  const [textB, setTextB] = useState(null);
  const [loading, setLoading] = useState(true);

  // Keep selections valid if the file set changes.
  useEffect(() => {
    if (aIdx > files.length - 1) setAIdx(0);
    if (bIdx > files.length - 1) setBIdx(files.length > 1 ? 1 : 0);
  }, [files.length, aIdx, bIdx]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      files[aIdx]?.file.text() ?? Promise.resolve(''),
      files[bIdx]?.file.text() ?? Promise.resolve(''),
    ]).then(([ta, tb]) => {
      if (cancelled) return;
      setTextA(ta);
      setTextB(tb);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [files, aIdx, bIdx]);

  const result = useMemo(() => {
    if (textA == null || textB == null) return null;
    if (isBinary(textA) || isBinary(textB)) return { binary: true };
    return diffLines(textA, textB);
  }, [textA, textB]);

  return (
    <section className="card">
      <div className="results__head">
        <span className="results__title">Document Diff View</span>
        {result && !result.binary && (
          <span className="sxs__stat">
            {result.changed} of {result.total} lines differ
          </span>
        )}
      </div>

      <div className="sxs__controls">
        <label className="sxs__select">
          <span>Document A</span>
          <select value={aIdx} onChange={(e) => setAIdx(Number(e.target.value))}>
            {options.map((o) => (
              <option key={o.i} value={o.i}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <span className="sxs__vs">vs</span>
        <label className="sxs__select">
          <span>Document B</span>
          <select value={bIdx} onChange={(e) => setBIdx(Number(e.target.value))}>
            {options.map((o) => (
              <option key={o.i} value={o.i}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="sxs__body">
        {loading && <div className="sxs__msg">Loading documents…</div>}
        {!loading && result?.binary && (
          <div className="sxs__msg">
            Binary file detected (e.g. image or PDF). Text diff unavailable —
            refer to the AI analysis above for comparison results.
          </div>
        )}
        {!loading && aIdx === bIdx && (
          <div className="sxs__msg">Select two different documents to compare.</div>
        )}
        {!loading && result && !result.binary && aIdx !== bIdx && (
          <div className="sxs__cols">
            <Pane rows={result.rows} side="left" />
            <div className="sxs__divider" />
            <Pane rows={result.rows} side="right" />
          </div>
        )}
      </div>

      <div className="sxs__legend">
        <span><i className="sxs__chip sxs__chip--del" /> Removed</span>
        <span><i className="sxs__chip sxs__chip--add" /> Added</span>
        <span><i className="sxs__chip sxs__chip--mod" /> Modified</span>
      </div>
    </section>
  );
}
