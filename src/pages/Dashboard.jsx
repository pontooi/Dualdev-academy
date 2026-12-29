import { useLearn } from '../state/LearnContext.jsx';
import { TRACKS, TRACK_BY_ID } from '../data/tracks/index.js';
import { levelInfo, findNextStep, summarize, trackCompletion } from '../lib/gamification.js';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { Icon } from '../components/Icon.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';
import { MissionList } from '../components/Missions.jsx';
import { navigate } from '../lib/router.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function Dashboard() {
  const { user, progress } = useLearn();
  const level = levelInfo(progress.xp);
  const summary = summarize(progress);
  const next = findNextStep(progress);
  const firstName = String(user?.name || 'estudante').split(' ')[0];

  const startedTracks = TRACKS.map((track) => ({ track, ...trackCompletion(progress, track) }))
    .filter((item) => item.done > 0)
    .sort((a, b) => {
      if (a.track.id === progress.selectedTrack) return -1;
      if (b.track.id === progress.selectedTrack) return 1;
      return b.percent - a.percent;
    })
    .slice(0, 4);

  const unlocked = Object.keys(progress.achievements ?? {});

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <p className="eyebrow">Painel</p>
          <h1>{greeting()}, {firstName}.</h1>
          <p className="page-lead">Seu próximo passo está logo abaixo. Sessões curtas e frequentes funcionam melhor do que maratonas.</p>
        </div>
      </header>

      <div className="dash-grid">
        <div className="dash-main">
          <section className="panel continue-panel" aria-labelledby="continue-title">
            <div className="panel-head">
              <h2 id="continue-title">Continuar de onde parou</h2>
              {next ? <span className="chip chip-muted">{next.track.name}</span> : null}
            </div>
            {next ? (
              <div className="continue-body">
                <span className={`monogram monogram-lg mono-${next.track.id}`} aria-hidden="true"><LanguageIcon id={next.track.id} /></span>
                <div className="continue-copy">
                  <span className="kicker">{next.kind === 'lesson' ? 'Próxima aula' : 'Próximo exercício'}</span>
                  <h3>{next.item.title}</h3>
                  <p>
                    {next.kind === 'lesson'
                      ? `${next.item.minutes} min · ${next.item.goal}`
                      : next.item.prompt.split('\n')[0].replace(/`/g, '')}
                  </p>
                  <div className="continue-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => navigate(`/${next.kind === 'lesson' ? 'aula' : 'exercicio'}/${next.track.id}/${next.item.id}`)}
                    >
                      {next.kind === 'lesson' ? 'Estudar aula' : 'Resolver exercício'}
                      <Icon name="ArrowRight" size={17} />
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => navigate(`/trilha/${next.track.id}`)}>
                      Ver trilha
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <Icon name="Trophy" size={26} />
                <h3>Você concluiu todas as trilhas</h3>
                <p>Reveja qualquer aula ou exercício quando quiser, ou pratique no playground.</p>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/playground')}>Abrir playground</button>
              </div>
            )}
          </section>

          <section className="panel" aria-labelledby="daily-title">
            <div className="panel-head">
              <h2 id="daily-title">Metas de hoje</h2>
              <span className="chip chip-muted">Renovam à meia-noite</span>
            </div>
            <MissionList period="daily" />
          </section>

          <section className="panel" aria-labelledby="tracks-progress-title">
            <div className="panel-head">
              <h2 id="tracks-progress-title">Trilhas em andamento</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/trilhas')}>
                Ver todas <Icon name="ArrowRight" size={15} />
              </button>
            </div>
            {startedTracks.length ? (
              <ul className="mini-track-list">
                {startedTracks.map(({ track, lessonsDone, solved, percent }) => (
                  <li key={track.id}>
                    <button type="button" className="mini-track" onClick={() => navigate(`/trilha/${track.id}`)}>
                      <span className={`monogram mono-${track.id}`} aria-hidden="true"><LanguageIcon id={track.id} /></span>
                      <span className="mini-track-main">
                        <span className="mini-track-top">
                          <strong>{track.name}</strong>
                          <span>{percent}%</span>
                        </span>
                        <ProgressBar value={percent} label={`${track.name}: ${percent}%`} size="sm" />
                        <span className="mini-track-meta">{lessonsDone} de {track.lessons.length} aulas · {solved} de {track.exercises.length} exercícios</span>
                      </span>
                      <Icon name="ChevronRight" size={17} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty-state empty-state-inline">
                <p>Você ainda não começou nenhuma trilha. Escolha uma para dar o primeiro passo.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/trilhas')}>Escolher trilha</button>
              </div>
            )}
          </section>
        </div>

        <aside className="dash-rail" aria-label="Resumo do seu progresso">
          <section className="panel level-panel" aria-labelledby="level-title">
            <div className="level-top">
              <div>
                <span className="kicker">Seu nível</span>
                <h2 id="level-title">Nível {level.level}</h2>
                <p className="level-rank">{level.title}</p>
              </div>
              <span className="level-medal" aria-hidden="true">{level.level}</span>
            </div>
            <ProgressBar value={level.into} max={level.ceiling === null ? 1 : level.ceiling - level.floor} label={`Nível ${level.level}`} tone="accent" />
            <p className="level-note">
              {level.isMax ? 'Nível máximo visual alcançado.' : `Faltam ${level.toNext} XP para o nível ${level.level + 1}.`}
            </p>
            <div className="level-stats">
              <div><strong>{progress.xp}</strong><span>XP total</span></div>
              <div><strong>{summary.streak}</strong><span>dias em sequência</span></div>
              <div><strong>{summary.solved}</strong><span>exercícios certos</span></div>
            </div>
          </section>

          <section className="panel" aria-labelledby="weekly-title">
            <div className="panel-head">
              <h2 id="weekly-title">Metas da semana</h2>
            </div>
            <MissionList period="weekly" compact />
            <p className="panel-foot">A semana começa na segunda-feira e as missões podem ser resgatadas uma vez por período.</p>
          </section>

          <section className="panel" aria-labelledby="ach-title">
            <div className="panel-head">
              <h2 id="ach-title">Conquistas</h2>
              <span className="chip chip-muted">{unlocked.length} de 13</span>
            </div>
            {unlocked.length ? (
              <ul className="ach-mini-list">
                {unlocked.slice(-3).reverse().map((id) => (
                  <li key={id}>
                    <Icon name="Award" size={18} />
                    <span>{id}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-text">Conclua sua primeira aula para desbloquear a primeira conquista.</p>
            )}
            <button type="button" className="btn btn-secondary btn-sm btn-block" onClick={() => navigate('/progresso')}>
              Ver progresso completo
            </button>
          </section>

          <section className="panel shortcut-panel" aria-labelledby="shortcut-title">
            <h2 id="shortcut-title">Atalhos</h2>
            <div className="shortcut-grid">
              <button type="button" className="shortcut" onClick={() => navigate('/playground')}>
                <Icon name="Terminal" size={19} />
                <span><strong>Playground</strong><small>Testar código</small></span>
              </button>
              <button type="button" className="shortcut" onClick={() => navigate('/snippets')}>
                <Icon name="Braces" size={19} />
                <span><strong>Snippets</strong><small>Trechos prontos</small></span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
