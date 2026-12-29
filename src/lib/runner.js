// Builds the srcdoc for the playground iframe. The iframe runs with allow-scripts
// but WITHOUT allow-same-origin, so user code cannot read the app's storage or DOM.

export const RUNNABLE = ['html', 'css', 'javascript'];

export const RUN_MESSAGE = 'dualdev:run';

export const RUNNER_HARNESS = `
(function () {
  var send = function (level, parts) {
    try {
      parent.postMessage({ source: 'dualdev-runner', level: level, text: parts.map(function (p) {
        if (p === null) return 'null';
        if (p === undefined) return 'undefined';
        if (typeof p === 'object') { try { return JSON.stringify(p); } catch (e) { return String(p); } }
        return String(p);
      }).join(' ') }, '*');
    } catch (e) {}
  };
  var original = console.log;
  console.log = function () { send('log', Array.prototype.slice.call(arguments)); original.apply(console, arguments); };
  console.warn = function () { send('warn', Array.prototype.slice.call(arguments)); };
  console.error = function () { send('error', Array.prototype.slice.call(arguments)); };
  window.addEventListener('error', function (event) {
    send('error', [(event.message || 'Erro') + (event.lineno ? ' (linha ' + event.lineno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function (event) {
    send('error', ['Promise rejeitada: ' + (event.reason && event.reason.message ? event.reason.message : event.reason)]);
  });
  parent.postMessage({ source: 'dualdev-runner', level: 'ready' }, '*');
})();
`;

export const escapeCloseScript = (text) => String(text).replace(/<\/script/gi, '<\\/script');

const CSS_SAMPLE = `<main class="pagina">
  <h1>Prévia do seu CSS</h1>
  <p class="texto">Este é um parágrafo de exemplo com <a href="#">um link</a>, <strong>texto forte</strong> e <code>código</code>.</p>
  <div class="galeria">
    <div class="item">Item 1</div>
    <div class="item">Item 2</div>
    <div class="item">Item 3</div>
  </div>
  <div class="cartao">
    <h2>Cartão</h2>
    <p>Use as classes .pagina, .texto, .galeria, .item, .cartao, .menu e .botao para testar suas regras.</p>
    <button class="botao">Botão de exemplo</button>
    <nav class="menu"><a href="#">Início</a><a href="#">Aulas</a><a href="#">Perfil</a></nav>
  </div>
  <ul class="lista">
    <li>Primeiro item</li>
    <li>Segundo item</li>
  </ul>
</main>`;

const CSS_BASE = `body { font-family: "IBM Plex Sans", system-ui, sans-serif; margin: 0; padding: 24px; color: #0d0d0f; background: #ffffff; line-height: 1.5; }
.galeria { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; }
.item { padding: 12px 16px; border: 1px dashed #c4c4cc; border-radius: 8px; }
.cartao { border: 1px solid #e4e4e7; border-radius: 12px; padding: 16px; margin: 16px 0; }
.menu { display: flex; gap: 16px; margin-top: 12px; }
.botao { padding: 8px 14px; border: 1px solid #c81e1e; border-radius: 8px; background: #fff; color: #991b1b; }`;

export function buildStylePreview(css) {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${escapeCloseScript(CSS_BASE)}</style><style>${escapeCloseScript(css)}</style></head><body>${CSS_SAMPLE}</body></html>`;
}

export function buildHtmlPreview(html) {
  // Console capture is prepended so <script> tags inside the user's HTML can report output.
  const safeHtml = String(html ?? '');
  const injected = `<script>${escapeCloseScript(RUNNER_HARNESS)}</script>`;
  if (/<head[^>]*>/i.test(safeHtml)) return safeHtml.replace(/<head[^>]*>/i, (match) => `${match}${injected}`);
  if (/<html[^>]*>/i.test(safeHtml)) return safeHtml.replace(/<html[^>]*>/i, (match) => `${match}<head>${injected}</head>`);
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">${injected}<style>${escapeCloseScript(CSS_BASE)}</style></head><body>${safeHtml}</body></html>`;
}

/** HTML preview for JavaScript: the console capture harness runs before user code. */
export function buildJsPreviewSafe(js) {
  const code = String(js ?? '');
  const boot = `<script>${escapeCloseScript(RUNNER_HARNESS)}</script>`;
  const tail = `<div id="__dd_root"></div>
<div id="saida" aria-hidden="true"></div>
<style>
body { margin: 0; }
#__dd_root { font-family: "IBM Plex Sans", system-ui, sans-serif; padding: 24px; color: #0d0d0f; background: #ffffff; min-height: 100vh; box-sizing: border-box; line-height: 1.5; }
#__dd_root button { font: inherit; padding: 8px 14px; border: 1px solid #0d0d0f; border-radius: 8px; background: #0d0d0f; color: #ffffff; cursor: pointer; }
#__dd_root button:hover { background: #c81e1e; border-color: #c81e1e; }
#__dd_root input, #__dd_root select { font: inherit; padding: 6px 10px; border: 1px solid #c4c4cc; border-radius: 8px; }
#__dd_root ul { padding-left: 20px; }
</style>
<script>
${escapeCloseScript(code)}
</script>`;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">${boot}</head><body>${tail}</body></html>`;
}

export function buildSrcdoc(language, code) {
  if (language === 'html') return buildHtmlPreview(code);
  if (language === 'css') return buildStylePreview(code);
  if (language === 'javascript') return buildJsPreviewSafe(code);
  return '';
}
