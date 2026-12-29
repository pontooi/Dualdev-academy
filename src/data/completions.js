import { snippet } from '@codemirror/autocomplete';

// Autocomplete vocabulary, grouped by the editor language id used in CodeEditor.
// `snip` entries use CodeMirror snippet syntax where ${} is the final cursor field.

const kw = (label, detail = 'palavra-chave') => ({ label, type: 'keyword', detail });
const fn = (label, detail = 'função') => ({ label, type: 'function', detail });
const prop = (label, detail = 'propriedade') => ({ label, type: 'property', detail });
const cls = (label, detail = 'classe/tipo') => ({ label, type: 'class', detail });
const snip = (label, detail, template) => ({
  label,
  type: 'snippet',
  detail: detail ?? 'trecho',
  apply: (view, completion, from, to) => snippet(template)(view, completion, from, to),
});

const JS_COMMON = [
  kw('const'), kw('let'), kw('function'), kw('return'), kw('if'), kw('else'), kw('for'), kw('while'), kw('switch'), kw('case'), kw('break'), kw('class'), kw('import'), kw('export'), kw('await'), kw('async'), kw('try'), kw('catch'), kw('finally'), kw('new'), kw('typeof'), kw('true'), kw('false'), kw('null'), kw('undefined'),
  fn('console.log', 'imprime no console'), fn('JSON.stringify'), fn('JSON.parse'), fn('setTimeout'), fn('setInterval'), fn('fetch'),
  prop('length'), prop('map', 'array'), prop('filter'), prop('reduce'), prop('forEach'), prop('push'), prop('includes'), prop('join'), prop('sort'), prop('find'), prop('some'), prop('every'), prop('then'), prop('catch', 'Promise'),
  snip('log', 'console.log', 'console.log(${});'),
  snip('for', 'laço for', 'for (let i = 0; i < ${array}.length; i++) {\n\t${}\n}'),
  snip('forof', 'for...of', 'for (const ${item} of ${items}) {\n\t${}\n}'),
  snip('func', 'função', 'function ${nome}(${params}) {\n\t${}\n}'),
  snip('arrow', 'arrow function', 'const ${nome} = (${params}) => {\n\t${}\n};'),
  snip('map', 'map', '${array}.map((${item}) => ${item})'),
  snip('filter', 'filter', '${array}.filter((${item}) => ${condition})'),
  snip('try', 'try/catch', 'try {\n\t${}\n} catch (erro) {\n\tconsole.error(erro);\n}'),
  snip('fetch', 'fetch + json', 'const resposta = await fetch("${url}");\nif (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);\nconst dados = await resposta.json();'),
];

const JS_DOM = [
  prop('document'), prop('window'), prop('querySelector'), prop('querySelectorAll'), prop('addEventListener'), prop('textContent'), prop('innerHTML'), prop('classList'), prop('dataset'), prop('preventDefault'),
  snip('qs', 'querySelector', 'document.querySelector("${seletor}")'),
  snip('listen', 'addEventListener', '${elemento}.addEventListener("${click}", (evento) => {\n\t${}\n});'),
];

const NODE = [
  prop('process'), prop('process.env'), prop('__dirname'), prop('Buffer'), fn('require'), kw('module'),
  fn('express', 'import express'), fn('readFile', 'node:fs/promises'), fn('writeFile', 'node:fs/promises'), fn('join', 'node:path'),
  prop('req.params'), prop('req.query'), prop('req.body'), prop('res.json'), prop('res.status'), prop('res.send'), fn('app.get'), fn('app.post'), fn('app.use'), fn('app.listen'),
  snip('route-get', 'rota GET', 'app.get("/${rota}", (req, res) => {\n\tres.json(${dados});\n});'),
  snip('route-post', 'rota POST', 'app.post("/${rota}", (req, res) => {\n\tconst ${dados} = req.body;\n\tres.status(201).json(${dados});\n});'),
  snip('listen', 'app.listen', 'app.listen(${3000}, () => {\n\tconsole.log("API no ar");\n});'),
  snip('asyncfn', 'async function', 'async function ${nome}(${params}) {\n\tconst resposta = await fetch(${url});\n\treturn resposta.json();\n}'),
  snip('trycatch', 'try/catch', 'try {\n\t${}\n} catch (erro) {\n\tconsole.error(erro.message);\n}'),
];

