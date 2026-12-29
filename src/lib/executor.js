import { buildSrcdoc, RUNNER_HARNESS, escapeCloseScript } from './runner.js';

// Execução de código: remota (Wandbox) para linguagens compiladas/interpretadas,
// local (simulação) para Git e Markdown, e transformações para cada runtime.

export const REMOTE_LANGUAGES = ['python', 'java', 'node', 'php', 'c', 'cpp', 'csharp', 'sql'];

const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
const WANDBOX_TIMEOUT_MS = 45000;

const COMPILERS = {
  python: 'cpython-3.12.16',
  java: 'openjdk-jdk-22+36',
  node: 'nodejs-20.17.0',
  php: 'php-8.3.12',
  c: 'gcc-13.2.0-c',
  cpp: 'gcc-13.2.0',
  csharp: 'mono-6.12.0.199',
  sql: 'sqlite-3.46.1',
};

export function isRemoteLanguage(language) {
  return REMOTE_LANGUAGES.includes(language);
}

/* -------------------------------------------------------------------------- */
/* Transformações por linguagem                                               */
/* -------------------------------------------------------------------------- */

function prepareJava(source) {
  let code = String(source ?? '');
  // O Wandbox salva o arquivo como prog.java; removemos `public` dos tipos de
  // topo para que `public class Main` continue compilando.
  code = code.replace(/\bpublic\s+(?=(?:final\s+|abstract\s+|sealed\s+|non-sealed\s+)*class\b)/g, '');
  const hasMain = /\bstatic\s+void\s+main\s*\(/.test(code);
  if (!hasMain) {
    code += `\n\nclass Main {\n    public static void main(String[] args) {\n        System.out.println("Código compilado com sucesso.");\n    }\n}\n`;
    return code;
  }
  if (!/\bclass\s+Main\b/.test(code)) {
    const firstClass = code.match(/\bclass\s+(\w+)/);
    if (firstClass) {
      code += `\n\nclass Main {\n    public static void main(String[] args) throws Exception {\n        ${firstClass[1]}.main(args);\n    }\n}\n`;
    }
  }
  return code;
}

function prepareC(source) {
  let code = String(source ?? '');
  if (!/\bint\s+main\s*\(/.test(code)) {
    code += '\n#include <stdio.h>\nint main(void) {\n    puts("Código compilado com sucesso.");\n    return 0;\n}\n';
  }
  return code;
}

function prepareCpp(source) {
  let code = String(source ?? '');
  if (!/\bint\s+main\s*\(/.test(code)) {
    code += '\n#include <cstdio>\nint main() {\n    std::puts("Código compilado com sucesso.");\n    return 0;\n}\n';
  }
  return code;
}

function countBraces(line) {
  const clean = line
    .replace(/\/\/.*$/, '')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''");
  let depth = 0;
  for (const ch of clean) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
  }
  return depth;
}

function isCsharpMemberStart(line) {
  const text = line.trim();
  if (!text) return false;
  if (/^(?:if|for|foreach|while|switch|catch|using|lock|fixed|do|else|try|return|var|await|throw)\b/.test(text)) return false;
  return /^(?:\[[^\]]*\]\s*)*(?:(?:public|private|protected|internal|static|virtual|override|async|sealed|abstract|new|extern|unsafe|partial)\s+)*(?:[\w<>\[\],.?]+\s+)+[A-Za-z_]\w*\s*(?:<[^>]*>)?\s*\(/.test(text);
}

function splitCsharpTopLevel(code) {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const usings = [];
  const body = [];
  let leading = true;
  for (const line of lines) {
    if (leading && /^\s*using\s+[\w.]+\s*;\s*$/.test(line)) {
      usings.push(line.trim());
      continue;
    }
    if (leading && !line.trim()) {
      body.push('');
      continue;
    }
    leading = false;
    body.push(line);
  }

  const memberBlocks = [];
  const statementLines = [];
  let buffer = [];
  let mode = null;
  let depth = 0;

  const flush = () => {
    const text = buffer.join('\n').trim();
    if (text) {
      const target = mode === 'member' ? memberBlocks : statementLines;
      target.push(text);
    }
    buffer = [];
    mode = null;
    depth = 0;
  };

  for (const line of body) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (mode === 'member') buffer.push(line);
      else if (mode === 'statement') statementLines.push('');
      continue;
    }
    if (depth === 0) {
      const nextMode = isCsharpMemberStart(line) ? 'member' : 'statement';
      if (mode && mode !== nextMode) flush();
      mode = nextMode;
    }
    if (mode === 'member') {
      buffer.push(line);
      depth += countBraces(line);
      if (depth <= 0 && /[;}]\s*$/.test(trimmed)) flush();
    } else {
      statementLines.push(line);
    }
  }
  if (mode === 'member') flush();

  return {
    usings,
    members: memberBlocks.join('\n\n'),
    statements: statementLines.join('\n').trim(),
  };
}

