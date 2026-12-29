import { useEffect, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { TRACK_BY_ID } from '../data/tracks/index.js';
import { gradeExercise } from '../lib/grade.js';
import { runCode, isRemoteLanguage } from '../lib/executor.js';
import { TRACK_PLAYGROUND_LANGUAGE } from '../data/playground.js';
import { Icon } from '../components/Icon.jsx';
import { InlineText } from '../components/InlineText.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { RunOutput } from '../components/RunOutput.jsx';
import { TRACK_EDITOR_LANGUAGE } from '../lib/clipboard.js';
import { useToast } from '../components/Toast.jsx';
import { navigate } from '../lib/router.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function ExerciseRunner({ track, exercise, index }) {
  const { progress, submitExercise, saveDraft } = useLearn();
  const { notify } = useToast();
  const key = `${track.id}/${exercise.id}`;
  const existing = progress.exercises?.[key];
  const alreadySolved = Boolean(existing?.correct);
  const attempts = existing?.attempts ?? 0;

  const [choice, setChoice] = useState(null);
  const [code, setCode] = useState(() => {
    const draft = progress.drafts?.[key];
    return typeof draft === 'string' && draft.length > 0 ? draft : exercise.starter ?? '';
  });
  const [result, setResult] = useState(() => (alreadySolved ? { correct: true, checks: [], review: true } : null));
  const [lastGain, setLastGain] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [runResult, setRunResult] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState('');
  const runningRef = useRef(false);
  runningRef.current = running;
  const runIdRef = useRef(0);

  const isCode = exercise.type === 'code';
  const runLanguage = TRACK_PLAYGROUND_LANGUAGE[track.id] || 'javascript';
  const remoteRun = isRemoteLanguage(runLanguage);
  const hints = isCode
    ? (Array.isArray(exercise.hints) && exercise.hints.length ? exercise.hints : [exercise.hint].filter(Boolean))
    : [];
  const allHintsUsed = isCode && hints.length > 0 && revealedHints >= hints.length;
  const canSeeSolution = isCode && (result?.correct || attempts >= 2 || allHintsUsed);

  useEffect(() => {
    if (exercise.type !== 'code') return undefined;
    const timer = window.setTimeout(() => saveDraft(key, code), 600);
    return () => window.clearTimeout(timer);
  }, [code, key, saveDraft, exercise.type]);

  useEffect(() => () => {
    runIdRef.current += 1;
  }, []);

  const handleCodeChange = (value) => {
    setCode(value);
    if (result && !result.correct) setResult(null);
    if (runningRef.current) {
      runIdRef.current += 1;
      setRunning(false);
    }
    setRunResult(null);
    setRunError('');
  };

  const handleRunCode = async () => {
    if (!isCode || runningRef.current) return;
    if (!code.trim()) {
      notify('Escreva seu código antes de executar.', 'warn');
      return;
    }
    const runId = ++runIdRef.current;
    setRunError('');
    setRunning(true);
    try {
      const next = await runCode(runLanguage, code);
      if (runIdRef.current !== runId) return;
      setRunResult(next);
      setRunKey((value) => value + 1);
    } catch (error) {
      if (runIdRef.current !== runId) return;
      setRunError(error?.message || 'Falha inesperada ao executar o código. Tente novamente.');
    } finally {
      if (runIdRef.current === runId) setRunning(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isCode && choice === null) {
      notify('Escolha uma alternativa antes de verificar.', 'warn');
      return;
    }
    if (isCode && !code.trim()) {
      notify('Escreva seu código antes de verificar.', 'warn');
      return;
    }
    const graded = gradeExercise(exercise, isCode ? { code } : { choice });
    const firstTry = attempts === 0;
    const outcome = submitExercise(track, exercise, { correct: graded.correct, firstTry });
    setLastGain(outcome.xpGained);
    setResult({ ...graded, firstTry: firstTry && graded.correct });
    if (!graded.correct && isCode) saveDraft(key, code);
  };

  const handleReset = () => {
    runIdRef.current += 1;
    setCode(exercise.starter ?? '');
    setResult(null);
    setShowSolution(false);
    setRevealedHints(0);
    setLastGain(0);
    setRunResult(null);
    setRunError('');
    setRunning(false);
    saveDraft(key, exercise.starter ?? '');
  };

  const handleRevealHint = () => {
    if (!isCode || revealedHints >= hints.length) return;
    const next = revealedHints + 1;
    setRevealedHints(next);
    if (next >= hints.length) setShowSolution(true);
  };

  const applySolution = () => {
    if (!isCode || !exercise.solution) return;
    if (runningRef.current) {
      runIdRef.current += 1;
      setRunning(false);
    }
    setCode(exercise.solution);
    setResult(null);
    setRunResult(null);
    setRunError('');
    saveDraft(key, exercise.solution);
  };

  const prevExercise = track.exercises[index - 1] ?? null;
  const nextExercise = track.exercises[index + 1] ?? null;
  const solvedCount = track.exercises.filter((item) => progress.exercises?.[`${track.id}/${item.id}`]?.correct).length;

  return (
    <div className="page-stack exercise-page">
      <nav className="breadcrumb" aria-label="Navegação estrutural">
        <a href="#/trilhas"><Icon name="ArrowLeft" size={15} /> Trilhas</a>
        <span aria-hidden="true">/</span>
        <a href={`#/trilha/${track.id}`}>{track.name}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Exercício {index + 1} de {track.exercises.length}</span>
      </nav>

      <div className="exercise-layout">
        <div className="exercise-main">
          <header className="exercise-head">
            <div className="chip-row">
              <span className={`chip ${isCode ? 'chip-dark' : 'chip-accent'}`}>
                <Icon name={isCode ? 'Terminal' : 'ListChecks'} size={14} /> {isCode ? 'Desafio de código' : 'Múltipla escolha'}
              </span>
              <span className="chip chip-muted">+20 XP na primeira resolução</span>
              {alreadySolved ? <span className="chip chip-success"><Icon name="Check" size={14} /> Resolvido</span> : null}
            </div>
            <h1>{exercise.title}</h1>
          </header>

          <form className="panel exercise-card" onSubmit={handleSubmit} noValidate>
            <div className="exercise-prompt">
              <span className="kicker">Enunciado</span>
              <InlineText text={exercise.prompt} />
            </div>

            {isCode ? (
              <div className="exercise-editor">
                <div className="exercise-editor-head">
                  <span><Icon name="Code2" size={15} /> Seu código</span>
                  <span className="muted-text">Autocomplete: digite e use Tab/Enter · Ctrl+Espaço abre sugestões</span>
                </div>
                <div className="exercise-editor-box">
                  <CodeEditor
                    key={key}
                    value={code}
                    onChange={handleCodeChange}
                    language={TRACK_EDITOR_LANGUAGE[track.id] || 'javascript'}
                    ariaLabel={`Editor de código do exercício: ${exercise.title}`}
                    height="340px"
                  />
                </div>
                <div className="exercise-run-output">
                  <RunOutput
                    result={runResult}
                    running={running}
                    error={runError}
                    runKey={runKey}
                    languageName={track.name}
                    compact
                    canRun
                    onRun={handleRunCode}
                    emptyTitle="Teste o seu código"
                    emptyText={
                      remoteRun
                        ? 'Clique em Executar código para rodar de verdade. A execução remota envia o código ao serviço público Wandbox.'
                        : 'Clique em Executar código para ver a prévia ou a saída do console.'
                    }
                    runningHint={
                      remoteRun
                        ? 'Executando no Wandbox. Java, C e C++ podem levar até 25 segundos.'
                        : 'Montando a prévia no navegador…'
                    }
                  />
                </div>
                <p className="exercise-run-hint">
                  <Icon name={remoteRun ? 'ExternalLink' : 'MonitorPlay'} size={14} />{' '}
                  {remoteRun
                    ? 'Execução remota via Wandbox: o código sai do seu dispositivo apenas ao clicar em Executar. Não inclua dados pessoais ou segredos.'
                    : 'Execução local no seu navegador — nada é enviado para a internet.'}
                </p>
              </div>
            ) : (
              <fieldset className="options-fieldset">
                <legend className="kicker">Escolha uma alternativa</legend>
                <div className="options-list">
                  {exercise.options.map((option, optionIndex) => {
                    const selected = choice === optionIndex;
                    const isCorrectOption = result && optionIndex === exercise.answer;
                    const isWrongChoice = result && selected && !result.correct;
                    return (
                      <label
                        key={optionIndex}
                        className={`option-card ${selected ? 'is-selected' : ''} ${isCorrectOption && result ? 'is-correct' : ''} ${isWrongChoice ? 'is-wrong' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`resposta-${key}`}
                          value={optionIndex}
                          checked={selected}
                          onChange={() => {
                            setChoice(optionIndex);
                            if (result && !result.correct) setResult(null);
                          }}
                        />
                        <span className="option-letter" aria-hidden="true">{LETTERS[optionIndex]}</span>
                        <InlineText className="option-text" text={option} />
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="exercise-actions">
              <button type="submit" className="btn btn-primary btn-lg">
                <Icon name="CheckCheck" size={18} /> Verificar resposta
              </button>
              {isCode ? (
                <button type="button" className="btn btn-secondary" onClick={handleRunCode} disabled={running}>
                  <Icon name={running ? 'RefreshCw' : 'Play'} size={16} className={running ? 'spin' : undefined} />
                  {running ? 'Executando…' : 'Executar código'}
                </button>
              ) : null}
              {isCode ? (
                <button type="button" className="btn btn-ghost" onClick={handleReset}>
                  <Icon name="RotateCcw" size={16} /> Restaurar código inicial
                </button>
              ) : null}
            </div>
          </form>

          <div aria-live="polite" className="result-region">
            {result ? (
              <section className={`panel result-panel ${result.correct ? 'result-correct' : 'result-wrong'}`} aria-labelledby="result-title">
                <div className="result-head">
                  <span className="result-icon" aria-hidden="true">
                    <Icon name={result.correct ? 'CircleCheck' : 'CircleX'} size={26} />
                  </span>
                  <div>
                    <h2 id="result-title">
                      {result.correct ? (result.review ? 'Exercício já resolvido' : 'Resposta correta!') : 'Ainda não foi dessa vez'}
                    </h2>
                    <p>
                      {result.correct
                        ? result.review
                          ? 'Você já tinha acertado este exercício. Reenvie quando quiser para revisar os critérios.'
                          : lastGain > 0
                            ? `+${lastGain} XP adicionados ao seu progresso.${result.firstTry ? ' Acerto de primeira!' : ''}`
                            : 'Você já tinha resolvido este exercício; este envio não gera XP novo.'
                        : `Tentativa ${attempts} registrada. Compare o seu código com cada critério abaixo e tente de novo.`}
                    </p>
                  </div>
                </div>

                {result.checks.length ? (
                  <ul className="checks-list" aria-label="Critérios avaliados">
                    {result.checks.map((check) => (
                      <li key={check.label} className={check.passed ? 'is-pass' : 'is-fail'}>
                        <Icon name={check.passed ? 'CircleCheck' : 'CircleX'} size={18} />
                        <span>{check.label}</span>
                        <span className="sr-only">{check.passed ? ' — atendido' : ' — não atendido'}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {(result.correct || attempts >= 1 || existing) ? (
                  <div className="result-explain">
                    <h3>Por quê?</h3>
                    <InlineText text={exercise.explanation} />
                  </div>
                ) : null}

                {result.correct && !result.review && nextExercise ? (
                  <div className="result-next">
                    <button type="button" className="btn btn-primary" onClick={() => navigate(`/exercicio/${track.id}/${nextExercise.id}`)}>
                      Próximo exercício <Icon name="ArrowRight" size={17} />
                    </button>
                  </div>
                ) : null}
              </section>
            ) : null}

            {isCode && canSeeSolution ? (
              <section className="panel solution-panel">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowSolution((open) => !open)}
                  aria-expanded={showSolution}
                >
                  <Icon name={showSolution ? 'EyeOff' : 'Eye'} size={16} /> {showSolution ? 'Ocultar solução' : 'Ver uma solução possível'}
                </button>
                {allHintsUsed ? (
                  <p className="solution-unlocked-note">
                    <Icon name="Lightbulb" size={15} /> Você usou as 3 dicas: a resposta de referência está liberada. Compare com o seu código e tente entender cada linha.
                  </p>
                ) : null}
                {showSolution ? (
                  <div className="solution-code">
                    <div className="solution-code-head">
                      <p className="muted-text">Existem várias formas de resolver. Esta é uma resposta de referência:</p>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={applySolution}>
                        <Icon name="Code2" size={15} /> Usar resposta no editor
                      </button>
                    </div>
                    <CodeEditor value={exercise.solution} language={TRACK_EDITOR_LANGUAGE[track.id] || 'javascript'} readOnly ariaLabel="Solução de referência do exercício" />
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>

          <nav className="exercise-pager" aria-label="Outros exercícios da trilha">
            {prevExercise ? (
              <a className="exercise-pager-link" href={`#/exercicio/${track.id}/${prevExercise.id}`}>
                <Icon name="ChevronLeft" size={17} />
                <span><small>Anterior</small><strong>{prevExercise.title}</strong></span>
              </a>
            ) : <span />}
            {nextExercise ? (
              <a className="exercise-pager-link exercise-pager-next" href={`#/exercicio/${track.id}/${nextExercise.id}`}>
                <span><small>Próximo</small><strong>{nextExercise.title}</strong></span>
                <Icon name="ChevronRight" size={17} />
              </a>
            ) : (
              <a className="exercise-pager-link exercise-pager-next" href={`#/trilha/${track.id}`}>
                <span><small>Fim dos exercícios</small><strong>Voltar para a trilha</strong></span>
                <Icon name="ChevronRight" size={17} />
              </a>
            )}
          </nav>
        </div>

        <aside className="exercise-aside" aria-label="Ajuda e progresso nos exercícios">
          <section className="panel aside-card" aria-labelledby="ex-progress-title">
            <div className="panel-head">
              <h2 id="ex-progress-title">Exercícios da trilha</h2>
              <span className="chip chip-muted">{solvedCount}/{track.exercises.length}</span>
            </div>
            <ol className="ex-dots">
              {track.exercises.map((item, itemIndex) => {
                const rec = progress.exercises?.[`${track.id}/${item.id}`];
                const state = rec?.correct ? 'is-done' : rec?.attempts ? 'is-tried' : '';
                const current = item.id === exercise.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#/exercicio/${track.id}/${item.id}`}
                      className={`ex-dot ${state} ${current ? 'is-current' : ''}`}
                      aria-current={current ? 'step' : undefined}
                      aria-label={`Exercício ${itemIndex + 1}: ${item.title}${rec?.correct ? ' — correto' : rec?.attempts ? ' — tentado' : ' — pendente'}`}
                    >
                      {itemIndex + 1}
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="panel aside-card hint-card" aria-labelledby="hint-title">
            <h2 id="hint-title">
              <Icon name="Lightbulb" size={18} /> {isCode ? `Dicas (${revealedHints}/${hints.length})` : 'Dica'}
            </h2>
            {isCode ? (
              <>
                <p className="muted-text">
                  As dicas vão da mais leve à mais direta. Ao revelar a última, a resposta de referência é liberada e você pode usá-la no editor.
                </p>
                {revealedHints > 0 ? (
                  <ol className="hint-list">
                    {hints.slice(0, revealedHints).map((hint, hintIndex) => (
                      <li key={hintIndex}>
                        <strong>Dica {hintIndex + 1}</strong>
                        <p>{hint}</p>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {revealedHints < hints.length ? (
                  <button type="button" className="btn btn-secondary btn-sm btn-block hint-reveal" onClick={handleRevealHint}>
                    <Icon name="Lightbulb" size={15} />{' '}
                    {revealedHints === hints.length - 1
                      ? `Revelar dica ${revealedHints + 1} e ver a resposta`
                      : `Revelar dica ${revealedHints + 1} de ${hints.length}`}
                  </button>
                ) : (
                  <p className="hint-complete">
                    <Icon name="CircleCheck" size={15} /> Todas as dicas foram usadas. A resposta de referência está liberada abaixo do editor.
                  </p>
                )}
              </>
            ) : (
              <>{exercise.hint ? <p>{exercise.hint}</p> : <p>Leia o enunciado com calma e destaque os termos técnicos.</p>}</>
            )}
            <p className="muted-text">Você tem liberdade para tentar quantas vezes precisar. Só o primeiro acerto vale XP.</p>
          </section>

          <section className="panel aside-card" aria-labelledby="types-title">
            <h2 id="types-title">Como funciona a correção</h2>
            <ul className="plain-list">
              <li><Icon name="Check" size={15} /> Múltipla escolha: compara a alternativa marcada com o gabarito.</li>
              <li><Icon name="Check" size={15} /> Código: verifica critérios objetivos com expressões regulares e mostra cada um deles.</li>
              <li><Icon name="Check" size={15} /> Executar código: roda de verdade no navegador ou via Wandbox para você testar antes de verificar.</li>
              <li><Icon name="Lightbulb" size={15} /> Desafios de código têm 3 dicas progressivas; a última libera a resposta de referência.</li>
              <li><Icon name="Info" size={15} /> A correção não é um compilador: nomes diferentes dos sugeridos podem não passar. Leia os critérios.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

export function ExercisePage({ trackId, exerciseId }) {
  const track = TRACK_BY_ID[trackId];
  const index = track ? track.exercises.findIndex((item) => item.id === exerciseId) : -1;
  if (!track || index < 0) {
    return (
      <div className="empty-state panel">
        <Icon name="CircleHelp" size={28} />
        <h1>Exercício não encontrado</h1>
        <p>O endereço não corresponde a um exercício desta trilha.</p>
        <a className="btn btn-primary" href="#/trilhas">Ver trilhas</a>
      </div>
    );
  }
  const exercise = track.exercises[index];
  return <ExerciseRunner key={`${track.id}/${exercise.id}`} track={track} exercise={exercise} index={index} />;
}