const REACT = [
  fn('useState', 'hook'), fn('useEffect', 'hook'), fn('useRef'), fn('useMemo'), fn('useCallback'), fn('useContext'), fn('useReducer'),
  prop('className'), prop('onClick'), prop('onChange'), prop('onSubmit'), prop('value'), prop('defaultValue'), prop('checked'), prop('disabled'), prop('placeholder'), prop('htmlFor'), prop('key'), prop('children'), prop('type'), prop('id'),
  kw('import'), kw('export'), kw('default'), kw('return'), kw('const'), kw('let'), kw('function'), kw('async'), kw('await'), kw('if'), kw('else'),
  snip('useState', 'useState', 'const [${valor}, set${Valor}] = useState(${inicial});'),
  snip('useEffect', 'useEffect', 'useEffect(() => {\n\t${}\n\treturn () => {\n\t\t// limpeza\n\t};\n}, []);'),
  snip('componente', 'componente', 'export default function ${Componente}(${props}) {\n\treturn (\n\t\t<div className="${classe}">\n\t\t\t${}\n\t\t</div>\n\t);\n}'),
  snip('handler', 'handler', 'function handle${Evento}(evento) {\n\tevento.preventDefault();\n\t${}\n}'),
  snip('map', 'lista com key', '{${itens}.map((${item}) => (\n\t<li key={${item}.id}>{${item}.${campo}}</li>\n))}'),
  snip('input-controlado', 'input controlado', '<input\n\tvalue={${valor}}\n\tonChange={(evento) => set${Valor}(evento.target.value)}\n/>'),
  snip('fetch-effect', 'buscar dados no efeito', 'useEffect(() => {\n\tlet ignorar = false;\n\tfetch(${url})\n\t\t.then((res) => res.json())\n\t\t.then((dados) => {\n\t\t\tif (!ignorar) set${Dados}(dados);\n\t\t});\n\treturn () => {\n\t\tignorar = true;\n\t};\n}, []);'),
];

const PYTHON = [
  kw('def'), kw('return'), kw('if'), kw('elif'), kw('else'), kw('for'), kw('while'), kw('in'), kw('import'), kw('from'), kw('as'), kw('class'), kw('try'), kw('except'), kw('finally'), kw('with'), kw('lambda'), kw('True'), kw('False'), kw('None'), kw('and'), kw('or'), kw('not'), kw('break'), kw('continue'), kw('pass'), kw('async'), kw('await'),
  fn('print'), fn('len'), fn('range'), fn('input'), fn('int'), fn('float'), fn('str'), fn('list'), fn('dict'), fn('set'), fn('sum'), fn('sorted'), fn('enumerate'), fn('zip'), fn('isinstance'), fn('type'), fn('open'), fn('abs'), fn('max'), fn('min'), fn('round'),
  prop('append'), prop('extend'), prop('remove'), prop('pop'), prop('items'), prop('keys'), prop('values'), prop('get'), prop('split'), prop('join'), prop('strip'), prop('lower'), prop('upper'), prop('replace'), prop('format'),
  snip('def', 'função', 'def ${nome}(${params}):\n\t${}\n'),
  snip('main', 'bloco main', 'if __name__ == "__main__":\n\tmain()'),
  snip('for', 'for', 'for ${item} in ${sequencia}:\n\t${}'),
  snip('forrange', 'for com range', 'for i in range(${0}, ${10}):\n\t${}'),
  snip('compreensao', 'list comprehension', '[${expressao} for ${item} in ${sequencia}]'),
  snip('fstring', 'f-string', 'f"${texto} {${variavel}}"'),
  snip('try', 'try/except', 'try:\n\t${}\nexcept ${Exception} as erro:\n\tprint(erro)'),
  snip('with', 'abrir arquivo', 'with open("${arquivo}", "r", encoding="utf-8") as arquivo:\n\t${}'),
  snip('dictget', 'dict.get', '${dicionario}.get("${chave}", ${padrao})'),
];

