import { formatBytes } from '../utils/format.js';

function extOf(name) {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i + 1).toUpperCase().slice(0, 4) : 'FILE';
}

export default function FileList({ files, onRemove, onClear, disabled }) {
  if (!files.length) return null;

  return (
    <>
      <div className="filegrid__head">
        <span>
          {files.length} file{files.length === 1 ? '' : 's'} selected
        </span>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onClear}
          disabled={disabled}
        >
          Clear all
        </button>
      </div>
      <div className="filegrid">
        {files.map((f) => (
          <div key={f.key} className="filecard">
            <span className="filecard__badge">{extOf(f.file.name)}</span>
            <span className="filecard__meta">
              <span className="filecard__name" title={f.file.name}>
                {f.file.name}
              </span>
              <span className="filecard__size">
                {formatBytes(f.file.size)}
                {f.file.type ? ` · ${f.file.type}` : ''}
              </span>
            </span>
            <button
              type="button"
              className="filecard__remove"
              onClick={() => onRemove(f.key)}
              disabled={disabled}
              aria-label={`Remove ${f.file.name}`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
