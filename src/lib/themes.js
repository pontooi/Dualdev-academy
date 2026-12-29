export const THEME_PRESETS = [
  {
    id: 'classic-light',
    name: 'Clássico',
    mode: 'light',
    description: 'Branco, preto e vermelho; a identidade original.',
    metaColor: '#ffffff',
    colors: { bg: '#ffffff', surface: '#f4f4f5', accent: '#c81e1e', ink: '#0d0d0f' },
  },
  {
    id: 'solarized-light',
    name: 'Solarized Light',
    mode: 'light',
    description: 'Papel quente e azul calmo, pensado para leitura longa.',
    metaColor: '#fdf6e3',
    colors: { bg: '#fdf6e3', surface: '#eee8d5', accent: '#268bd2', ink: '#073642' },
  },
  {
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    mode: 'light',
    description: 'Pastéis suaves com azul vivo para ações.',
    metaColor: '#eff1f5',
    colors: { bg: '#eff1f5', surface: '#dce0e8', accent: '#1e66f5', ink: '#4c4f69' },
  },
  {
    id: 'rose-pine-dawn',
    name: 'Rosé Pine Dawn',
    mode: 'light',
    description: 'Creme rosado, lavanda e tons de madeira.',
    metaColor: '#faf4ed',
    colors: { bg: '#faf4ed', surface: '#f2e9e1', accent: '#7d6798', ink: '#575279' },
  },
  {
    id: 'classic-dark',
    name: 'Clássico escuro',
    mode: 'dark',
    description: 'Grafite profundo com vermelho luminoso.',
    metaColor: '#0b0b0d',
    colors: { bg: '#0b0b0d', surface: '#151519', accent: '#c81e1e', ink: '#f4f4f5' },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    mode: 'dark',
    description: 'Azul da noite de Tóquio com neon suave.',
    metaColor: '#1a1b26',
    colors: { bg: '#1a1b26', surface: '#24283b', accent: '#7aa2f7', ink: '#c0caf5' },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    mode: 'dark',
    description: 'Roxo neon, rosa e verde ácido sobre cinza-escuro.',
    metaColor: '#282a36',
    colors: { bg: '#282a36', surface: '#343746', accent: '#bd93f9', ink: '#f8f8f2' },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    mode: 'dark',
    description: 'Escuro aconchegante com pastéis harmoniosos.',
    metaColor: '#1e1e2e',
    colors: { bg: '#1e1e2e', surface: '#313244', accent: '#89b4fa', ink: '#cdd6f4' },
  },
  {
    id: 'nord',
    name: 'Nord',
    mode: 'dark',
    description: 'Azul ártico, cinzas frios e verde-menta.',
    metaColor: '#2e3440',
    colors: { bg: '#2e3440', surface: '#3b4252', accent: '#88c0d0', ink: '#eceff4' },
  },
  {
    id: 'gruvbox-dark',
    name: 'Gruvbox',
    mode: 'dark',
    description: 'Retrô quente em marrom e amarelo mostarda.',
    metaColor: '#282828',
    colors: { bg: '#282828', surface: '#3c3836', accent: '#fabd2f', ink: '#ebdbb2' },
  },
  {
    id: 'matrix',
    name: 'Matrix',
    mode: 'dark',
    description: 'Terminal preto e verde-fósforo.',
    metaColor: '#07110b',
    colors: { bg: '#07110b', surface: '#0b1a10', accent: '#39ff88', ink: '#d7ffe0' },
  },
  {
    id: 'synthwave',
    name: 'Synthwave',
    mode: 'dark',
    description: 'Roxo profundo com rosa e ciano dos anos 80.',
    metaColor: '#1a102b',
    colors: { bg: '#1a102b', surface: '#241438', accent: '#ff7edb', ink: '#fdf4ff' },
  },
];

export const THEME_BY_ID = Object.fromEntries(THEME_PRESETS.map((preset) => [preset.id, preset]));
export const DEFAULT_LIGHT_THEME = 'classic-light';
export const DEFAULT_DARK_THEME = 'classic-dark';

export function getThemePreset(id) {
  return THEME_BY_ID[id] || THEME_BY_ID[DEFAULT_LIGHT_THEME];
}

export const FONT_STYLES = [
  {
    id: 'classic',
    name: 'Clássico',
    description: 'Fraunces nos títulos e IBM Plex Sans no texto.',
    sample: 'Aa',
    sampleFamily: "'Fraunces Variable', Georgia, serif",
  },
  {
    id: 'dotmatrix',
    name: 'Dot matrix',
    description: 'DotGothic16: pontos de matriz em todo o site.',
    sample: 'Aa',
    sampleFamily: "'DotGothic16', monospace",
  },
  {
    id: 'pixel',
    name: 'Pixel',
    description: 'Silkscreen: letras de videogame 8-bit.',
    sample: 'Aa',
    sampleFamily: "'Silkscreen', monospace",
  },
  {
    id: 'terminal',
    name: 'Terminal',
    description: 'VT323: visual de terminal de fósforo.',
    sample: 'Aa',
    sampleFamily: "'VT323', monospace",
  },
  {
    id: 'mono',
    name: 'Monoespaçada',
    description: 'IBM Plex Mono em títulos, textos e código.',
    sample: 'Aa',
    sampleFamily: "'IBM Plex Mono', monospace",
  },
];

export const FONT_STYLE_BY_ID = Object.fromEntries(FONT_STYLES.map((style) => [style.id, style]));
export const DEFAULT_FONT_STYLE = 'classic';

export function getFontStyle(fontStyle) {
  return FONT_STYLE_BY_ID[fontStyle] || FONT_STYLE_BY_ID[DEFAULT_FONT_STYLE];
}