const JAVA = [
  kw('public'), kw('private'), kw('protected'), kw('class'), kw('interface'), kw('extends'), kw('implements'), kw('static'), kw('final'), kw('void'), kw('return'), kw('new'), kw('this'), kw('if'), kw('else'), kw('for'), kw('while'), kw('switch'), kw('case'), kw('break'), kw('try'), kw('catch'), kw('finally'), kw('throw'), kw('throws'), kw('import'), kw('package'), kw('null'), kw('true'), kw('false'), kw('int'), kw('double'), kw('boolean'), kw('String'), kw('override'),
  cls('String'), cls('ArrayList'), cls('HashMap'), cls('List'), cls('Integer'), cls('NumberFormatException'), cls('IOException'), cls('System'),
  fn('System.out.println', 'imprime'), fn('System.out.print'), fn('Integer.parseInt'), fn('String.valueOf'), fn('String.format'), fn('Math.max'), fn('Math.min'), fn('Objects.requireNonNull'),
  prop('length()'), prop('equals'), prop('substring'), prop('toUpperCase'), prop('toLowerCase'), prop('charAt'), prop('contains'), prop('isEmpty'), prop('size()'), prop('add'), prop('get'), prop('put'), prop('keySet'),
  snip('sout', 'System.out.println', 'System.out.println(${});'),
  snip('main', 'método main', 'public static void main(String[] args) {\n\t${}\n}'),
  snip('classe', 'classe', 'public class ${Nome} {\n\tprivate ${Tipo} ${campo};\n\n\tpublic ${Nome}(${Tipo} ${campo}) {\n\t\tthis.${campo} = ${campo};\n\t}\n}'),
  snip('getset', 'getter', 'public ${Tipo} get${Campo}() {\n\treturn this.${campo};\n}'),
  snip('foreach', 'for-each', 'for (${Tipo} ${item} : ${colecao}) {\n\t${}\n}'),
  snip('for', 'for', 'for (int i = 0; i < ${limite}; i++) {\n\t${}\n}'),
  snip('trycatch', 'try/catch', 'try {\n\t${}\n} catch (${Exception} erro) {\n\tSystem.out.println(erro.getMessage());\n}'),
  snip('override', 'override', '@Override\npublic ${Tipo} ${metodo}(${params}) {\n\t${}\n}'),
];

const SQL = [
  kw('SELECT'), kw('FROM'), kw('WHERE'), kw('AND'), kw('OR'), kw('NOT'), kw('ORDER BY'), kw('GROUP BY'), kw('HAVING'), kw('LIMIT'), kw('JOIN'), kw('INNER JOIN'), kw('LEFT JOIN'), kw('ON'), kw('AS'), kw('INSERT INTO'), kw('VALUES'), kw('UPDATE'), kw('SET'), kw('DELETE FROM'), kw('DISTINCT'), kw('IN'), kw('IS NULL'), kw('IS NOT NULL'), kw('LIKE'), kw('BETWEEN'), kw('DESC'), kw('ASC'), kw('UNION'), kw('CASE'), kw('WHEN'), kw('THEN'), kw('ELSE'), kw('END'), kw('WITH'),
  fn('COUNT', 'agregação'), fn('SUM'), fn('AVG'), fn('MIN'), fn('MAX'), fn('COALESCE'), fn('ROUND'), fn('NOW'), fn('DATE'), fn('ROW_NUMBER', 'window function'), fn('RANK'),
  snip('select', 'consulta', 'SELECT ${colunas}\nFROM ${tabela}\nWHERE ${condicao}\nORDER BY ${coluna};'),
  snip('select-join', 'SELECT com JOIN', 'SELECT ${c.colunas}\nFROM ${tabela_a} AS a\nINNER JOIN ${tabela_b} AS b ON b.${fk} = a.id\nWHERE ${condicao};'),
  snip('group', 'GROUP BY + HAVING', 'SELECT ${coluna}, COUNT(*) AS total\nFROM ${tabela}\nGROUP BY ${coluna}\nHAVING COUNT(*) > ${1}\nORDER BY total DESC;'),
  snip('insert', 'INSERT', 'INSERT INTO ${tabela} (${colunas})\nVALUES (${valores});'),
  snip('update', 'UPDATE', 'UPDATE ${tabela}\nSET ${coluna} = ${valor}\nWHERE id = ${id};'),
  snip('create', 'CREATE TABLE', 'CREATE TABLE ${tabela} (\n\tid INTEGER PRIMARY KEY,\n\t${coluna} VARCHAR(255) NOT NULL,\n\tcriado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);'),
];

