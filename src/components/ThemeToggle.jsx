import { Icon } from './Icon.jsx';
import { toggleTheme, useTheme } from '../lib/theme.js';
import { getThemePreset } from '../lib/themes.js';

export function ThemeToggle({ className = '' }) {
  const theme = useTheme();
  const dark = getThemePreset(theme).mode === 'dark';
  return (
    <button
      type="button"
      className={`icon-btn theme-toggle ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'}
      aria-pressed={dark}
      title={dark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
    >
      <Icon name={dark ? 'Sun' : 'Moon'} size={17} />
    </button>
  );
}
