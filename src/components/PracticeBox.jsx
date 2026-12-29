import { useEffect, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { CodeEditor } from './CodeEditor.jsx';
import { RunOutput } from './RunOutput.jsx';
import { InlineText } from './InlineText.jsx';
import { Icon } from './Icon.jsx';
import { TRACK_EDITOR_LANGUAGE } from '../lib/clipboard.js';
import { TRACK_PLAYGROUND_LANGUAGE } from '../data/playground.js';
import { runCode, isRemoteLanguage } from '../lib/executor.js';
import { gradeChecks } from '../lib/grade.js';

/**
 * Espaço para escrever e executar código dentro das aulas ("Tente você mesmo")
 * e na trilha ("Laboratório de prática"). O rascunho fica salvo no navegador.
 */
export function PracticeBox({
  track,
  storageKey,
  title,
  kicker = 'Escreva e teste',
  intro = '',
  prompt = '',
  starter = '',
  solution = '',
  checks = null,
  ideas = null,
  resetLabel = 'Restaurar código inicial',
  editorHeight = '240px',
  headingLevel = 'h2',
}) {
  const { progress, saveDraft, track: recordTelemetry } = useLearn();
  const runLanguage = TRACK_PLAYGROUND_LANGUAGE[track.id] || 'javascript';
  const remoteRun = isRemoteLanguage(runLanguage);
  const hasChecks = Array.isArray(checks) && checks.length > 0;
  const titleId = `practice-${String(storageKey).replace(/[^a-z0-9]+/gi, '-')}`;
  const Heading = headingLevel;

  const [code, setCode] = useState(() => {
    const saved = progress.drafts?.[storageKey];
    return typeof saved === 'string' ? saved : starter;
  });
  const [result, setResult] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState('');
  const runningRef = useRef(false);
  const runIdRef = useRef(0);
  runningRef.current = running;

  useEffect(() => {
    const timer = window.setTimeout(() => saveDraft(storageKey, code), 650);
    return () => window.clearTimeout(timer);
  }, [code, saveDraft, storageKey]);

  useEffect(() => () => {
    runIdRef.current += 1;
  }, []);

  const handleChange = (value) => {
    setCode(value);
    if (result) setResult(null);
    if (runningRef.current) {
      runIdRef.current += 1;
      setRunning(false);
    }
    setRunResult(null);
    setRunError('');
  };

  const handleRun = async () => {
    if (runningRef.current) return;
    if (!code.trim()) {
      setRunError('Escreva algum código antes de executar.');
      return;
    }
    const runId = ++runIdRef.current;
    setRunError('');
    setRunning(true);
    recordTelemetry('practice.run', { trackId: track.id, key: storageKey });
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

  const handleCheck = () => {
    if (!hasChecks) return;
    const graded = gradeChecks(checks, code);
    setAttempts((value) => value + 1);
    setResult(graded);
    if (!graded.correct) saveDraft(storageKey, code);
  };

  const handleReset = () => {
    runIdRef.current += 1;
    setCode(starter);
    setResult(null);
    setAttempts(0);
    setShowSolution(false);
    setRunResult(null);
    setRunError('');
    setRunning(false);
    saveDraft(storageKey, starter);
  };

  const applySolution = () => {
    setCode(solution);
    setResult(null);
    setShowSolution(false);
    setRunResult(null);
    setRunError('');
    saveDraft(storageKey, solution);
  };

  return (
    <section className="panel practice-box" aria-labelledby={titleId}>
      <div className="practice-head">
        <div>
          <span className="kicker">{kicker}</span>
          <Heading id={titleId}>{title}</Heading>
          {intro ? <p className="muted-text">{intro}</p> : null}
        </div>
        <span className="chip chip-muted"><Icon name="NotebookPen" size={14} /> prática livre · sem XP</span>
      </div>

      {prompt ? (
        <div className="practice-prompt">
          <InlineText text={prompt} />
        </div>
      ) : null}

      {Array.isArray(ideas) && ideas.length ? (
        <div className="practice-ideas">
          <strong><Icon name="ListTodo" size={15} /> Ideias para praticar</strong>
          <ul>
            {ideas.map((idea) => <li key={idea}>{idea}</li>)}
          </ul>
        </div>
      ) : null}

      <div className="practice-editor-box">
        <CodeEditor
          key={storageKey}
          value={code}
          onChange={handleChange}
          language={TRACK_EDITOR_LANGUAGE[track.id] || 'javascript'}
          ariaLabel={`${title}: editor de código`}
          height={editorHeight}
        />
      </div>

      <div className="practice-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={handleRun} disabled={running}>
          <Icon name={running ? 'RefreshCw' : 'Play'} size={15} className={running ? 'spin' : undefined} />
          {running ? 'Executando…' : 'Executar código'}
        </button>
        {hasChecks ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCheck}>
            <Icon name="CheckCheck" size={15} /> Conferir meu código
          </button>
        ) : null}
        {solution ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowSolution((open) => !open)}
            aria-expanded={showSolution}
          >
            <Icon name={showSolution ? 'EyeOff' : 'Eye'} size={15} /> {showSolution ? 'Ocultar resposta' : 'Ver resposta'}
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
          <Icon name="RotateCcw" size={15} /> {resetLabel}
        </button>
      </div>

      <div className="practice-run-output">
        <RunOutput
          result={runResult}
          running={running}
          error={runError}
          runKey={runKey}
          languageName={track.name}
          compact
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

      <div aria-live="polite">
        {result ? (
          <div className={`practice-result ${result.correct ? 'is-ok' : 'is-wrong'}`}>
            <div className="practice-result-head">
              <Icon name={result.correct ? 'CircleCheck' : 'CircleX'} size={18} />
              <strong>
                {result.correct
                  ? 'Muito bem! Seu código atendeu a todos os critérios.'
                  : `Ainda falta ajustar algo (tentativa ${attempts}). Compare com os critérios:`}
              </strong>
            </div>
            <ul className="checks-list" aria-label="Critérios avaliados">
              {result.checks.map((check) => (
                <li key={check.label} className={check.passed ? 'is-pass' : 'is-fail'}>
                  <Icon name={check.passed ? 'CircleCheck' : 'CircleX'} size={16} />
                  <span>{check.label}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {solution && showSolution ? (
          <div className="practice-solution">
            <div className="practice-solution-head">
              <p className="muted-text">Uma forma de resolver (existem outras):</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={applySolution}>
                <Icon name="Code2" size={15} /> Usar resposta no editor
              </button>
            </div>
            <div className="practice-solution-code">
              <CodeEditor
                value={solution}
                language={TRACK_EDITOR_LANGUAGE[track.id] || 'javascript'}
                readOnly
                ariaLabel={`Resposta de referência: ${title}`}
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
