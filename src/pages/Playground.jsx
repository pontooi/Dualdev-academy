import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { PLAYGROUND_LANGUAGES, PLAYGROUND_STARTERS, playgroundLanguage } from '../data/playground.js';
import { buildSrcdoc } from '../lib/runner.js';
import { runCode } from '../lib/executor.js';
import { loadPlaygroundDrafts, savePlaygroundDrafts } from '../lib/storage.js';
import { copyText } from '../lib/clipboard.js';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { Icon } from '../components/Icon.jsx';
import { RunOutput } from '../components/RunOutput.jsx';
import { useToast } from '../components/Toast.jsx';

const RUN_ICON = {
  live: 'MonitorPlay',
  local: 'Code2',
  remote: 'ExternalLink',
};

function resultTitle(info) {
  if (info.mode === 'live') return 'Resultado ao vivo';
  if (info.mode === 'remote') return 'Saída da execução';
  if (info.id === 'git') return 'Prévia e saída';
  return 'Resultado';
}

function footerNote(info) {
  if (info.mode === 'live') {
    return (
      <>
        A prévia atualiza sozinha após uma pausa na digitação. O botão <strong>Executar</strong> roda na hora e registra a
        atividade no seu progresso.
      </>
    );
  }
  if (info.mode === 'local') {
    return (
      <>
        {info.id === 'react'
          ? 'React é transpilado e renderizado localmente no navegador, sem enviar código para a internet.'
          : 'Simulação local: os comandos e a prévia de Markdown não saem do seu navegador.'}{' '}
        O botão <strong>Executar</strong> registra a atividade no seu progresso.
      </>
    );
  }
  return (
    <>
      Execução remota via <strong>Wandbox</strong>: ao clicar em Executar, o código é enviado para fora deste dispositivo. Se o
      serviço não responder, o app tenta uma simulação local offline quando disponível. Evite incluir dados pessoais ou segredos.
    </>
  );
}

function emptyCopy(info) {
  if (info.mode === 'remote') {
    return {
      title: `Executar ${info.name} de verdade`,
      text: 'Clique em Executar (ou no botão abaixo). A compilação e a execução acontecem no serviço público Wandbox e podem levar alguns segundos; se ele não responder, o app tenta uma simulação local offline.',
    };
  }
  if (info.id === 'react') {
    return {
      title: 'Renderizar componente React',
      text: 'Clique em Executar para transformar o JSX e montar o componente neste painel.',
    };
  }
  return {
    title: 'Ver prévia ou executar comandos',
    text: 'Clique em Executar para ver a prévia do Markdown ou simular os comandos Git.',
  };
}

