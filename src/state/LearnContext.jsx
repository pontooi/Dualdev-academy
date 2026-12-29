import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TRACK_BY_ID } from '../data/tracks/index.js';
import {
  defaultProgress, loadSession, saveSession, loadProgress, saveProgress, loadConsent, saveConsent, loadFontScale, saveFontScale,
  applyFontScale, clearAllLocalData,
} from '../lib/storage.js';
import {
  evaluateAchievements, bumpActivity, lessonXp, exerciseXp, missionProgress,
} from '../lib/gamification.js';
import { dateKey } from '../lib/date.js';
import { recordEvent } from '../lib/telemetry.js';
import { navigate } from '../lib/router.js';
import { useToast } from '../components/Toast.jsx';

const LearnContext = createContext(null);

export function useLearn() {
  const context = useContext(LearnContext);
  if (!context) throw new Error('useLearn precisa estar dentro de LearnProvider');
  return context;
}

function applyAchievements(next) {
  let state = next;
  const unlocked = [];
  for (let round = 0; round < 8; round += 1) {
    const newly = evaluateAchievements(state);
    if (!newly.length) break;
    const achievements = { ...state.achievements };
    let bonus = 0;
    const now = new Date().toISOString();
    for (const achievement of newly) {
      if (achievements[achievement.id]) continue;
      achievements[achievement.id] = now;
      bonus += achievement.xp;
      unlocked.push(achievement);
    }
    if (!unlocked.length) break;
    state = bumpActivity({ ...state, achievements, xp: (state.xp ?? 0) + bonus }, { xp: bonus });
  }
  return { next: state, unlocked };
}

