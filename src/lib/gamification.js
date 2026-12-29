import { TRACKS, TRACK_BY_ID, LESSON_XP, EXERCISE_XP } from '../data/tracks/index.js';
import { MISSIONS, ACHIEVEMENTS, xpForLevel, levelTitle } from '../data/gamification.js';
import { dateKey, weekDayKeys, lastNDayKeys, addDays, parseDateKey } from './date.js';

export const MAX_VISUAL_LEVEL = 20;

export function levelInfo(xp) {
  let level = 1;
  while (level < MAX_VISUAL_LEVEL && xp >= xpForLevel(level + 1)) level += 1;
  const floor = xpForLevel(level);
  const ceiling = level >= MAX_VISUAL_LEVEL ? null : xpForLevel(level + 1);
  const span = ceiling === null ? 1 : ceiling - floor;
  const into = Math.min(span, xp - floor);
  return {
    level,
    title: levelTitle(level),
    floor,
    ceiling,
    into,
    progress: ceiling === null ? 100 : Math.round((into / span) * 100),
    toNext: ceiling === null ? 0 : ceiling - xp,
    isMax: ceiling === null,
  };
}

/** Derives every number the UI and achievements need from the raw progress object. */
export function summarize(progress, tracks = TRACKS) {
  const lessonsDone = Object.keys(progress.completedLessons ?? {});
  const exercisesDone = Object.entries(progress.exercises ?? {}).filter(([, v]) => v?.correct);
  const solvedKeys = new Set(exercisesDone.map(([k]) => k));

  const lessons = lessonsDone.length;
  const solved = exercisesDone.length;

  const startedTracks = new Set();
  const tracksWithLesson = new Set();
  let completedTracks = 0;
  for (const track of tracks) {
    let trackLessons = 0;
    let trackExercises = 0;
    for (const lesson of track.lessons) {
      if (progress.completedLessons?.[`${track.id}/${lesson.id}`]) {
        trackLessons += 1;
        tracksWithLesson.add(track.id);
        startedTracks.add(track.id);
      }
    }
    for (const ex of track.exercises) {
      const key = `${track.id}/${ex.id}`;
      if (solvedKeys.has(key)) {
        trackExercises += 1;
        startedTracks.add(track.id);
      } else if (progress.drafts?.[key] !== undefined && progress.exercises?.[key]?.attempts) {
        startedTracks.add(track.id);
      }
    }
    if (trackLessons === track.lessons.length && trackExercises === track.exercises.length) completedTracks += 1;
  }

  const activityDays = Object.keys(progress.activity ?? {}).filter((key) => hasActivity(progress.activity[key]));
  const streak = currentStreak(progress.activity ?? {});
  const stats = progress.stats ?? {};

  return {
    xp: progress.xp ?? 0,
    lessons,
    solved,
    startedTracks: startedTracks.size,
    tracksWithLesson: tracksWithLesson.size,
    completedTracks,
    practiceDays: activityDays.length,
    streak,
    bestStreak: Math.max(streak, bestStreak(activityDays)),
    playgroundRuns: stats.playgroundRuns ?? 0,
    playgroundLangs: stats.playgroundLangs ?? [],
    snippetsCopied: Array.isArray(stats.copiedSnippetIds) ? stats.copiedSnippetIds.length : 0,
  };
}

function hasActivity(day) {
  if (!day || typeof day !== 'object') return false;
  return (day.lessons ?? 0) + (day.exerciseHits ?? 0) + (day.firstTry ?? 0) + (day.xp ?? 0) > 0;
}

export function currentStreak(activity, today = new Date()) {
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let streak = 0;
  if (!hasActivity(activity[dateKey(cursor)])) {
    cursor = addDays(cursor, -1);
    if (!hasActivity(activity[dateKey(cursor)])) return 0;
  }
  while (hasActivity(activity[dateKey(cursor)])) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(activityDays) {
  const sorted = [...activityDays].sort();
  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of sorted) {
    if (previous && dateKey(addDays(parseDateKey(previous), 1)) === key) run += 1;
    else run = 1;
    best = Math.max(best, run);
    previous = key;
  }
  return best;
}

