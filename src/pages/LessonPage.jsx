import { useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { TRACK_BY_ID } from '../data/tracks/index.js';
import { Icon } from '../components/Icon.jsx';
import { InlineText } from '../components/InlineText.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { PracticeBox } from '../components/PracticeBox.jsx';
import { copyText, TRACK_EDITOR_LANGUAGE } from '../lib/clipboard.js';
import { useToast } from '../components/Toast.jsx';

export function LessonPage({ trackId, lessonId }) {
  const { progress, completeLesson, track: recordTelemetry } = useLearn();
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);
  const track = TRACK_BY_ID[trackId];
  const lessonIndex = track ? track.lessons.findIndex((item) => item.id === lessonId) : -1;
  const lesson = lessonIndex >= 0 ? track.lessons[lessonIndex] : null;

  if (!track || !lesson) {
    return (
      <div className="empty-state panel">
        <Icon name="CircleHelp" size={28} />
        <h1>Aula não encontrada</h1>
        <p>O endereço não corresponde a uma aula desta trilha.</p>
        <a className="btn btn-primary" href="#/trilhas">Ver trilhas</a>
      </div>
    );
  }

  const lessonKey = `${track.id}/${lesson.id}`;
  const done = Boolean(progress.completedLessons?.[lessonKey]);
  const nextLesson = track.lessons[lessonIndex + 1] ?? null;
  const prevLesson = track.lessons[lessonIndex - 1] ?? null;
  const firstPendingExercise = track.exercises.find((exercise) => !progress.exercises?.[`${track.id}/${exercise.id}`]?.correct) ?? track.exercises[0];
  const objectives = lesson.objectives ?? [];
  const walkthrough = lesson.walkthrough ?? [];
  const mistakes = lesson.mistakes ?? [];
  const summary = lesson.summary ?? [];

  const handleComplete = () => {
    completeLesson(track, lesson);
  };

  const handleCopy = async () => {
    const ok = await copyText(lesson.code);
    if (ok) {
      setCopied(true);
      recordTelemetry('lesson.copy_code', { trackId: track.id, lessonId: lesson.id });
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      notify('Não foi possível copiar o código neste navegador.', 'warn');
    }
  };

  return (
    <div className="page-stack lesson-page">
      <nav className="breadcrumb" aria-label="Navegação estrutural">
        <a href="#/trilhas"><Icon name="ArrowLeft" size={15} /> Trilhas</a>
        <span aria-hidden="true">/</span>
        <a href={`#/trilha/${track.id}`}>{track.name}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Aula {lessonIndex + 1}</span>
      </nav>

      <header className="lesson-head">
        <div className="chip-row">
          <span className="chip chip-accent">{track.name}</span>
          <span className="chip chip-muted">Aula {lessonIndex + 1} de {track.lessons.length}</span>
          {done ? <span className="chip chip-success"><Icon name="Check" size={14} /> Concluída</span> : null}
        </div>
        <h1>{lesson.title}</h1>
        <p className="page-lead">{lesson.goal}</p>
        <div className="lesson-row-meta">
          <span><Icon name="Clock" size={14} /> {lesson.minutes} min de leitura</span>
          <span><Icon name="Flame" size={14} /> +10 XP ao concluir</span>
          {lesson.tryIt ? <span><Icon name="NotebookPen" size={14} /> prática de código incluída</span> : null}
        </div>
      </header>

      <div className="lesson-layout">
        <article className="lesson-content panel">
          {objectives.length ? (
            <section className="lesson-objectives" aria-labelledby="objectives-title">
              <span className="kicker">Nesta aula você vai aprender</span>
              <h2 id="objectives-title" className="sr-only">Objetivos da aula</h2>
              <ul>
                {objectives.map((item) => (
                  <li key={item}><Icon name="Target" size={15} /> <span>{item}</span></li>
                ))}
              </ul>
            </section>
          ) : null}

          {lesson.sections.map((section, index) => (
            <section key={section.heading} className="lesson-section" aria-labelledby={`sec-${index}`}>
              <h2 id={`sec-${index}`}>{section.heading}</h2>
              <InlineText text={section.text} />
            </section>
          ))}

          <section className="lesson-code-block" aria-labelledby="example-title">
            <div className="code-block-head">
              <h2 id="example-title">Exemplo comentado</h2>
              <button type="button" className="btn btn-sm btn-secondary" onClick={handleCopy} aria-live="polite">
                <Icon name={copied ? 'Check' : 'Copy'} size={15} /> {copied ? 'Copiado' : 'Copiar exemplo'}
              </button>
            </div>
            <div className="code-block-editor">
              <CodeEditor value={lesson.code} language={TRACK_EDITOR_LANGUAGE[track.id] || 'javascript'} readOnly ariaLabel={`Exemplo de código da aula: ${lesson.title}`} />
            </div>
            <p className="muted-text code-block-note">Leia os comentários (linhas que começam com comentário) e depois acompanhe a explicação abaixo.</p>
          </section>

          {walkthrough.length ? (
            <section className="lesson-walkthrough" aria-labelledby="walkthrough-title">
              <h2 id="walkthrough-title">Entendendo o exemplo linha por linha</h2>
              <ol className="walkthrough-list">
                {walkthrough.map(([snippet, explanation], index) => (
                  <li key={`${index}-${snippet}`}>
                    <code className="walkthrough-code">{snippet}</code>
                    <div className="walkthrough-note"><InlineText text={explanation} /></div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {lesson.tryIt ? (
            <PracticeBox
              track={track}
              storageKey={`try/${track.id}/${lesson.id}`}
              kicker="Agora é com você"
              title="Tente você mesmo"
              intro="Edite o código, clique em Executar para ver a saída e depois confira os critérios. Pode errar à vontade: o rascunho fica salvo neste navegador."
              prompt={lesson.tryIt.prompt}
              starter={lesson.tryIt.starter}
              solution={lesson.tryIt.solution}
              checks={lesson.tryIt.checks}
              resetLabel="Voltar ao código inicial"
              editorHeight="230px"
            />
          ) : null}

          {mistakes.length ? (
            <section className="lesson-mistakes" aria-labelledby="mistakes-title">
              <h2 id="mistakes-title"><Icon name="CircleX" size={19} /> Erros comuns de quem está começando</h2>
              <ul>
                {mistakes.map((item) => <li key={item}><InlineText text={item} /></li>)}
              </ul>
            </section>
          ) : null}

          {summary.length ? (
            <section className="lesson-summary" aria-labelledby="summary-title">
              <h2 id="summary-title"><Icon name="ScrollText" size={19} /> Resumo para guardar</h2>
              <ul>
                {summary.map((item) => <li key={item}><Icon name="Check" size={15} /> <div className="summary-text"><InlineText text={item} /></div></li>)}
              </ul>
            </section>
          ) : null}

          <aside className="tip-box" aria-label="Dica prática">
            <Icon name="Lightbulb" size={19} />
            <div>
              <strong>Dica prática</strong>
              <p>{lesson.tip}</p>
            </div>
          </aside>

          <section className="lesson-videos" aria-labelledby="videos-title">
            <h2 id="videos-title">Para aprofundar</h2>
            <p className="muted-text">Vídeos externos no YouTube. O link abre em uma nova aba e só carrega o player quando você clicar.</p>
            <ul className="video-list">
              {lesson.videos.map((video) => (
                <li key={video.url}>
                  <a href={video.url} target="_blank" rel="noopener noreferrer" className="video-link">
                    <span className="video-play" aria-hidden="true"><Icon name="Play" size={16} /></span>
                    <span className="video-text">
                      <strong>{video.title}</strong>
                      <small>{video.channel} · YouTube</small>
                    </span>
                    <Icon name="ExternalLink" size={16} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>

        <aside className="lesson-aside" aria-label="Resumo e ações da aula">
          <div className="panel aside-card">
            <h2>Nesta aula</h2>
            <ol className="aside-toc">
              {lesson.sections.map((section) => (
                <li key={section.heading}>{section.heading}</li>
              ))}
              <li>Exemplo comentado</li>
              {walkthrough.length ? <li>Linha por linha</li> : null}
              {lesson.tryIt ? <li>Tente você mesmo</li> : null}
              {mistakes.length ? <li>Erros comuns</li> : null}
              {summary.length ? <li>Resumo</li> : null}
              <li>Dica prática e vídeos</li>
            </ol>
            <div className={`lesson-action-box ${done ? 'is-done' : ''}`}>
              {done ? (
                <>
                  <p className="lesson-done-line"><Icon name="CircleCheck" size={18} /> Aula concluída</p>
                  {nextLesson ? (
                    <a className="btn btn-primary btn-block" href={`#/aula/${track.id}/${nextLesson.id}`}>
                      Próxima aula <Icon name="ArrowRight" size={17} />
                    </a>
                  ) : (
                    <a className="btn btn-primary btn-block" href={`#/exercicio/${track.id}/${firstPendingExercise.id}`}>
                      Praticar exercícios <Icon name="ArrowRight" size={17} />
                    </a>
                  )}
                </>
              ) : (
                <>
                  <p>Terminou a leitura e o “Tente você mesmo”? Marque como concluída para ganhar XP e liberar a próxima etapa.</p>
                  <button type="button" className="btn btn-primary btn-block" onClick={handleComplete}>
                    <Icon name="Check" size={17} /> Concluir aula (+10 XP)
                  </button>
                </>
              )}
              <div className="aside-links">
                {nextLesson ? (
                  <a href={`#/aula/${track.id}/${nextLesson.id}`}>Pular para: {nextLesson.title}</a>
                ) : (
                  <a href={`#/exercicio/${track.id}/${firstPendingExercise.id}`}>Ir para o primeiro exercício pendente</a>
                )}
                <a href={`#/trilha/${track.id}`}>Voltar ao início da trilha</a>
              </div>
            </div>
          </div>

          <div className="panel aside-card aside-nav">
            <h2>Navegação</h2>
            {prevLesson ? (
              <a className="aside-nav-link" href={`#/aula/${track.id}/${prevLesson.id}`}>
                <Icon name="ChevronLeft" size={17} />
                <span><small>Aula anterior</small><strong>{prevLesson.title}</strong></span>
              </a>
            ) : (
              <span className="aside-nav-link is-disabled" aria-disabled="true">
                <Icon name="ChevronLeft" size={17} />
                <span><small>Você está na primeira aula</small><strong>{track.name}</strong></span>
              </span>
            )}
            {nextLesson ? (
              <a className="aside-nav-link aside-nav-next" href={`#/aula/${track.id}/${nextLesson.id}`}>
                <span><small>Próxima aula</small><strong>{nextLesson.title}</strong></span>
                <Icon name="ChevronRight" size={17} />
              </a>
            ) : (
              <a className="aside-nav-link aside-nav-next" href={`#/exercicio/${track.id}/${firstPendingExercise.id}`}>
                <span><small>Última aula concluída</small><strong>Ir para os exercícios</strong></span>
                <Icon name="ChevronRight" size={17} />
              </a>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