export function LearnProvider({ children }) {
  const { notify } = useToast();
  const [user, setUser] = useState(() => loadSession());
  const [progress, setProgress] = useState(() => {
    const session = loadSession();
    return session ? loadProgress(session.uid) : defaultProgress();
  });
  const [consent, setConsent] = useState(() => loadConsent());
  const [fontScale, setFontScale] = useState(() => loadFontScale());
  const [auth, setAuth] = useState({ open: false, message: '' });

  const userRef = useRef(user);
  const progressRef = useRef(progress);
  const consentRef = useRef(consent);
  const pendingRef = useRef(null);
  userRef.current = user;
  progressRef.current = progress;
  consentRef.current = consent;

  useEffect(() => {
    applyFontScale(fontScale);
  }, [fontScale]);

  const track = useCallback((type, detail) => {
    const currentUser = userRef.current;
    if (!currentUser) return;
    recordEvent(currentUser.uid, Boolean(consentRef.current?.telemetry), type, detail);
  }, []);

  const commit = useCallback((mutator, options = {}) => {
    const base = progressRef.current;
    const raw = mutator(base);
    const nextRaw = raw ?? base;
    const { next, unlocked } = options.raw ? { next: nextRaw, unlocked: [] } : applyAchievements(nextRaw);
    progressRef.current = next;
    setProgress(next);
    const currentUser = userRef.current;
    if (currentUser) saveProgress(currentUser.uid, next);
    if (!options.silent && unlocked.length) {
      for (const achievement of unlocked) {
        notify(`Conquista desbloqueada: ${achievement.title} (+${achievement.xp} XP)`, 'ok', 5200);
        track('achievement.unlock', { id: achievement.id });
      }
    }
    return { ...next, xpGained: Math.max(0, (next.xp ?? 0) - (base.xp ?? 0)), unlocked };
  }, [notify, track]);

  const openAuth = useCallback((message = '', pending = null) => {
    pendingRef.current = pending;
    setAuth({ open: true, message });
  }, []);

  const closeAuth = useCallback(() => {
    pendingRef.current = null;
    setAuth({ open: false, message: '' });
  }, []);

  const signIn = useCallback((account) => {
    const previous = loadSession();
    if (previous && previous.uid !== account.uid) saveProgress(previous.uid, progressRef.current);
    saveSession(account);
    const loaded = loadProgress(account.uid);
    userRef.current = account;
    progressRef.current = loaded;
    setUser(account);
    setProgress(loaded);
    setAuth({ open: false, message: '' });
    recordEvent(account.uid, Boolean(consentRef.current?.telemetry), 'auth.signin', { provider: account.provider });
    const destination = pendingRef.current || '/painel';
    pendingRef.current = null;
    navigate(destination);
    const firstName = String(account.name || 'estudante').split(' ')[0];
    notify(`Olá, ${firstName}! Seu progresso fica salvo neste navegador.`, 'ok');
  }, [notify]);

  const signOut = useCallback(() => {
    const currentUser = userRef.current;
    if (currentUser) saveProgress(currentUser.uid, progressRef.current);
    saveSession(null);
    userRef.current = null;
    progressRef.current = defaultProgress();
    setUser(null);
    setProgress(defaultProgress());
    navigate('/');
    notify('Você saiu. Seu progresso continua salvo neste navegador.', 'info');
  }, [notify]);

  const updateName = useCallback((rawName) => {
    const current = userRef.current;
    if (!current) return { ok: false, error: 'Entre na sua conta para alterar o nome.' };
    const name = String(rawName ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!name) return { ok: false, error: 'Digite um nome para salvar.' };
    if (name === current.name) return { ok: true, name };
    const updated = { ...current, name };
    saveSession(updated);
    userRef.current = updated;
    setUser(updated);
    track('preferences.name', { length: name.length });
    notify('Nome atualizado.', 'ok');
    return { ok: true, name };
  }, [notify, track]);

  const updateAvatar = useCallback((picture) => {
    const current = userRef.current;
    if (!current) return { ok: false, error: 'Entre na sua conta para alterar a foto.' };
    const nextPicture = picture ? String(picture) : null;
    if (nextPicture && !/^data:image\/(png|jpeg|webp);base64,/.test(nextPicture)) {
      return { ok: false, error: 'Formato de imagem inválido.' };
    }
    const updated = { ...current, picture: nextPicture };
    if (!saveSession(updated)) {
      return { ok: false, error: 'Não foi possível salvar a foto neste navegador. Ela pode ser grande demais.' };
    }
    userRef.current = updated;
    setUser(updated);
    track('preferences.avatar', { custom: Boolean(nextPicture) });
    notify(nextPicture ? 'Foto do perfil atualizada.' : 'Foto do perfil removida.', 'ok');
    return { ok: true };
  }, [notify, track]);

  const selectTrack = useCallback((trackId) => {
    if (!TRACK_BY_ID[trackId]) return;
    commit((p) => (p.selectedTrack === trackId ? p : { ...p, selectedTrack: trackId }), { silent: true, raw: true });
  }, [commit]);

  const completeLesson = useCallback((trackData, lesson) => {
    let gained = 0;
    let already = false;
    const result = commit((p) => {
      const { key, firstComplete, xp } = lessonXp(p, trackData, lesson);
      if (!firstComplete) {
        already = true;
        return p;
      }
      gained = xp;
      const next = {
        ...p,
        selectedTrack: p.selectedTrack ?? trackData.id,
        xp: (p.xp ?? 0) + xp,
        completedLessons: { ...p.completedLessons, [key]: new Date().toISOString() },
      };
      return bumpActivity(next, { lessons: 1, xp });
    });
    track('lesson.complete', { trackId: trackData.id, lessonId: lesson.id, xp: gained });
    if (gained > 0) notify(`Aula concluída: +${gained} XP`, 'ok');
    return { xpGained: gained, already, totalGained: result.xpGained };
  }, [commit, notify, track]);

  const saveDraft = useCallback((key, value) => {
    commit((p) => {
      if (p.drafts[key] === value) return p;
      return { ...p, drafts: { ...p.drafts, [key]: value } };
    }, { silent: true, raw: true });
  }, [commit]);

  const submitExercise = useCallback((trackData, exercise, { correct, firstTry = false }) => {
    const key = `${trackData.id}/${exercise.id}`;
    let gained = 0;
    let already = false;
    commit((p) => {
      const existing = p.exercises?.[key];
      const wasCorrect = Boolean(existing?.correct);
      const xpInfo = exerciseXp(p, trackData, exercise);
      const now = new Date().toISOString();
      const record = {
        attempts: (existing?.attempts ?? 0) + 1,
        correct: wasCorrect || correct,
        firstTry: Boolean(existing?.firstTry) || (correct && firstTry),
        lastAttemptAt: now,
        ...(wasCorrect || correct ? { solvedAt: existing?.solvedAt ?? now } : {}),
      };
      let next = {
        ...p,
        selectedTrack: p.selectedTrack ?? trackData.id,
        exercises: { ...p.exercises, [key]: record },
      };
      if (correct && xpInfo.firstCorrect) {
        already = false;
        gained = xpInfo.xp;
        next = bumpActivity({ ...next, xp: (next.xp ?? 0) + gained }, {
          exerciseHits: 1,
          firstTry: firstTry ? 1 : 0,
          xp: gained,
        });
      } else {
        // Resubmitting an exercise that was already solved counts as practice only,
        // so daily mission counters cannot be farmed by repeating the same answer.
        already = wasCorrect;
      }
      return next;
    });
    track('exercise.submit', { trackId: trackData.id, exerciseId: exercise.id, correct, firstTry });
    if (gained > 0) notify(`Exercício correto: +${gained} XP`, 'ok');
    return { xpGained: gained, already };
  }, [commit, notify, track]);

  const recordPlaygroundRun = useCallback((language) => {
    commit((p) => {
      const langs = p.stats?.playgroundLangs ?? [];
      const ids = p.stats?.copiedSnippetIds ?? [];
      return {
        ...p,
        stats: {
          ...p.stats,
          playgroundRuns: (p.stats?.playgroundRuns ?? 0) + 1,
          playgroundLangs: langs.includes(language) ? langs : [...langs, language],
          copiedSnippetIds: ids,
        },
      };
    });
    track('playground.run', { language });
  }, [commit, track]);

  const recordSnippetCopy = useCallback((snippetId) => {
    commit((p) => {
      const ids = p.stats?.copiedSnippetIds ?? [];
      const langs = p.stats?.playgroundLangs ?? [];
      return {
        ...p,
        stats: {
          ...p.stats,
          playgroundRuns: p.stats?.playgroundRuns ?? 0,
          playgroundLangs: langs,
          copiedSnippetIds: ids.includes(snippetId) ? ids : [...ids, snippetId],
        },
      };
    });
    track('snippet.copy', { snippetId });
  }, [commit, track]);

  const claimMission = useCallback((mission) => {
    if (!mission?.claimKey) return { claimed: false };
    let claimed = false;
    let gained = 0;
    commit((p) => {
      const now = new Date();
      const period = mission.period;
      const fresh = missionProgress(p, now)[period].find((m) => m.claimKey === mission.claimKey);
      if (!fresh || !fresh.complete || fresh.claimed) return p;
      claimed = true;
      gained = fresh.xp;
      const next = {
        ...p,
        xp: (p.xp ?? 0) + gained,
        claimedMissions: { ...p.claimedMissions, [fresh.claimKey]: new Date().toISOString() },
      };
      return bumpActivity(next, { xp: gained });
    });
    if (claimed) {
      notify(`Missão resgatada: +${gained} XP`, 'ok');
      track('mission.claim', { missionId: mission.missionId ?? mission.id, xp: gained });
    }
    return { claimed, xpGained: gained };
  }, [commit, notify, track]);

  const chooseConsent = useCallback((telemetry) => {
    const next = { telemetry: Boolean(telemetry), decidedAt: new Date().toISOString() };
    setConsent(next);
    consentRef.current = next;
    saveConsent(next);
    const currentUser = userRef.current;
    if (currentUser) recordEvent(currentUser.uid, next.telemetry, 'consent.update', { telemetry: next.telemetry });
    notify(next.telemetry ? 'Telemetria local ativada. Nada sai deste dispositivo.' : 'Somente o essencial: a telemetria local fica desligada.', 'info');
  }, [notify]);

  const changeFontScale = useCallback((scale) => {
    setFontScale(scale);
    saveFontScale(scale);
    track('preferences.font_scale', { scale });
  }, [track]);

  const eraseEverything = useCallback(() => {
    clearAllLocalData();
    window.location.hash = '/';
    window.location.reload();
  }, []);

  const value = useMemo(() => ({
    user, progress, consent, fontScale, auth,
    today: dateKey(),
    openAuth, closeAuth, signIn, signOut, track, updateName, updateAvatar,
    selectTrack, completeLesson, saveDraft, submitExercise, recordPlaygroundRun, recordSnippetCopy, claimMission,
    chooseConsent, changeFontScale, eraseEverything,
  }), [
    user, progress, consent, fontScale, auth, openAuth, closeAuth, signIn, signOut, track, updateName, updateAvatar, selectTrack, completeLesson,
    saveDraft, submitExercise, recordPlaygroundRun, recordSnippetCopy, claimMission, chooseConsent, changeFontScale, eraseEverything,
  ]);

  return <LearnContext.Provider value={value}>{children}</LearnContext.Provider>;
}
