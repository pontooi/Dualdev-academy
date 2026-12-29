import { useSyncExternalStore } from 'react';

export const THEME_STORAGE_KEY = 'dd_theme_v1';

const THEME_COLORS = { light: '#ffffff', dark: '#0b0b0d' };
const listeners = new Set();
let currentTheme = null;

function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function systemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getTheme() {
  if (!currentTheme) currentTheme = readStoredTheme() || systemTheme();
  return currentTheme;
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  const next = theme === 'dark' ? 'dark' : 'light';
  const root = document.documentElement;
  root.dataset.theme = next;
  root.style.colorScheme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[next]);
}

export function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  currentTheme = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Armazenamento indisponível: o tema ainda vale para esta sessão.
  }
  applyTheme(next);
  listeners.forEach((listener) => listener());
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function initTheme() {
  applyTheme(getTheme());
  if (typeof window === 'undefined') return;
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (readStoredTheme()) return;
    currentTheme = systemTheme();
    applyTheme(currentTheme);
    notify();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    currentTheme = readStoredTheme() || systemTheme();
    applyTheme(currentTheme);
    notify();
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => 'light');
}
