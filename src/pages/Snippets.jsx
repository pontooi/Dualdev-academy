import { useMemo, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { SNIPPETS } from '../data/snippets.js';
import { TRACKS, TRACK_BY_ID } from '../data/tracks/index.js';
import { Icon } from '../components/Icon.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';
import { copyText } from '../lib/clipboard.js';
import { useToast } from '../components/Toast.jsx';

function normalize(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function Snippets() {
  const { progress, recordSnippetCopy } = useLearn();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('todas');
  const [copiedId, setCopiedId] = useState(null);
  const copiedIds = progress.stats?.copiedSnippetIds ?? [];

  const filtered = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    return SNIPPETS.filter((snippet) => {
      if (trackFilter !== 'todas' && snippet.trackId !== trackFilter) return false;
      if (!terms.length) return true;
      const haystack = normalize([snippet.title, snippet.description, snippet.tags.join(' '), snippet.code, TRACK_BY_ID[snippet.trackId]?.name].join(' '));
      return terms.every((term) => haystack.includes(term));
    });
  }, [query, trackFilter]);

  const handleCopy = async (snippet) => {
    const ok = await copyText(snippet.code);
    if (!ok) {
      notify('O navegador bloqueou a cópia. Selecione o texto e use Ctrl+C.', 'warn');
      return;
    }
    setCopiedId(snippet.id);
    recordSnippetCopy(snippet.id);
    notify(`Snippet copiado: ${snippet.title}`, 'ok');
    window.setTimeout(() => setCopiedId((current) => (current === snippet.id ? null : current)), 2200);
  };

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <p className="eyebrow">Snippets</p>
          <h1>Trechos prontos para consultar e reaproveitar.</h1>
          <p className="page-lead">
            {SNIPPETS.length} soluções curtas para situações comuns, organizadas por trilha. Copie, adapte e entenda antes de colar no
            seu projeto.
          </p>
        </div>
      </header>

      <div className="panel snippet-toolbar" role="search">
        <div className="field-inline field-grow">
          <label htmlFor="snippet-search">Buscar</label>
          <div className="input-with-icon">
            <Icon name="Search" size={16} />
            <input
              id="snippet-search"
              type="search"
              placeholder="Ex.: fetch, flexbox, prepared statement…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
          </div>
        </div>
        <div className="field-inline">
          <label htmlFor="snippet-track">Trilha</label>
          <select id="snippet-track" value={trackFilter} onChange={(event) => setTrackFilter(event.target.value)}>
            <option value="todas">Todas as trilhas</option>
            {TRACKS.map((track) => (
              <option key={track.id} value={track.id}>{track.name}</option>
            ))}
          </select>
        </div>
        <span className="result-count" aria-live="polite">{filtered.length} de {SNIPPETS.length} snippets</span>
      </div>

      {filtered.length ? (
        <ul className="snippet-grid">
          {filtered.map((snippet) => {
            const track = TRACK_BY_ID[snippet.trackId];
            const copied = copiedId === snippet.id;
            return (
              <li key={snippet.id} className="panel snippet-card">
                <div className="snippet-head">
                  <span className={`monogram mono-${track.id}`} aria-hidden="true"><LanguageIcon id={track.id} /></span>
                  <div className="snippet-title-block">
                    <span className="kicker">{track.name}</span>
                    <h2>{snippet.title}</h2>
                  </div>
                  {copiedIds.includes(snippet.id) ? <span className="chip chip-success snippet-saved"><Icon name="Check" size={13} /> Copiado antes</span> : null}
                </div>
                <p className="snippet-desc">{snippet.description}</p>
                <ul className="tag-list" aria-label="Palavras-chave">
                  {snippet.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
                <div className="snippet-code-block">
                  <div className="snippet-code-head">
                    <span>{track.name} · {snippet.code.split('\n').length} linhas</span>
                    <button type="button" className={`btn btn-sm ${copied ? 'btn-success' : 'btn-dark-ghost'}`} onClick={() => handleCopy(snippet)}>
                      <Icon name={copied ? 'Check' : 'Copy'} size={15} /> {copied ? 'Copiado' : 'Copiar código'}
                    </button>
                  </div>
                  <pre className="snippet-code" tabIndex={0} aria-label={`Código do snippet: ${snippet.title}`}><code>{snippet.code}</code></pre>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="panel empty-state">
          <Icon name="Search" size={28} />
          <h2>Nenhum snippet encontrado</h2>
          <p>Tente outra palavra-chave ou remova o filtro de trilha.</p>
          <button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setTrackFilter('todas'); }}>Limpar busca</button>
        </div>
      )}
    </div>
  );
}
