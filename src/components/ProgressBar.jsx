export function ProgressBar({ value, max = 100, label, tone = 'accent', showValue = false, size = 'md' }) {
  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(safeMax, value));
  const percent = Math.round((clamped / safeMax) * 100);
  return (
    <div className={`progress progress-${size} progress-${tone}`}>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={`${percent}%${label ? ` — ${label}` : ''}`}
        aria-label={label || 'Progresso'}
      >
        <span className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      {showValue ? <span className="progress-value">{percent}%</span> : null}
    </div>
  );
}
