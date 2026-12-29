import { useLearn } from '../state/LearnContext.jsx';
import { TRACKS } from '../data/tracks/index.js';
import { ACHIEVEMENTS } from '../data/gamification.js';
import { levelInfo, summarize, trackCompletion, RECENT_DAYS } from '../lib/gamification.js';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { Icon } from '../components/Icon.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';
import { MissionList } from '../components/Missions.jsx';
import { parseDateKey } from '../lib/date.js';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function activityFor(progress, key) {
  const day = progress.activity?.[key];
  if (!day) return { actions: 0, xp: 0, lessons: 0, hits: 0 };
  const lessons = day.lessons ?? 0;
  const hits = day.exerciseHits ?? 0;
  return { actions: lessons + hits, xp: day.xp ?? 0, lessons, hits };
}

export function ProgressPage() {
  const { progress } = useLearn();
  const level = levelInfo(progress.xp);
  const summary = summarize(progress);
  const days = RECENT_DAYS(new Date()).map((key) => {
    const date = parseDateKey(key);
    const activity = activityFor(progress, key);
    return { key, weekday: WEEKDAYS[date.getDay()], dayNumber: String(date.getDate()).padStart(2, '0'), ...activity };
  });
  const maxActions = Math.max(1, ...days.map((day) => day.actions));
  const unlockedCount = ACHIEVEMENTS.filter((a) => progress.achievements?.[a.id]).length;

  const cards = [
    { label: 'XP total', value: progress.xp, note: `Nível ${level.level} · ${level.title}`, icon: 'Zap' },
    { label: 'Aulas concluídas', value: `${summary.lessons}/${TRACKS.reduce((sum, t) => sum + t.lessons.length, 0)}`, note: '3 por trilha', icon: 'BookOpenCheck' },
    { label: 'Exercícios corretos', value: `${summary.solved}/${TRACKS.reduce((sum, t) => sum + t.exercises.length, 0)}`, note: '20 por trilha', icon: 'ListChecks' },
    { label: 'Sequência atual', value: `${summary.streak} ${summary.streak === 1 ? 'dia' : 'dias'}`, note: `Melhor: ${summary.bestStreak}`, icon: 'Flame' },
  ];

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <p className="eyebrow">Progresso</p>
          <h1>Seu aprendizado em números.</h1>
          <p className="page-lead">Tudo aqui é calculado a partir das atividades salvas neste navegador. Missões e conquistas somam XP automaticamente ou ao resgatar.</p>
        </div>
      </header>

      <div className="stat-grid">
        {cards.map((card) => (
          <section key={card.label} className="panel stat-card">
            <span className="stat-icon" aria-hidden="true"><Icon name={card.icon} size={20} /></span>
            <span className="stat-label">{card.label}</span>
            <strong className="stat-value">{card.value}</strong>
            <span className="stat-note">{card.note}</span>
          </section>
        ))}
      </div>

      <div className="progress-columns">
        <section className="panel" aria-labelledby="level-progress-title">
          <div className="panel-head">
            <h2 id="level-progress-title">Nível e experiência</h2>
            <span className="chip chip-accent">Nível {level.level}</span>
          </div>
          <div className="level-progress-body">
            <div className="level-big" aria-hidden="true">{level.level}</div>
            <div className="level-progress-copy">
              <h3>{level.title}</h3>
              <p>
                {level.isMax
                  ? 'Você chegou ao nível máximo visual. O XP continua acumulando.'
                  : `Faltam ${level.toNext} XP para alcançar o nível ${level.level + 1}.`}
              </p>
              <ProgressBar value={level.into} max={level.cap ?? (level.ceiling === null ? 1 : level.ceiling - level.floor)} label={`Progresso para o nível ${level.level + 1}`} />
              <div className="level-progress-meta">
                <span>{progress.xp} XP acumulados</span>
                <span>{level.isMax ? 'Nível máximo (20)' : `${level.into} de ${level.ceiling - level.floor} XP neste nível`}</span>
              </div>
            </div>
          </div>
          <p className="panel-foot">A cada nível é preciso mais XP: a fórmula cumulativa é 30 × (n − 1) × (n + 2). O nível visual máximo é 20.</p>
        </section>

        <section className="panel" aria-labelledby="activity-title">
          <div className="panel-head">
            <h2 id="activity-title">Últimos 14 dias</h2>
            <span className="chip chip-muted">{summary.practiceDays} {summary.practiceDays === 1 ? 'dia' : 'dias'} de prática</span>
          </div>
          <div className="activity-chart" role="img" aria-label={`Atividade nos últimos 14 dias. Total de dias com prática: ${days.filter((d) => d.actions > 0).length}.`}>
            {days.map((day) => {
              const height = day.actions > 0 ? Math.max(14, Math.round((day.actions / maxActions) * 100)) : 4;
              return (
                <div key={day.key} className={`activity-col ${day.actions > 0 ? 'has-activity' : ''}`} title={`${day.dayNumber}: ${day.actions} atividade(s), ${day.xp} XP`}>
                  <span className="activity-value" aria-hidden="true">{day.actions > 0 ? day.actions : ''}</span>
                  <div className="activity-bar-wrap" aria-hidden="true">
                    <span className="activity-bar" style={{ height: `${height}%` }} />
                  </div>
                  <span className="activity-weekday" aria-hidden="true">{day.weekday}</span>
                  <span className="activity-day" aria-hidden="true">{day.dayNumber}</span>
                </div>
              );
            })}
          </div>
          <ul className="activity-legend">
            <li><strong>{summary.playgroundRuns}</strong><span>execuções no playground</span></li>
            <li><strong>{summary.snippetsCopied}</strong><span>snippets copiados</span></li>
            <li><strong>{summary.startedTracks}/13</strong><span>trilhas iniciadas</span></li>
          </ul>
        </section>
      </div>

      <div className="progress-columns">
        <section className="panel" aria-labelledby="missions-daily-title">
          <div className="panel-head">
            <h2 id="missions-daily-title">Missões diárias</h2>
            <span className="chip chip-muted">Resetam à meia-noite</span>
          </div>
          <MissionList period="daily" />
        </section>
        <section className="panel" aria-labelledby="missions-weekly-title">
          <div className="panel-head">
            <h2 id="missions-weekly-title">Missões semanais</h2>
            <span className="chip chip-muted">Segunda a domingo</span>
          </div>
          <MissionList period="weekly" />
        </section>
      </div>

      <section className="panel" aria-labelledby="achievements-title">
        <div className="panel-head">
          <h2 id="achievements-title">Conquistas</h2>
          <span className="chip chip-muted">{unlockedCount} de {ACHIEVEMENTS.length} desbloqueadas</span>
        </div>
        <p className="panel-intro">Cada conquista dá XP bônus uma única vez, creditado no momento em que você cumpre o requisito.</p>
        <ul className="achievement-grid">
          {ACHIEVEMENTS.map((achievement) => {
            const unlocked = Boolean(progress.achievements?.[achievement.id]);
            return (
              <li key={achievement.id} className={`achievement-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
                <span className="achievement-icon" aria-hidden="true"><Icon name={unlocked ? achievement.icon : 'Lock'} size={20} /></span>
                <div>
                  <div className="achievement-top">
                    <h3>{achievement.title}</h3>
                    <span className="xp-chip">+{achievement.xp} XP</span>
                  </div>
                  <p>{achievement.description}</p>
                  <span className="achievement-status">{unlocked ? `Desbloqueada em ${new Date(progress.achievements[achievement.id]).toLocaleDateString('pt-BR')}` : 'Bloqueada'}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel" aria-labelledby="tracks-overview-title">
        <div className="panel-head">
          <h2 id="tracks-overview-title">Progresso por trilha</h2>
        </div>
        <ul className="overview-list">
          {TRACKS.map((track) => {
            const completion = trackCompletion(progress, track);
            return (
              <li key={track.id}>
                <a className="overview-row" href={`#/trilha/${track.id}`}>
                  <span className={`monogram mono-${track.id}`} aria-hidden="true"><LanguageIcon id={track.id} /></span>
                  <span className="overview-main">
                    <span className="overview-top">
                      <strong>{track.name}</strong>
                      <span>{completion.lessonsDone}/{track.lessons.length} aulas · {completion.solved}/{track.exercises.length} exercícios</span>
                    </span>
                    <ProgressBar value={completion.done} max={completion.total} label={`${track.name}: ${completion.percent}%`} size="sm" tone={completion.percent === 100 ? 'success' : 'accent'} />
                  </span>
                  <span className="overview-percent">{completion.percent}%</span>
                  <Icon name="ChevronRight" size={17} />
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
