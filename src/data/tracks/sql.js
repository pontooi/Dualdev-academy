import { track, lesson, choice, code, has } from '../schema.js';

export default track({
  id: 'sql',
  name: 'SQL',
  monogram: 'Sq',
  category: 'ferramentas',
  level: 'Do zero',
  description: 'Consulte, relacione e resuma dados. SELECT, JOIN e agregações com prática guiada.',
  starter: `SELECT nome, cidade
FROM clientes
WHERE cidade = 'Recife'
ORDER BY nome;`,
  practice: [
    'Rode `SELECT * FROM clientes;` e depois troque o `*` por `nome, cidade` para comparar o resultado.',
    'Liste os pedidos com `total` maior que 50 em ordem decrescente e explique em voz alta o que cada linha da consulta faz.',
    'Junte `clientes` e `pedidos` com `LEFT JOIN` para descobrir quais clientes ainda não fizeram pedidos.',
    'Agrupe `funcionarios` por `departamento` e calcule a média salarial com `AVG(salario)`.',
  ],
  lessons: [
    lesson(
      'select-where',
      'SELECT, WHERE e ORDER BY',
      10,
      'Entender o que é uma tabela e escrever consultas para escolher colunas, filtrar linhas e ordenar resultados.',
      [
        ['Em palavras simples: tabela, linha e coluna', 'Um banco de dados parece um conjunto de planilhas. Cada **tabela** guarda um tipo de coisa: `clientes`, `pedidos`, `produtos`. Dentro dela, as **colunas** são os campos (nome, cidade, preço) e cada **linha** é um registro completo, como os dados de uma única cliente. No exemplo do curso, `clientes` tem `id`, `nome`, `email`, `cidade` e `ativo`.'],
        ["O que o SELECT faz", "O `SELECT` escolhe quais colunas aparecem no resultado e o `FROM` diz de qual tabela elas vêm: `SELECT nome, cidade FROM clientes;`. O `*` significa “todas as colunas” e é útil para explorar uma tabela nova, mas em consultas do dia a dia prefira listar só o que precisa. O `AS` cria um apelido: `SELECT nome AS cliente FROM clientes;`."],
        ["Filtrando linhas com WHERE", "O `WHERE` filtra linhas por uma condição: `WHERE cidade = 'Recife'`. Textos vão entre aspas simples e números sem aspas. Você pode juntar condições com `AND` (as duas precisam ser verdadeiras), `OR` (pelo menos uma) e `NOT`. Para textos parciais, `LIKE 'Can%'` encontra o que começa com Can; para listas, use `IN ('Recife', 'Natal')`."],
        ['Ordenando e limitando', '`ORDER BY nome` ordena o resultado em ordem alfabética crescente; `ORDER BY preco DESC` coloca do maior para o menor. O `ASC` é o padrão e pode ser omitido. Já `LIMIT 10` corta o resultado nas primeiras dez linhas depois da ordem. Sem `ORDER BY`, o banco não garante ordem nenhuma, então nunca conte com a ordem “natural” da tabela.'],
        ['Montando a consulta passo a passo', 'Escreva a consulta em etapas: comece com `SELECT * FROM clientes;`, troque o `*` pelas colunas que quer ver, acrescente o `WHERE` para filtrar, depois `ORDER BY` e, se precisar, `LIMIT`. Termine com ponto e vírgula. Se der erro, confira o nome das colunas e das tabelas: digitar `cidades` no lugar de `cidade` ou esquecer as aspas simples em um texto são os tropeços mais comuns.'],
      ],
      `-- 1) Clientes ativos de Recife, em ordem alfabética
SELECT nome, email
FROM clientes
WHERE cidade = 'Recife'
  AND ativo = 1
ORDER BY nome ASC
LIMIT 10;

-- 2) Produtos cujo nome começa com "Can" (Caneca, Caneta...)
SELECT nome, preco
FROM produtos
WHERE nome LIKE 'Can%';`,
      'SQL não liga para maiúsculas nas palavras-chave, mas escrever comandos em maiúsculas ajuda a separar comandos, tabelas e colunas.',
      [{ title: 'Curso Completo de SQL com SQL Server para Iniciantes', channel: 'Bóson Treinamentos', url: 'https://www.youtube.com/watch?v=KOhd3R5kLks' }],
      {
        objectives: [
          'Explicar o que são tabela, linha e coluna em um banco de dados.',
          'Escrever consultas com `SELECT`, `FROM`, `WHERE` e `ORDER BY`.',
          'Usar `LIKE`, `AND` e `LIMIT` para refinar o resultado.',
        ],
        walkthrough: [
          ['SELECT nome, email', 'Escolhe apenas as duas colunas que vão aparecer no resultado. Se você pedisse `*`, viriam todas as colunas da tabela.'],
          ['FROM clientes', 'Diz de qual tabela os dados são lidos. Sem o `FROM`, o banco não sabe onde procurar as colunas.'],
          ["WHERE cidade = 'Recife' AND ativo = 1", 'Filtra as linhas: só passam as que têm cidade igual a Recife e ativo igual a 1. Texto entre aspas simples, número sem aspas.'],
          ['ORDER BY nome ASC LIMIT 10', 'Ordena as linhas filtradas pelo nome em ordem crescente e depois pega no máximo as 10 primeiras.'],
        ],
        tryIt: {
          prompt: 'Liste `nome` e `email` dos clientes da cidade de Recife que estão ativos (`ativo = 1`), em ordem alfabética de `nome`.',
          starter: '-- escreva sua consulta aqui\n',
          solution: "SELECT nome, email\nFROM clientes\nWHERE cidade = 'Recife' AND ativo = 1\nORDER BY nome;",
          checks: [
            has('Seleciona nome e email da tabela clientes', /SELECT\s+nome\s*,\s*email\s+FROM\s+clientes/i),
            has('Filtra cidade = Recife', /WHERE\s+cidade\s*=\s*'Recife'/i),
            has('Filtra ativo = 1', /ativo\s*=\s*1\b/i),
            has('Ordena por nome', /ORDER\s+BY\s+nome\b/i),
          ],
        },
        mistakes: [
          'Esquecer o `FROM`: `SELECT nome clientes;` não funciona; a tabela vem depois de `FROM clientes`.',
          "Usar aspas duplas ou nenhuma em texto: em SQL, textos usam aspas simples, como `cidade = 'Recife'`.",
          "Escrever `WHERE ativo = 'sim'` quando a coluna guarda `1` ou `0`: confira o tipo e o valor que aparecem na tabela.",
        ],
        summary: [
          'Tabela tem colunas e linhas; cada linha é um registro completo.',
          '`SELECT colunas FROM tabela` escolhe o que mostrar e `WHERE` filtra as linhas.',
          '`ORDER BY` define a ordem e `LIMIT` corta a quantidade de linhas.',
          'Textos em SQL usam aspas simples; números não precisam de aspas.',
        ],
      },
    ),
    lesson(
      'joins',
      'JOINs e relacionamentos',
      11,
      'Relacionar tabelas por chaves e escolher entre INNER JOIN e LEFT JOIN para cruzar dados.',
      [
        ['Em palavras simples: por que juntar tabelas?', 'Os dados ficam espalhados em tabelas diferentes para não repetir informação. A tabela `pedidos` guarda o `cliente_id`, mas não o nome da cliente; o nome mora em `clientes`. O **JOIN** usa essa ligação para montar uma linha só com dados das duas tabelas, sem precisar copiar o nome em cada pedido.'],
        ['Chave primária e chave estrangeira', 'A **chave primária** identifica cada linha de forma única; em `clientes`, é a coluna `id`. A **chave estrangeira** aponta para a chave primária de outra tabela: `pedidos.cliente_id` contém o `id` da cliente que fez o pedido. Nesse relacionamento 1:N, uma cliente pode ter vários pedidos, mas cada pedido pertence a uma cliente.'],
        ['INNER JOIN passo a passo', 'A consulta `SELECT c.nome, p.total FROM pedidos AS p INNER JOIN clientes AS c ON c.id = p.cliente_id;` lê `pedidos` com o apelido `p`, junta `clientes` como `c` e usa o `ON` para dizer como as linhas se relacionam. O resultado traz apenas pedidos que têm uma cliente correspondente. Os apelidos evitam confusão quando as duas tabelas têm colunas com o mesmo nome, como `id`.'],
        ['LEFT JOIN: mantendo todos da esquerda', 'O `LEFT JOIN` preserva todas as linhas da tabela que aparece primeiro (a da esquerda). Se não houver par na outra tabela, as colunas dela vêm como `NULL`. Para contar pedidos por cliente, `COUNT(p.id)` devolve `0` para quem não tem pedido; se você usar `COUNT(*)`, ele contaria a linha mesmo assim e daria `1`.'],
        ['Erros comuns ao juntar tabelas', 'O primeiro erro é esquecer o `ON`: sem ele o banco cruza cada linha com todas as outras e gera um resultado gigante. O segundo é usar só `id` no `SELECT`, o que fica ambíguo; escreva `c.id` ou `p.id`. E cuidado ao filtrar a tabela da direita no `WHERE` depois de um `LEFT JOIN`: isso esconde as linhas sem par e transforma o resultado em um `INNER JOIN`.'],
      ],
      `-- Pedidos acima de 50 reais com o nome de quem comprou
SELECT c.nome, p.total, p.criado_em
FROM pedidos AS p
INNER JOIN clientes AS c ON c.id = p.cliente_id
WHERE p.total > 50
ORDER BY p.total DESC;

-- Todos os clientes e quantos pedidos cada um fez (0 para quem não comprou)
SELECT c.nome, COUNT(p.id) AS total_pedidos
FROM clientes AS c
LEFT JOIN pedidos AS p ON p.cliente_id = c.id
GROUP BY c.nome
ORDER BY total_pedidos DESC;`,
      'A condição que liga as tabelas fica no `ON`. Condições de filtro das linhas vão no `WHERE`.',
      [{ title: '22 – T-SQL – JOINS e INNER JOIN', channel: 'Bóson Treinamentos', url: 'https://www.youtube.com/watch?v=4nbECYDlAwc' }],
      {
        objectives: [
          'Identificar chave primária e chave estrangeira em um relacionamento.',
          'Escrever `INNER JOIN` com aliases e condição `ON` correta.',
          'Usar `LEFT JOIN` para manter todos os registros da tabela da esquerda.',
        ],
        walkthrough: [
          ['FROM pedidos AS p', 'Escolhe a tabela `pedidos` como ponto de partida e dá a ela o apelido `p`, para escrever menos depois.'],
          ['INNER JOIN clientes AS c ON c.id = p.cliente_id', 'Junta a tabela `clientes` (apelido `c`) e explica a relação: o `id` da cliente é igual ao `cliente_id` do pedido. O `ON` é a ponte entre as duas tabelas.'],
          ['WHERE p.total > 50', 'Depois de juntar as linhas, esse filtro mantém apenas os pedidos com total acima de 50 reais.'],
          ['LEFT JOIN pedidos AS p ON p.cliente_id = c.id', 'Agora `clientes` é a tabela da esquerda: todas aparecem no resultado. Quem não tem pedido fica com `NULL` nas colunas de `pedidos`, e `COUNT(p.id)` conta só os pedidos existentes, devolvendo 0 para essas pessoas.'],
        ],
        tryIt: {
          prompt: 'Liste o `nome` do cliente e o `total` dos pedidos acima de 100 reais. Use `pedidos` com alias `p` e `clientes` com alias `c`, junte com `INNER JOIN` por `c.id = p.cliente_id` e ordene por `total` em ordem decrescente.',
          starter: '-- escreva sua consulta aqui\n',
          solution: 'SELECT c.nome, p.total\nFROM pedidos AS p\nINNER JOIN clientes AS c ON c.id = p.cliente_id\nWHERE p.total > 100\nORDER BY p.total DESC;',
          checks: [
            has('Seleciona c.nome e p.total de pedidos', /SELECT\s+c\.nome\s*,\s*p\.total\s+FROM\s+pedidos\s+(?:AS\s+)?p/i),
            has('Usa INNER JOIN com clientes pelo cliente_id', /INNER\s+JOIN\s+clientes\s+(?:AS\s+)?c\s+ON\s+c\.id\s*=\s*p\.cliente_id/i),
            has('Filtra total maior que 100', /WHERE\s+p\.total\s*>\s*100\b/i),
            has('Ordena por total em ordem decrescente', /ORDER\s+BY\s+(?:p\.)?total\s+DESC/i),
          ],
        },
        mistakes: [
          'Esquecer a condição `ON`: sem ela o banco cruza todas as linhas com todas as outras e gera um resultado gigante e errado.',
          'Filtrar a tabela da direita no `WHERE` depois de um `LEFT JOIN`: isso esconde as linhas sem correspondência; coloque a condição no `ON` ou use `IS NULL`.',
          'Usar só `id` quando as duas tabelas têm uma coluna `id`: escreva `c.id` e `p.id` para dizer de qual tabela vem cada coluna.',
        ],
        summary: [
          'Chave primária identifica cada linha; chave estrangeira aponta para a chave primária de outra tabela.',
          '`INNER JOIN` traz só linhas com correspondência nas duas tabelas.',
          '`LEFT JOIN` mantém todas as linhas da esquerda e preenche a direita com `NULL` quando não há par.',
          'A ligação entre tabelas fica no `ON`; filtros de linhas ficam no `WHERE`.',
        ],
      },
    ),
    lesson(
      'group-by',
      'Agregações com GROUP BY e HAVING',
      11,
      'Resumir dados por grupo com COUNT, SUM, AVG, MIN e MAX, filtrando grupos com HAVING.',
      [
        ['Em palavras simples: agregar é resumir', 'Agregar é trocar muitas linhas por um resumo. `COUNT(*)` conta linhas; `SUM(preco)` soma os valores de uma coluna; `AVG(salario)` calcula a média; `MIN` e `MAX` mostram o menor e o maior valor. Sem `GROUP BY`, a consulta inteira vira um único grupo e devolve uma linha só. Com `GROUP BY`, você ganha um resumo por grupo.'],
        ['Agrupando com GROUP BY', "`GROUP BY categoria` reúne em um mesmo grupo todas as linhas que têm a mesma categoria, e cada grupo vira uma linha do resultado. Por isso, no `SELECT` só podem aparecer colunas que estão no `GROUP BY` e funções de agregação: `SELECT categoria, COUNT(*) AS total FROM produtos GROUP BY categoria;` mostra quantos produtos há em cada categoria."],
        ['WHERE x HAVING: a diferença', "`WHERE` filtra linhas antes de os grupos serem formados; `HAVING` filtra os grupos depois do `GROUP BY`. Se a condição usa uma agregação, como `COUNT(*) > 5`, ela precisa ir no `HAVING`. Exemplo: `SELECT categoria, COUNT(*) AS total FROM produtos GROUP BY categoria HAVING COUNT(*) > 5;`. Repita a agregação no `HAVING` em vez de usar o apelido `total`, pois muitos bancos não aceitam o apelido ali."],
        ['A ordem em que o SQL pensa', 'O banco avalia a consulta em uma ordem parecida com esta: `FROM` (escolhe as tabelas), `WHERE` (filtra linhas), `GROUP BY` (forma grupos), `HAVING` (filtra grupos), `SELECT` (monta as colunas), `ORDER BY` (ordena) e `LIMIT` (corta). Entender isso explica por que um apelido criado no `SELECT` funciona no `ORDER BY`, mas não costuma funcionar no `WHERE`.'],
        ['Montando uma consulta de resumo', 'Pergunte em voz alta: “quantos por…?”, “qual a média por…?”, “qual o total por…?”. Se a resposta tiver “por”, há um `GROUP BY` no caminho. Escolha a coluna do grupo, a agregação com apelido, use `WHERE` para filtrar linhas, `GROUP BY` para agrupar, `HAVING` para filtrar grupos e `ORDER BY` para ordenar o resultado. Teste cada parte antes de juntar tudo.'],
      ],
      `-- Conta produtos e calcula o preço médio por categoria
SELECT categoria,
       COUNT(*) AS total,
       AVG(preco) AS preco_medio
FROM produtos
GROUP BY categoria
HAVING COUNT(*) >= 2
ORDER BY total DESC;

-- Média salarial por departamento, só onde a média passa de 5000
SELECT departamento, AVG(salario) AS media
FROM funcionarios
GROUP BY departamento
HAVING AVG(salario) > 5000
ORDER BY media DESC;`,
      'Se a pergunta é “quantos por…”, “média por…” ou “total por…”, provavelmente há um GROUP BY no caminho.',
      [{ title: 'Cláusulas GROUP BY e HAVING no SQL', channel: 'Bóson Treinamentos', url: 'https://www.youtube.com/watch?v=uD5HW4X4ku8' }],
      {
        objectives: [
          'Usar `COUNT`, `SUM`, `AVG`, `MIN` e `MAX` para resumir colunas.',
          'Agrupar linhas com `GROUP BY` e filtrar grupos com `HAVING`.',
          'Entender a ordem de avaliação de uma consulta SQL.',
        ],
        walkthrough: [
          ['SELECT categoria, COUNT(*) AS total, AVG(preco) AS preco_medio', 'Escolhe a coluna que será agrupada e duas agregações: `COUNT(*)` conta as linhas do grupo e `AVG(preco)` calcula a média dos preços. O `AS` dá um apelido a cada resultado.'],
          ['FROM produtos', 'Indica a tabela de onde os dados são lidos antes de qualquer agrupamento.'],
          ['GROUP BY categoria', 'Junta todas as linhas com a mesma categoria em um grupo. O resultado terá uma linha para cada categoria diferente.'],
          ['HAVING COUNT(*) >= 2', 'Filtra os grupos já formados: ficam apenas as categorias com dois ou mais produtos. É diferente de `WHERE`, que filtraria linhas antes do agrupamento.'],
        ],
        tryIt: {
          prompt: 'Liste `departamento` e a média de `salario` com o apelido `media` na tabela `funcionarios`. Agrupe por `departamento`, mostre apenas grupos com média maior que `5000` e ordene a média em ordem decrescente.',
          starter: '-- escreva sua consulta aqui\n',
          solution: 'SELECT departamento, AVG(salario) AS media\nFROM funcionarios\nGROUP BY departamento\nHAVING AVG(salario) > 5000\nORDER BY media DESC;',
          checks: [
            has('Seleciona departamento e AVG(salario) como media', /SELECT\s+departamento\s*,\s*AVG\s*\(\s*salario\s*\)\s+(?:AS\s+)?media/i),
            has('Agrupa por departamento', /GROUP\s+BY\s+departamento\b/i),
            has('Filtra grupos com HAVING AVG(salario) > 5000', /HAVING\s+AVG\s*\(\s*salario\s*\)\s*>\s*5000\b/i),
            has('Ordena por media em ordem decrescente', /ORDER\s+BY\s+(?:media|AVG\s*\(\s*salario\s*\))\s+DESC/i),
          ],
        },
        mistakes: [
          'Usar `WHERE COUNT(*) > 5`: agregações não podem ir no `WHERE`; use `HAVING` depois do `GROUP BY`.',
          'Colocar no `SELECT` uma coluna que não está no `GROUP BY` nem dentro de uma agregação: o banco pode rejeitar ou devolver um valor sem sentido.',
          'Esquecer o `GROUP BY` ao misturar uma coluna comum com `COUNT(*)`: sem ele a consulta tenta resumir tudo em uma única linha e costuma dar erro.',
        ],
        summary: [
          'Agregações como `COUNT`, `SUM`, `AVG`, `MIN` e `MAX` resumem várias linhas em um valor.',
          '`GROUP BY` forma um grupo por valor diferente e devolve uma linha por grupo.',
          '`WHERE` filtra linhas antes do agrupamento; `HAVING` filtra grupos depois.',
          'A ordem lógica é `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.',
        ],
      },
    ),
    lesson(
      "dml-transacoes",
      "INSERT, UPDATE, DELETE e transações",
      8,
      "Alterar dados com DML, usar transações e proteger a integridade com chaves e restrições.",
      [
        ["Inserindo e alterando dados", "INSERT INTO tabela (colunas) VALUES (valores) cria linhas; é possível inserir várias de uma vez separando os grupos por vírgula. UPDATE tabela SET coluna = valor WHERE condição altera linhas existentes e DELETE FROM tabela WHERE condição remove linhas. Sem WHERE, o comando atinge a tabela inteira."],
        ["Transações", "Uma transação agrupa comandos em uma unidade atômica: ou todos são confirmados com COMMIT, ou todos são desfeitos com ROLLBACK. Em bancos relacionais, comece com BEGIN TRANSACTION (ou BEGIN) e trate erros revertendo a operação. Isso evita estados parciais quando uma etapa falha."],
        ["Integridade e restrições", "PRIMARY KEY identifica cada linha de forma única; FOREIGN KEY liga uma tabela a outra e impede referências inexistentes. NOT NULL exige valor, UNIQUE evita duplicidade e DEFAULT preenche colunas omitidas. As restrições são verificadas pelo banco a cada comando DML."],
        ["Em palavras simples: caderno de pedidos", "INSERT escreve uma linha nova no caderno; UPDATE corrige uma linha existente; DELETE apaga uma linha. Uma transação é passar o pedido inteiro no caixa: ou tudo é registrado de uma vez, ou nada é. A chave estrangeira é a etiqueta que garante que o cliente citado no pedido realmente existe."],
        ["Sintaxe passo a passo", "Use INSERT INTO alunos (nome, nota) VALUES ('Ana', 8); para inserir. Para alterar apenas uma aluna use UPDATE alunos SET nota = 9 WHERE nome = 'Ana'; e para remover DELETE FROM alunos WHERE nome = 'Ana';. Para agrupar, escreva BEGIN TRANSACTION; seguido dos comandos e finalize com COMMIT; ou ROLLBACK; se algo falhar."],
      ],
      "-- Insere uma nova linha\nINSERT INTO alunos (nome, nota) VALUES ('Ana', 8);\n\n-- Atualiza somente a aluna chamada Ana\nUPDATE alunos SET nota = 9 WHERE nome = 'Ana';\n\n-- Remove uma linha específica\nDELETE FROM alunos WHERE nome = 'Bia';\n\n-- Agrupa duas alterações em uma transação\nBEGIN TRANSACTION;\nUPDATE alunos SET nota = 10 WHERE nome = 'Ana';\nINSERT INTO alunos (nome, nota) VALUES ('Bia', 7);\nCOMMIT;\n\n-- Em caso de erro, desfaz tudo:\n-- ROLLBACK;",
      "Antes de rodar um UPDATE ou DELETE, execute a mesma condição WHERE em um SELECT. Se o SELECT retornar as linhas esperadas, o comando de alteração tem chance de acertar.",
      [{"title":"Curso Completo de SQL com SQL Server para Iniciantes","channel":"Bóson Treinamentos","url":"https://www.youtube.com/watch?v=KOhd3R5kLks"}],
      {
        objectives: [
            "Escrever INSERT, UPDATE e DELETE com filtros seguros.",
            "Agrupar operações em transações com COMMIT e ROLLBACK.",
            "Explicar o papel de PRIMARY KEY, FOREIGN KEY, NOT NULL e UNIQUE.",
          ],
        walkthrough: [
          ["INSERT INTO alunos (nome, nota) VALUES ('Ana', 8);", "Insere uma linha nova e associa cada valor à coluna citada na mesma ordem; as demais colunas recebem valores padrão ou nulo."],
          ["UPDATE alunos SET nota = 9 WHERE nome = 'Ana';", "Altera apenas as linhas que satisfazem o WHERE. Sem essa condição, todas as notas da tabela seriam alteradas."],
          ["DELETE FROM alunos WHERE nome = 'Bia';", "Remove as linhas que atendem à condição. Por segurança, confirme com um SELECT antes de executar."],
          ["BEGIN TRANSACTION; ... COMMIT;", "Marca o início da transação; o COMMIT confirma todas as alterações juntas. Se houver erro, ROLLBACK desfaz o que foi feito desde o BEGIN."],
        ],
        tryIt: {
          prompt: "Escreva uma transação que atualiza a nota de 'Ana' para 9 na tabela alunos e confirma a alteração com COMMIT.",
          starter: "-- escreva BEGIN TRANSACTION, UPDATE e COMMIT\n",
          solution: "BEGIN TRANSACTION;\nUPDATE alunos SET nota = 9 WHERE nome = 'Ana';\nCOMMIT;",
          checks: [
            has("Inicia transação com BEGIN", /BEGIN(?:\s+TRANSACTION)?\s*;/),
            has("Atualiza a nota de Ana com WHERE", /UPDATE\s+alunos\s+SET\s+nota\s*=\s*9\s+WHERE\s+nome\s*=\s*'Ana'\s*;/),
            has("Confirma com COMMIT", /COMMIT\s*;/),
          ],
        },
        mistakes: [
            "Esquecer o WHERE em UPDATE ou DELETE: o comando altera ou remove todas as linhas da tabela, incluindo as que deveriam ficar intactas.",
            "Não confirmar nem reverter uma transação: a conexão fica com mudanças pendentes e outras sessões podem ficar bloqueadas.",
            "Tentar inserir uma chave estrangeira que não existe na tabela pai: o banco rejeita o comando para preservar a integridade referencial.",
          ],
        summary: [
            "INSERT cria linhas, UPDATE altera e DELETE remove linhas, normalmente filtradas por WHERE.",
            "Transações agrupam comandos; COMMIT confirma e ROLLBACK desfaz tudo.",
            "Restrições como PRIMARY KEY, FOREIGN KEY, NOT NULL e UNIQUE mantêm a integridade dos dados.",
            "Sempre teste o WHERE com SELECT antes de executar alterações em massa.",
          ],
      },
    ),
    lesson(
      "ddl-indices-normalizacao",
      "DDL, índices e normalização",
      9,
      "Criar tabelas com tipos e restrições, criar índices e organizar os dados até a terceira forma normal.",
      [
        ["Criando tabelas", "CREATE TABLE define colunas, tipos e restrições. Tipos comuns: INTEGER para inteiros, TEXT para textos, REAL para números com casas decimais e DATE ou TIMESTAMP para datas. ALTER TABLE adiciona ou remove colunas e DROP TABLE remove a tabela inteira, usando IF EXISTS para evitar erro."],
        ["Normalização", "A primeira forma normal exige valores atômicos, sem listas dentro de uma célula. A segunda elimina dependências parciais de uma chave composta. A terceira elimina dependências entre colunas que não são chave, deixando cada fato em uma tabela própria e ligando-as por chaves estrangeiras."],
        ["Índices e desempenho", "Um índice acelera filtros e junções na coluna indexada, como uma busca por sobrenome em uma lista telefônica. Crie com CREATE INDEX nome ON tabela (coluna) e avalie a consulta com EXPLAIN QUERY PLAN. Índices ocupam espaço e deixam INSERT e UPDATE mais lentos, então indexe apenas o que é consultado com frequência."],
        ["Privacidade e boas práticas", "Nunca monte SQL concatenando dados do usuário: use consultas parametrizadas para evitar injeção de SQL. Evite SELECT * em produção, limite resultados com LIMIT ao explorar dados e mantenha backups testados antes de qualquer migração."],
        ["Em palavras simples: armário organizado e índice de livro", "Normalizar é organizar o armário: cada coisa em uma gaveta com etiqueta, sem gaveta misturando meias com talheres. Um índice é o sumário de um livro: acelera achar um assunto, mas aumenta o volume do livro e exige atualização quando uma página muda."],
      ],
      "CREATE TABLE produtos (\n  id INTEGER PRIMARY KEY,\n  nome TEXT NOT NULL,\n  preco REAL NOT NULL DEFAULT 0,\n  categoria_id INTEGER,\n  FOREIGN KEY (categoria_id) REFERENCES categorias (id)\n);\n\nCREATE INDEX idx_produtos_nome ON produtos (nome);\n\n-- Consulte o plano para verificar se o índice é usado\nEXPLAIN QUERY PLAN\nSELECT nome, preco FROM produtos WHERE nome = 'Caneca';",
      "Modele primeiro as tabelas e relacionamentos, carregue dados de exemplo e só então crie índices para as consultas que aparecerem como lentas.",
      [{"title":"Cláusulas GROUP BY e HAVING no SQL","channel":"Bóson Treinamentos","url":"https://www.youtube.com/watch?v=uD5HW4X4ku8"}],
      {
        objectives: [
            "Criar tabelas com CREATE TABLE, tipos de dados e restrições principais.",
            "Aplicar as três formas normais para evitar redundância e anomalias.",
            "Criar índices e avaliar seu efeito com EXPLAIN QUERY PLAN.",
          ],
        walkthrough: [
          ["id INTEGER PRIMARY KEY,", "Define a coluna id como inteiro e chave primária: cada linha terá um valor único e não nulo."],
          ["nome TEXT NOT NULL,", "Exige que toda linha tenha um nome preenchido; inserir NULL nessa coluna será rejeitado."],
          ["FOREIGN KEY (categoria_id) REFERENCES categorias (id)", "Garante que toda categoria referenciada exista na tabela categorias, impedindo produtos órfãos."],
          ["CREATE INDEX idx_produtos_nome ON produtos (nome);", "Cria uma estrutura de busca ordenada pelo nome, acelerando filtros e ordenações nessa coluna."],
        ],
        tryIt: {
          prompt: "Crie a tabela produtos com id INTEGER PRIMARY KEY, nome TEXT NOT NULL e preco REAL DEFAULT 0. Depois crie o índice idx_produtos_nome na coluna nome.",
          starter: "-- crie a tabela produtos e o índice idx_produtos_nome\n",
          solution: "CREATE TABLE produtos (\n  id INTEGER PRIMARY KEY,\n  nome TEXT NOT NULL,\n  preco REAL DEFAULT 0\n);\n\nCREATE INDEX idx_produtos_nome ON produtos (nome);",
          checks: [
            has("Cria a tabela produtos", /CREATE\s+TABLE\s+produtos/),
            has("Define id INTEGER PRIMARY KEY", /id\s+INTEGER\s+PRIMARY\s+KEY/),
            has("Define nome TEXT NOT NULL", /nome\s+TEXT\s+NOT\s+NULL/),
            has("Define preco REAL DEFAULT 0", /preco\s+REAL\s+DEFAULT\s+0/),
            has("Cria índice idx_produtos_nome em nome", /CREATE\s+INDEX\s+idx_produtos_nome\s+ON\s+produtos\s*\(\s*nome\s*\)/),
          ],
        },
        mistakes: [
            "Guardar listas ou vários valores na mesma célula: isso viola a primeira forma normal e torna filtros e junções impraticáveis.",
            "Criar índices em todas as colunas por precaução: além de gastar espaço, cada índice atrasa inserções e atualizações.",
            "Concatenar dados do usuário em SQL com sinais de +: isso abre espaço para SQL injection; use parâmetros (?) e passe os valores separadamente.",
          ],
        summary: [
            "CREATE TABLE define colunas, tipos e restrições; ALTER e DROP modificam a estrutura.",
            "As três formas normais reduzem redundância e anomalias separando fatos em tabelas relacionadas.",
            "Índices aceleram leituras específicas e custam desempenho em escritas; use EXPLAIN para conferir.",
            "Consultas parametrizadas e backups testados protegem os dados em produção.",
          ],
      },
    ),
  ],
  exercises: [
    choice(
      'where-antes',
      'Filtrando antes de agrupar',
      'Qual cláusula filtra linhas individuais antes de um `GROUP BY`?',
      ['`HAVING`', '`WHERE`', '`ORDER BY`', '`LIMIT`'],
      1,
      '`WHERE` age sobre cada linha antes de o `GROUP BY` formar os grupos. `HAVING` filtra os grupos já formados, `ORDER BY` só ordena o resultado e `LIMIT` corta a quantidade de linhas no final; nenhum deles substitui o filtro linha a linha.',
      'Pense em qual cláusula aparece antes do GROUP BY na ordem lógica da consulta.',
    ),
    choice(
      'count-total',
      'Contagem de linhas',
      'O que `COUNT(*)` retorna em uma tabela com 12 linhas?',
      ['A soma dos valores da primeira coluna', '12, incluindo linhas com valores nulos', 'Apenas a quantidade de linhas sem nenhum valor nulo', 'Sempre 1'],
      1,
      '`COUNT(*)` conta todas as linhas do grupo, inclusive as que têm valores nulos em alguma coluna. “Soma dos valores” descreve `SUM`, “apenas linhas sem nulo” descreveria `COUNT(coluna)` e “sempre 1” não faz sentido para uma contagem.',
      'O asterisco significa “qualquer linha”, não “qualquer coluna”.',
    ),
    choice(
      'left-join',
      'LEFT JOIN',
      'Em um `LEFT JOIN` de `clientes` com `pedidos`, o que aparece no resultado?',
      ['Somente clientes que têm pedidos', 'Somente pedidos que têm clientes', 'Todos os clientes; quem não tem pedido aparece com NULL nas colunas de pedidos', 'Todos os clientes e todos os pedidos, mesmo sem relação'],
      2,
      'O `LEFT JOIN` preserva todas as linhas da tabela da esquerda (`clientes`). Quem tem pedido aparece com os dados na direita; quem não tem aparece uma vez, com `NULL` nas colunas de `pedidos`. Mostrar só quem tem pedido é papel do `INNER JOIN`, e cruzar tudo sem relação seria um `CROSS JOIN`.',
      'A tabela da esquerda nunca perde linhas em um LEFT JOIN.',
    ),
    choice(
      'where-having',
      'WHERE ou HAVING',
      'Para manter apenas as categorias com mais de 5 produtos, qual cláusula usar?',
      ['`WHERE COUNT(*) > 5`', '`HAVING COUNT(*) > 5`', '`ORDER BY COUNT(*) > 5`', '`LIMIT 5`'],
      1,
      'A condição usa uma agregação (`COUNT(*)`) sobre cada categoria, então pertence ao `HAVING`, que roda depois do `GROUP BY`. O `WHERE` não aceita funções de agregação, `ORDER BY` apenas ordena e `LIMIT 5` cortaria linhas, não filtraria grupos por contagem.',
      'Funções de agregação são filtradas depois do agrupamento.',
    ),
    choice(
      'null-comparacao',
      'Valores nulos',
      'Qual condição encontra clientes cujo telefone está ausente (NULL)?',
      ['`WHERE telefone = NULL`', '`WHERE telefone == NULL`', '`WHERE telefone IS NULL`', '`WHERE telefone = ""`'],
      2,
      'Em SQL, `NULL` significa valor desconhecido, então `= NULL` e `== NULL` nunca dão verdadeiro; o teste correto é `IS NULL` (ou `IS NOT NULL`). Comparar com string vazia (`= ""`) procura um texto vazio, que é diferente de ausência de valor.',
      'Compare nulo com `IS`, não com `=`.',
    ),
    choice(
      'select-colunas',
      'Escolhendo colunas',
      'Qual consulta mostra apenas as colunas `nome` e `cidade` da tabela `clientes`?',
      ['`SELECT * FROM clientes;`', '`SELECT nome, cidade FROM clientes;`', '`SELECT clientes.nome, cidade;`', '`FROM clientes SELECT nome, cidade;`'],
      1,
      'A ordem é sempre `SELECT` (colunas) e depois `FROM` (tabela). `SELECT nome, cidade FROM clientes;` lista só as duas colunas pedidas. `SELECT *` traz todas as colunas, a terceira opção esquece o `FROM` e a última inverte a ordem das cláusulas, o que gera erro.',
      'Comece pelo que quer mostrar e diga de qual tabela vem.',
    ),
    choice(
      'order-by',
      'Ordenação decrescente',
      'O que `ORDER BY preco DESC` faz em uma consulta à tabela `produtos`?',
      ['Mostra apenas 10 produtos', 'Ordena os resultados do preço maior para o menor', 'Soma todos os preços', 'Remove produtos com preço repetido'],
      1,
      '`ORDER BY` define a ordem das linhas e `DESC` significa decrescente, do maior para o menor. Quem limita a quantidade é `LIMIT`, quem soma é `SUM(preco)` e quem remove duplicados é `DISTINCT`; `ORDER BY` não faz nenhuma dessas três coisas.',
      'DESC lembra “descendo”: do maior valor para o menor.',
    ),
    choice(
      'like-padrao',
      'Procurando pelo início do texto',
      'Na tabela `produtos`, qual condição encontra nomes que começam com “Can”, como Caneca e Caneta?',
      ["`WHERE nome = 'Can'`", "`WHERE nome LIKE 'Can%'`", "`WHERE nome LIKE '%Can'`", "`WHERE nome IN ('Can')`"],
      1,
      "No `LIKE`, o símbolo `%` representa qualquer quantidade de caracteres. `'Can%'` procura qualquer texto que comece com Can; `'%Can'` procura os que terminam com Can. O sinal `=` e o `IN` comparam com o texto exato “Can”, então não encontram Caneca nem Caneta.",
      'O `%` no final indica “qualquer coisa depois”.',
    ),
    choice(
      'inner-join-resultado',
      'Quem fica de fora do INNER JOIN',
      'Em um `INNER JOIN` entre `clientes` e `pedidos` feito por `cliente_id`, o que acontece com uma cliente que não tem pedidos?',
      ['Aparece com NULL nas colunas de pedidos', 'Não aparece no resultado', 'Aparece com total 0', 'A consulta dá erro'],
      1,
      'O `INNER JOIN` devolve só as linhas que têm correspondência nas duas tabelas; se a cliente não tem pedido, ela fica de fora. Aparecer com `NULL` nas colunas de pedidos é o comportamento do `LEFT JOIN`, e a consulta não dá erro só porque uma linha ficou sem par.',
      'INNER só mantém quem casa dos dois lados.',
    ),
    choice(
      'group-by-funcao',
      'Função de média',
      'Qual função de agregação calcula a média de uma coluna numérica?',
      ['`SUM()`', '`COUNT()`', '`AVG()`', '`MAX()`'],
      2,
      '`AVG()` é a abreviação de average, ou média: soma os valores e divide pela quantidade. `SUM()` dá o total, `COUNT()` conta linhas ou valores e `MAX()` devolve o maior valor. Todas são agregações, mas só `AVG()` calcula a média.',
      'AVG vem de average, que em inglês significa média.',
    ),
    code(
      'select-clientes',
      'Clientes de Recife',
      'Selecione `nome` e `email` da tabela `clientes`, apenas da cidade `Recife`, ordenando por `nome`.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona nome e email', /SELECT\s+nome\s*,\s*email\s+FROM\s+clientes/i),
        has('Filtra cidade = Recife', /WHERE\s+cidade\s*=\s*'Recife'/i),
        has('Ordena por nome', /ORDER\s+BY\s+nome\b/i),
      ],
      `SELECT nome, email
FROM clientes
WHERE cidade = 'Recife'
ORDER BY nome;`,
      'A consulta escolhe as colunas no `SELECT`, indica a tabela no `FROM`, filtra as linhas com `WHERE` usando aspas simples no texto e ordena o resultado com `ORDER BY nome`. A ordem das cláusulas importa: `WHERE` vem antes de `ORDER BY`.',
      [
        'Você quer ver duas colunas específicas de `clientes` e descartar quem não mora em Recife. Comece lembrando a ordem `SELECT`, `FROM`, `WHERE`, `ORDER BY`.',
        "Use `WHERE cidade = 'Recife'` (aspas simples) e depois `ORDER BY nome` para deixar em ordem alfabética.",
        "Resposta completa: `SELECT nome, email FROM clientes WHERE cidade = 'Recife' ORDER BY nome;` — a solução também fica liberada abaixo.",
      ],
    ),
    code(
      'inner-join-pedidos',
      'Pedidos com o nome do cliente',
      'Liste `c.nome` e `p.total` da tabela `pedidos` (alias `p`) ligada a `clientes` (alias `c`) pelo par `c.id = p.cliente_id`, usando INNER JOIN.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona c.nome e p.total', /SELECT\s+c\.nome\s*,\s*p\.total\s+FROM\s+pedidos\s+(AS\s+)?p/i),
        has('Usa INNER JOIN com clientes', /INNER\s+JOIN\s+clientes\s+(AS\s+)?c\s+ON\s+c\.id\s*=\s*p\.cliente_id/i),
      ],
      `SELECT c.nome, p.total
FROM pedidos AS p
INNER JOIN clientes AS c ON c.id = p.cliente_id;`,
      '`FROM pedidos AS p` define a tabela principal e o apelido `p`. O `INNER JOIN clientes AS c ON c.id = p.cliente_id` diz ao banco como ligar cada pedido ao seu cliente. O `SELECT` então pode usar `c.nome` e `p.total` sem ambiguidade.',
      [
        'Você precisa cruzar `pedidos` e `clientes`. Os apelidos curtos (`p` e `c`) ajudam a indicar de qual tabela vem cada coluna.',
        'Monte `FROM pedidos AS p INNER JOIN clientes AS c ON c.id = p.cliente_id` e selecione `c.nome, p.total`.',
        'Resposta completa: `SELECT c.nome, p.total FROM pedidos AS p INNER JOIN clientes AS c ON c.id = p.cliente_id;` — veja a solução abaixo.',
      ],
    ),
    code(
      'group-having',
      'Contagem por categoria',
      'Liste `categoria` e a contagem de produtos como `total` a partir de `produtos`. Mostre apenas categorias com mais de 5 produtos e ordene por `total` em ordem decrescente.',
      `-- escreva sua consulta aqui
`,
      [
        has('Agrupa por categoria', /GROUP\s+BY\s+categoria\b/i),
        has('Conta linhas com alias total', /COUNT\s*\(\s*\*\s*\)\s+(AS\s+)?total/i),
        has('Filtra grupos com HAVING COUNT(*) > 5', /HAVING\s+COUNT\s*\(\s*\*\s*\)\s*>\s*5\b/i),
        has('Ordena por total DESC', /ORDER\s+BY\s+total\s+DESC/i),
      ],
      `SELECT categoria, COUNT(*) AS total
FROM produtos
GROUP BY categoria
HAVING COUNT(*) > 5
ORDER BY total DESC;`,
      '`GROUP BY categoria` junta os produtos da mesma categoria e `COUNT(*) AS total` conta quantos há em cada grupo. Como o filtro usa uma contagem, ele vai no `HAVING COUNT(*) > 5`, não no `WHERE`. Por fim, `ORDER BY total DESC` usa o apelido criado no `SELECT` para ordenar do maior para o menor.',
      [
        'A pergunta é “quantos produtos por categoria?”. Isso pede agrupamento e contagem; o filtro é sobre o resultado da contagem.',
        'Use `GROUP BY categoria` e `HAVING COUNT(*) > 5`; o apelido `total` pode ser usado no `ORDER BY total DESC`.',
        'Resposta completa: `SELECT categoria, COUNT(*) AS total FROM produtos GROUP BY categoria HAVING COUNT(*) > 5 ORDER BY total DESC;` — solução liberada abaixo.',
      ],
    ),
    code(
      'update-estoque',
      'Atualizando dados',
      'Atualize a coluna `estoque` para `0` na tabela `produtos` apenas para o produto com `id = 7`.',
      `-- escreva seu comando aqui
`,
      [
        has('Usa UPDATE produtos', /UPDATE\s+produtos\b/i),
        has('Define estoque = 0', /SET\s+estoque\s*=\s*0\b/i),
        has('Filtra pelo id 7', /WHERE\s+id\s*=\s*7\s*;?/i),
      ],
      `UPDATE produtos
SET estoque = 0
WHERE id = 7;`,
      '`UPDATE produtos` diz qual tabela será alterada; `SET estoque = 0` escolhe a coluna e o novo valor; `WHERE id = 7` limita a mudança a uma única linha. Sem o `WHERE`, todos os produtos ficariam com estoque zero.',
      [
        'Você vai mudar o valor de uma coluna em uma linha específica. Lembre que uma alteração sem condição atinge a tabela inteira.',
        'Comece com `UPDATE produtos SET estoque = 0` e termine filtrando pelo `id` certo com `WHERE`.',
        'Resposta completa: `UPDATE produtos SET estoque = 0 WHERE id = 7;` — a solução está liberada abaixo.',
      ],
    ),
    code(
      'media-por-departamento',
      'Média salarial por departamento',
      'Selecione `departamento` e a média de `salario` como `media` da tabela `funcionarios`, agrupando por departamento e mantendo só grupos com média maior que 5000.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona departamento e AVG(salario) como media', /SELECT\s+departamento\s*,\s*AVG\s*\(\s*salario\s*\)\s+(AS\s+)?media/i),
        has('Agrupa por departamento', /GROUP\s+BY\s+departamento\b/i),
        has('Filtra média maior que 5000', /HAVING\s+AVG\s*\(\s*salario\s*\)\s*>\s*5000\b/i),
      ],
      `SELECT departamento, AVG(salario) AS media
FROM funcionarios
GROUP BY departamento
HAVING AVG(salario) > 5000;`,
      '`AVG(salario) AS media` calcula a média e dá um nome ao resultado. `GROUP BY departamento` forma um grupo por departamento, e `HAVING AVG(salario) > 5000` mantém só os grupos cuja média passa de 5000. A agregação é repetida no `HAVING` porque a maioria dos bancos não aceita o apelido `media` nessa cláusula.',
      [
        'A média é uma agregação, então o filtro por média acontece depois do agrupamento, no `HAVING`.',
        'Use `SELECT departamento, AVG(salario) AS media FROM funcionarios GROUP BY departamento` e depois `HAVING AVG(salario) > 5000`.',
        'Resposta completa: `SELECT departamento, AVG(salario) AS media FROM funcionarios GROUP BY departamento HAVING AVG(salario) > 5000;` — solução abaixo.',
      ],
    ),
    code(
      'select-produtos-estoque',
      'Produtos com estoque e limite',
      'Selecione `nome` e `preco` da tabela `produtos`, mostrando apenas os produtos com `estoque` maior que `10`. Ordene pelo `preco` em ordem crescente e limite o resultado a `5` linhas.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona nome e preco de produtos', /SELECT\s+nome\s*,\s*preco\s+FROM\s+produtos/i),
        has('Filtra estoque maior que 10', /WHERE\s+estoque\s*>\s*10\b/i),
        has('Ordena por preco crescente', /ORDER\s+BY\s+preco(?:\s+ASC)?\b/i),
        has('Limita o resultado a 5 linhas', /LIMIT\s+5\b/i),
      ],
      `SELECT nome, preco
FROM produtos
WHERE estoque > 10
ORDER BY preco ASC
LIMIT 5;`,
      'O `SELECT` escolhe as duas colunas, `FROM produtos` indica a tabela e `WHERE estoque > 10` descarta quem tem pouco estoque. `ORDER BY preco ASC` coloca os mais baratos primeiro (`ASC` é opcional, pois é o padrão) e `LIMIT 5` pega só as cinco primeiras linhas já ordenadas.',
      [
        'A consulta tem quatro partes: colunas, tabela, filtro e ordem. O limite entra por último, depois de ordenar.',
        'Use `WHERE estoque > 10`, `ORDER BY preco` e `LIMIT 5`; a cláusula `LIMIT` fica no final.',
        'Resposta completa: `SELECT nome, preco FROM produtos WHERE estoque > 10 ORDER BY preco ASC LIMIT 5;` — solução liberada abaixo.',
      ],
    ),
    code(
      'clientes-sem-pedidos',
      'Clientes sem pedidos',
      'Liste `nome` e `email` dos clientes que ainda não fizeram nenhum pedido. Use `clientes` com alias `c`, faça `LEFT JOIN` com `pedidos` (alias `p`) pela condição `p.cliente_id = c.id` e filtre apenas as linhas em que `p.id IS NULL`.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona c.nome e c.email de clientes', /SELECT\s+c\.nome\s*,\s*c\.email\s+FROM\s+clientes\s+(?:AS\s+)?c/i),
        has('Usa LEFT JOIN em pedidos pela chave', /LEFT\s+JOIN\s+pedidos\s+(?:AS\s+)?p\s+ON\s+p\.cliente_id\s*=\s*c\.id/i),
        has('Filtra pedidos ausentes com IS NULL', /WHERE\s+p\.id\s+IS\s+NULL/i),
      ],
      `SELECT c.nome, c.email
FROM clientes AS c
LEFT JOIN pedidos AS p ON p.cliente_id = c.id
WHERE p.id IS NULL;`,
      'O `LEFT JOIN` mantém todos os clientes, inclusive os que não têm pedido. Para quem não tem, as colunas de `pedidos` vêm como `NULL`, então `WHERE p.id IS NULL` deixa apenas esses clientes. Se você usasse `INNER JOIN`, justamente eles sumiriam do resultado.',
      [
        'Você quer os clientes sem pedido, ou seja, os que sobram no `LEFT JOIN` com as colunas de pedidos vazias.',
        'Use `FROM clientes AS c LEFT JOIN pedidos AS p ON p.cliente_id = c.id` e filtre com `WHERE p.id IS NULL`.',
        'Resposta completa: `SELECT c.nome, c.email FROM clientes AS c LEFT JOIN pedidos AS p ON p.cliente_id = c.id WHERE p.id IS NULL;` — veja abaixo.',
      ],
    ),
    code(
      'total-pedidos-cliente',
      'Total gasto por cliente',
      'Mostre o `nome` de cada cliente e a soma dos valores de seus pedidos com o apelido `total_gasto`. Una `clientes` (alias `c`) e `pedidos` (alias `p`) com `INNER JOIN` por `p.cliente_id = c.id`, agrupe por `c.nome` e ordene do maior gasto para o menor.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona c.nome e SUM(p.total) AS total_gasto', /SELECT\s+c\.nome\s*,\s*SUM\s*\(\s*p\.total\s*\)\s+(?:AS\s+)?total_gasto/i),
        has('Usa INNER JOIN entre clientes e pedidos', /INNER\s+JOIN\s+pedidos\s+(?:AS\s+)?p\s+ON\s+p\.cliente_id\s*=\s*c\.id/i),
        has('Agrupa por cliente', /GROUP\s+BY\s+c\.nome/i),
        has('Ordena por total_gasto DESC', /ORDER\s+BY\s+total_gasto\s+DESC/i),
      ],
      `SELECT c.nome, SUM(p.total) AS total_gasto
FROM clientes AS c
INNER JOIN pedidos AS p ON p.cliente_id = c.id
GROUP BY c.nome
ORDER BY total_gasto DESC;`,
      'Cada linha do `INNER JOIN` é um pedido com o nome do cliente. O `GROUP BY c.nome` junta os pedidos de cada pessoa em uma linha, e `SUM(p.total) AS total_gasto` soma os valores do grupo. `ORDER BY total_gasto DESC` usa o apelido para mostrar primeiro quem gastou mais. Clientes sem pedidos não aparecem por causa do `INNER JOIN`.',
      [
        'Junte as tabelas primeiro e pense que cada linha resultante é um pedido; depois será preciso agrupar por cliente e somar.',
        'Use `SUM(p.total) AS total_gasto`, `GROUP BY c.nome` e `ORDER BY total_gasto DESC` junto com o `INNER JOIN`.',
        'Resposta completa: `SELECT c.nome, SUM(p.total) AS total_gasto FROM clientes AS c INNER JOIN pedidos AS p ON p.cliente_id = c.id GROUP BY c.nome ORDER BY total_gasto DESC;` — solução abaixo.',
      ],
    ),
    code(
      'produtos-like',
      'Produtos que começam com Can',
      'Liste `nome` e `preco` dos produtos cujo `nome` começa com “Can” e cujo `preco` é menor ou igual a `30`. Ordene pelo `preco` em ordem crescente.',
      `-- escreva sua consulta aqui
`,
      [
        has('Seleciona nome e preco de produtos', /SELECT\s+nome\s*,\s*preco\s+FROM\s+produtos/i),
        has('Usa LIKE com Can%', /WHERE\s+nome\s+LIKE\s+'Can%'/i),
        has('Filtra preco menor ou igual a 30', /preco\s*<=\s*30\b/i),
        has('Ordena por preco', /ORDER\s+BY\s+preco\b/i),
      ],
      `SELECT nome, preco
FROM produtos
WHERE nome LIKE 'Can%'
  AND preco <= 30
ORDER BY preco;`,
      "`LIKE 'Can%'` compara o texto com o padrão: “Can” no início e `%` significando qualquer sequência de caracteres depois. O `AND preco <= 30` acrescenta uma segunda condição, então as duas precisam ser verdadeiras. `ORDER BY preco` mostra os mais baratos primeiro.",
      [
        'Para procurar um começo de texto use `LIKE` com `%` no final; para juntar duas condições use `AND`.',
        "A cláusula fica `WHERE nome LIKE 'Can%' AND preco <= 30` e a ordenação `ORDER BY preco`.",
        "Resposta completa: `SELECT nome, preco FROM produtos WHERE nome LIKE 'Can%' AND preco <= 30 ORDER BY preco;` — solução liberada abaixo.",
      ],
    ),
    code(
      'aumento-salario-rh',
      'Aumento para o departamento RH',
      'Aumente em 10% o `salario` de todos os funcionários do departamento `RH`. Use `UPDATE` na tabela `funcionarios`, multiplicando o salário atual por `1.1` e filtrando pelo departamento.',
      `-- escreva seu comando aqui
`,
      [
        has('Atualiza a tabela funcionarios', /UPDATE\s+funcionarios\b/i),
        has('Multiplica salario por 1.1', /SET\s+salario\s*=\s*salario\s*\*\s*1\.1\b/i),
        has('Filtra departamento RH', /WHERE\s+departamento\s*=\s*'RH'/i),
      ],
      `UPDATE funcionarios
SET salario = salario * 1.1
WHERE departamento = 'RH';`,
      "`UPDATE funcionarios` escolhe a tabela; `SET salario = salario * 1.1` usa o valor atual de cada linha e acrescenta 10%; `WHERE departamento = 'RH'` garante que só as pessoas do RH sejam alteradas. Sem o `WHERE`, o aumento valeria para todos os funcionários.",
      [
        'Você precisa alterar apenas um grupo de linhas e calcular o novo salário a partir do valor que já está na coluna.',
        "Use `UPDATE funcionarios SET salario = salario * 1.1` e restrinja com `WHERE departamento = 'RH'`.",
        "Resposta completa: `UPDATE funcionarios SET salario = salario * 1.1 WHERE departamento = 'RH';` — a solução está abaixo.",
      ],
    ),
  ],
});
