import { dateKey } from './date.js';

export const KEYS = {
  session: 'dd_session_v1',
  consent: 'dd_consent_v1',
  fontScale: 'dd_font_scale_v1',
  fontStyle: 'dd_font_style_v1',
  theme: 'dd_theme_v1',
  playground: 'dd_playground_v1',
  progress: (uid) => `dd_progress_v1:${uid}`,
  telemetry: (uid) => `dd_telemetry_v1:${uid}`,
};

const MAX_TELEMETRY_EVENTS = 2000;
export const FONT_SCALE_MIN = 0.875;
export const FONT_SCALE_MAX = 1.5;
export const FONT_SCALE_STEP = 0.125;

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Storage can be unavailable (private mode / quota). The in-memory session still works.
    return false;
  }
}

export function defaultProgress() {
  return {
    version: 1,
    xp: 0,
    selectedTrack: null,
    completedLessons: {},
    exercises: {},
    drafts: {},
    activity: {},
    claimedMissions: {},
    achievements: {},
    stats: { playgroundRuns: 0, playgroundLangs: [], copiedSnippetIds: [] },
    createdAt: new Date().toISOString(),
  };
}

export function normalizeProgress(raw) {
  const base = defaultProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  return {
    ...base,
    ...raw,
    version: 1,
    xp: Number.isFinite(raw.xp) && raw.xp >= 0 ? raw.xp : 0,
    selectedTrack: typeof raw.selectedTrack === 'string' ? raw.selectedTrack : null,
    completedLessons: obj(raw.completedLessons),
    exercises: obj(raw.exercises),
    drafts: obj(raw.drafts),
    activity: obj(raw.activity),
    claimedMissions: obj(raw.claimedMissions),
    achievements: obj(raw.achievements),
    stats: {
      ...base.stats,
      ...obj(raw.stats),
      playgroundLangs: Array.isArray(raw.stats?.playgroundLangs) ? raw.stats.playgroundLangs : [],
      copiedSnippetIds: Array.isArray(raw.stats?.copiedSnippetIds) ? raw.stats.copiedSnippetIds : [],
      playgroundRuns: Number.isFinite(raw.stats?.playgroundRuns) ? raw.stats.playgroundRuns : 0,
    },
  };
}

export function loadSession() {
  const user = readJson(KEYS.session, null);
  if (!user || typeof user !== 'object' || !user.uid) return null;
  return user;
}

export function saveSession(user) {
  if (user) return writeJson(KEYS.session, user);
  try {
    localStorage.removeItem(KEYS.session);
    return true;
  } catch {
    return false;
  }
}

export function loadProgress(uid) {
  return normalizeProgress(readJson(KEYS.progress(uid), null));
}

export function saveProgress(uid, progress) {
  writeJson(KEYS.progress(uid), progress);
}

export function loadConsent() {
  const value = readJson(KEYS.consent, null);
  if (!value || typeof value !== 'object') return null;
  return { telemetry: Boolean(value.telemetry), decidedAt: value.decidedAt ?? null };
}

export function saveConsent(consent) {
  writeJson(KEYS.consent, consent);
}

export function loadFontScale() {
  const raw = localStorage.getItem(KEYS.fontScale);
  if (raw === null || raw.trim() === '') return 1;
  const value = Number(raw);
  if (!Number.isFinite(value)) return 1;
  return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, value));
}

export function saveFontScale(scale) {
  try {
    localStorage.setItem(KEYS.fontScale, String(scale));
  } catch {
    // ignore unavailable storage
  }
}

export function applyFontScale(scale) {
  document.documentElement.style.fontSize = `${Math.round(scale * 100)}%`;
}

export function loadPlaygroundDrafts() {
  const drafts = readJson(KEYS.playground, {});
  return drafts && typeof drafts === 'object' && !Array.isArray(drafts) ? drafts : {};
}

export function savePlaygroundDrafts(drafts) {
  writeJson(KEYS.playground, drafts);
}

export function loadTelemetry(uid) {
  const events = readJson(KEYS.telemetry(uid), []);
  return Array.isArray(events) ? events.filter(isValidEvent) : [];
}

export function saveTelemetry(uid, events) {
  writeJson(KEYS.telemetry(uid), events.slice(-MAX_TELEMETRY_EVENTS));
}

export function isValidEvent(event) {
  return (
    event &&
    typeof event === 'object' &&
    typeof event.id === 'string' &&
    typeof event.type === 'string' &&
    typeof event.at === 'string'
  );
}

/** Merges imported events with the current local log, dropping invalid or duplicate entries. */
export function mergeTelemetry(current, incoming) {
  const seen = new Set(current.map((event) => event.id));
  const merged = [...current];
  let added = 0;
  let skipped = 0;
  for (const event of incoming) {
    if (!isValidEvent(event) || seen.has(event.id)) {
      skipped += 1;
      continue;
    }
    seen.add(event.id);
    merged.push({
      id: event.id,
      type: event.type.slice(0, 60),
      at: event.at,
      detail: event.detail && typeof event.detail === 'object' ? event.detail : undefined,
    });
    added += 1;
  }
  merged.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  return { events: merged.slice(-MAX_TELEMETRY_EVENTS), added, skipped };
}

export function makeEvent(type, detail) {
  const random = Math.random().toString(36).slice(2, 8);
  return {
    id: `${Date.now().toString(36)}-${random}`,
    type,
    at: new Date().toISOString(),
    ...(detail ? { detail } : {}),
  };
}

export function buildTelemetryExport(uid, events) {
  return {
    app: 'DualDev Academy',
    kind: 'telemetria-local',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: uid,
    totalEvents: events.length,
    events,
  };
}

/** Accepts either the export envelope or a bare array of events. */
export function parseTelemetryImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não contém um JSON válido.');
  }
  const list = Array.isArray(data) ? data : data?.events;
  if (!Array.isArray(list)) {
    throw new Error('O JSON precisa conter uma lista "events" ou um array de eventos.');
  }
  if (list.length > MAX_TELEMETRY_EVENTS) {
    throw new Error(`O arquivo tem ${list.length} eventos; o limite é ${MAX_TELEMETRY_EVENTS}.`);
  }
  const valid = list.filter(isValidEvent);
  if (valid.length !== list.length) {
    throw new Error('Há eventos sem os campos obrigatórios id, type e at.');
  }
  return valid;
}

export function clearAllLocalData() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && key.startsWith('dd_')) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
}

export function localDateKey() {
  return dateKey(new Date());
}
