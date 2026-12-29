import { useSyncExternalStore } from 'react';
import { KEYS } from './storage.js';
import {
  THEME_BY_ID, DEFAULT_LIGHT_THEME, DEFAULT_DARK_THEME, FONT_STYLE_BY_ID, DEFAULT_FONT_STYLE,
  getThemePreset, getFontStyle,
} from './themes.js';

export const THEME_STORAGE_KEY = KEYS.theme;
export const FONT_STORAGE_KEY = KEYS.fontStyle;

const listeners = new Set();
let currentTheme = null;
let currentFont = null;
let lastLightTheme = DEFAULT_LIGHT_THEME;
let lastDarkTheme = DEFAULT_DARK_THEME;

function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'dark') return DEFAULT_DARK_THEME;
    if (value === 'light') return DEFAULT_LIGHT_THEME;
    return THEME_BY_ID[value] ? value : null;
  } catch {
    return null;
  }
}

function systemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return DEFAULT_LIGHT_THEME;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME;
}

function readStoredFont() {
  try {
    const value = window.localStorage.getItem(FONT_STORAGE_KEY);
    return FONT_STYLE_BY_ID[value] ? value : null;
  } catch {
    return null;
  }
}

function rememberTheme(id) {
  const preset = getThemePreset(id);
  if (preset.mode === 'dark') lastDarkTheme = preset.id;
  else lastLightTheme = preset.id;
}

export function getTheme() {
  if (!currentTheme) currentTheme = readStoredTheme() || systemTheme();
  rememberTheme(currentTheme);
  return currentTheme;
}

export function getThemeMode() {
  return getThemePreset(getTheme()).mode;
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  const preset = getThemePreset(theme);
  const root = document.documentElement;
  root.dataset.theme = preset.mode;
  root.dataset.themePreset = preset.id;
  root.style.colorScheme = preset.mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', preset.metaColor);
}

export function setTheme(theme) {
  const preset = getThemePreset(theme);
  currentTheme = preset.id;
  rememberTheme(preset.id);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preset.id);
  } catch {
    // Armazenamento indisponível: o tema ainda vale para esta sessão.
  }
  applyTheme(preset.id);
  listeners.forEach((listener) => listener());
}

export function toggleTheme() {
  setTheme(getThemeMode() === 'dark' ? lastLightTheme : lastDarkTheme);
}

export function getFontStyleId() {
  if (!currentFont) currentFont = readStoredFont() || DEFAULT_FONT_STYLE;
  return currentFont;
}

export function applyFontStyle(fontStyle) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.fontStyle = getFontStyle(fontStyle).id;
}

export function setFontStyle(fontStyle) {
  const next = getFontStyle(fontStyle);
  currentFont = next.id;
  try {
    window.localStorage.setItem(FONT_STORAGE_KEY, next.id);
  } catch {
    // Armazenamento indisponível: a fonte ainda vale para esta sessão.
  }
  applyFontStyle(next.id);
  listeners.forEach((listener) => listener());
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function initTheme() {
  currentTheme = currentTheme || getTheme();
  currentFont = currentFont || getFontStyleId();
  applyTheme(currentTheme);
  applyFontStyle(currentFont);
  if (typeof window === 'undefined') return;
  window.matchMedia?.('(prefers-color-scheme: dark)')?.addEventListener?.('change', () => {
    if (readStoredTheme()) return;
    currentTheme = systemTheme();
    applyTheme(currentTheme);
    notify();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === THEME_STORAGE_KEY) {
      currentTheme = readStoredTheme() || systemTheme();
      applyTheme(currentTheme);
      notify();
    }
    if (event.key === FONT_STORAGE_KEY) {
      currentFont = readStoredFont() || DEFAULT_FONT_STYLE;
      applyFontStyle(currentFont);
      notify();
    }
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => DEFAULT_LIGHT_THEME);
}

export function useFontStyle() {
  return useSyncExternalStore(subscribe, getFontStyleId, () => DEFAULT_FONT_STYLE);
}