const HTML_TAGS = ['html', 'head', 'body', 'title', 'meta', 'link', 'header', 'nav', 'main', 'section', 'article', 'aside', 'footer', 'h1', 'h2', 'h3', 'p', 'a', 'img', 'ul', 'ol', 'li', 'div', 'span', 'strong', 'em', 'form', 'label', 'input', 'button', 'select', 'option', 'textarea', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption', 'script', 'style', 'br', 'hr', 'video', 'audio'];
const HTML = [
  ...HTML_TAGS.map((tag) => ({ label: tag, type: 'keyword', detail: 'tag HTML', apply: `<${tag}>` })),
  ...['class', 'id', 'href', 'src', 'alt', 'for', 'name', 'value', 'type', 'placeholder', 'required', 'target', 'rel', 'lang', 'charset', 'viewport', 'content', 'aria-label', 'role', 'loading'].map((a) => ({ label: a, type: 'property', detail: 'atributo' })),
  snip('html5', 'documento HTML5', '<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n\t<meta charset="UTF-8">\n\t<meta name="viewport" content="width=device-width, initial-scale=1.0">\n\t<title>${Título}</title>\n</head>\n<body>\n\t${}\n</body>\n</html>'),
  snip('link', 'link', '<a href="${url}">${texto}</a>'),
  snip('link-externo', 'link externo seguro', '<a href="${url}" target="_blank" rel="noopener noreferrer">${texto}</a>'),
  snip('img', 'imagem', '<img src="${caminho}" alt="${descrição}">'),
  snip('form', 'formulário', '<form method="post">\n\t<label for="${campo}">${Rótulo}</label>\n\t<input id="${campo}" name="${campo}" type="${text}" required>\n\t<button type="submit">${Enviar}</button>\n</form>'),
  snip('ul', 'lista', '<ul>\n\t<li>${item}</li>\n</ul>'),
  snip('section', 'seção semântica', '<section aria-labelledby="${id}">\n\t<h2 id="${id}">${Título}</h2>\n\t<p>${texto}</p>\n</section>'),
];

const CSS_PROPS = ['display', 'position', 'top', 'right', 'bottom', 'left', 'width', 'max-width', 'min-width', 'height', 'margin', 'padding', 'gap', 'border', 'border-radius', 'background', 'background-color', 'color', 'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-align', 'box-sizing', 'overflow', 'z-index', 'flex', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-content', 'grid-template-columns', 'grid-template-rows', 'place-items', 'outline', 'outline-offset', 'opacity', 'transition', 'transform', 'cursor', 'box-shadow', 'aspect-ratio', 'object-fit', 'white-space', 'text-decoration'];
const CSS_VALUES = ['flex', 'grid', 'block', 'inline-block', 'none', 'relative', 'absolute', 'fixed', 'sticky', 'column', 'row', 'wrap', 'center', 'space-between', 'space-around', 'space-evenly', 'flex-start', 'flex-end', 'stretch', 'auto', '100%', '1rem', 'border-box', 'pointer', 'solid', 'hidden', 'important', 'inherit'];
const CSS = [
  ...CSS_PROPS.map((p) => ({ label: p, type: 'property', detail: 'propriedade CSS' })),
  ...CSS_VALUES.map((v) => ({ label: v, type: 'constant', detail: 'valor' })),
  kw('@media', 'media query'), kw(':root', 'raiz'), kw(':hover'), kw(':focus-visible'), kw('::before'), kw('::after'), prop('var'), fn('calc'), fn('clamp'), fn('min'), fn('max'), fn('rgb'), fn('rgba'), fn('hsl'), fn('linear-gradient'),
  snip('flex', 'centralizar com flex', 'display: flex;\njustify-content: center;\nalign-items: center;'),
  snip('grid', 'grade responsiva', 'display: grid;\ngrid-template-columns: repeat(auto-fit, minmax(${240px}, 1fr));\ngap: ${1rem};'),
  snip('media', 'media query', '@media (max-width: ${768px}) {\n\t${seletor} {\n\t\t${}\n\t}\n}'),
  snip('var', 'custom property', ':root {\n\t--${cor-acento}: ${#1f4fd1};\n}\n\n${seletor} {\n\tcolor: var(--${cor-acento});\n}'),
  snip('foco', 'foco visível', '&:focus-visible {\n\toutline: 2px solid var(--cor-acento);\n\toutline-offset: 3px;\n}'),
];

const PHP = [
  kw('<?php'), kw('function'), kw('return'), kw('if'), kw('elseif'), kw('else'), kw('foreach'), kw('as'), kw('for'), kw('while'), kw('switch'), kw('case'), kw('break'), kw('echo'), kw('require'), kw('require_once'), kw('include'), kw('class'), kw('new'), kw('public'), kw('private'), kw('static'), kw('try'), kw('catch'), kw('true'), kw('false'), kw('null'), kw('array'), kw('match'), kw('fn'),
  fn('htmlspecialchars', 'escapa HTML'), fn('trim'), fn('count'), fn('number_format'), fn('filter_var'), fn('in_array'), fn('array_map'), fn('array_filter'), fn('implode'), fn('strlen'), fn('str_replace'), fn('var_dump'), fn('json_encode'), fn('json_decode'),
  prop('$_POST'), prop('$_GET'), prop('$_SESSION'), prop('$_SERVER'), prop('$_COOKIE'), prop('$_FILES'), prop('->prepare'), prop('->execute'), prop('->fetch'), prop('->fetchAll'), prop('->setAttribute'),
  cls('PDO'), cls('PDOException'), prop('ENT_QUOTES'), prop('ERRMODE_EXCEPTION'), prop('FETCH_ASSOC'), prop('FILTER_VALIDATE_EMAIL'),
  snip('php', 'bloco PHP', '<?php\n${}\n'),
  snip('echo', 'echo com escape', 'echo htmlspecialchars($${variavel}, ENT_QUOTES, "UTF-8");'),
  snip('post', 'ler POST com padrão', '$${nome} = $$_POST["${campo}"] ?? "${padrao}";'),
  snip('foreach', 'foreach', 'foreach ($${lista} as $${item}) {\n\t${}\n}'),
  snip('pdo', 'conexão PDO', '$$pdo = new PDO("mysql:host=localhost;dbname=${banco};charset=utf8mb4", "${usuario}", "${senha}", [\n\tPDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,\n]);'),
  snip('prepare', 'prepared statement', '$$stmt = $$pdo->prepare("SELECT ${colunas} FROM ${tabela} WHERE ${coluna} = :valor");\n$$stmt->execute([":valor" => $$valor]);\n$$${linhas} = $$stmt->fetchAll(PDO::FETCH_ASSOC);'),
  snip('func', 'função', 'function ${nome}($${param}) {\n\t${}\n}'),
];

const C_LIKE = [
  kw('int'), kw('double'), kw('float'), kw('char'), kw('void'), kw('return'), kw('if'), kw('else'), kw('for'), kw('while'), kw('do'), kw('switch'), kw('case'), kw('break'), kw('continue'), kw('struct'), kw('typedef'), kw('const'), kw('static'), kw('sizeof'), kw('include'),
];
const C = [
  ...C_LIKE,
  cls('size_t'), cls('FILE'), prop('NULL'), prop('EOF'), prop('true'), prop('false'),
  fn('printf'), fn('scanf'), fn('puts'), fn('malloc'), fn('calloc'), fn('free'), fn('strlen'), fn('strcmp'), fn('strcpy'), fn('fopen'), fn('fclose'),
  prop('main'), snip('include', '#include <stdio.h>', '#include <stdio.h>\n'),
  snip('main', 'int main(void)', 'int main(void) {\n\t${}\n\treturn 0;\n}'),
  snip('printf', 'printf', 'printf("${formato}\\\\n", ${valor});'),
  snip('scanf', 'scanf', 'if (scanf("${%d}", &${variavel}) != 1) {\n\treturn 1;\n}'),
  snip('for', 'for', 'for (int i = 0; i < ${limite}; i++) {\n\t${}\n}'),
  snip('struct', 'struct', 'typedef struct {\n\t${int} ${campo};\n} ${Nome};'),
  snip('malloc', 'malloc + free', '${Tipo} *p = malloc(sizeof(${Tipo}) * ${n});\nif (p == NULL) return 1;\n${}\nfree(p);'),
];

const CPP = [
  ...C_LIKE, kw('class'), kw('public'), kw('private'), kw('protected'), kw('virtual'), kw('override'), kw('namespace'), kw('using'), kw('new'), kw('delete'), kw('try'), kw('catch'), kw('throw'), kw('this'), kw('nullptr'), kw('true'), kw('false'), kw('auto'), kw('template'), kw('typename'), kw('constexpr'), kw('noexcept'),
  cls('std::string'), cls('std::vector'), cls('std::unique_ptr'), cls('std::shared_ptr'), cls('std::map'), cls('std::cout'), cls('std::cin'), cls('std::endl'), fn('std::make_unique'), fn('std::make_shared'), fn('std::move'), fn('std::sort'), fn('std::find'), fn('std::size'),
  prop('push_back'), prop('size()'), prop('begin()'), prop('end()'), prop('empty()'), prop('get'),
  snip('include', '#include <iostream>', '#include <iostream>\n'),
  snip('main', 'int main()', 'int main() {\n\t${}\n\treturn 0;\n}'),
  snip('cout', 'std::cout', 'std::cout << ${valor} << \'\\\\n\';'),
  snip('cin', 'std::cin', 'std::cin >> ${variavel};'),
  snip('class', 'classe com encapsulamento', 'class ${Nome} {\nprivate:\n\t${Tipo} ${campo};\n\npublic:\n\t${Nome}(${Tipo} ${campo}) : ${campo}(${campo}) {}\n\n\t${Tipo} get${Campo}() const { return ${campo}; }\n};'),
  snip('vector', 'vector + range-for', 'std::vector<${int}> ${valores} = {${1, 2, 3}};\nfor (const auto& ${valor} : ${valores}) {\n\t${}\n}'),
  snip('unique', 'unique_ptr', 'auto ${ptr} = std::make_unique<${Tipo}>(${args});\n${ptr}->${metodo}();'),
  snip('sort', 'std::sort', 'std::sort(${v}.begin(), ${v}.end());'),
];

const CSHARP = [
  kw('using'), kw('namespace'), kw('class'), kw('struct'), kw('record'), kw('interface'), kw('public'), kw('private'), kw('protected'), kw('internal'), kw('static'), kw('void'), kw('return'), kw('new'), kw('this'), kw('null'), kw('true'), kw('false'), kw('if'), kw('else'), kw('for'), kw('foreach'), kw('in'), kw('while'), kw('switch'), kw('case'), kw('break'), kw('var'), kw('async'), kw('await'), kw('try'), kw('catch'), kw('finally'), kw('throw'), kw('get'), kw('set'), kw('override'), kw('virtual'), kw('abstract'), kw('readonly'), kw('const'), kw('string'), kw('int'), kw('double'), kw('decimal'), kw('bool'), kw('char'), kw('object'),
  cls('Console'), cls('List'), cls('Dictionary'), cls('Task'), cls('DateTime'), cls('Math'), cls('StringBuilder'), cls('IEnumerable'),
  fn('Console.WriteLine'), fn('Console.Write'), fn('Console.ReadLine'), fn('Task.Delay'), fn('Task.Run'), fn('Enumerable.Range'), fn('String.Join'),
  prop('Length'), prop('Count'), prop('Where'), prop('Select'), prop('OrderBy'), prop('OrderByDescending'), prop('ToList'), prop('FirstOrDefault'), prop('Any'), prop('Add'),
  snip('main', 'Program + Main', 'using System;\n\nclass Program {\n\tstatic void Main() {\n\t\t${}\n\t}\n}'),
  snip('cw', 'Console.WriteLine', 'Console.WriteLine($"{${valor}}");'),
  snip('prop', 'propriedade automática', 'public ${string} ${Nome} { get; set; }'),
  snip('class', 'classe com construtor', 'class ${Nome} {\n\tpublic ${string} ${Campo} { get; set; }\n\n\tpublic ${Nome}(${string} ${campo}) {\n\t\t${Campo} = ${campo};\n\t}\n}'),
  snip('foreach', 'foreach', 'foreach (var ${item} in ${colecao}) {\n\t${}\n}'),
  snip('linq', 'LINQ', 'var ${resultado} = ${itens}\n\t.Where(${x} => ${condicao})\n\t.Select(${x} => ${x}.${campo})\n\t.ToList();'),
  snip('async', 'async/await', 'async Task ${Nome}Async() {\n\tawait Task.Delay(${1000});\n\t${}\n}'),
];

const GIT = [
  kw('git init'), kw('git status'), kw('git add .'), kw('git add -A'), kw('git commit -m'), kw('git log --oneline'), kw('git branch'), kw('git switch -c'), kw('git switch'), kw('git checkout -b'), kw('git merge'), kw('git pull'), kw('git push'), kw('git push -u origin'), kw('git clone'), kw('git remote add origin'), kw('git fetch'), kw('git stash'), kw('git diff'), kw('git restore'), kw('git reset --soft HEAD~1'),
  snip('commit', 'commit convencional', 'git add .\ngit commit -m "feat: ${descrição}"'),
  snip('branch', 'criar e enviar branch', 'git switch -c feat/${nome}\ngit add .\ngit commit -m "feat: ${descrição}"\ngit push -u origin feat/${nome}'),
  snip('clone', 'clonar repositório', 'git clone ${https://github.com/usuario/repo.git}'),
  snip('readme', 'título Markdown', '# ${Título}\n\n${Descrição curta do projeto}\n\n## Como rodar\n\n```bash\nnpm install\nnpm run dev\n```'),
  snip('checklist', 'lista de tarefas', '- [ ] ${tarefa pendente}\n- [x] ${tarefa concluída}'),
  { label: '```bash', type: 'text', detail: 'bloco de código', apply: '```bash\n${}\n```' },
];

export const COMPLETIONS = {
  javascript: [...JS_COMMON, ...JS_DOM],
  node: [...JS_COMMON.filter((i) => i.label !== 'document'), ...NODE],
  react: [...JS_COMMON, ...NODE.filter((i) => ['asyncfn', 'trycatch'].includes(i.label)), ...REACT],
  python: PYTHON,
  java: JAVA,
  sql: SQL,
  html: HTML,
  css: CSS,
  php: PHP,
  c: C,
  cpp: CPP,
  csharp: CSHARP,
  git: GIT,
};