function sumActivity(activity, keys) {
  const totals = { lessons: 0, exerciseHits: 0, firstTry: 0, xp: 0, activeDays: 0 };
  for (const key of keys) {
    const day = activity[key];
    if (!day) continue;
    totals.lessons += day.lessons ?? 0;
    totals.exerciseHits += day.exerciseHits ?? 0;
    totals.firstTry += day.firstTry ?? 0;
    totals.xp += day.xp ?? 0;
    if (hasActivity(day)) totals.activeDays += 1;
  }
  return totals;
}

export function missionProgress(progress, now = new Date()) {
  const activity = progress.activity ?? {};
  const daily = sumActivity(activity, [dateKey(now)]);
  const weekly = sumActivity(activity, weekDayKeys(now));
  const build = (period, sums) =>
    MISSIONS[period].map((mission) => {
      const value = Math.min(mission.target, sums[mission.metric] ?? 0);
      const key = `${period}:${mission.id}:${period === 'daily' ? dateKey(now) : weekDayKeys(now)[0]}`;
      return {
        ...mission,
        period,
        value,
        complete: value >= mission.target,
        claimed: Boolean(progress.claimedMissions?.[key]),
        claimKey: key,
      };
    });
  return { daily: build('daily', daily), weekly: build('weekly', weekly) };
}

/** Returns which achievements are newly satisfied, given the progress *after* the action. */
export function evaluateAchievements(progress, tracks = TRACKS) {
  const derived = summarize(progress, tracks);
  return ACHIEVEMENTS.filter((a) => !progress.achievements?.[a.id] && a.test(derived));
}

export const RECENT_DAYS = (now = new Date()) => lastNDayKeys(14, now);

/** Helpers to apply XP and activity without mutating the input. */
export function withXp(progress, amount) {
  return { ...progress, xp: Math.max(0, (progress.xp ?? 0) + amount) };
}

export function bumpActivity(progress, patch, now = new Date()) {
  const key = dateKey(now);
  const current = progress.activity?.[key] ?? {};
  const next = { ...current };
  for (const [field, value] of Object.entries(patch)) next[field] = (next[field] ?? 0) + value;
  return { ...progress, activity: { ...progress.activity, [key]: next } };
}

export function exerciseXp(progress, track, exercise) {
  const key = `${track.id}/${exercise.id}`;
  const existing = progress.exercises?.[key];
  return { key, firstCorrect: !existing?.correct, xp: existing?.correct ? 0 : EXERCISE_XP };
}

export function lessonXp(progress, track, lesson) {
  const key = `${track.id}/${lesson.id}`;
  return { key, firstComplete: !progress.completedLessons?.[key], xp: progress.completedLessons?.[key] ? 0 : LESSON_XP };
}

/** Aggregate per-track completion, used by cards and the dashboard. */
export function trackCompletion(progress, track) {
  const lessonsDone = track.lessons.filter((l) => progress.completedLessons?.[`${track.id}/${l.id}`]).length;
  const solved = track.exercises.filter((e) => progress.exercises?.[`${track.id}/${e.id}`]?.correct).length;
  const total = track.lessons.length + track.exercises.length;
  const done = lessonsDone + solved;
  return { lessonsDone, solved, total, done, percent: Math.round((done / total) * 100) };
}

export function findNextStep(progress) {
  const preferredId = progress.selectedTrack && TRACK_BY_ID[progress.selectedTrack] ? progress.selectedTrack : 'javascript';
  const selected = TRACK_BY_ID[preferredId];
  const order = [selected, ...TRACKS.filter((t) => t.id !== selected.id)];
  for (const track of order) {
    const nextLesson = track.lessons.find((l) => !progress.completedLessons?.[`${track.id}/${l.id}`]);
    if (nextLesson) return { track, kind: 'lesson', item: nextLesson, done: 0 };
    const nextExercise = track.exercises.find((e) => !progress.exercises?.[`${track.id}/${e.id}`]?.correct);
    if (nextExercise) return { track, kind: 'exercise', item: nextExercise, done: 0 };
  }
  return null;
}
