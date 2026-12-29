import { track, lesson, choice, code, has, lacks } from '../schema.js';

export default track({
  id: 'javascript',
  name: 'JavaScript',
  monogram: 'Js',
  category: 'web',
  level: 'Do zero',
  description: 'A linguagem que dá vida às páginas. Variáveis, funções e coleções para começar na web.',
  starter: `const tecnologias = ["HTML", "CSS", "JavaScript"];

tecnologias.forEach((tech, indice) => {
  console.log(\`\${indice + 1}. \${tech}\`);
});`,
  practice: [
    'Altere o array do exemplo e acrescente mais uma linguagem para imprimir a lista atualizada.',
    'Troque a mensagem do forEach por uma frase completa, como "Eu estudo HTML".',
    'Some 1 ao índice para começar a numeração em 1 e depois tente começar em 0.',
  ],
  lessons: [
    lesson(
      'variaveis-tipos',
      'Variáveis, tipos e operadores',
      9,
      'Entender o que é uma variável, quais são os tipos básicos e como evitar surpresas ao juntar textos e números.',
      [
        ['Em palavras simples: o que é uma variável?', 'Pense em uma variável como uma **caixa etiquetada** onde você guarda um valor. A etiqueta é o nome e o conteúdo pode ser um texto, um número ou uma resposta sim/não. Em JavaScript usamos `const` quando o valor não precisa ser trocado e `let` quando ele vai mudar. Evite `var`: ele funciona, mas tem regras de escopo mais difíceis para quem está começando.'],
        ['Sintaxe passo a passo', 'Toda declaração segue a mesma ordem: palavra-chave (`const` ou `let`), nome escolhido por você, sinal de igual e o valor. Exemplo: `const nome = "Ana";`. O nome não pode ter espaço nem começar com número. O ponto e vírgula no final é opcional, mas usar sempre deixa o código mais fácil de ler.'],
        ['Os tipos que você vai usar todo dia', '**String** é texto entre aspas: `"Ana"` ou `\'oi\'`. **Number** é número sem aspas: `20` ou `8.5`. **Boolean** é `true` ou `false`. Existem ainda `undefined` (ainda sem valor) e `null` (vazio de propósito). O operador `typeof` mostra o tipo de um valor: `typeof "Ana"` devolve `"string"`; `typeof 20` devolve `"number"`.'],
        ['Juntando e comparando valores', 'Com números, `+` soma: `2 + 3` dá `5`. Se um dos lados for texto, `+` junta tudo: `"5" + 2` vira `"52"`. Já `-`, `*` e `/` tentam transformar texto em número: `"5" - 2` dá `3`. Para montar frases use crases (`) e `${...}`: `` `Olá, ${nome}` ``. Para comparar use `===` (valor e tipo iguais); `==` converte tipos escondidos e prega peças.'],
        ['Como ler resultados estranhos', 'Se aparecer `undefined`, provavelmente você pediu um valor que ainda não existe ou esqueceu o `return` de uma função. Se aparecer `NaN` ("not a number"), alguma conta tentou usar um texto que não parece número. Se aparecer `\'52\'` quando esperava `7`, você somou um texto com `+`: converta antes com `Number(...)`.'],
      ],
      `// const = valor que não precisa mudar; let = valor que pode mudar
const nome = "Ana";
let idade = 20;
const maiorDeIdade = idade >= 18;

// As crases (\`) permitem colocar valores dentro do texto
console.log(\`\${nome} tem \${idade} anos.\`);

// typeof mostra o tipo do valor
console.log(typeof nome); // "string"
console.log(typeof idade); // "number"

// "5" - 2 vira 3, porque o sinal de menos converte texto em número
console.log("5" - 2);
// "5" + 2 vira "52", porque o + com texto junta tudo
console.log("5" + 2);

// === compara valor E tipo; == converte tipos antes de comparar
console.log(42 === "42"); // false`,
      'Prefira `===` a `==`: a comparação estrita não converte tipos escondidos e evita resultados inesperados.',
      [{ title: 'Variáveis e Tipos Primitivos – Curso JavaScript #05', channel: 'Curso em Vídeo', url: 'https://www.youtube.com/watch?v=Vbabsye7mWo' }],
      {
        objectives: [
          'Criar variáveis com `const` e `let` e saber quando usar cada uma.',
          'Reconhecer os tipos string, number e boolean e usar `typeof`.',
          'Montar frases com template literals e comparar valores com `===`.',
        ],
        walkthrough: [
          ['const nome = "Ana";', 'Cria uma caixa chamada `nome` com o texto `"Ana"`. Como usamos `const`, essa caixa não pode receber outro valor depois.'],
          ['let idade = 20;', 'Cria uma caixa chamada `idade` com o número `20`. Como usamos `let`, o valor pode mudar mais tarde, por exemplo `idade = 21;`.'],
          ['`${nome} tem ${idade} anos.`', 'As crases permitem misturar texto com valores. Tudo que está dentro de `${...}` é calculado e colocado no lugar. O resultado é `Ana tem 20 anos.`.'],
          ['console.log("5" - 2);', 'O sinal de `-` só faz sentido com números, então o JavaScript transforma `"5"` em `5` e devolve `3`. Já em `"5" + 2`, o `+` junta texto e devolve `"52"`.'],
        ],
        tryIt: {
          prompt: 'Crie uma constante `cidade` com o valor `"Recife"` e uma variável `pontos` valendo `10`. Depois some `5` a `pontos` e imprima uma frase com as duas usando crases, por exemplo: `Recife: 15 pontos`.',
          starter: 'const cidade = "Recife";\nlet pontos = 10;\n// seu código aqui\n',
          solution: 'const cidade = "Recife";\nlet pontos = 10;\npontos = pontos + 5;\nconsole.log(`${cidade}: ${pontos} pontos`);',
          checks: [
            has('Declara cidade com const', /const\s+cidade\s*=\s*["']Recife["']/),
            has('Declara pontos com let', /let\s+pontos\s*=\s*10/),
            has('Soma 5 a pontos', /pontos\s*(\+=\s*5|=\s*pontos\s*\+\s*5)/),
            has('Monta a frase com crases', /`/),
            has('Imprime com console.log', /console\.log\s*\(/),
          ],
        },
        mistakes: [
          'Usar `=` para comparar: `idade = 18` guarda o valor 18; para comparar use `===`.',
          'Esquecer as crases e escrever `"Olá, ${nome}"` com aspas comuns: o texto sai literalmente com `${nome}` no meio.',
          'Achar que `"5" + 2` dá 7: o `+` com texto junta os dois e o resultado é `"52"`. Para somar, converta antes com `Number("5")`.',
        ],
        summary: [
          '`const` guarda um valor que não será reatribuído; `let` guarda um valor que pode mudar.',
          '`===` compara valor e tipo ao mesmo tempo e é mais seguro que `==`.',
          'Use crases e `${...}` para montar frases com valores dentro.',
          '`typeof` mostra o tipo de um valor e ajuda a encontrar erros de texto e número misturados.',
        ],
      },
    ),
    lesson(
      'funcoes-escopo',
      'Funções, parâmetros e escopo',
      9,
      'Dividir o programa em funções pequenas, entender o que é parâmetro, retorno e escopo.',
      [
        ['Em palavras simples: o que é uma função?', 'Uma função é uma **receita com nome**. Em vez de repetir as mesmas linhas várias vezes, você escreve a receita uma vez e chama pelo nome quando precisar. Exemplo do dia a dia: `somar(2, 3)` é como pedir "some estes dois números" e receber `5` de volta.'],
        ['Anatomia de uma função, passo a passo', 'A forma clássica é `function somar(a, b) { return a + b; }`. Lendo da esquerda para a direita: `function` avisa que começa uma função; `somar` é o nome; `(a, b)` são os **parâmetros**, valores que a função recebe; `{ ... }` é o corpo; `return` devolve o resultado para quem chamou. Existe também a **arrow function**, um jeito mais curto: `const somar = (a, b) => a + b;`.'],
        ['Parâmetros, retorno e valor padrão', 'Os parâmetros funcionam como variáveis locais: só existem dentro da função. Se a pessoa não passar um valor, você pode definir um padrão: `function saudar(nome = "visitante")`. Atenção à diferença: `console.log(resultado)` apenas **mostra** o valor na tela; `return resultado` **entrega** o valor para o código continuar usando. Sem `return`, uma função devolve `undefined`.'],
        ['Escopo: onde uma variável existe', 'Cada variável tem um endereço onde mora. O que é declarado dentro de uma função só existe ali dentro. Com `let` e `const`, o mesmo vale para blocos `{ }` de um `if` ou de um laço. Isso é útil: você pode ter uma variável `total` dentro de duas funções diferentes sem que uma interfira na outra. Funções internas conseguem ler o escopo de fora, mas o contrário não acontece.'],
        ['Funções pequenas e com nome claro', 'Uma boa função faz uma coisa só e tem um nome que diz o que ela devolve: `calcularDesconto`, `ehMaiorDeIdade`, `formatarPreco`. Quando você sentir vontade de escrever um comentário explicando um bloco complicado, muitas vezes é sinal de que aquele bloco pode virar uma função com nome descritivo.'],
      ],
      `// Função clássica: recebe preço e percentual (10 é o valor padrão)
function calcularDesconto(preco, percentual = 10) {
  // Se o preço não for número ou for negativo, devolvemos 0
  if (typeof preco !== "number" || preco < 0) {
    return 0;
  }
  // return devolve o resultado para quem chamou a função
  return preco * (1 - percentual / 100);
}

console.log(calcularDesconto(200)); // 180 (10% de desconto)
console.log(calcularDesconto(200, 25)); // 150 (25% de desconto)

// Arrow function: jeito curto de escrever uma função
const dobrar = (n) => n * 2;
console.log(dobrar(5)); // 10`,
      'Uma função deve ter uma responsabilidade clara e um nome que diga o que ela devolve.',
      [{ title: 'Funções – Curso JavaScript #16', channel: 'Curso em Vídeo', url: 'https://www.youtube.com/watch?v=mc3TKp2XzhI' }],
      {
        objectives: [
          'Escrever funções com `function` e com arrow function (`=>`).',
          'Usar parâmetros, valores padrão e `return` corretamente.',
          'Entender por que uma variável criada dentro de um bloco não existe fora dele.',
        ],
        walkthrough: [
          ['function calcularDesconto(preco, percentual = 10)', 'Declara a função e duas entradas. Se `percentual` não for informado na chamada, ele vale `10`.'],
          ['if (typeof preco !== "number" || preco < 0) { return 0; }', 'Uma proteção: se `preco` não for número ou for negativo, a função para ali e devolve `0`. Isso evita resultados como `NaN`.'],
          ['return preco * (1 - percentual / 100);', 'A conta do desconto: `percentual / 100` vira a fração do desconto; `1 - fração` é quanto resta do preço. `return` entrega o resultado.'],
          ['const dobrar = (n) => n * 2;', 'Uma arrow function: recebe `n` e devolve `n * 2`. Quando não há chaves `{ }`, o valor depois de `=>` já é o retorno.'],
        ],
        tryIt: {
          prompt: 'Escreva uma função `dobrar(numero)` que use `return` para devolver o dobro de `numero`. O código já imprime `dobrar(7)`; o resultado deve ser `14`.',
          starter: 'function dobrar(numero) {\n  // seu código aqui\n}\n\nconsole.log(dobrar(7));\n',
          solution: 'function dobrar(numero) {\n  return numero * 2;\n}\n\nconsole.log(dobrar(7));',
          checks: [
            has('Declara a função dobrar', /function\s+dobrar\s*\(\s*numero\s*\)/),
            has('Devolve o dobro com return', /return\s+numero\s*\*\s*2\s*;?/),
            has('Imprime dobrar(7)', /console\.log\s*\(\s*dobrar\s*\(\s*7\s*\)\s*\)/),
          ],
        },
        mistakes: [
          'Usar `console.log` dentro da função e esquecer o `return`: o valor aparece na tela, mas quem chamou a função recebe `undefined`.',
          'Chamar a função sem parênteses (`console.log(dobrar)` em vez de `console.log(dobrar(5))`): sem parênteses você mostra a função, não o resultado.',
          'Tentar usar fora da função uma variável declarada com `let` dentro dela: ela só existe ali dentro.',
        ],
        summary: [
          'Função é uma receita com nome: recebe parâmetros, executa um bloco e devolve um valor com `return`.',
          'Sem `return`, o resultado de uma função é `undefined`.',
          'Valores padrão (`percentual = 10`) cobrem chamadas em que o argumento foi omitido.',
          '`let` e `const` respeitam o bloco onde foram declarados; variáveis de função não vazam para fora.',
        ],
      },
    ),
    lesson(
      'arrays-objetos',
      'Arrays, objetos e métodos funcionais',
      10,
      'Guardar listas e fichas de dados e usar map, filter e reduce para transformar informações sem loops manuais.',
      [
        ['Em palavras simples: listas e fichas', 'Um **array** é uma lista ordenada, como uma fila de alunos: cada item tem uma posição (índice) que começa em `0`. Um **objeto** é uma ficha com etiquetas: `{ nome: "Bia", idade: 17 }` guarda vários dados sobre uma mesma coisa usando nomes em vez de posições.'],
        ['Arrays: criar, acessar e percorrer', 'Para criar: `const frutas = ["uva", "pera"];`. O primeiro item é `frutas[0]` e o tamanho é `frutas.length`. `push` adiciona no final. Para passar por todos os itens use `forEach`: `frutas.forEach((fruta) => console.log(fruta));`. O trecho entre parênteses é uma função que roda uma vez para cada item.'],
        ['Objetos: guardar dados com nomes', 'Para criar: `const pessoa = { nome: "Bia", idade: 17 };`. Acesse com ponto: `pessoa.nome`. Se a chave estiver em uma variável, use colchetes: `pessoa["idade"]`. Desestruturação é um atalho para pegar campos: `const { nome } = pessoa;` cria a variável `nome` com o valor `"Bia"`.'],
        ['map, filter e reduce sem mistério', 'Os três recebem uma função e **não alteram** o array original. `map` transforma cada item e devolve uma lista do mesmo tamanho: `[1, 2, 3].map((n) => n * 2)` dá `[2, 4, 6]`. `filter` mantém só os itens em que a função devolve `true`: `[1, 2, 3].filter((n) => n > 1)` dá `[2, 3]`. `reduce` junta tudo em um único valor: recebe um acumulador e o item atual, e o segundo argumento é o valor inicial.'],
        ['Juntando tudo: lista de fichas', 'O uso mais comum na vida real é um array de objetos: `[{ nome: "Ana", nota: 8.5 }, ...]`. A partir dele você filtra quem passou, mapeia para pegar só os nomes ou reduz para calcular a média. Comece lendo a corrente de trás para frente: primeiro `filter`, depois `map`.'],
      ],
      `const alunas = [
  { nome: "Ana", nota: 8.5 },
  { nome: "Bia", nota: 6 },
  { nome: "Carla", nota: 9 },
];

// filter mantém quem tem nota >= 7; map transforma cada objeto em um nome
const aprovadas = alunas
  .filter((aluna) => aluna.nota >= 7)
  .map((aluna) => aluna.nome);

console.log(aprovadas); // ["Ana", "Carla"]

// reduce acumula a soma das notas; o 0 no final é o valor inicial
const total = alunas.reduce((soma, aluna) => soma + aluna.nota, 0);
console.log(total / alunas.length); // 7.8333... (média da turma)`,
      'Callbacks de `map`, `filter` e `reduce` devem ser puros: sem alterar o array original nem variáveis de fora.',
      [{ title: 'Variáveis Compostas – Curso JavaScript #15', channel: 'Curso em Vídeo', url: 'https://www.youtube.com/watch?v=XdkW62tkAgU' }],
      {
        objectives: [
          'Criar arrays e objetos e acessar seus valores.',
          'Percorrer listas com `forEach` e transformar dados com `map`, `filter` e `reduce`.',
          'Ler uma corrente de métodos entendendo o que cada etapa devolve.',
        ],
        walkthrough: [
          ['const alunas = [ { nome: "Ana", nota: 8.5 }, ... ];', 'Um array com três objetos. Cada objeto é uma ficha de aluna com as etiquetas `nome` e `nota`.'],
          ['.filter((aluna) => aluna.nota >= 7)', 'Percorre a lista e mantém somente as fichas em que `nota` é 7 ou mais. O resultado é um novo array com Ana e Carla.'],
          ['.map((aluna) => aluna.nome)', 'Pega cada ficha que sobrou e troca por apenas o nome. O resultado final é `["Ana", "Carla"]`.'],
          ['alunas.reduce((soma, aluna) => soma + aluna.nota, 0)', 'Começa com `soma = 0`; para cada aluna, soma a nota ao acumulador. No final, `total` vale `23.5`. Dividindo por `alunas.length` (3), temos a média.'],
        ],
        tryIt: {
          prompt: 'Crie um array `notas` com os valores `[6, 8, 9]`. Use `filter` para criar `aprovadas` com as notas maiores ou iguais a `7` e imprima `aprovadas` com `console.log`.',
          starter: 'const notas = [6, 8, 9];\n// seu código aqui\n',
          solution: 'const notas = [6, 8, 9];\nconst aprovadas = notas.filter((nota) => nota >= 7);\nconsole.log(aprovadas);',
          checks: [
            has('Usa filter em notas', /notas\.filter\s*\(/),
            has('Compara a nota com 7', />=\s*7/),
            has('Guarda o resultado em aprovadas', /const\s+aprovadas\s*=/),
            has('Imprime aprovadas', /console\.log\s*\(\s*aprovadas\s*\)/),
          ],
        },
        mistakes: [
          'Achar que o primeiro item do array é `lista[1]`: em JavaScript a contagem começa em `0`, então o primeiro é `lista[0]`.',
          'Esquecer o `return` dentro de um `map` ou `filter` com chaves: `(n) => { n * 2 }` devolve `undefined`; use `(n) => n * 2` ou `return n * 2`.',
          'Esperar que `map` e `filter` alterem o array original: eles devolvem um array novo; guarde o resultado em uma variável.',
        ],
        summary: [
          'Arrays guardam listas por índice (começando em 0) e têm `length`, `push` e `forEach`.',
          'Objetos guardam dados por nome de chave e são acessados com ponto ou colchetes.',
          '`map` transforma, `filter` seleciona e `reduce` junta tudo em um valor só.',
          'Divida problemas em etapas pequenas e teste cada etapa com `console.log`.',
        ],
      },
    ),
    lesson(
      "dom-eventos",
      "DOM, eventos e interação",
      8,
      "Selecionar elementos da página, ouvir eventos e atualizar o conteúdo sem recarregar.",
      [
        ["Selecionando elementos", "O DOM é a árvore de objetos que o navegador cria a partir do HTML. document.querySelector(\"#total\") devolve o primeiro elemento que combina com o seletor CSS, enquanto querySelectorAll devolve uma lista. textContent lê ou altera o texto de um elemento e classList permite adicionar, remover e alternar classes."],
        ["Eventos", "addEventListener(\"click\", função) registra uma função para rodar quando o evento acontecer. Existem eventos como input, submit, keydown e change. Em formulários, chame event.preventDefault() para impedir o envio padrão quando você vai validar ou enviar os dados via JavaScript."],
        ["Criando e removendo elementos", "document.createElement(\"li\") cria um nó que ainda não está na página. Depois de configurar texto e atributos, use lista.append(item) para inseri-lo. Elementos antigos podem ser removidos com remove(). Alterar o DOM em lote reduz re-renderizações e deixa a interface mais rápida."],
        ["Em palavras simples: marionete e fios", "O HTML é a marionete parada e o DOM é o conjunto de fios que permite mexer em cada parte. O querySelector escolhe o fio certo; o addEventListener amarra um botão de ação ao fio; alterar textContent move a marionete."],
        ["Sintaxe passo a passo", "Selecione com const botao = document.querySelector(\"#enviar\");. Registre const aoClicar = () => { status.textContent = \"Olá\"; }; botao.addEventListener(\"click\", aoClicar);. Para remover o ouvinte use exatamente a mesma função: botao.removeEventListener(\"click\", aoClicar)."],
      ],
      "const botao = document.querySelector(\"#contar\");\nconst saida = document.querySelector(\"#saida\");\nlet total = 0;\n\nbotao.addEventListener(\"click\", () => {\n  total++;\n  saida.textContent = \"Cliques: \" + total;\n});\n\ndocument.querySelector(\"#limpar\").addEventListener(\"click\", () => {\n  total = 0;\n  saida.textContent = \"Cliques: 0\";\n});",
      "Carregue o script no fim do body ou use type=\"module\" no head para garantir que os elementos existam quando o querySelector rodar.",
      [{"title":"Variáveis Compostas – Curso JavaScript #15","channel":"Curso em Vídeo","url":"https://www.youtube.com/watch?v=XdkW62tkAgU"}],
      {
        objectives: [
            "Selecionar elementos do DOM com querySelector e querySelectorAll.",
            "Responder a eventos de clique e formulário com addEventListener.",
            "Atualizar texto, classes e filhos do DOM sem recarregar a página.",
          ],
        walkthrough: [
          ["const botao = document.querySelector(\"#contar\");", "Busca no documento o elemento cujo id é contar e guarda a referência na constante botao."],
          ["let total = 0;", "Cria uma variável mutável para acumular o número de cliques fora da função de evento."],
          ["botao.addEventListener(\"click\", () => { ... });", "Registra uma função anônima que será chamada a cada clique no botão."],
          ["saida.textContent = \"Cliques: \" + total;", "Atualiza o texto exibido no elemento saida; o navegador redesenha a página automaticamente."],
        ],
        tryIt: {
          prompt: "Dado o HTML com o botão #somar e o parágrafo #total, escreva um script que comece com total = 0, registre um clique no botão para incrementar total e atualizar totalEl.textContent com o novo valor.",
          starter: "// selecione o botão #somar e o elemento #total\n// registre o evento de clique e atualize o total\n",
          solution: "const botao = document.querySelector(\"#somar\");\nconst totalEl = document.querySelector(\"#total\");\nlet total = 0;\n\nbotao.addEventListener(\"click\", () => {\n  total++;\n  totalEl.textContent = total;\n});",
          checks: [
            has("Seleciona o botão #somar", /querySelector\s*\(\s*["']#somar["']\s*\)/),
            has("Seleciona o elemento #total", /querySelector\s*\(\s*["']#total["']\s*\)/),
            has("Registra o evento click", /addEventListener\s*\(\s*["']click["']/),
            has("Incrementa total com total++ ou total += 1", /total\s*(?:\+\+|\+=\s*1)/),
            has("Atualiza textContent com total", /\.textContent\s*=\s*total\s*;/),
          ],
        },
        mistakes: [
            "Interpolar HTML com innerHTML usando dados digitados pelo usuário: isso abre espaço para XSS. Prefira textContent para texto puro.",
            "Registrar o mesmo evento várias vezes dentro de um loop ou função chamada repetidamente: os ouvintes se acumulam e a ação roda múltiplas vezes.",
            "Tentar selecionar um elemento antes de ele existir no HTML: querySelector devolve null e acessar propriedades gera TypeError.",
          ],
        summary: [
            "querySelector e querySelectorAll encontram elementos no DOM usando seletores CSS.",
            "addEventListener registra funções para eventos como click, input e submit.",
            "textContent e classList alteram conteúdo e estilo sem innerHTML.",
            "Carregue o script depois do HTML ou use módulos para encontrar os elementos.",
          ],
      },
    ),
    lesson(
      "async-fetch-modulos",
      "Async/await, fetch e módulos",
      9,
      "Consumir dados de uma API com fetch, tratar erros com async/await e organizar código em módulos ES.",
      [
        ["Promises", "Uma Promise representa um valor que estará disponível no futuro. Ela pode estar pendente, resolvida ou rejeitada. Os métodos then, catch e finally encadeiam o que fazer em cada caso. Operações de rede, timers e leitura de arquivos no Node trabalham com Promises."],
        ["async e await", "A palavra async antes de uma função faz ela devolver sempre uma Promise. Dentro dela, await pausa a execução até a Promise ser resolvida, sem bloquear a thread do navegador. Use try/catch para capturar erros, incluindo falhas de rede e JSON inválido."],
        ["fetch e respostas HTTP", "fetch(url) devolve uma Promise que resolve com um objeto Response. fetch só rejeita em falhas de rede; para status 404 ou 500 é preciso verificar resposta.ok e lançar um erro manualmente. Depois chame resposta.json() ou resposta.text() conforme o formato."],
        ["Módulos ES", "Arquivos com export e import compartilham código sem poluir o escopo global. export function soma(a, b) expõe a função; import { soma } from \"./soma.js\" a traz para outro arquivo. Em Node, declare \"type\": \"module\" no package.json; no navegador, use script type=\"module\"."],
        ["Em palavras simples: pedido de delivery", "fetch é o pedido feito ao restaurante; a Promise é o comprovante que diz que o pedido está em andamento. await é você esperando a entrega sem travar a cozinha. resposta.ok é a conferência na portaria: se o pedido veio errado, você não deve abrir a caixa como se estivesse tudo bem."],
      ],
      "export async function buscarUsuario(id) {\n  try {\n    const resposta = await fetch(\"https://api.exemplo.com/usuarios/\" + id);\n    if (!resposta.ok) {\n      throw new Error(\"HTTP \" + resposta.status);\n    }\n    return await resposta.json();\n  } catch (erro) {\n    console.error(\"Falha ao buscar usuário:\", erro.message);\n    return null;\n  }\n}",
      "Sempre verifique resposta.ok antes de ler o corpo. Um 404 com HTML de erro faz resposta.json() lançar uma exceção confusa.",
      [{"title":"Funções – Curso JavaScript #16","channel":"Curso em Vídeo","url":"https://www.youtube.com/watch?v=mc3TKp2XzhI"}],
      {
        objectives: [
            "Entender Promise e converter then/catch para async/await.",
            "Fazer requisições com fetch, checar resposta.ok e tratar erros com try/catch.",
            "Exportar e importar funções entre arquivos com módulos ES.",
          ],
        walkthrough: [
          ["export async function buscarUsuario(id) {", "Declara uma função assíncrona que devolve uma Promise e pode ser importada por outro arquivo."],
          ["const resposta = await fetch(\"...\");", "Faz a requisição e espera a resposta chegar. Enquanto isso, o restante do navegador continua livre."],
          ["if (!resposta.ok) { throw new Error(...); }", "Transforma um status de erro HTTP em exceção, para cair no catch em vez de tentar ler um corpo inválido."],
          ["return await resposta.json();", "Lê o corpo como JSON e devolve o valor convertido como resultado da Promise."],
        ],
        tryIt: {
          prompt: "Escreva uma função async carregar(url) que aguarde fetch(url), verifique com if (!resposta.ok) e lance new Error(\"Falha\"), e no final retorne await resposta.json().",
          starter: "// crie a função async carregar(url) com fetch, verificação de resposta.ok e retorno do JSON\n",
          solution: "async function carregar(url) {\n  const resposta = await fetch(url);\n  if (!resposta.ok) {\n    throw new Error(\"Falha\");\n  }\n  return await resposta.json();\n}",
          checks: [
            has("Declara async function carregar(url)", /async\s+function\s+carregar\s*\(\s*url\s*\)/),
            has("Usa await fetch(url)", /await\s+fetch\s*\(\s*url\s*\)/),
            has("Verifica resposta.ok", /!\s*resposta\.ok/),
            has("Lança Error com throw new Error", /throw\s+new\s+Error\s*\(/),
            has("Retorna await resposta.json()", /return\s+await\s+resposta\.json\s*\(\s*\)/),
          ],
        },
        mistakes: [
            "Esquecer await em fetch ou resposta.json(): a variável guarda uma Promise em vez dos dados e as operações seguintes falham.",
            "Achar que fetch rejeita em 404: ele só rejeita em falha de rede; status de erro precisam ser verificados com resposta.ok.",
            "Usar require junto com import no mesmo projeto: escolha um sistema de módulos e mantenha o padrão em todos os arquivos.",
          ],
        summary: [
            "Promises representam operações assíncronas; async/await permite escrevê-las em estilo sequencial.",
            "fetch devolve uma Promise com Response; verifique resposta.ok antes de ler o JSON.",
            "try/catch captura erros de rede, status inválidos e falhas de interpretação do JSON.",
            "Módulos ES usam export/import e exigem type=\"module\" no navegador ou no package.json no Node.",
          ],
      },
    ),
  ],
  exercises: [
    choice(
      'typeof-string',
      'Tipo de um texto',
      'Qual é o resultado de `typeof "42"` em JavaScript?',
      ['"number"', '"string"', '"object"', '"integer"'],
      1,
      'Aspas definem uma string, mesmo que o conteúdo pareça um número. `typeof "42"` devolve `"string"`.',
      'O valor está entre aspas.',
    ),
    choice(
      'const-array',
      'Const e mutabilidade',
      'O que acontece ao executar este código?\n\n```javascript\nconst frutas = ["uva"];\nfrutas.push("pera");\nconsole.log(frutas);\n```',
      ['Erro, pois const impede qualquer alteração', 'Imprime `["uva", "pera"]`', 'Imprime `["uva"]`', 'Imprime `undefined`'],
      1,
      '`const` impede reatribuir a variável (`frutas = ...`), mas o array referenciado continua mutável. `push` altera o array e imprime `["uva", "pera"]`.',
      'Const congela a ligação da variável, não necessariamente o objeto.',
    ),
    choice(
      'coercao-subtracao',
      'Coerção aritmética',
      'Qual é o resultado de `"5" - 2` em JavaScript?',
      ['"52"', '"3"', '3', 'NaN'],
      2,
      'O operador `-` converte os dois lados para número, então `"5" - 2` é `5 - 2`, ou seja, `3`. Já `"5" + 2` resultaria em `"52"`.',
      'Diferente do `+`, o `-` só faz sentido com números.',
    ),
    choice(
      'operador-nulo',
      'Encadeamento opcional e nullish',
      'Qual é a saída de `console.log(pessoa.endereco?.cidade ?? "Sem cidade");` quando `pessoa` é `{ nome: "Bia" }`?',
      ['`undefined`', '`null`', '`Sem cidade`', 'Erro: não é possível ler cidade'],
      2,
      '`?.` interrompe o acesso e devolve `undefined` quando `endereco` não existe. O operador `??` usa o valor da direita quando o da esquerda é `null` ou `undefined`.',
      'O primeiro operador evita o erro; o segundo fornece um valor reserva.',
    ),
    choice(
      'map-filter',
      'Combinando map e filter',
      'Qual é o resultado de `[1, 2, 3].map((n) => n * 2).filter((n) => n > 2)`?',
      ['`[2, 4, 6]`', '`[4, 6]`', '`[3]`', '`[2]`'],
      1,
      'O `map` gera `[2, 4, 6]`; depois o `filter` mantém apenas os valores maiores que 2: `[4, 6]`.',
      'Resolva da esquerda para a direita, um método por vez.',
    ),
    choice(
      'let-ou-const',
      'Let ou const?',
      'Qual das declarações permite trocar o valor da variável depois?',
      ['`const total = 10;`', '`let total = 10;`', '`let 2total = 10;`', '`const let = 10;`'],
      1,
      '`let` permite reatribuir o valor (`total = 20;`). `const` bloqueia a reatribuição, e nomes de variáveis não podem começar com número nem usar palavras reservadas como `let`.',
      'Pense em qual palavra-chave foi criada justamente para valores que mudam.',
    ),
    choice(
      'igualdade-estrita',
      'Comparando com == e ===',
      'O que o código abaixo imprime?\n\n```javascript\nconsole.log(0 == "0");\nconsole.log(0 === "0");\n```',
      ['`true` e `true`', '`false` e `false`', '`true` e `false`', '`false` e `true`'],
      2,
      '`==` converte os tipos antes de comparar, então `0 == "0"` vira `0 == 0` (`true`). `===` exige mesmo valor e mesmo tipo: número e string são diferentes, então `false`.',
      'Um operador converte tipos; o outro não.',
    ),
    choice(
      'template-literal',
      'Montando frases com crases',
      'Considerando `const nome = "Ana";`, qual linha imprime exatamente `Olá, Ana!`?',
      [
        '`console.log("Olá, ${nome}!");`',
        '`console.log(Olá, ${nome}!);`',
        '`console.log(`Olá, ${nome}!`);`',
        '`console.log("Olá, " + nome + "!");` com aspas simples',
      ],
      2,
      'Crases (`) ativam o template literal, que substitui `${nome}` pelo valor da variável. Com aspas comuns, `${nome}` aparece literalmente no texto.',
      'Precisa de crases em volta da frase inteira e `${...}` em volta do nome.',
    ),
    choice(
      'escopo-bloco',
      'Escopo de bloco',
      'O que acontece ao executar este código?\n\n```javascript\n{\n  let x = 1;\n}\nconsole.log(x);\n```',
      ['Imprime `1`', 'Imprime `undefined`', 'Ocorre um erro: `x` não foi definido', 'Imprime `null`'],
      2,
      '`let` e `const` só existem dentro do bloco `{ }` onde foram declarados. Ao tentar usar `x` fora do bloco, o JavaScript lança um erro de referência (`ReferenceError`).',
      'Pense em onde a variável foi declarada e onde você está tentando usá-la.',
    ),
    choice(
      'arrow-retorno',
      'Arrow function com retorno',
      'Qual arrow function devolve o dobro de `n`?',
      [
        '`const dobro = (n) => n * 2;`',
        '`const dobro = (n) => { n * 2 };`',
        '`const dobro = n => return n * 2;`',
        '`const dobro = n * 2 => n;`',
      ],
      0,
      'Sem chaves, a expressão depois de `=>` já é devolvida. Com chaves `{ }` é preciso escrever `return`: `(n) => { return n * 2; }`.',
      'Quando a arrow function não usa chaves, o valor depois de `=>` é o retorno.',
    ),
    code(
      'somar-dois',
      'Convertendo texto em número',
      'Converta o texto `"8"` em número e some 2. Imprima o resultado usando `console.log` (deve aparecer 10, não "82").',
      `const texto = "8";
// seu código aqui
`,
      [
        has('Converte o texto com Number, parseInt ou parseFloat', /(Number\s*\(\s*texto\s*\)|parseInt\s*\(\s*texto|parseFloat\s*\(\s*texto)/),
        has('Soma 2 ao valor convertido', /\+\s*2/),
        has('Imprime com console.log', /console\.log\s*\(/),
        lacks('Não usa apenas "8" + 2', /["']8["']\s*\+\s*2/),
      ],
      `const texto = "8";
const numero = Number(texto);
console.log(numero + 2);`,
      '`Number("8")` devolve o número 8. A partir daí, o `+` faz soma.',
      [
        'O problema não é somar, é o tipo: `texto` é uma string. Some só depois de transformar o texto em número.',
        'Use `Number(texto)` (ou `parseInt(texto)`) para obter o número, guarde em uma constante e então some 2 dentro do `console.log`.',
        'Resposta completa: `const numero = Number(texto); console.log(numero + 2);` — a solução também está liberada abaixo.',
      ],
    ),
    code(
      'arrow-map',
      'Dobrando com map',
      'Use `map` e uma arrow function para criar `dobrados` com o dobro de cada número de `numeros` e imprima o array.',
      `const numeros = [1, 2, 3];
// seu código aqui
`,
      [
        has('Chama numeros.map', /numeros\.map\s*\(/),
        has('Usa arrow function', /=>/),
        has('Multiplica cada número por 2', /\*\s*2/),
        has('Imprime dobrados', /console\.log\s*\(\s*dobrados\s*\)/),
      ],
      `const numeros = [1, 2, 3];
const dobrados = numeros.map((n) => n * 2);
console.log(dobrados);`,
      'O callback do `map` recebe cada elemento e devolve o novo valor.',
      [
        '`map` percorre o array e cria um novo array com o resultado da função aplicada a cada item.',
        'A estrutura é `const dobrados = numeros.map((n) => ...);`. Dentro da arrow function, multiplique `n` por 2.',
        'Resposta completa: `const dobrados = numeros.map((n) => n * 2); console.log(dobrados);` — veja a solução abaixo.',
      ],
    ),
    code(
      'funcao-maioridade',
      'Função de maioridade',
      'Complete a função `ehMaiorDeIdade(idade)` para retornar `true` quando a idade for 18 ou mais e `false` caso contrário.',
      `function ehMaiorDeIdade(idade) {
  // complete
}
`,
      [
        has('Compara a idade com 18', /(idade\s*>=\s*18|idade\s*>\s*17|18\s*<=\s*idade|17\s*<\s*idade)/),
        has('Usa return', /return\s+/),
      ],
      `function ehMaiorDeIdade(idade) {
  return idade >= 18;
}`,
      'Uma comparação já produz um booleano; não é preciso usar if.',
      [
        'Uma comparação como `idade >= 18` já devolve `true` ou `false`; não é necessário usar `if`.',
        'Dentro da função, use `return` seguido da comparação entre `idade` e 18.',
        'Resposta completa: `return idade >= 18;` — a solução está liberada abaixo.',
      ],
    ),
    code(
      'filter-dez',
      'Filtrando maiores que 10',
      'Use `filter` para criar `maiores` apenas com os números maiores que 10 e imprima o array.',
      `const valores = [5, 12, 8, 20];
// seu código aqui
`,
      [
        has('Chama valores.filter', /valores\.filter\s*\(/),
        has('Compara cada valor com 10', />\s*10|>=\s*11/),
        has('Imprime maiores', /console\.log\s*\(\s*maiores\s*\)/),
      ],
      `const valores = [5, 12, 8, 20];
const maiores = valores.filter((n) => n > 10);
console.log(maiores);`,
      'O `filter` mantém os itens para os quais o callback devolve `true`.',
      [
        '`filter` devolve um array novo só com os itens em que a função de teste devolve `true`.',
        'Use `const maiores = valores.filter((n) => ...);` e, dentro da arrow function, teste se `n` é maior que 10.',
        'Resposta completa: `const maiores = valores.filter((n) => n > 10); console.log(maiores);` — solução abaixo.',
      ],
    ),
    code(
      'reduce-soma',
      'Somando com reduce',
      'Complete a função `soma` para somar todos os valores de um array usando `reduce`.',
      `function soma(valores) {
  // use reduce com valor inicial 0
}
`,
      [
        has('Chama valores.reduce', /valores\.reduce\s*\(/),
        has('Soma acumulador e valor atual', /\+\s*\w+/),
        has('Usa valor inicial 0', /,\s*0\s*\)/),
        has('Retorna o resultado', /return\s+/),
      ],
      `function soma(valores) {
  return valores.reduce((total, valor) => total + valor, 0);
}`,
      'O acumulador começa em 0 e recebe a soma de cada item. O segundo argumento do `reduce` é esse valor inicial.',
      [
        '`reduce` percorre o array acumulando um valor. Ele recebe uma função com dois parâmetros (acumulador e item atual) e um valor inicial.',
        'A ideia é `(total, valor) => total + valor` e o valor inicial `0` depois da vírgula. Não esqueça do `return`.',
        'Resposta completa: `return valores.reduce((total, valor) => total + valor, 0);` — solução liberada abaixo.',
      ],
    ),
    code(
      'par-ou-impar',
      'Par ou ímpar',
      'Complete a função `ehPar(numero)` para devolver `true` quando o número for par e `false` quando for ímpar.',
      `function ehPar(numero) {
  // seu código aqui
}
`,
      [
        has('Usa o operador de resto %', /numero\s*%\s*2|%\s*2\s*===?\s*0/),
        has('Compara o resto com 0', /%\s*2\s*===?\s*0/),
        has('Devolve o resultado com return', /return\s+/),
      ],
      `function ehPar(numero) {
  return numero % 2 === 0;
}`,
      'O operador `%` devolve o resto da divisão. Um número é par quando o resto da divisão por 2 é 0.',
      [
        'Pense em como descobrir se um número é divisível por 2: qual é o resto da divisão dele por 2?',
        'Use o operador `%` (`numero % 2`) e compare o resultado com `0` usando `===`. Devolva essa comparação com `return`.',
        'Resposta completa: `return numero % 2 === 0;` — a solução está liberada abaixo.',
      ],
    ),
    code(
      'contar-palavras',
      'Contando palavras',
      'A constante `frase` já existe. Use `split(" ")` para separar as palavras e `.length` para descobrir quantas são. Guarde o total em `quantidade` e imprima com `console.log(quantidade)`.',
      `const frase = "aprender javascript é divertido";
// seu código aqui
`,
      [
        has('Usa split(" ") em frase', /frase\.split\s*\(\s*["']\s["']\s*\)/),
        has('Usa .length no resultado', /\.length/),
        has('Guarda em quantidade', /const\s+quantidade\s*=/),
        has('Imprime quantidade', /console\.log\s*\(\s*quantidade\s*\)/),
      ],
      `const frase = "aprender javascript é divertido";
const palavras = frase.split(" ");
const quantidade = palavras.length;
console.log(quantidade);`,
      '`split(" ")` transforma a frase em um array de palavras; cada espaço vira uma separação. Depois, `.length` conta quantos itens existem no array.',
      [
        'Para contar palavras, primeiro transforme a frase em uma lista de palavras. Qual método de string corta o texto em pedaços usando um separador?',
        'Use `frase.split(" ")` para criar o array, acesse `.length` para contar e guarde em `const quantidade`.',
        'Resposta completa: `const palavras = frase.split(" "); const quantidade = palavras.length; console.log(quantidade);` — solução abaixo.',
      ],
    ),
    code(
      'objeto-aluno',
      'Acessando um objeto',
      'O objeto `aluno` já existe. Crie uma constante `mensagem` usando crases com o nome e a nota (ex.: `Bia tirou 8`). Imprima `mensagem` com `console.log`.',
      `const aluno = { nome: "Bia", nota: 8 };
// seu código aqui
`,
      [
        has('Acessa aluno.nome', /aluno\.nome/),
        has('Acessa aluno.nota', /aluno\.nota/),
        has('Usa template literal com crases', /`/),
        has('Guarda em mensagem', /const\s+mensagem\s*=/),
        has('Imprime mensagem', /console\.log\s*\(\s*mensagem\s*\)/),
      ],
      `const aluno = { nome: "Bia", nota: 8 };
const mensagem = \`\${aluno.nome} tirou \${aluno.nota}\`;
console.log(mensagem);`,
      'Para ler um campo do objeto use ponto: `aluno.nome`. Para colocar o valor dentro de um texto use crases e `${...}`.',
      [
        'Um objeto guarda valores com etiquetas. Como você acessa o valor guardado na etiqueta `nome`?',
        'Crie `const mensagem` com crases e coloque `aluno.nome` e `aluno.nota` dentro de `${...}`; depois imprima com `console.log(mensagem)`.',
        'Resposta: `const mensagem` recebe crases com `${aluno.nome}` e `${aluno.nota}`, e depois `console.log(mensagem);`. A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'somar-notas',
      'Soma com forEach',
      'Some todas as notas do array `notas` usando `forEach`. Comece com `let soma = 0;`, acumule cada nota e imprima `soma` no final (o resultado deve ser 25).',
      `const notas = [7, 8, 10];
// seu código aqui
`,
      [
        has('Usa notas.forEach', /notas\.forEach\s*\(/),
        has('Acumula a nota na variável soma', /soma\s*(\+=\s*\w+|=\s*soma\s*\+\s*\w+)/),
        has('Imprime soma', /console\.log\s*\(\s*soma\s*\)/),
      ],
      `const notas = [7, 8, 10];
let soma = 0;
notas.forEach((nota) => {
  soma += nota;
});
console.log(soma);`,
      '`forEach` executa a função uma vez para cada item. `soma += nota` é o mesmo que `soma = soma + nota`.',
      [
        'Você precisa de uma variável que comece em 0 e vá crescendo a cada nota visitada.',
        'Use `let soma = 0; notas.forEach((nota) => { ... });` e dentro do bloco faça `soma += nota;`. Depois imprima `soma`.',
        'Resposta completa: `let soma = 0; notas.forEach((nota) => { soma += nota; }); console.log(soma);` — solução abaixo.',
      ],
    ),
    code(
      'maior-numero',
      'Encontrando o maior número',
      'Complete a função `maior(numeros)` para devolver o maior valor de um array (sem usar `Math.max`). Comece guardando `numeros[0]` em uma variável e percorra o array com `for`.',
      `function maior(numeros) {
  // seu código aqui
}
`,
      [
        has('Guarda numeros[0] em uma variável', /let\s+\w+\s*=\s*numeros\s*\[\s*0\s*\]/),
        has('Percorre o array com for', /for\s*\(/),
        has('Compara os valores', />\s*\w+/),
        has('Devolve o resultado com return', /return\s+/),
      ],
      `function maior(numeros) {
  let maiorValor = numeros[0];
  for (const numero of numeros) {
    if (numero > maiorValor) maiorValor = numero;
  }
  return maiorValor;
}`,
      'Comece supondo que o primeiro número é o maior. Ao passar por cada número, se ele for maior que o guardado, substitua o guardado. No final, devolva o valor guardado.',
      [
        'Você precisa de uma variável para guardar o maior valor visto até agora. O primeiro palpite pode ser o primeiro item do array.',
        'Percorra com `for (const numero of numeros)`, compare com `if (numero > maiorValor)` e atualize a variável. Termine com `return maiorValor;`.',
        'Resposta completa: `let maiorValor = numeros[0]; for (const numero of numeros) { if (numero > maiorValor) maiorValor = numero; } return maiorValor;` — solução abaixo.',
      ],
    ),
  ],
});
