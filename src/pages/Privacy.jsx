import { useCallback, useEffect, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import {
  loadTelemetry, saveTelemetry, mergeTelemetry, buildTelemetryExport, parseTelemetryImport, KEYS,
} from '../lib/storage.js';
import { TELEMETRY_EVENT } from '../lib/telemetry.js';
import { dateKey, formatDate } from '../lib/date.js';
import { Modal } from '../components/Modal.jsx';
import { Icon } from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';

const STORAGE_ROWS = [
  { key: KEYS.session, what: 'Nome, e-mail, foto (do Google ou escolhida no perfil) e identificador do perfil conectado (Google ou modo demonstração).', why: 'Manter você conectado neste navegador.', life: 'Até você sair da conta.' },
  { key: 'dd_progress_v1:<uid>', what: 'XP, aulas concluídas, respostas e acertos dos exercícios, rascunhos, missões, conquistas e estatísticas locais.', why: 'Registrar seu aprendizado e calcular níveis, missões e conquistas.', life: 'Até você apagar seus dados.' },
  { key: 'dd_telemetry_v1:<uid>', what: 'Registro local de eventos de uso (aulas, exercícios, playground, snippets, preferências).', why: 'Ajudar você a revisar sua própria atividade. Só é gravado com o seu consentimento.', life: 'Até você apagar ou desligar a telemetria.' },
  { key: KEYS.consent, what: 'Sua escolha sobre telemetria e a data/hora da decisão.', why: 'Respeitar e lembrar sua preferência.', life: 'Até você apagar seus dados.' },
  { key: KEYS.fontScale, what: 'Percentual de tamanho das letras escolhido.', why: 'Manter a acessibilidade visual entre visitas.', life: 'Até você apagar seus dados.' },
  { key: KEYS.theme, what: 'Preset de cores escolhido para o site.', why: 'Manter o tema visual entre visitas.', life: 'Até você apagar seus dados.' },
  { key: KEYS.fontStyle, what: 'Estilo de fonte escolhido para o site.', why: 'Manter a tipografia entre visitas.', life: 'Até você apagar seus dados.' },
  { key: KEYS.playground, what: 'Rascunhos de código do playground, por linguagem.', why: 'Não perder o que você estava testando.', life: 'Até você apagar seus dados.' },
];

const RIGHTS = [
  { icon: 'Eye', title: 'Confirmação e acesso', text: 'Tudo o que está guardado aparece nesta página e no seu painel; você pode inspecionar as chaves no DevTools do navegador.' },
  { icon: 'Download', title: 'Portabilidade', text: 'Exporte a telemetria local em JSON e importe em outro navegador ou perfil para continuar a análise.' },
  { icon: 'RefreshCw', title: 'Correção e atualização', text: 'Refaça exercícios, altere preferências de nome, tema, fonte e telemetria ou sobrescreva rascunhos a qualquer momento.' },
  { icon: 'Trash2', title: 'Eliminação', text: 'O botão “Apagar todos os dados locais” remove de uma vez login, progresso, telemetria, preferências e rascunhos deste navegador.' },
  { icon: 'Settings', title: 'Revogação do consentimento', text: 'Desligue a telemetria quando quiser; a gravação de novos eventos para imediatamente, sem afetar o uso das trilhas.' },
  { icon: 'ShieldCheck', title: 'Não discriminação', text: 'Recusar a telemetria não bloqueia nenhuma aula, exercício, conquista ou recurso do playground.' },
];

export function Privacy() {
  const { user, consent, chooseConsent, eraseEverything } = useLearn();
  const { notify } = useToast();
  const [events, setEvents] = useState(() => (user ? loadTelemetry(user.uid) : []));
  const [telemetryChoice, setTelemetryChoice] = useState(Boolean(consent?.telemetry));
  const [importStatus, setImportStatus] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const fileRef = useRef(null);

  const refresh = useCallback(() => {
    setEvents(user ? loadTelemetry(user.uid) : []);
  }, [user]);

  useEffect(() => {
    refresh();
    window.addEventListener(TELEMETRY_EVENT, refresh);
    return () => window.removeEventListener(TELEMETRY_EVENT, refresh);
  }, [refresh]);

  useEffect(() => {
    setTelemetryChoice(Boolean(consent?.telemetry));
  }, [consent]);

  const handleExport = () => {
    if (!user) return;
    const list = loadTelemetry(user.uid);
    const payload = buildTelemetryExport(user.uid, list);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dualdev-telemetria-${dateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`${list.length} evento(s) exportado(s) em JSON.`, 'ok');
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user) return;
    setImportStatus(null);
    if (file.size > 1024 * 1024) {
      setImportStatus({ tone: 'error', text: 'O arquivo passa de 1 MB. Exporte apenas a telemetria local.' });
      return;
    }
    try {
      const text = await file.text();
      const incoming = parseTelemetryImport(text);
      const merged = mergeTelemetry(loadTelemetry(user.uid), incoming);
      saveTelemetry(user.uid, merged.events);
      refresh();
      setImportStatus({
        tone: 'ok',
        text: `Importação concluída: ${merged.added} evento(s) adicionado(s) e ${merged.skipped} ignorado(s) por duplicidade ou por não serem eventos válidos.`,
      });
    } catch (error) {
      setImportStatus({ tone: 'error', text: error.message || 'Não foi possível importar o arquivo.' });
    }
  };

  const recent = [...events].slice(-12).reverse();
  const decided = Boolean(consent?.decidedAt);

  return (
    <div className="page-stack privacy-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Privacidade e LGPD</p>
          <h1>Seus dados ficam com você.</h1>
          <p className="page-lead">
            A DualDev Academy não tem backend: login, progresso, preferências, rascunhos e telemetria são gravados apenas no armazenamento
            local deste navegador. A única saída de dados é opcional e acontece quando você clica em <strong>Executar</strong> nas
            linguagens com execução remota (o código vai ao serviço público Wandbox). Esta página explica o que é guardado, por quê,
            por quanto tempo e como você controla tudo.
          </p>
        </div>
      </header>

      <div className="privacy-summary">
        <div className="panel privacy-fact"><Icon name="Fingerprint" size={20} /><div><strong>Sem conta obrigatória</strong><p>O modo demonstração cria um perfil local. O login Google é opcional e só é usado se você clicar.</p></div></div>
        <div className="panel privacy-fact"><Icon name="Database" size={20} /><div><strong>Armazenamento local</strong><p>Usamos <code className="inline-code">localStorage</code>, não cookies próprios. Nada é enviado para servidores nossos.</p></div></div>
        <div className="panel privacy-fact"><Icon name="Settings" size={20} /><div><strong>Você decide</strong><p>A telemetria fica desligada até você aceitar. Exporte, importe, desligue ou apague quando quiser.</p></div></div>
      </div>

      {!decided ? (
        <p className="privacy-callout" role="status">
          <Icon name="Cookie" size={18} />
          <span>Você ainda não registrou uma preferência de cookies/armazenamento local. Escolha em “Sua escolha de telemetria” ou no aviso no rodapé das páginas.</span>
        </p>
      ) : null}

      <section className="panel" aria-labelledby="storage-title">
        <div className="panel-head">
          <h2 id="storage-title">O que fica salvo neste navegador</h2>
          <span className="chip chip-muted">8 tipos de registro</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <caption className="sr-only">Chaves de armazenamento local, conteúdo, finalidade e prazo</caption>
            <thead>
              <tr><th scope="col">Chave</th><th scope="col">O que guarda</th><th scope="col">Para quê</th><th scope="col">Por quanto tempo</th></tr>
            </thead>
            <tbody>
              {STORAGE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th scope="row"><code className="inline-code">{row.key}</code></th>
                  <td>{row.what}</td>
                  <td>{row.why}</td>
                  <td>{row.life}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="privacy-notes">
          <h3>Serviços externos opcionais</h3>
          <ul className="plain-list">
            <li><strong>Wandbox (<code className="inline-code">wandbox.org</code>):</strong> usado somente quando você clica em <strong>Executar</strong> no playground ou nos exercícios de linguagens com execução remota (Python, Java, Node.js, PHP, C, C++, C#, SQL). Nesse momento, o código digitado é enviado ao serviço público de compilação para rodar e a saída volta para o seu navegador. A DualDev não grava esse código nem mantém servidor próprio; evite incluir dados pessoais, senhas ou segredos. Se o Wandbox não responder (rede, limite de requisições ou timeout), o app pode usar uma simulação local offline para Python, Java, Node.js, C, C++, C# e SQL — nesse caso nada é enviado. HTML, CSS, JavaScript, React, Git e Markdown executam localmente e não são enviados.</li>
            <li><strong>Google Identity Services:</strong> quando configurado e quando você abre a janela de login, o navegador carrega o script do Google para mostrar o botão “Entrar com Google”. O Google pode definir cookies próprios sujeitos à política dele. A DualDev decodifica a credencial no navegador para obter nome, e-mail, foto e identificador; não valida a assinatura em um servidor.</li>
            <li><strong>VLibras (gov.br):</strong> o widget de acessibilidade carrega o script oficial de <code className="inline-code">vlibras.gov.br</code> em todas as páginas do app.</li>
            <li><strong>YouTube:</strong> os vídeos das aulas são apenas links. Nenhum player ou cookie do YouTube é carregado até você clicar e abrir o link em outra aba.</li>
            <li><strong>Fontes:</strong> Fraunces, IBM Plex Sans e IBM Plex Mono são empacotadas junto com o app; nenhuma requisição é feita a serviços de fontes.</li>
          </ul>
        </div>
      </section>

      <section className="panel" aria-labelledby="telemetry-title">
        <div className="panel-head">
          <h2 id="telemetry-title">Sua escolha de telemetria</h2>
          <span className={`chip ${consent?.telemetry ? 'chip-success' : 'chip-muted'}`}>
            {consent?.telemetry ? 'Telemetria local ativa' : 'Somente o essencial'}
          </span>
        </div>

        <div className="pref-box">
          <label className="checkbox-row" htmlFor="telemetry-toggle">
            <input
              id="telemetry-toggle"
              type="checkbox"
              checked={telemetryChoice}
              onChange={(event) => setTelemetryChoice(event.target.checked)}
            />
            <span>
              <strong>Permitir telemetria local</strong>
              <small>
                Quando ligada, registro eventos como “aula concluída”, “exercício enviado (com acerto e erro)”, “playground executado”,
                “snippet copiado”, “login” e “preferência alterada”. Os eventos ficam somente neste navegador, associados ao seu perfil,
                e nunca são transmitidos. O limite é de 2.000 eventos, com descarte dos mais antigos.
              </small>
            </span>
          </label>
          <div className="pref-actions">
            <button type="button" className="btn btn-primary" onClick={() => chooseConsent(telemetryChoice)}>
              <Icon name="Save" size={16} /> Salvar preferência
            </button>
            {consent?.telemetry ? (
              <button type="button" className="btn btn-secondary" onClick={() => chooseConsent(false)}>
                Desligar agora
              </button>
            ) : null}
            <span className="pref-status">
              {consent
                ? `Última decisão: ${formatDate(consent.decidedAt)} — ${consent.telemetry ? 'telemetria permitida' : 'apenas o essencial'}.`
                : 'Nenhuma decisão registrada ainda.'}
            </span>
          </div>
        </div>

        <div className="telemetry-box">
          <div className="telemetry-head">
            <div>
              <h3>Telemetria local {user ? `de ${user.name}` : ''}</h3>
              <p>{user ? `${events.length} evento(s) guardado(s) neste navegador (máximo de 2.000).` : 'Entre para visualizar, exportar e importar a telemetria do seu perfil.'}</p>
            </div>
            <div className="telemetry-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport} disabled={!user}>
                <Icon name="Download" size={15} /> Exportar JSON
              </button>
              <input
                ref={fileRef}
                id="telemetry-import"
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={handleImportFile}
                disabled={!user}
              />
              <label htmlFor="telemetry-import" className={`btn btn-secondary btn-sm ${!user ? 'is-disabled' : ''}`} aria-disabled={!user}>
                <Icon name="Upload" size={15} /> Importar JSON
              </label>
            </div>
          </div>

          {importStatus ? (
            <p className={`import-status import-${importStatus.tone}`} role={importStatus.tone === 'error' ? 'alert' : 'status'}>
              <Icon name={importStatus.tone === 'error' ? 'CircleX' : 'CircleCheck'} size={16} /> {importStatus.text}
            </p>
          ) : null}

          {user ? (
            recent.length ? (
              <ul className="event-list" aria-label="Eventos de telemetria mais recentes">
                {recent.map((event) => (
                  <li key={event.id}>
                    <code className="event-type">{event.type}</code>
                    <span className="event-time">{formatDate(event.at)}</span>
                    <span className="event-detail">{event.detail ? JSON.stringify(event.detail) : '—'}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-text">Nenhum evento registrado. Se a telemetria estiver ativa, suas próximas ações aparecerão aqui.</p>
            )
          ) : (
            <p className="muted-text">A telemetria é separada por perfil. Entre na plataforma para ver e gerenciar os eventos deste dispositivo.</p>
          )}
          <p className="panel-foot">A importação aceita o arquivo exportado por este app ou um array de eventos com os campos <code className="inline-code">id</code>, <code className="inline-code">type</code> e <code className="inline-code">at</code>. Eventos duplicados e inválidos são ignorados.</p>
        </div>
      </section>

      <section className="panel" aria-labelledby="rights-title">
        <div className="panel-head">
          <h2 id="rights-title">Seus direitos como titular (LGPD)</h2>
          <span className="chip chip-muted">Lei nº 13.709/2018</span>
        </div>
        <p className="panel-intro">
          Como o tratamento acontece só no seu dispositivo, você exerce os direitos diretamente na interface. Se este app for oferecido por
          uma instituição, ela é a controladora dos dados que eventualmente tratar em seus próprios sistemas — esta página cobre apenas o
          que a DualDev Academy guarda no navegador.
        </p>
        <ul className="rights-grid">
          {RIGHTS.map((right) => (
            <li key={right.title} className="right-card">
              <span className="right-icon" aria-hidden="true"><Icon name={right.icon} size={19} /></span>
              <h3>{right.title}</h3>
              <p>{right.text}</p>
            </li>
          ))}
        </ul>
        <div className="danger-zone">
          <div>
            <h3>Apagar todos os dados locais</h3>
            <p>Remove login, progresso, telemetria, preferências de tema/fonte, consentimento e rascunhos do playground neste navegador. A ação é imediata e irreversível.</p>
          </div>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
            <Icon name="Trash2" size={16} /> Apagar todos os dados locais
          </button>
        </div>
      </section>

      <section className="panel" aria-labelledby="limits-title">
        <div className="panel-head">
          <h2 id="limits-title">Limites e transparência</h2>
        </div>
        <ul className="plain-list">
          <li><Icon name="Info" size={16} /> Não há cadastro, servidor ou banco de dados da DualDev: os dados não saem deste navegador, exceto se você mesmo exportar um arquivo.</li>
          <li><Icon name="Info" size={16} /> Ao limpar os dados de navegação, trocar de navegador ou usar outro dispositivo, o progresso local não é recuperado automaticamente. Exporte a telemetria se quiser guardar um registro.</li>
          <li><Icon name="Info" size={16} /> A validação do login Google é feita apenas no cliente (emissor, público, validade e e-mail verificado). Para um produto em produção com dados sensíveis, use um backend que valide o token no servidor.</li>
          <li><Icon name="Info" size={16} /> Este texto é uma explicação de transparência e não substitui orientação jurídica formal.</li>
        </ul>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Apagar todos os dados locais?"
        description="Esta ação remove imediatamente login, progresso, telemetria, preferências e rascunhos guardados neste navegador."
        size="sm"
        initialFocus="[data-danger-confirm]"
      >
        <div className="confirm-body">
          <p>Não é possível desfazer. Se quiser guardar a telemetria antes, feche esta janela e use “Exportar JSON”.</p>
          <div className="confirm-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmOpen(false)}>Cancelar</button>
            <button type="button" className="btn btn-danger" data-danger-confirm onClick={eraseEverything}>
              <Icon name="Trash2" size={16} /> Apagar tudo
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
