export const MISSIONS = {
  daily: [
    { id: 'daily-aula', title: 'Assistir uma aula', description: 'Conclua 1 aula hoje.', metric: 'lessons', target: 1, xp: 15 },
    { id: 'daily-exercicios', title: 'Praticar duas vezes', description: 'Acerte 2 exercícios hoje.', metric: 'exerciseHits', target: 2, xp: 20 },
    { id: 'daily-primeira', title: 'Acerto de primeira', description: 'Acerte 1 exercício na primeira tentativa.', metric: 'firstTry', target: 1, xp: 20 },
  ],
  weekly: [
    { id: 'weekly-aulas', title: 'Três aulas na semana', description: 'Conclua 3 aulas nesta semana.', metric: 'lessons', target: 3, xp: 30 },
    { id: 'weekly-exercicios', title: 'Oito acertos na semana', description: 'Acerte 8 exercícios nesta semana.', metric: 'exerciseHits', target: 8, xp: 50 },
    { id: 'weekly-ritmo', title: 'Ritmo de estudo', description: 'Estude em 3 dias diferentes nesta semana.', metric: 'activeDays', target: 3, xp: 40 },
  ],
};

// `test` receives the helper object built in lib/gamification.js (see statsFor).
export const ACHIEVEMENTS = [
  { id: 'primeira-aula', title: 'Primeiro passo', description: 'Conclua sua primeira aula.', icon: 'Footprints', xp: 20, test: (s) => s.lessons >= 1 },
  { id: 'primeiro-acerto', title: 'Primeiro acerto', description: 'Acerte seu primeiro exercício.', icon: 'CheckCheck', xp: 20, test: (s) => s.solved >= 1 },
  { id: 'xp-200', title: 'Ritmo constante', description: 'Acumule 200 XP.', icon: 'Zap', xp: 30, test: (s) => s.xp >= 200 },
  { id: 'sequencia-3', title: 'Três dias seguidos', description: 'Mantenha uma sequência de 3 dias de estudo.', icon: 'Flame', xp: 35, test: (s) => s.bestStreak >= 3 },
  { id: 'playground', title: 'Mãos na massa', description: 'Execute código no playground.', icon: 'FlaskConical', xp: 20, test: (s) => s.playgroundRuns >= 1 },
  { id: 'aulas-5', title: 'Cinco aulas', description: 'Conclua 5 aulas.', icon: 'BookOpenCheck', xp: 25, test: (s) => s.lessons >= 5 },
  { id: 'exercicios-10', title: 'Dez exercícios', description: 'Acerte 10 exercícios.', icon: 'ListChecks', xp: 35, test: (s) => s.solved >= 10 },
  { id: 'trilhas-3', title: 'Explorando caminhos', description: 'Inicie 3 trilhas diferentes.', icon: 'Compass', xp: 25, test: (s) => s.startedTracks >= 3 },
  { id: 'trilha-completa', title: 'Trilha completa', description: 'Conclua todas as aulas e exercícios de uma trilha.', icon: 'Trophy', xp: 60, test: (s) => s.completedTracks >= 1 },
  { id: 'exercicios-50', title: 'Cinquenta exercícios', description: 'Acerte 50 exercícios.', icon: 'Medal', xp: 70, test: (s) => s.solved >= 50 },
  { id: 'todas-trilhas', title: 'Panorama completo', description: 'Conclua ao menos uma aula em cada uma das 13 trilhas.', icon: 'Map', xp: 80, test: (s) => s.tracksWithLesson >= 13 },
  { id: 'xp-1000', title: 'Mil XP', description: 'Acumule 1000 XP.', icon: 'Gem', xp: 100, test: (s) => s.xp >= 1000 },
  { id: 'snippets-3', title: 'Colecionador', description: 'Copie 3 snippets diferentes.', icon: 'ClipboardCopy', xp: 25, test: (s) => s.snippetsCopied >= 3 },
];

export const LEVEL_TITLES = [
  [1, 'Iniciante'],
  [3, 'Aprendiz'],
  [5, 'Praticante'],
  [8, 'Desenvolvedor(a)'],
  [12, 'Construtor(a)'],
  [16, 'Especialista'],
  [20, 'Mestre DualDev'],
];

export function levelTitle(level) {
  let title = LEVEL_TITLES[0][1];
  for (const [min, name] of LEVEL_TITLES) {
    if (level >= min) title = name;
  }
  return title;
}

/** XP needed to go from level n to n+1. Cumulative threshold: 30 * (n - 1) * (n + 2). */
export function xpForLevel(level) {
  const n = Math.max(1, Math.floor(level));
  return 30 * (n - 1) * (n + 2);
}
