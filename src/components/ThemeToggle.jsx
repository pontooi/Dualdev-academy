import { Icon } from './Icon.jsx';
import { toggleTheme, useTheme } from '../lib/theme.js';

export function ThemeToggle({ className = '' }) {
  const theme = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      className={`icon-btn theme-toggle ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'}
      aria-pressed={dark}
      title={dark ? 'Modo claro' : 'Modo escuro'}
    >
      <Icon name={dark ? 'Sun' : 'Moon'} size={17} />
    </button>
  );
}