export function Playground({ initialLang }) {
  const { recordPlaygroundRun, progress } = useLearn();
  const { notify } = useToast();

  const initialId = playgroundLanguage(initialLang).id;
  const [lang, setLang] = useState(initialId);
  const info = playgroundLanguage(lang);

  const [codeByLang, setCodeByLang] = useState(() => {
    const saved = loadPlaygroundDrafts();
    const map = {};
    for (const item of PLAYGROUND_LANGUAGES) {
      map[item.id] = typeof saved[item.id] === 'string' ? saved[item.id] : PLAYGROUND_STARTERS[item.id];
    }
    return map;
  });
  const code = codeByLang[lang];
  const [result, setResult] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState('');
  const [copied, setCopied] = useState(false);
  const codeRef = useRef(code);
  codeRef.current = code;
  const runningRef = useRef(false);
  runningRef.current = running;
  const runIdRef = useRef(0);

  // Persist drafts (debounced) in dd_playground_v1.
  useEffect(() => {
    const timer = window.setTimeout(() => savePlaygroundDrafts(codeByLang), 500);
    return () => window.clearTimeout(timer);
  }, [codeByLang]);

  // Live preview for HTML/CSS/JS without recording activity: rebuild 0.7 s after typing stops.
  useEffect(() => {
    if (info.mode !== 'live') return undefined;
    const timer = window.setTimeout(() => {
      if (runningRef.current) return;
      setRunError('');
      setResult({ kind: 'iframe', srcdoc: buildSrcdoc(lang, code), local: true, language: lang });
      setRunKey((key) => key + 1);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [lang, code, info.mode]);

  // Changing language cancels any in-flight execution and clears the previous output.
  useEffect(() => {
    runIdRef.current += 1;
    setResult(null);
    setRunError('');
    setRunning(false);
  }, [lang]);

  useEffect(() => () => {
    runIdRef.current += 1;
  }, []);

  const handleRun = useCallback(async () => {
    if (runningRef.current) return;
    const runId = ++runIdRef.current;
    setRunError('');

    if (info.mode === 'live') {
      setResult({ kind: 'iframe', srcdoc: buildSrcdoc(lang, codeRef.current), local: true, language: lang });
      setRunKey((key) => key + 1);
      recordPlaygroundRun(lang);
      return;
    }

    setRunning(true);
    try {
      const next = await runCode(lang, codeRef.current);
      if (runIdRef.current !== runId) return;
      setResult(next);
      setRunKey((key) => key + 1);
      recordPlaygroundRun(lang);
    } catch (error) {
      if (runIdRef.current !== runId) return;
      setRunError(error?.message || 'Falha inesperada ao executar o código. Tente novamente.');
    } finally {
      if (runIdRef.current === runId) setRunning(false);
    }
  }, [info.mode, lang, recordPlaygroundRun]);

  const handleReset = () => {
    runIdRef.current += 1;
    setCodeByLang((previous) => ({ ...previous, [lang]: PLAYGROUND_STARTERS[lang] }));
    setResult(null);
    setRunError('');
    setRunning(false);
  };

  const handleCopy = async () => {
    const ok = await copyText(code);
    if (ok) {
      setCopied(true);
      notify('Código copiado para a área de transferência.', 'ok');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      notify('Não foi possível copiar neste navegador.', 'warn');
    }
  };

  const draftCount = useMemo(
    () => PLAYGROUND_LANGUAGES.filter((item) => codeByLang[item.id] !== PLAYGROUND_STARTERS[item.id]).length,
    [codeByLang],
  );

  const empty = emptyCopy(info);

  return (
    <div className="page-stack playground-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Playground</p>
          <h1>Escreva, execute, experimente.</h1>
          <p className="page-lead">
            Todas as linguagens executam aqui. HTML, CSS, JavaScript e React rodam no seu navegador; Python, Java, Node.js, PHP,
            C, C++, C#, SQL e Git usam execução remota ou simulação local — o código só é enviado para fora do dispositivo quando
            você clica em <strong>Executar</strong>.
          </p>
        </div>
      </header>

      <div className="panel playground-toolbar">
        <div className="field-inline">
          <label htmlFor="playground-lang">Linguagem</label>
          <select id="playground-lang" value={lang} onChange={(event) => setLang(event.target.value)}>
            {PLAYGROUND_LANGUAGES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — {item.mode === 'remote' ? 'remoto' : 'local'}
              </option>
            ))}
          </select>
        </div>
        <span className={`runtime-chip is-${info.mode}`}>
          <Icon name={RUN_ICON[info.mode]} size={15} /> {info.runtime}
        </span>
        <div className="toolbar-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset} disabled={running}>
            <Icon name="RotateCcw" size={15} /> Restaurar exemplo
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy} disabled={running}>
            <Icon name={copied ? 'Check' : 'Copy'} size={15} /> {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleRun} disabled={running}>
            <Icon name={running ? 'RefreshCw' : 'Play'} size={15} className={running ? 'spin' : undefined} />
            {running ? 'Executando…' : 'Executar'}
          </button>
        </div>
      </div>

      <div className="playground-workspace has-preview">
        <section className="panel playground-editor-panel" aria-labelledby="pg-code-title">
          <div className="playground-panel-head">
            <h2 id="pg-code-title">Código</h2>
            <span className="kbd-hint">
              <kbd>Ctrl</kbd>+<kbd>Espaço</kbd> sugestões · <kbd>Tab</kbd> aceita
            </span>
          </div>
          <div className="playground-editor-box">
            <CodeEditor
              key={lang}
              value={code}
              onChange={(value) => setCodeByLang((previous) => ({ ...previous, [lang]: value }))}
              language={lang}
              ariaLabel={`Editor do playground — ${info.name}`}
              height="560px"
            />
          </div>
          <div className="playground-panel-foot">
            <span>
              <Icon name="Save" size={14} /> Rascunhos salvos neste navegador
              {draftCount ? ` (${draftCount} modificado${draftCount > 1 ? 's' : ''})` : ''}
            </span>
            <span>{progress.stats?.playgroundRuns ?? 0} execuções registradas</span>
          </div>
        </section>

        <section className="panel playground-preview-panel" aria-labelledby="pg-preview-title">
          <div className="playground-panel-head">
            <h2 id="pg-preview-title">{resultTitle(info)}</h2>
            {info.mode === 'live' ? (
              <span className="chip chip-success"><span className="live-dot" aria-hidden="true" /> prévia isolada</span>
            ) : info.mode === 'remote' ? (
              <span className="chip chip-muted"><Icon name="ExternalLink" size={13} /> execução remota</span>
            ) : info.id === 'react' ? (
              <span className="chip chip-muted"><Icon name="MonitorPlay" size={13} /> React local</span>
            ) : (
              <span className="chip chip-muted"><Icon name="Info" size={13} /> simulação local</span>
            )}
          </div>
          <RunOutput
            result={result}
            running={running}
            error={runError}
            runKey={runKey}
            languageName={info.name}
            emptyTitle={empty.title}
            emptyText={empty.text}
            runningHint={
              info.mode === 'remote'
                ? 'Enviando o código ao Wandbox e executando. Em Java, C e C++ pode levar até 25 segundos.'
                : 'Transformando o JSX e montando o componente…'
            }
            canRun
            onRun={handleRun}
          />
          <p className="playground-panel-foot playground-run-note">{footerNote(info)}</p>
        </section>
      </div>
    </div>
  );
}