function prepareCsharp(source) {
  const code = String(source ?? '');
  const hasClass = /\b(?:class|struct|interface|record)\s+\w+/.test(code);
  const hasMain = /\bstatic\s+(?:async\s+)?(?:void|int|Task(?:<int>)?)\s+Main\s*\(/.test(code);

  if (hasClass) {
    if (hasMain) {
      // Garante acentos corretos no Mono.
      return code.replace(
        /(\bstatic\s+(?:async\s+)?(?:void|int|Task(?:<int>)?)\s+Main\s*\([^)]*\)\s*\{)/,
        '$1\n        System.Console.OutputEncoding = System.Text.Encoding.UTF8;',
      );
    }
    return `${code}\n\nclass __DdEntry {\n    static void Main() {\n        System.Console.OutputEncoding = System.Text.Encoding.UTF8;\n        System.Console.WriteLine("Codigo compilado com sucesso.");\n    }\n}\n`;
  }

  const { usings, members, statements } = splitCsharpTopLevel(code);
  const usingLines = usings.length ? usings.join('\n') : 'using System;';
  const indentedMembers = members
    .split('\n')
    .map((line) => (line.trim() ? `    ${line}` : line))
    .join('\n');
  const indentedStatements = statements
    ? statements
        .split('\n')
        .map((line) => (line.trim() ? `        ${line}` : line))
        .join('\n')
    : '        System.Console.WriteLine("Codigo compilado com sucesso.");';

  return `${usingLines}\n\nclass __DdProgram {\n${indentedMembers ? `${indentedMembers}\n\n` : ''}    static void Main() {\n        System.Console.OutputEncoding = System.Text.Encoding.UTF8;\n${indentedStatements}\n    }\n}\n`;
}

const NODE_PRELUDE = `
const __ddNativeRequire = require;
const __ddApps = [];
function __ddMatch(routePath, url) {
  const r = String(routePath).split('/').filter(Boolean);
  const u = String(url).split('?')[0].split('/').filter(Boolean);
  if (r.length !== u.length) return null;
  const params = {};
  for (let i = 0; i < r.length; i++) {
    if (r[i].charAt(0) === ':') params[r[i].slice(1)] = decodeURIComponent(u[i]);
    else if (r[i] !== u[i]) return null;
  }
  return params;
}
function __ddRunRoutes(app) {
  const routes = app.__routes || [];
  if (!routes.length || app.__ddRan) return;
  app.__ddRan = true;
  let pending = Promise.resolve();
  routes.forEach(function (route) {
    const call = {
      method: route.method,
      url: route.path.indexOf(':') >= 0 ? route.path.replace(/:[^/]+/g, '1') : route.path,
      body: route.method === 'POST' ? { nome: 'Caneca' } : {},
    };
    const params = __ddMatch(route.path, call.url);
    if (!params) return;
    pending = pending.then(function () {
      return new Promise(function (resolve) {
        let statusCode = 200;
        let finished = false;
        const req = { method: call.method, url: call.url, path: call.url, params: params, query: {}, body: call.body, headers: {} };
        const finish = function (line) {
          if (finished) return;
          finished = true;
          console.log(line);
          resolve();
        };
        const res = {
          statusCode: 200,
          status: function (code) { statusCode = code; res.statusCode = code; return res; },
          json: function (body) { finish(call.method + ' ' + call.url + ' -> ' + statusCode + ' ' + JSON.stringify(body)); },
          send: function (body) { finish(call.method + ' ' + call.url + ' -> ' + statusCode + ' ' + (typeof body === 'string' ? body : JSON.stringify(body))); },
          end: function () { finish(call.method + ' ' + call.url + ' -> ' + statusCode); },
          setHeader: function () { return res; },
          type: function () { return res; },
        };
        try {
          const out = route.handler(req, res);
          if (out && typeof out.then === 'function') {
            out.catch(function (error) { finish('Erro na rota: ' + (error && error.message ? error.message : error)); });
          }
          setTimeout(function () { finish(call.method + ' ' + call.url + ' -> sem resposta'); }, 250);
        } catch (error) {
          finish('Erro na rota: ' + (error && error.message ? error.message : error));
        }
      });
    });
  });
  return pending;
}
function __ddMakeExpress() {
  const routes = [];
  const app = function () {};
  app.__routes = routes;
  app.__ddRan = false;
  app.use = function () { return app; };
  ['get', 'post', 'put', 'patch', 'delete'].forEach(function (method) {
    app[method] = function (path, handler) {
      routes.push({ method: method.toUpperCase(), path: path, handler: handler });
      return app;
    };
  });
  app.listen = function (port, cb) {
    if (typeof cb === 'function') cb();
    __ddRunRoutes(app);
    return { close: function () {} };
  };
  __ddApps.push(app);
  return app;
}
__ddMakeExpress.json = function () { return function (req, res, next) { if (typeof next === 'function') next(); }; };
const __ddNativeFetch = typeof fetch === 'function' ? fetch.bind(globalThis) : null;
globalThis.fetch = async function (url, options) {
  const target = String(url && url.url ? url.url : url);
  if (/^https?:\\/\\//i.test(target)) {
    const found = target.match(/(\\d+)(?:[/?#]|$)/);
    const id = found ? Number(found[1]) : 1;
    const payload = { id: id, nome: 'Ana', email: 'ana@exemplo.com' };
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async function () { return payload; },
      text: async function () { return JSON.stringify(payload); },
    };
  }
  return __ddNativeFetch(url, options);
};
function __ddRequire(name) {
  if (name === 'express') return __ddMakeExpress;
  return __ddNativeRequire(name);
}
`;

function transformNodeImports(source) {
  let code = String(source ?? '');
  // import default + named: import x, { y } from "mod"
  code = code.replace(
    /import\s+([\w$]+)\s*,\s*\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"];?/g,
    (_, def, named, mod) => `const ${def} = __ddRequire(${JSON.stringify(mod)});\nconst {${named.replace(/\s+as\s+/g, ': ')}} = __ddRequire(${JSON.stringify(mod)});`,
  );
  // import * as ns from "mod"
  code = code.replace(
    /import\s+\*\s+as\s+([\w$]+)\s+from\s+['"]([^'"]+)['"];?/g,
    (_, ns, mod) => `const ${ns} = __ddRequire(${JSON.stringify(mod)});`,
  );
  // import { a, b as c } from "mod"
  code = code.replace(
    /import\s*\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"];?/g,
    (_, named, mod) => `const {${named.replace(/\s+as\s+/g, ': ')}} = __ddRequire(${JSON.stringify(mod)});`,
  );
  // import x from "mod"
  code = code.replace(
    /import\s+([\w$]+)\s+from\s+['"]([^'"]+)['"];?/g,
    (_, name, mod) => `const ${name} = __ddRequire(${JSON.stringify(mod)});`,
  );
  // import "mod"
  code = code.replace(/import\s+['"]([^'"]+)['"];?/g, (_, mod) => `__ddRequire(${JSON.stringify(mod)});`);
  // export declarations
  code = code.replace(/^\s*export\s+default\s+/gm, 'module.exports.default = ');
  code = code.replace(/^\s*export\s+(?=(?:async\s+)?function|const|let|var|class)/gm, '');
  return code;
}

function prepareNode(source) {
  let code = transformNodeImports(source);
  // Rotas de exercício que usam `app` ou `buscarUsuario` sem declarar.
  if (/\bapp\s*\./.test(code) && !/\b(?:const|let|var)\s+app\b/.test(code) && !/__ddRequire\(['"]express['"]\)/.test(code)) {
    code = `const express = __ddRequire("express");\nconst app = express();\napp.use(express.json());\n${code}`;
  }
  if (/\bbuscarUsuario\s*\(/.test(code) && !/\b(?:async\s+)?function\s+buscarUsuario\b/.test(code) && !/\b(?:const|let|var)\s+buscarUsuario\b/.test(code)) {
    code = `async function buscarUsuario(id) { return { id: id, nome: "Ana" }; }\n${code}`;
  }
  return `${NODE_PRELUDE}
${code}
;
setTimeout(function () {
  __ddApps.forEach(function (app) { __ddRunRoutes(app); });
}, 0);
setTimeout(function () { process.exit(0); }, 1800).unref();
`;
}

const SQL_SCHEMA = `CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT, email TEXT, cidade TEXT, ativo INTEGER DEFAULT 1);
INSERT INTO clientes (id, nome, email, cidade, ativo) VALUES
  (1, 'Ana Souza', 'ana@exemplo.com', 'Recife', 1),
  (2, 'Bruno Lima', 'bruno@exemplo.com', 'Natal', 1),
  (3, 'Carla Dias', 'carla@exemplo.com', 'Recife', 0),
  (4, 'Diego Alves', 'diego@exemplo.com', 'Olinda', 1),
  (5, 'Elisa Rocha', 'elisa@exemplo.com', 'Recife', 1);
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL, criado_em TEXT, FOREIGN KEY (cliente_id) REFERENCES clientes (id));
INSERT INTO pedidos (id, cliente_id, total, criado_em) VALUES
  (1, 1, 120.50, '2026-01-10'),
  (2, 1, 89.90, '2026-02-02'),
  (3, 2, 45.00, '2026-01-22'),
  (4, 4, 210.00, '2026-03-01'),
  (5, 1, 32.50, '2026-03-15'),
  (6, 2, 15.00, '2026-03-20');
CREATE TABLE produtos (id INTEGER PRIMARY KEY, nome TEXT, categoria TEXT, preco REAL, estoque INTEGER);
INSERT INTO produtos (id, nome, categoria, preco, estoque) VALUES
  (1, 'Caneca', 'casa', 29.90, 10),
  (2, 'Prato', 'casa', 19.90, 15),
  (3, 'Copo', 'casa', 12.50, 20),
  (4, 'Toalha', 'casa', 39.90, 8),
  (5, 'Jogo de cama', 'casa', 149.90, 5),
  (6, 'Travesseiro', 'casa', 59.90, 12),
  (7, 'Caderno', 'papelaria', 24.90, 30),
  (8, 'Caneta', 'papelaria', 4.50, 100),
  (9, 'Lápis', 'papelaria', 2.00, 80),
  (10, 'Borracha', 'papelaria', 3.50, 60),
  (11, 'Mochila', 'papelaria', 159.90, 7),
  (12, 'Agenda', 'papelaria', 49.90, 14),
  (13, 'Estojo', 'papelaria', 29.90, 9),
  (14, 'Dom Casmurro', 'livros', 34.90, 6),
  (15, 'O Cortiço', 'livros', 27.90, 4);
CREATE TABLE funcionarios (id INTEGER PRIMARY KEY, nome TEXT, departamento TEXT, salario REAL);
INSERT INTO funcionarios (id, nome, departamento, salario) VALUES
  (1, 'Ana', 'TI', 7200.00),
  (2, 'Bruno', 'TI', 8100.00),
  (3, 'Carla', 'RH', 4300.00),
  (4, 'Diego', 'RH', 3900.00),
  (5, 'Elisa', 'Financeiro', 6500.00),
  (6, 'Fábio', 'Financeiro', 5900.00);
`;

function prepareSql(source) {
  const code = String(source ?? '');
  if (/create\s+table/i.test(code)) return code;
  return `${SQL_SCHEMA}\n${code}`;
}

const PHP_PDO_PRELUDE = `<?php
if (!isset($pdo)) {
    $pdo = new PDO('sqlite::memory:');
    $pdo->exec("CREATE TABLE alunos (nome TEXT, email TEXT)");
    $pdo->exec("INSERT INTO alunos (nome, email) VALUES ('Ana', 'ana@exemplo.com')");
}
?>
`;

function preparePhp(source) {
  let code = String(source ?? '');
  if (!/<\?php/i.test(code)) code = `<?php\n${code}`;
  if (/\$pdo\b/.test(code) && !/\$pdo\s*=/.test(code)) {
    code = `${PHP_PDO_PRELUDE}${code}`;
  }
  return code;
}

export function prepareCode(language, source) {
  switch (language) {
    case 'java':
      return prepareJava(source);
    case 'c':
      return prepareC(source);
    case 'cpp':
      return prepareCpp(source);
    case 'csharp':
      return prepareCsharp(source);
    case 'node':
      return prepareNode(source);
    case 'sql':
      return prepareSql(source);
    case 'php':
      return preparePhp(source);
    default:
      return String(source ?? '');
  }
}

/* -------------------------------------------------------------------------- */
/* Wandbox                                                                     */
/* -------------------------------------------------------------------------- */

let queue = Promise.resolve();
let lastCallAt = 0;
const MIN_INTERVAL_MS = 1500;

function enqueue(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function callWandbox(language, rawCode) {
  const gap = lastCallAt + MIN_INTERVAL_MS - Date.now();
  if (gap > 0) await wait(gap);
  lastCallAt = Date.now();
  const payload = { compiler: COMPILERS[language], code: prepareCode(language, rawCode) };
  if (language === 'java') {
    payload['runtime-option-raw'] = '-Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8';
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), WANDBOX_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(WANDBOX_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('O serviço de execução demorou demais para responder. Tente novamente em instantes.');
    }
    throw new Error('Não foi possível conectar ao serviço de execução. Verifique sua conexão com a internet.');
  } finally {
    window.clearTimeout(timer);
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (response.status === 429 || /too many requests/i.test(text)) {
    throw new Error('O serviço público de execução está com muitas requisições agora. Aguarde alguns segundos e tente novamente.');
  }
  if (!response.ok || !data) {
    throw new Error(`O serviço de execução respondeu com erro (HTTP ${response.status}). Tente novamente.`);
  }

  const clean = (value) => String(value ?? '').replace(/^\uFEFF+/, '').trim();
  const compilerParts = [clean(data.compiler_error), clean(data.compiler_message)];
  const compilerText = [...new Set(compilerParts.filter(Boolean))].join('\n');
  const stderr = clean(data.program_error);
  const stdout = String(data.program_output ?? '').replace(/^\uFEFF+/, '');
  const exitCode = String(data.status ?? '0');
  const compilerFailed =
    Boolean(compilerText) &&
    (/\berror\b/i.test(compilerText) || (exitCode !== '0' && !stderr && !stdout.trim()));
  return {
    kind: 'text',
    stdout,
    stderr,
    compiler: compilerFailed ? compilerText : '',
    warnings: compilerFailed ? '' : compilerText,
    exitCode,
    signal: data.signal || '',
    remote: true,
  };
}

export async function executeRemote(language, code) {
  const startedAt = performance.now();
  const response = await enqueue(() => callWandbox(language, code));
  return { ...response, durationMs: Math.round(performance.now() - startedAt) };
}

/* -------------------------------------------------------------------------- */
/* Git e Markdown (simulação local)                                            */
/* -------------------------------------------------------------------------- */

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineMarkdown(text) {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return out;
}

export function renderMarkdown(source) {
  const cleaned = String(source ?? '').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  if (!cleaned.trim()) {
    return '<p class="markdown-empty">Nada para pré-visualizar ainda. Escreva o Markdown acima e clique em Executar.</p>';
  }
  const lines = cleaned.split('\n');
  const html = [];
  let inCode = false;
  let inList = false;
  let paragraph = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    html.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw;
    if (/^\s*```/.test(line)) {
      flushParagraph();
      closeList();
      if (!inCode) html.push('<pre><code>');
      else html.push('</code></pre>');
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      html.push(`${escapeHtml(line)}\n`);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }
    const check = line.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
    if (check) {
      flushParagraph();
      if (!inList) {
        html.push('<ul class="md-checklist">');
        inList = true;
      }
      html.push(`<li><input type="checkbox" disabled ${check[1].toLowerCase() === 'x' ? 'checked' : ''}> ${inlineMarkdown(check[2])}</li>`);
      continue;
    }
    const bullet = line.match(/^\s*[-*+]\s+(.*)$/);
    if (bullet) {
      flushParagraph();
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${inlineMarkdown(bullet[1])}</li>`);
      continue;
    }
    const quote = line.match(/^\s*>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      closeList();
      html.push(`<blockquote>${inlineMarkdown(quote[1])}</blockquote>`);
      continue;
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      flushParagraph();
      closeList();
      html.push('<hr>');
      continue;
    }
    paragraph.push(line.trim());
    closeList();
  }
  flushParagraph();
  closeList();
  if (inCode) html.push('</code></pre>');
  return html.join('\n');
}

export function simulateGit(source) {
  const src = String(source ?? '');
  const commands = src
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  const hasGit = commands.some((line) => /^git(\s|$)/.test(line));
  const trimmedSource = src.trim();
  const looksLikeMarkdown =
    /^<!--/.test(trimmedSource) ||
    /```/.test(src) ||
    /^#{2,6}\s/m.test(src) ||
    /^\s*[-*]\s+\[[ xX]\]\s/m.test(src) ||
    /^\s*>\s/m.test(src) ||
    (/^#\s+\S/m.test(src) && /\n\s*\n\S/.test(src));

  if (looksLikeMarkdown) {
    return {
      kind: 'markdown',
      html: renderMarkdown(src),
      local: true,
      simulated: true,
      language: 'git',
    };
  }

  if (!hasGit) {
    return {
      kind: 'text',
      stdout: '',
      stderr: '',
      compiler: '',
      exitCode: '0',
      simulated: true,
      local: true,
      language: 'git',
      hint: 'Nenhum comando Git encontrado. Escreva comandos como git init, git status, git add ., git commit -m "mensagem" ou git push origin main — ou escreva um texto em Markdown para ver a prévia.',
    };
  }

  let branch = 'main';
  let staged = 0;
  let commitCount = 0;
  const log = [];
  const output = [];

  for (const line of commands) {
    if (!/^git(\s|$)/.test(line)) {
      output.push(`$ ${line}\nbash: ${line.split(/\s+/)[0]}: comando não encontrado (simulação)`);
      continue;
    }
    output.push(`$ ${line}`);
    const match = line.match(/^git\s+(\S+)(?:\s+(.*))?$/);
    const cmd = match?.[1] ?? '';
    const rest = (match?.[2] ?? '').trim();
    switch (cmd) {
      case 'init':
        output.push('Repositório Git vazio criado em ./projeto/.git/');
        break;
      case 'status':
        output.push(
          `On branch ${branch}\n` +
            (commitCount ? `Your branch is up to date with 'origin/${branch}'.\n` : 'No commits yet\n') +
            (staged ? `\nChanges to be committed:\n\tmodified:   README.md\n\tnew file:   index.html\n` : '\nChanges not staged for commit:\n\tmodified:   README.md\n'),
        );
        break;
      case 'add':
        staged += 1;
        break;
      case 'commit': {
        const msgMatch = rest.match(/-m\s+["']([^"']+)["']/);
        const message = msgMatch ? msgMatch[1] : 'commit sem mensagem';
        commitCount += 1;
        const hash = (Math.abs([...message].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) | 0, 7)) % 0xfffffff)
          .toString(16)
          .padStart(7, '0');
        const files = Math.max(1, staged);
        log.unshift(`${hash} ${message}`);
        staged = 0;
        output.push(`[${branch} ${hash}] ${message}\n ${files} file${files > 1 ? 's' : ''} changed, ${files} insertion${files > 1 ? 's' : ''}(+)`);
        break;
      }
      case 'switch':
      case 'checkout': {
        const created = rest.match(/(?:-c|-b)\s+(\S+)/);
        if (created) {
          branch = created[1];
          output.push(`Switched to a new branch '${branch}'`);
        } else {
          const target = rest.split(/\s+/)[0];
          if (target) branch = target;
          output.push(`Switched to branch '${branch}'`);
        }
        break;
      }
      case 'push': {
        const parts = rest.replace(/(?:-u|--set-upstream)\s+/, '').split(/\s+/).filter(Boolean);
        const remote = parts[0] || 'origin';
        const target = parts[1] || branch;
        output.push(
          (/-u|--set-upstream/.test(rest) ? `branch '${target}' set up to track '${remote}/${target}'.\n` : '') +
            `To github.com:usuario/projeto.git\n * [new branch]      ${target} -> ${target}`,
        );
        break;
      }
      case 'log':
        output.push(log.length ? log.join('\n') : `fatal: your current branch '${branch}' does not have any commits yet`);
        break;
      case 'branch':
        output.push(`* ${branch}\n  main`);
        break;
      case 'clone':
        output.push("Cloning into 'projeto'...\ndone.");
        break;
      default:
        output.push(`git: '${cmd}' não foi simulado neste playground.`);
    }
  }

  return {
    kind: 'text',
    stdout: output.join('\n'),
    stderr: '',
    compiler: '',
    exitCode: '0',
    simulated: true,
    local: true,
    language: 'git',
  };
}


/* -------------------------------------------------------------------------- */
/* React local (sucrase + React empacotado no próprio app)                     */
/* -------------------------------------------------------------------------- */

const REACT_PREVIEW_STYLE = `
* { box-sizing: border-box; }
body { margin: 0; background: #ffffff; }
#__dd_root { min-height: 100vh; padding: 24px; font-family: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif; color: #0d0d0f; line-height: 1.55; }
#__dd_root h1, #__dd_root h2, #__dd_root h3 { line-height: 1.15; letter-spacing: -0.02em; }
#__dd_root button { font: inherit; font-weight: 500; padding: 8px 14px; color: #ffffff; background: #0d0d0f; border: 1px solid #0d0d0f; border-radius: 8px; cursor: pointer; transition: background-color .15s ease, border-color .15s ease; }
#__dd_root button:hover { background: #c81e1e; border-color: #c81e1e; }
#__dd_root input, #__dd_root select { font: inherit; padding: 7px 10px; color: #0d0d0f; background: #ffffff; border: 1px solid #c4c4cc; border-radius: 8px; }
#__dd_root input:focus-visible { outline: 2px solid #c81e1e; outline-offset: 1px; }
#__dd_root ul { padding-left: 20px; }
.dd-react-empty { color: #5f5f68; font-size: 0.92rem; }
.dd-react-error { margin: 0; padding: 12px 14px; color: #991b1b; background: #fdecec; border: 1px solid #f3c4c4; border-radius: 10px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.82rem; white-space: pre-wrap; overflow-wrap: anywhere; }
`;

function detectComponents(source) {
  const names = [];
  const patterns = [
    /^(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Z]\w*)\s*\(/gm,
    /^(?:export\s+)?(?:const|let|var)\s+([A-Z]\w*)\s*=/gm,
    /^(?:export\s+)?(?:default\s+)?class\s+([A-Z]\w*)\b/gm,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      if (!names.includes(match[1])) names.push(match[1]);
    }
  }
  return names;
}

function detectComponentProps(source, name) {
  const signature = source.match(new RegExp(`function\\s+${name}\\s*\\(\\s*\\{([^}]*)\\}`));
  if (!signature) return {};
  const props = {};
  if (/\bprodutos\b/.test(signature[1])) props.produtos = ['Caneca', 'Caderno', 'Caneta'];
  if (/\bitens\b/.test(signature[1]) && !/\bprodutos\b/.test(signature[1])) props.itens = ['Primeiro', 'Segundo', 'Terceiro'];
  if (/\bnome\b/.test(signature[1])) props.nome = 'Ana';
  return props;
}

export async function buildReactSrcdoc(source) {
  const raw = String(source ?? '');
  let transform;
  let vendor;
  try {
    const [sucraseModule, vendorModule] = await Promise.all([
      import('sucrase'),
      import('./vendor/react-vendor.js?raw'),
    ]);
    transform = sucraseModule.transform;
    vendor = vendorModule.default;
  } catch {
    throw new Error('Não foi possível carregar o runtime local do React. Recarregue a página e tente novamente.');
  }

  let compiled;
  try {
    compiled = transform(raw, {
      transforms: ['jsx', 'imports'],
      production: true,
      jsxRuntime: 'classic',
    }).code;
  } catch (error) {
    throw new Error(`Erro ao transformar JSX: ${error?.message ?? error}`);
  }

  const names = detectComponents(raw);
  const propMap = {};
  for (const name of names) propMap[name] = detectComponentProps(raw, name);

  const expose = names.map((name) => `typeof ${name} !== 'undefined' ? ${name} : null`).join(', ');
  const userScript = `
var React = __ddRequire('react');
var module = { exports: {} };
var exports = module.exports;
try {
  var run = new Function('require', 'module', 'exports', ${JSON.stringify(`${compiled}\n;module.exports.__names = [${expose}];`)});
  run(__ddRequire, module, exports);
} catch (error) {
  console.error(error && error.stack ? error.stack : String(error));
  module.exports = module.exports || {};
  module.exports.__failed = error;
}
(function () {
  if (module.exports.__failed) return;
  var container = document.getElementById('__dd_root');
  var exported = module.exports || {};
  var names = exported.__names || [];
  var Component = exported.default || names[0] || null;
  var stateless = typeof exported === 'function' ? exported : null;
  if (stateless) Component = stateless;

  if (!Component) {
    container.innerHTML = '<p class="dd-react-empty">Nenhum componente React foi encontrado. Crie ou exporte um componente (por exemplo, <code>function Ola() { return &lt;h1&gt;Olá&lt;/h1&gt;; }</code>) e clique em Executar.</p>';
    return;
  }

  var propMap = ${JSON.stringify(propMap)};
  var componentName = '';
  if (typeof Component === 'function' && Component.name) componentName = Component.name;
  else if (exported.default && exported.default.name) componentName = exported.default.name;
  var props = propMap[componentName] || {};
  var R = window.React;

  class DDErrorBoundary extends R.Component {
    constructor(props) { super(props); this.state = { error: null }; }
    static getDerivedStateFromError(error) { return { error: error }; }
    componentDidCatch(error) { console.error('Erro ao renderizar: ' + (error && error.message ? error.message : String(error))); }
    render() {
      if (this.state.error) {
        return R.createElement('pre', { className: 'dd-react-error' }, 'Erro ao renderizar: ' + (this.state.error.message || String(this.state.error)));
      }
      return this.props.children;
    }
  }

  try {
    window.ReactDOMClient.createRoot(container).render(
      R.createElement(DDErrorBoundary, null, R.createElement(Component, props)),
    );
  } catch (error) {
    console.error('Erro ao montar o componente: ' + (error && error.message ? error.message : String(error)));
  }
})();
`;

  const boot = `<script>${escapeCloseScript(vendor)}</script>
<script>${escapeCloseScript(RUNNER_HARNESS)}</script>
<script>
function __ddRequire(name) {
  if (name === 'react') return window.React;
  if (name === 'react-dom') return window.ReactDOM;
  if (name === 'react-dom/client') return window.ReactDOMClient;
  if (name === 'react/jsx-runtime' || name === 'react/jsx-dev-runtime') return window.ReactJsxRuntime;
  throw new Error('Este playground não possui o módulo "' + name + '" instalado. Use apenas react e react-dom.');
}
</script>
<script>${escapeCloseScript(userScript)}</script>`;

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${REACT_PREVIEW_STYLE}</style></head><body><div id="__dd_root"></div>${boot}</body></html>`;
}

/* -------------------------------------------------------------------------- */
/* Ponto de entrada unificado                                                  */
/* -------------------------------------------------------------------------- */

const IFRAME_LANGUAGES = ['html', 'css', 'javascript'];

export async function runCode(language, code) {
  if (IFRAME_LANGUAGES.includes(language)) {
    return { kind: 'iframe', srcdoc: buildSrcdoc(language, code), local: true, language };
  }
  if (language === 'react') {
    return { kind: 'iframe', srcdoc: await buildReactSrcdoc(code), local: true, language };
  }
  if (language === 'git') {
    return simulateGit(code);
  }
  if (isRemoteLanguage(language)) {
    try {
      return await executeRemote(language, code);
    } catch (remoteError) {
      // Se o serviço público falhar (rede, 429, timeout), tenta a simulação
      // local offline para que a execução continue funcionando.
      try {
        const { runLocalFallback } = await import('./localFallback.js');
        const fallback = await runLocalFallback(language, code);
        if (fallback) return fallback;
      } catch {
        // Se a simulação também falhar, mostra o erro original do serviço.
      }
      throw remoteError;
    }
  }
  throw new Error('Linguagem sem executor configurado.');
}
