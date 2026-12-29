import { useEffect } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { TRACK_BY_ID } from '../data/tracks/index.js';
import { TRACK_PLAYGROUND_LANGUAGE } from '../data/playground.js';
import { trackCompletion } from '../lib/gamification.js';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { Icon } from '../components/Icon.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';
import { navigate } from '../lib/router.js';
import { PracticeBox } from '../components/PracticeBox.jsx';

export function TrackPage({ trackId }) {
  const { progress, selectTrack } = useLearn();
  const track = TRACK_BY_ID[trackId];

  useEffect(() => {
    if (track) selectTrack(track.id);
  }, [track, selectTrack]);

  if (!track) {
    return (
      <div className="empty-state panel">
        <Icon name="CircleHelp" size={28} />
        <h1>Trilha não encontrada</h1>
        <p>O endereço não corresponde a nenhuma das 13 trilhas.</p>
        <a className="btn btn-primary" href="#/trilhas">Ver trilhas</a>
      </div>
    );
  }

  const completion = trackCompletion(progress, track);
  const nextLesson = track.lessons.find((lesson) => !progress.completedLessons?.[`${track.id}/${lesson.id}`]);
  const nextExercise = track.exercises.find((exercise) => !progress.exercises?.[`${track.id}/${exercise.id}`]?.correct);

  const continueLearning = () => {
    if (nextLesson) navigate(`/aula/${track.id}/${nextLesson.id}`);
    else if (nextExercise) navigate(`/exercicio/${track.id}/${nextExercise.id}`);
    else navigate(`/trilha/${track.id}`);
  };

  const exerciseLabels = new Map();
  let choiceCount = 0;
  let codeCount = 0;
  for (const exercise of track.exercises) {
    if (exercise.type === 'choice') {
      choiceCount += 1;
      exerciseLabels.set(exercise.id, `Múltipla escolha ${choiceCount}`);
    } else {
      codeCount += 1;
      exerciseLabels.set(exercise.id, `Código ${codeCount}`);
    }
  }

  return (
    <div className="page-stack">
      <nav className="breadcrumb" aria-label="Navegação estrutural">
        <a href="#/trilhas"><Icon name="ArrowLeft" size={15} /> Trilhas</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{track.name}</span>
      </nav>

      <header className={`track-hero panel mono-border-${track.id}`}>
        <div className="track-hero-main">
          <span className={`monogram monogram-xl mono-${track.id}`} aria-hidden="true"><LanguageIcon id={track.id} /></span>
          <div>
            <div className="chip-row">
              <span className="chip chip-accent">{track.level}</span>
              <span className="chip chip-muted">{track.lessons.length} aulas · {track.exercises.length} exercícios</span>
            </div>
            <h1>{track.name}</h1>
            <p className="page-lead">{track.description}</p>
          </div>
        </div>
        <div className="track-hero-progress">
          <div className="track-tile-progress-row">
            <span>{completion.done} de {completion.total} concluídos</span>
            <strong>{completion.percent}%</strong>
          </div>
          <ProgressBar value={completion.done} max={completion.total} label={`Progresso em ${track.name}`} tone={completion.percent === 100 ? 'success' : 'accent'} />
          <div className="track-hero-actions">
            <button type="button" className="btn btn-primary" onClick={continueLearning} disabled={!nextLesson && !nextExercise}>
              {!nextLesson && !nextExercise ? 'Trilha concluída' : nextLesson ? 'Continuar aula' : 'Ir para os exercícios'}
              {nextLesson || nextExercise ? <Icon name="ArrowRight" size={17} /> : <Icon name="Check" size={17} />}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/playground?lang=${TRACK_PLAYGROUND_LANGUAGE[track.id] || 'javascript'}`)}
            >
              <Icon name="Terminal" size={17} /> Abrir no playground
            </button>
          </div>
        </div>
      </header>

      <section className="panel" aria-labelledby="lessons-title">
        <div className="panel-head">
          <h2 id="lessons-title">Aulas guiadas</h2>
          <span className="chip chip-muted">{completion.lessonsDone} de {track.lessons.length} concluídas</span>
        </div>
        <ol className="lesson-list">
          {track.lessons.map((lesson, index) => {
            const done = Boolean(progress.completedLessons?.[`${track.id}/${lesson.id}`]);
            return (
              <li key={lesson.id} className={`lesson-row ${done ? 'is-done' : ''}`}>
                <span className="lesson-index" aria-hidden="true">{done ? <Icon name="Check" size={17} /> : String(index + 1).padStart(2, '0')}</span>
                <div className="lesson-row-main">
                  <div className="lesson-row-top">
                    <h3>{lesson.title}</h3>
                    <span className="status-pill">{done ? 'Concluída' : 'A estudar'}</span>
                  </div>
                  <p>{lesson.goal}</p>
                  <div className="lesson-row-meta">
                    <span><Icon name="Clock" size={14} /> {lesson.minutes} min</span>
                    <span><Icon name="Flame" size={14} /> +10 XP</span>
                    <span><Icon name="Play" size={14} /> {lesson.videos.length} vídeo{lesson.videos.length > 1 ? 's' : ''} externo{lesson.videos.length > 1 ? 's' : ''}</span>
                  </div>
                </div>
                <a className="btn btn-sm btn-secondary" href={`#/aula/${track.id}/${lesson.id}`}>
                  {done ? 'Revisar' : 'Estudar'}
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      {track.practice?.length ? (
        <PracticeBox
          track={track}
          storageKey={`lab/${track.id}`}
          kicker="Escreva sem medo"
          title="Laboratório de prática"
          intro={`Um espaço livre para experimentar ${track.name} com o exemplo da trilha. Edite, execute, erre e tente de novo: o rascunho fica salvo neste navegador e a prática livre não vale XP.`}
          starter={track.starter}
          ideas={track.practice}
          resetLabel="Restaurar exemplo da trilha"
          editorHeight="260px"
        />
      ) : null}

      <section className="panel" aria-labelledby="exercises-title">
        <div className="panel-head">
          <h2 id="exercises-title">Exercícios</h2>
          <span className="chip chip-muted">{completion.solved} de {track.exercises.length} corretos</span>
        </div>
        <p className="panel-intro">
          São {choiceCount} questões de múltipla escolha e {codeCount} desafios de código nesta trilha. Cada desafio de código tem
          3 dicas progressivas: ao revelar a última, a resposta de referência é liberada. Cada acerto inédito vale +20 XP; o
          feedback lista os critérios avaliados.
        </p>
        <ul className="exercise-list">
          {track.exercises.map((exercise) => {
            const record = progress.exercises?.[`${track.id}/${exercise.id}`];
            const solved = Boolean(record?.correct);
            const attempted = Boolean(record?.attempts);
            const label = exerciseLabels.get(exercise.id);
            return (
              <li key={exercise.id} className={`exercise-row ${solved ? 'is-done' : ''}`}>
                <span className={`type-mark type-${exercise.type}`} aria-hidden="true">{exercise.type === 'choice' ? '?' : '</>'}</span>
                <div className="exercise-row-main">
                  <h3>{exercise.title}</h3>
                  <div className="lesson-row-meta">
                    <span>{label}</span>
                    <span>{solved ? 'Resolvido' : attempted ? 'Tentado — ainda não correto' : 'Não iniciado'}</span>
                  </div>
                </div>
                <span className={`status-pill ${solved ? 'status-ok' : attempted ? 'status-warn' : ''}`}>
                  {solved ? 'Correto' : attempted ? 'Em andamento' : 'Pendente'}
                </span>
                <a className="btn btn-sm btn-secondary" href={`#/exercicio/${track.id}/${exercise.id}`}>
                  {solved ? 'Rever' : 'Praticar'}
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
