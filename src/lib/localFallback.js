// Fallback local (offline) para quando o serviço remoto (Wandbox) não responde.
// Os simuladores foram adaptados do repositório pontooi/teste13 e rodam no
// navegador, sem enviar código para a internet. Cobrem o essencial das
// linguagens e são usados apenas como reserva — o resultado é sempre sinalizado
// como "simulação local" na interface.

function prepareNodeForSimulator(source) {
  let code = String(source ?? '');
  code = code.replace(
    /import\s+([\w$]+)\s*,\s*\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"];?/g,
    (_, def, named, mod) => `const ${def} = require(${JSON.stringify(mod)});\nconst {${named.replace(/\s+as\s+/g, ': ')}} = require(${JSON.stringify(mod)});`,
  );
  code = code.replace(
    /import\s+\*\s+as\s+([\w$]+)\s+from\s+['"]([^'"]+)['"];?/g,
    (_, ns, mod) => `const ${ns} = require(${JSON.stringify(mod)});`,
  );
  code = code.replace(
    /import\s*\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"];?/g,
    (_, named, mod) => `const {${named.replace(/\s+as\s+/g, ': ')}} = require(${JSON.stringify(mod)});`,
  );
  code = code.replace(
    /import\s+([\w$]+)\s+from\s+['"]([^'"]+)['"];?/g,
    (_, name, mod) => `const ${name} = require(${JSON.stringify(mod)});`,
  );
  code = code.replace(/import\s+['"]([^'"]+)['"];?/g, (_, mod) => `require(${JSON.stringify(mod)});`);
  return code;
}

const LOADERS = {
  python: () => import('./localRunners/pythonRunner.ts').then((module) => module.runPythonCode),
  java: () => import('./localRunners/javaRunner.ts').then((module) => module.runJavaCode),
  node: () => import('./localRunners/nodeRunner.ts').then((module) => module.runNodeCode),
  c: () => import('./localRunners/cRunner.ts').then((module) => module.runCCode),
  cpp: () => import('./localRunners/cppRunner.ts').then((module) => module.runCppCode),
  csharp: () => import('./localRunners/csharpRunner.ts').then((module) => module.runCSharpCode),
  sql: () => import('./localRunners/sqlRunner.ts').then((module) => module.runSqlCode),
};

export function hasLocalFallback(language) {
  return Boolean(LOADERS[language]);
}

export async function runLocalFallback(language, code) {
  const loader = LOADERS[language];
  if (!loader) return null;
  const run = await loader();
  const startedAt = performance.now();
  const output = await run(language === 'node' ? prepareNodeForSimulator(code) : code);
  const stdout = String(output?.stdout ?? '').replace(/^\uFEFF+/, '');
  const stderr = String(output?.stderr || output?.error || '')
    .replace(/^\uFEFF+/, '')
    .trim();
  const durationMs = Math.round(output?.executionTimeMs ?? performance.now() - startedAt);
  return {
    kind: 'text',
    stdout,
    stderr,
    compiler: '',
    warnings: '',
    exitCode: stderr ? '1' : '0',
    local: true,
    simulated: true,
    fallback: true,
    durationMs,
    hint: 'A execução remota não respondeu, então o resultado veio da simulação local (offline) do app. Ela cobre o essencial e pode não reproduzir todos os recursos da linguagem.',
  };
}
