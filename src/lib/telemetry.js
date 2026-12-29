import { loadTelemetry, saveTelemetry, makeEvent } from './storage.js';

// Local-only event log. Nothing here sends data over the network.
// Components subscribe to window event "dd:telemetry" to refresh counters.

export const TELEMETRY_EVENT = 'dd:telemetry';

export function recordEvent(uid, enabled, type, detail) {
  if (!uid || !enabled || !type) return;
  const events = loadTelemetry(uid);
  events.push(makeEvent(type, detail));
  saveTelemetry(uid, events);
  window.dispatchEvent(new CustomEvent(TELEMETRY_EVENT, { detail: { type } }));
  return events.length;
}

export function debugEvent(type, detail) {
  // Development-only console trace; silent in production builds.
  if (import.meta.env?.DEV) console.debug(`[dd] ${type}`, detail ?? '');
}
