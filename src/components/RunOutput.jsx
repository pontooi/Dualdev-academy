import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';

export function formatSeconds(ms) {
  const seconds = Math.max(0.1, (ms || 0) / 1000);
  return `${seconds.toFixed(seconds < 10 ? 1 : 0).replace('.', ',')} s`;
}

/**
 * Renderiza a saída de uma execução: prévia isolada + console (HTML/CSS/JS/React),
 * texto (stdout/stderr/erros de compilação), Markdown ou estados de carregamento/erro.
 */
export function RunOutput({
  result,
  running = false,
  error = '',
  runKey = 0,
  languageName = 'código',
  emptyTitle,
  emptyText,
  runningHint = 'Isso pode levar alguns segundos.',
  canRun = false,
  onRun,
  compact = false,
}) {
  const [logs, setLogs] = useState([]);
  const [seconds, setSeconds] = useState(0);
  const endRef = useRef(null);

  useEffect(() => {
    if (!running) {
      setSeconds(0);
      return undefined;
    }
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    setLogs([]);
  }, [runKey, result]);

  useEffect(() => {
    const onMessage = (event) => {
      const data = event.data;
      if (!data || data.source !== 'dualdev-runner' || data.level === 'ready') return;
      setLogs((previous) => [...previous.slice(-79), { level: data.level, text: data.text }]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (endRef.current?.scrollIntoView) endRef.current.scrollIntoView({ block: 'nearest' });
  }, [logs]);

  const compactClass = compact ? ' is-compact' : '';

  if (running) {
    return (
      <div className={`run-state run-loading${compactClass}`} role="status" aria-live="polite">
        <span className="run-spinner" aria-hidden="true" />
        <div>
          <strong>Executando…{seconds > 1 ? ` ${seconds}s` : ''}</strong>
          <p>{runningHint}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`run-state run-error${compactClass}`} role="alert">
        <span className="run-state-icon" aria-hidden="true"><Icon name="CircleX" size={22} /></span>
        <div>
          <strong>Não foi possível executar</strong>
          <p>{error}</p>
          {canRun && onRun ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRun}>
              <Icon name="RotateCcw" size={15} /> Tentar novamente
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className={`run-state run-empty${compactClass}`}>
        <span className="run-state-icon" aria-hidden="true"><Icon name="Terminal" size={22} /></span>
        <strong>{emptyTitle || `Execute seu código ${languageName}`}</strong>
        <p>{emptyText || 'Clique em Executar para ver a saída aqui.'}</p>
        {canRun && onRun ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRun}>
            <Icon name="Play" size={15} /> Executar código
          </button>
        ) : null}
      </div>
    );
  }

  if (result.kind === 'iframe') {
    return (
      <div className={`run-iframe-output${compactClass}`}>
        <div className="preview-frame">
          <iframe
            key={runKey}
            title={`Resultado do código ${languageName}`}
            sandbox="allow-scripts"
            srcDoc={result.srcdoc}
          />
        </div>
        <div className="console-panel" aria-label="Saída do console">
          <div className="console-head">
            <span><Icon name="Terminal" size={13} /> Console</span>
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setLogs([])} disabled={!logs.length}>
              Limpar
            </button>
          </div>
          {logs.length ? (
            <ul className="console-lines">
              {logs.map((line, index) => (
                <li key={index} className={`console-line console-${line.level}`}>
                  <span className="console-mark" aria-hidden="true">
                    {line.level === 'error' ? '✕' : line.level === 'warn' ? '!' : '›'}
                  </span>
                  <span>{line.text}</span>
                </li>
              ))}
              <li ref={endRef} aria-hidden="true" />
            </ul>
          ) : (
            <p className="console-empty">
              A saída de <code className="inline-code">console.log()</code> e os erros de execução aparecem aqui.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (result.kind === 'markdown') {
    return (
      <div className={`run-text${compactClass}`}>
        <div className="run-meta">
          <span className="chip chip-success"><Icon name="Check" size={13} /> Prévia de Markdown</span>
          <span className="chip chip-muted"><Icon name="Info" size={13} /> simulação local</span>
        </div>
        <div className="markdown-preview" dangerouslySetInnerHTML={{ __html: result.html }} />
      </div>
    );
  }

  const succeeded = String(result.exitCode ?? '0') === '0';
  const hasErrors = Boolean(result.compiler || result.stderr || result.warnings);
  return (
    <div className={`run-text${compactClass}`}>
      <div className="run-meta">
        <span className={`chip ${succeeded ? 'chip-success' : 'chip-danger'}`}>
          <Icon name={succeeded ? 'Check' : 'CircleX'} size={13} />
          {succeeded ? 'Execução concluída' : `Saiu com código ${result.exitCode}`}
        </span>
        {result.durationMs ? (
          <span className="chip chip-muted"><Icon name="Timer" size={13} /> {formatSeconds(result.durationMs)}</span>
        ) : null}
        {result.remote ? (
          <span className="chip chip-muted"><Icon name="ExternalLink" size={13} /> Wandbox</span>
        ) : null}
        {result.simulated && result.kind === 'text' ? (
          <span className="chip chip-muted"><Icon name="Info" size={13} /> simulação local</span>
        ) : null}
      </div>

      {result.warnings ? (
        <div className="run-block run-block-warn">
          <div className="run-block-label"><Icon name="Info" size={14} /> Avisos do compilador</div>
          <pre>{result.warnings}</pre>
        </div>
      ) : null}

      {result.compiler ? (
        <div className="run-block run-block-error">
          <div className="run-block-label"><Icon name="CircleX" size={14} /> Erro de compilação</div>
          <pre>{result.compiler}</pre>
        </div>
      ) : null}

      {result.stderr ? (
        <div className="run-block run-block-error">
          <div className="run-block-label"><Icon name="CircleX" size={14} /> Erro na execução (stderr)</div>
          <pre>{result.stderr}</pre>
        </div>
      ) : null}

      {result.stdout ? (
        <div className="run-block">
          <div className="run-block-label"><Icon name="Terminal" size={14} /> Saída do programa</div>
          <pre>{result.stdout}</pre>
        </div>
      ) : !hasErrors ? (
        <p className="run-silent">
          {result.hint || (
            <>
              O programa terminou sem produzir saída. Use <code className="inline-code">print</code>,{' '}
              <code className="inline-code">console.log</code>, <code className="inline-code">System.out.println</code> ou equivalente
              para mostrar algo.
            </>
          )}
        </p>
      ) : null}

      {result.fallback && result.hint ? (
        <p className="run-silent run-fallback-note">
          <Icon name="Info" size={15} />
          <span>{result.hint}</span>
        </p>
      ) : null}
    </div>
  );
}
