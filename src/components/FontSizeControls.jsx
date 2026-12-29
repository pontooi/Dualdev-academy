import { Icon } from './Icon.jsx';
import { FONT_SCALE_MAX, FONT_SCALE_MIN } from '../lib/storage.js';

export function FontSizeControls({ scale, onChange, compact = false }) {
  const step = 0.125;
  const decrease = () => onChange(Math.max(FONT_SCALE_MIN, Math.round((scale - step) * 1000) / 1000));
  const increase = () => onChange(Math.min(FONT_SCALE_MAX, Math.round((scale + step) * 1000) / 1000));
  return (
    <div className={`font-controls ${compact ? 'font-controls-compact' : ''}`} role="group" aria-label="Tamanho das letras">
      <button type="button" className="icon-btn" onClick={decrease} disabled={scale <= FONT_SCALE_MIN} aria-label="Diminuir tamanho das letras">
        <Icon name="Minus" size={16} />
      </button>
      <span className="font-value" aria-live="polite">
        <Icon name="Type" size={15} />
        <span>{Math.round(scale * 100)}%</span>
      </span>
      <button type="button" className="icon-btn" onClick={increase} disabled={scale >= FONT_SCALE_MAX} aria-label="Aumentar tamanho das letras">
        <Icon name="Plus" size={16} />
      </button>
    </div>
  );
}
