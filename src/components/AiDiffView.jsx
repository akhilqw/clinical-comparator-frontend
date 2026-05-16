import { useState } from 'react';

const TYPE_STYLES = {
  modified: { bg: 'var(--warn-soft)', border: '#f3d49a', dot: 'var(--warn)', label: 'Modified' },
  added:    { bg: 'var(--ok-soft)',   border: '#a9ddc6', dot: 'var(--ok)',   label: 'Added' },
  removed:  { bg: 'var(--danger-soft)', border: '#f3b8b2', dot: 'var(--danger)', label: 'Removed' },
  unchanged:{ bg: 'var(--surface-2)', border: 'var(--border)', dot: 'var(--ink-faint)', label: 'Unchanged' },
};

function DiffRow({ entry }) {
  const style = TYPE_STYLES[entry.change_type] || TYPE_STYLES.modified;

  return (
    <div className="ai-diff__row" style={{ background: style.bg, borderLeftColor: style.dot }}>
      <div className="ai-diff__field">
        <span className="ai-diff__dot" style={{ background: style.dot }} />
        <span className="ai-diff__field-name">{entry.field}</span>
        <span className="ai-diff__badge" style={{ background: style.bg, borderColor: style.border, color: style.dot }}>
          {style.label}
        </span>
      </div>
      <div className="ai-diff__values">
        <div className="ai-diff__val">
          <span className="ai-diff__val-label">File A</span>
          <span className="ai-diff__val-text">{entry.file_a}</span>
        </div>
        <span className="ai-diff__arrow">→</span>
        <div className="ai-diff__val">
          <span className="ai-diff__val-label">File B</span>
          <span className="ai-diff__val-text">{entry.file_b}</span>
        </div>
      </div>
      {entry.significance && (
        <div className="ai-diff__sig">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
          </svg>
          {entry.significance}
        </div>
      )}
    </div>
  );
}

export default function AiDiffView({ result }) {
  const [filter, setFilter] = useState('all');

  const diffs = result?.detailed_diff;
  if (!diffs || !Array.isArray(diffs) || diffs.length === 0) return null;

  const filtered = filter === 'all'
    ? diffs
    : diffs.filter((d) => d.change_type === filter);

  const counts = {
    all: diffs.length,
    modified: diffs.filter((d) => d.change_type === 'modified').length,
    added: diffs.filter((d) => d.change_type === 'added').length,
    removed: diffs.filter((d) => d.change_type === 'removed').length,
  };

  return (
    <section className="card">
      <div className="results__head">
        <span className="results__title">AI-Powered Document Diff</span>
        <span className="sxs__stat">{diffs.length} fields analyzed</span>
      </div>

      <div className="ai-diff__filters">
        {['all', 'modified', 'added', 'removed'].map((f) => (
          <button
            key={f}
            type="button"
            className={`ai-diff__filter${filter === f ? ' ai-diff__filter--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : TYPE_STYLES[f].label}
            <span className="ai-diff__count">{counts[f]}</span>
          </button>
        ))}
      </div>

      <div className="ai-diff__list">
        {filtered.length === 0 && (
          <div className="ai-diff__empty">No {filter} fields found.</div>
        )}
        {filtered.map((entry, i) => (
          <DiffRow key={i} entry={entry} />
        ))}
      </div>

      <div className="sxs__legend">
        <span><i className="sxs__chip sxs__chip--mod" /> Modified</span>
        <span><i className="sxs__chip sxs__chip--add" /> Added</span>
        <span><i className="sxs__chip sxs__chip--del" /> Removed</span>
      </div>
    </section>
  );
}
