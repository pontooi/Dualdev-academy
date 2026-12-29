import { track, lesson, choice, code, has } from '../schema.js';

export default track({
  id: 'github',
  name: 'GitHub',
  monogram: 'Gh',
  category: 'ferramentas',
  level: 'Do zero',
  description: 'Versionamento com Git e colaboração no GitHub: commits, branches, pull requests e README.',
  starter: `# Meu projeto

Uma descrição curta do que o projeto faz.

## Como rodar

\`\`\`bash
git clone https://github.com/seu-usuario/meu-projeto.git
\`\`\``,
  practice: [
    'Crie uma pasta nova, rode `git init` e faça seu primeiro commit com um arquivo `README.md`.',
    'Crie uma branch `feat/estudos`, faça um commit nela e envie para o GitHub com `git push -u origin feat/estudos`.',
    'Escreva um README com título, descrição, lista de funcionalidades e um bloco de código com os comandos para rodar o projeto.',
    'Monte um arquivo `.gitignore` com `node_modules/` e `.env` e explique em uma frase por que segredos não devem ser versionados.',
  ],
  lessons: [
    lesson(
      'git-conceitos',
      'Git, GitHub e o ciclo de um commit',
      10,
      'Entender onde o Git atua e registrar alterações com o fluxo status → add → commit.',
      [
        ['Git e GitHub não são a mesma coisa', 'Git é um programa de **controle de versão** que roda no seu computador e guarda a história dos arquivos ao longo do tempo. GitHub é um site que hospeda repositórios Git e facilita a colaboração com pull requests, issues e revisões. Você pode usar Git sem internet e sem GitHub; o GitHub só funciona como parceiro do Git.'],
        ['Repositório e commit em palavras simples', 'Um **repositório** é uma pasta do projeto que o Git acompanha, com uma pasta escondida chamada `.git` guardando o histórico. Um **commit** é como uma foto do projeto naquele instante, com data, autor e uma mensagem. Cada commit guarda o que mudou em relação ao anterior, então dá para voltar a qualquer versão com segurança.'],
        ['As três áreas do Git', 'O Git trabalha com três lugares. O **diretório de trabalho** são os arquivos que você edita. A **área de preparação** (staging) guarda o que vai entrar no próximo commit; é para lá que `git add` leva as mudanças. O **repositório local** guarda os commits já salvos. O comando `git status` mostra em qual dessas áreas cada alteração está.'],
        ['Os primeiros comandos, passo a passo', 'Comece com `git init` para criar o repositório na pasta atual. Depois de editar arquivos, use `git add .` para preparar tudo e `git commit -m "mensagem"` para salvar o retrato. A mensagem deve explicar a mudança em poucas palavras. Por fim, `git log --oneline` mostra o histórico resumido, um commit por linha.'],
        ['Enviando e trazendo do GitHub', 'O repositório no GitHub é chamado de **remoto** e costuma receber o apelido `origin`. O comando `git push -u origin main` envia seus commits locais para lá e liga a branch local à remota. Já `git pull` traz as novidades do remoto e junta com o seu trabalho. Para copiar um projeto que já existe, use `git clone` com a URL do repositório.'],
      ],
      `#1. Cria o repositório local (a pasta oculta .git)
git init

#2. Mostra o que mudou e ainda não foi salvo
git status

#3. Coloca todos os arquivos na área de preparação
git add .

#4. Salva um retrato dos arquivos com uma mensagem
git commit -m "chore: cria estrutura inicial"

#5. Mostra o histórico resumido (um commit por linha)
git log --oneline

#6. Envia a branch main para o GitHub e passa a acompanhá-la
git push -u origin main`,
      'Commits pequenos e com mensagem clara contam a história do projeto e facilitam reverter erros.',
      [{ title: '01. Introdução – Git e Github para Iniciantes', channel: 'Willian Justen', url: 'https://www.youtube.com/watch?v=IBClN6VpJDw' }],
      {
        objectives: [
          'Explicar a diferença entre Git e GitHub em poucas palavras.',
          'Registrar alterações com o ciclo `git status`, `git add` e `git commit`.',
          'Entender o que são repositório local, repositório remoto e branch `main`.',
        ],
        walkthrough: [
          ['git init', 'Cria a pasta oculta `.git` na pasta atual e transforma aquele diretório em um repositório, começando o histórico do zero.'],
          ['git add .', 'O ponto final significa "esta pasta e as subpastas". O comando leva as alterações para a área de preparação; ele ainda não salva o commit.'],
          ['git commit -m "chore: cria estrutura inicial"', 'Salva um retrato de tudo que estava preparado. O `-m` permite escrever a mensagem na própria linha de comando.'],
          ['git push -u origin main', 'Envia os commits da branch `main` para o remoto chamado `origin`. O `-u` liga a branch local à remota, então depois basta `git push`.'],
        ],
        tryIt: {
          prompt: 'Inicialize um repositório Git, rode o comando que mostra o estado dos arquivos, prepare todos os arquivos com `git add .` e crie um commit com a mensagem `chore: primeiro commit`.',
          starter: '# escreva os comandos aqui\n',
          solution: 'git init\ngit status\ngit add .\ngit commit -m "chore: primeiro commit"',
          checks: [
            has('Inicializa o repositório com git init', /^git\s+init\s*$/m),
            has('Mostra o estado com git status', /^git\s+status\s*$/m),
            has('Prepara todos os arquivos com git add .', /^git\s+add\s+\.\s*$/m),
            has('Cria commit com a mensagem pedida', /git\s+commit\s+-m\s+["']chore:\s+primeiro commit["']/),
          ],
        },
        mistakes: [
          'Achar que `git add` já salva o commit: ele só prepara os arquivos; o salvamento acontece no `git commit`.',
          'Escrever mensagens vagas como "alterações": prefira frases curtas que expliquem o que mudou, como "chore: cria estrutura inicial".',
          'Confundir Git com GitHub: sem internet você ainda usa Git para versionar; o GitHub só hospeda e colabora.',
        ],
        summary: [
          'Git é o programa local de controle de versão; GitHub é o site que hospeda repositórios Git.',
          'O caminho de um commit é editar, `git add` para preparar e `git commit -m "..."` para salvar.',
          '`git status` mostra o estado atual e `git log --oneline` mostra o histórico resumido.',
          '`git push` envia commits e `git pull` traz novidades do repositório remoto.',
        ],
      },
    ),
    lesson(
      'branches-pull-requests',
      'Branches, merge e pull requests',
      10,
      'Isolar trabalho em branches e propor mudanças por meio de pull requests.',
      [
        ['Em palavras simples: o que é uma branch?', 'Imagine que a branch `main` é o caderno oficial do projeto. Uma **branch** é uma cópia paralela desse caderno para você escrever uma ideia nova sem risco. Enquanto você trabalha na branch `feat/login`, a `main` continua estável. Quando a ideia fica pronta e testada, as duas versões são unidas em um **merge**.'],
        ['Criando e trocando de branch', 'Para criar uma branch e já entrar nela, use `git switch -c feat/login`. Em tutoriais antigos você verá `git checkout -b feat/login`, que faz o mesmo. Para voltar à principal, rode `git switch main`. O comando `git branch` lista as branches locais e marca com `*` aquela em que você está. Trocar de branch muda os arquivos na sua pasta.'],
        ['Merge e conflitos sem susto', 'Para juntar o trabalho, volte para a `main` com `git switch main`, atualize com `git pull` e rode `git merge feat/login`. Se as duas branches mudaram partes diferentes do arquivo, o Git combina sozinho. Se mudaram a mesma linha, aparece um **conflito**: o Git marca as duas versões no arquivo, você escolhe o texto final, salva e conclui o commit.'],
        ['Pull request no GitHub', 'Um **pull request** (PR) é um pedido para juntar uma branch na outra dentro do GitHub. Nele aparecem as diferenças, o espaço para comentários e as verificações automáticas. O pull request não é um comando do Git: é uma ferramenta de revisão do GitHub. Depois da aprovação, o botão de merge integra as mudanças.'],
        ['Boas práticas para iniciantes', 'Crie uma branch por objetivo, com nomes claros como `feat/login`, `fix/erro-total` ou `docs/readme`. Faça commits pequenos e abra pull requests curtos, fáceis de revisar. Antes de pedir revisão, rode o projeto e leia o diff para conferir se não entrou arquivo esquecido. E nunca misture correção de bug com nova funcionalidade no mesmo PR.'],
      ],
      `#1. Cria a branch feat/login e já entra nela
git switch -c feat/login

#2. Prepara e salva o trabalho feito na branch
git add .
git commit -m "feat: adiciona tela de login"

#3. Envia a branch para o GitHub (o -u liga local e remota)
git push -u origin feat/login

#4. No GitHub, abra o pull request de feat/login para main.
#5. Depois do merge, de volta ao computador:
git switch main
#6. (no seu terminal, rode git pull e git merge feat/login)`,
      'Uma branch por objetivo. Evite misturar correção de bug, nova funcionalidade e refatoração no mesmo pull request.',
      [
        { title: 'Git branch e Git merge – Git e GitHub #03', channel: 'Gustavo Caetano', url: 'https://www.youtube.com/watch?v=gcOhd8rvBOc' },
        { title: 'Curso gratuito Git e Github #14 – Fazendo Pull Request', channel: 'Tiago Matos', url: 'https://www.youtube.com/watch?v=RNbKd8cD0LI' },
      ],
      {
        objectives: [
          'Criar uma branch com `git switch -c` e voltar para a `main`.',
          'Explicar o que é merge, conflito e pull request.',
          'Enviar uma branch para o GitHub com `git push -u origin`.',
        ],
        walkthrough: [
          ['git switch -c feat/login', 'Cria uma branch nova chamada `feat/login` a partir da branch atual e já muda para ela. Tudo que for commitado agora fica só nessa branch.'],
          ['git commit -m "feat: adiciona tela de login"', 'Salva o trabalho na branch atual. O prefixo `feat:` indica que é uma funcionalidade nova.'],
          ['git push -u origin feat/login', 'Envia a branch para o GitHub. O `-u` conecta a branch local à remota, então os próximos envios usam só `git push`.'],
          ['git switch main', 'Volta para a branch principal. O trabalho da branch `feat/login` ainda não está aqui: ele só entra depois de um pull request ou de um `git merge`.'],
        ],
        tryIt: {
          prompt: 'Crie e entre na branch `feat/perfil`, prepare os arquivos com `git add .`, faça um commit com a mensagem `feat: cria pagina de perfil`, envie a branch para o remoto `origin` com upstream e, no final, volte para a branch `main`.',
          starter: '# escreva os comandos aqui\n',
          solution: 'git switch -c feat/perfil\ngit add .\ngit commit -m "feat: cria pagina de perfil"\ngit push -u origin feat/perfil\ngit switch main',
          checks: [
            has('Cria e entra na branch feat/perfil', /git\s+(?:switch\s+-c|checkout\s+-b)\s+feat\/perfil\b/),
            has('Faz commit com a mensagem pedida', /git\s+commit\s+-m\s+["']feat:\s+cria pagina de perfil["']/),
            has('Envia feat/perfil com upstream para origin', /git\s+push\s+-u\s+origin\s+feat\/perfil\b/),
            has('Volta para a branch main', /git\s+(?:switch|checkout)\s+main\b/),
          ],
        },
        mistakes: [
          'Criar a branch e continuar editando na `main`: use `git switch -c nome-da-branch` antes de mexer nos arquivos.',
          'Abrir um pull request enorme misturando vários assuntos: prefira branches e PRs pequenos, com um objetivo por vez.',
          'Resolver um conflito apagando a versão da outra pessoa sem conversar: leia as duas partes, combine o que faz sentido e rode os testes.',
        ],
        summary: [
          'Branch é uma linha de desenvolvimento paralela: commits nela não mudam a `main` até o merge.',
          '`git switch -c nome` cria e entra em uma branch; `git switch main` volta para a principal.',
          'Pull request é o pedido de revisão e integração de uma branch no GitHub.',
          'Conflitos acontecem quando as duas branches mudam o mesmo trecho, e você resolve escolhendo o texto final.',
        ],
      },
    ),
    lesson(
      'readme-colaboracao',
      'README, Markdown e colaboração',
      10,
      'Documentar um repositório e colaborar sem poluir o histórico nem versionar segredos.',
      [
        ['O que é Markdown?', 'Markdown é uma forma simples de escrever texto formatado usando símbolos do teclado. Arquivos com extensão `.md` são lidos pelo GitHub e viram títulos, listas, negrito e blocos de código. Por exemplo, `# Título` cria um título grande, `**importante**` deixa a palavra em negrito e `código` entre crases destaca um comando no meio do texto.'],
        ['Os recursos que você mais vai usar', 'Títulos usam `#` até `######`, sempre com um espaço depois. Listas começam com `-` ou `*`; links usam `[texto](https://exemplo.com)`; blocos de código ficam entre três crases, com a linguagem logo depois, como `bash`. Para tarefas, `- [ ]` cria caixa vazia e `- [x]` caixa marcada. Já uma linha iniciada por `>` vira citação.'],
        ['Um README que ajuda de verdade', 'O **README** é a porta de entrada do repositório e, por convenção, fica em um arquivo `README.md`. Um bom README diz em uma frase o que o projeto faz, mostra como instalar e rodar, lista funcionalidades e explica como contribuir ou a licença. Escreva para quem chegou hoje: comandos copiáveis e testados valem mais do que textos longos.'],
        ['O que não versionar: .gitignore', 'Alguns arquivos não devem entrar no Git. O `.gitignore` lista o que deve ser ignorado, como `node_modules/`, pastas de build e arquivos `.env` com senhas e chaves. Segredo commitado continua no histórico mesmo depois de apagado. Se isso acontecer, troque a chave imediatamente. Para documentar as variáveis necessárias, crie um `.env.example` sem valores reais.'],
        ['Commits que comunicam', 'Uma mensagem de commit é um recado para o seu eu do futuro e para o time. O padrão **Conventional Commits** começa com um tipo (`feat:` para funcionalidade nova, `fix:` para correção, `docs:` para documentação e `chore:` para tarefas gerais) e depois um resumo curto no imperativo, como `feat: adiciona login`. Assim o histórico fica fácil de ler.'],
      ],
      `# Taskly

Organizador de tarefas simples, feito em JavaScript.

## Funcionalidades
- Criar tarefas
- Marcar como concluída

## Como rodar
\`\`\`bash
npm install
npm run dev
\`\`\`

## Licença
MIT`,
      'Um README com instruções testadas economiza tempo de quem chega depois — inclusive o seu.',
      [
        { title: 'Básico da Linguagem Markdown para usar no GitHub', channel: 'Renato Coelho', url: 'https://www.youtube.com/watch?v=mU8Pnbtpi8g' },
        { title: 'Curso gratuito Git e Github #14 – Fazendo Pull Request', channel: 'Tiago Matos', url: 'https://www.youtube.com/watch?v=RNbKd8cD0LI' },
      ],
      {
        objectives: [
          'Escrever títulos, listas, links e blocos de código em Markdown.',
          'Montar um README claro com o que o projeto faz e como rodar.',
          'Usar `.gitignore` e mensagens de commit padronizadas para colaborar melhor.',
        ],
        walkthrough: [
          ['# Taskly', 'O `#` seguido de espaço cria o título de nível 1, o maior da página. É o nome do projeto e costuma ser a primeira linha do README.'],
          ['- Criar tarefas', 'Linhas que começam com `-` (ou `*`) seguidas de espaço viram itens de lista. Aqui listamos as funcionalidades do projeto de forma rápida de ler.'],
          ['```bash / npm install', 'Três crases abrem um bloco de código; a palavra `bash` depois delas indica a linguagem para colorir os comandos. O bloco só fecha com outras três crases.'],
          ['## Licença', 'O `##` cria um título de nível 2, usado para separar seções dentro do README, como "Como rodar" e "Licença".'],
        ],
        tryIt: {
          prompt: 'Complete o README com um parágrafo curto de descrição e uma lista com os itens "Instalação" e "Uso". O título `# Meu Projeto` já está pronto.',
          starter: '# Meu Projeto\n',
          solution: '# Meu Projeto\n\nUma aplicação simples para organizar tarefas do dia a dia.\n\n## Como usar\n\n- Instalação\n- Uso',
          checks: [
            has('Mantém o título h1 "Meu Projeto"', /^#\s+Meu Projeto\s*$/m),
            has('Tem um parágrafo de descrição', /^(?!<!--)[^#\-\n<].{14,}$/m),
            has('Tem o item de lista "Instalação"', /^[-*]\s+Instalação\s*$/m),
            has('Tem o item de lista "Uso"', /^[-*]\s+Uso\s*$/m),
          ],
        },
        mistakes: [
          'Esquecer o espaço depois do `#` (`#Título` não vira título): em Markdown precisamos de `# Título`.',
          'Comitar o arquivo `.env` com senhas e chaves: adicione `.env` ao `.gitignore`; se vazar, revogue a chave.',
          'Escrever o README só para você: inclua o que o projeto faz e comandos testados para quem está chegando.',
        ],
        summary: [
          'Markdown usa símbolos simples: `#` para títulos, `-` para listas, crases para código e `[texto](url)` para links.',
          'O README é a porta de entrada do projeto e deve explicar o que faz e como rodar.',
          '`.gitignore` evita versionar `node_modules/`, builds e arquivos com segredos.',
          'Conventional Commits padroniza mensagens com `feat:`, `fix:`, `docs:` e `chore:`.',
        ],
      },
    ),
    lesson(
      "historico-conflitos",
      "Histórico, conflitos e desfazer",
      8,
      "Inspecionar o histórico, resolver conflitos de merge e desfazer alterações com segurança.",
      [
        ["Lendo o histórico", "git log --oneline --graph --all mostra os commits em uma linha, o grafo de branches e todas as refs. git diff compara a árvore de trabalho com o staging area e git show detalha um commit. Esses comandos ajudam a entender o que mudou antes de decidir como agir."],
        ["Desfazendo alterações", "git restore arquivo descarta mudanças locais não commits; git restore --staged arquivo tira do staging. git revert cria um novo commit que inverte um commit antigo, preservando o histórico. Evite git reset --hard em branches compartilhadas porque reescreve o passado para quem já puxou."],
        ["Resolvendo conflitos", "Quando duas branches alteram a mesma linha, o merge para e grava marcadores <<<<<<<, ======= e >>>>>>> no arquivo. Edite o trecho deixando o conteúdo final desejado, remova os marcadores, marque como resolvido com git add e finalize com git commit."],
        ["Em palavras simples: diário e fila de edições", "O histórico é o diário do projeto: cada commit é uma página datada. Um conflito acontece quando duas pessoas editaram a mesma frase do diário e o Git pede que você decida qual versão fica. Revert é uma nova página dizendo “a página anterior não vale mais”, sem rasgar o diário."],
        ["Sintaxe passo a passo", "Para investigar use git log --oneline -n 10 e git show <hash>. Para desfazer um commit publicado use git revert <hash>. Durante um conflito, abra o arquivo, apague as linhas com <<<<<<<, ======= e >>>>>>>, deixe o código correto, rode git add arquivo e finalize com git commit. Para cancelar o merge use git merge --abort."],
      ],
      "# Ver o histórico recente\ngit log --oneline --graph --all -n 10\n\n# Inspecionar um commit específico\ngit show a1b2c3d\n\n# Desfazer um commit já publicado sem reescrever o histórico\ngit revert a1b2c3d\n\n# Durante um conflito: editar o arquivo, remover os marcadores,\n# manter o conteúdo final e então:\ngit add arquivo.js\ngit commit -m \"fix: resolve conflito no merge\"\n\n# Cancelar o merge antes de concluir\ngit merge --abort",
      "Antes de rodar qualquer comando que descarta alterações, confira com git status e git diff. O histórico do Git é seguro, mas mudanças não commitadas podem se perder.",
      [{"title":"Git branch e Git merge – Git e GitHub #03","channel":"Gustavo Caetano","url":"https://www.youtube.com/watch?v=gcOhd8rvBOc"}],
      {
        objectives: [
            "Inspecionar commits e diferenças com git log, git show e git diff.",
            "Escolher entre restore, revert e reset para desfazer mudanças.",
            "Resolver conflitos de merge removendo os marcadores e finalizando o commit.",
          ],
        walkthrough: [
          ["git log --oneline --graph --all -n 10", "Mostra os últimos dez commits resumidos em uma linha, com o desenho das branches e merges."],
          ["git show a1b2c3d", "Exibe autor, data, mensagem e o diff completo do commit indicado, útil para entender uma mudança passada."],
          ["git revert a1b2c3d", "Cria um novo commit que aplica a operação inversa. O commit original continua no histórico, por isso é seguro em branches compartilhadas."],
          ["git add arquivo.js && git commit -m \"...\"", "Depois de remover os marcadores e deixar o conteúdo final correto, marca o arquivo como resolvido e conclui o merge."],
        ],
        tryIt: {
          prompt: "Resolva um conflito de merge: o arquivo está com marcadores <<<<<<<, ======= e >>>>>>>, e o conteúdo final deve ser apenas a linha console.log(\"ok\");. Entregue o arquivo resolvido, sem marcadores.",
          starter: "<<<<<<< HEAD\n// versão da main\n=======\n// versão da feature\n>>>>>>> feature\n",
          solution: "console.log(\"ok\");",
          checks: [
            has("Mantém console.log(\"ok\")", /console\.log\s*\(\s*"ok"\s*\)\s*;/),
          ],
        },
        mistakes: [
            "Usar git reset --hard em uma branch compartilhada: os commits são reescritos e quem já puxou fica com histórico divergente. Prefira git revert.",
            "Esquecer de remover os marcadores <<<<<<< e >>>>>>> antes do commit: o arquivo fica com sintaxe inválida e o projeto quebra.",
            "Descartar alterações locais com git restore sem conferir o diff: mudanças que não foram commitadas são perdidas definitivamente.",
          ],
        summary: [
            "git log, git diff e git show permitem entender o histórico antes de agir.",
            "restore descarta mudanças locais; revert desfaz um commit preservando o histórico.",
            "Conflitos são resolvidos editando o arquivo, removendo marcadores, adicionando ao staging e concluindo o commit.",
            "git merge --abort cancela um merge em andamento antes de finalizar.",
          ],
      },
    ),
    lesson(
      "actions-seguranca",
      "GitHub Actions, releases e segurança",
      9,
      "Automatizar testes com GitHub Actions, publicar versões e proteger credenciais no repositório.",
      [
        ["GitHub Actions", "Um workflow é um arquivo YAML em .github/workflows. Ele define gatilhos com on (push, pull_request, schedule), um ou mais jobs e uma lista de steps. Cada step pode usar uma action pronta com uses, como actions/checkout, ou rodar um comando com run."],
        ["Testes em CI", "Rodar npm test ou o comando de testes a cada push e pull request detecta regressões antes do merge. Jobs rodam em máquinas virtuais descartáveis (ubuntu-latest, por exemplo). Guarde o resultado dos testes como status check obrigatório na branch principal."],
        ["Releases e versionamento", "Tags marcam versões: git tag -a v1.0.0 -m \"Primeira versão\" e git push --tags. O padrão SemVer usa MAJOR.MINOR.PATCH. No GitHub, uma Release associa uma tag a notas de mudança e artefatos para download."],
        ["Segredos e segurança", "Nunca grave tokens, senhas ou arquivos .env no repositório: o histórico preserva tudo. Use GitHub Secrets para guardar credenciais e expor apenas via ${{ secrets.NOME }} no workflow. Ative Dependabot, branch protection e revisão de pull requests para reduzir riscos."],
        ["Em palavras simples: esteira automática e cofre", "O GitHub Actions é uma esteira que roda verificações cada vez que você empurra código, como um inspetor de qualidade automático. Uma Release é a etiqueta de uma linha de montagem concluída. GitHub Secrets é um cofre: o workflow usa o conteúdo, mas ninguém vê o valor impresso nos logs."],
      ],
      "name: CI\n\non:\n  push:\n    branches: [main]\n  pull_request:\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n      - run: npm ci\n      - run: npm test\n\n  deploy:\n    needs: test\n    if: github.ref == 'refs/heads/main'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: ./scripts/deploy.sh\n        env:\n          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}",
      "Comece com um workflow simples que só roda os testes. Automatize deploy somente depois que o CI estiver estável e protegido por revisão obrigatória.",
      [{"title":"Curso gratuito Git e Github #14 – Fazendo Pull Request","channel":"Tiago Matos","url":"https://www.youtube.com/watch?v=RNbKd8cD0LI"}],
      {
        objectives: [
            "Estruturar um workflow YAML com gatilhos, jobs e steps.",
            "Automatizar a execução de testes em cada push e pull request.",
            "Proteger segredos com GitHub Secrets e aplicar boas práticas de release.",
          ],
        walkthrough: [
          ["on: push: branches: [main]", "Define que o workflow será executado automaticamente a cada push na branch main. pull_request adiciona a execução em propostas de mudança."],
          ["runs-on: ubuntu-latest", "Escolhe a máquina virtual onde o job rodará; a cada execução ela começa limpa."],
          ["- uses: actions/checkout@v4", "Baixa o código do repositório para dentro da máquina de CI, permitindo que os passos seguintes acessem os arquivos."],
          ["- run: npm test", "Executa os testes do projeto. Se o comando retornar erro, o job falha e o pull request fica marcado como vermelho."],
        ],
        tryIt: {
          prompt: "Escreva um workflow YAML com name CI, gatilho on: [push], um job que roda em ubuntu-latest e use actions/checkout@v4 e npm test.",
          starter: "# crie um workflow do GitHub Actions com checkout e npm test\n",
          solution: "name: CI\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test",
          checks: [
            has("Define gatilho on: [push]", /on\s*:\s*\[\s*push\s*\]/),
            has("Declara jobs", /jobs\s*:/),
            has("Usa a máquina ubuntu-latest", /runs-on\s*:\s*ubuntu-latest/),
            has("Faz checkout com actions/checkout@v4", /uses\s*:\s*actions\/checkout@v4/),
            has("Executa npm test", /run\s*:\s*npm test/),
          ],
        },
        mistakes: [
            "Gravar tokens no arquivo do workflow ou em commits: mesmo apagando depois, o segredo permanece no histórico do Git. Use GitHub Secrets.",
            "Deixar o deploy rodar sem depender dos testes: adicione needs: test para impedir publicar código quebrado.",
            "Fixar actions em branches móveis como @main: prefira uma tag de versão estável para evitar mudanças inesperadas no pipeline.",
          ],
        summary: [
            "Workflows ficam em .github/workflows e definem gatilhos com on, jobs e steps.",
            "CI executa testes a cada push ou pull request em uma máquina limpa.",
            "Tags e Releases registram versões seguindo SemVer.",
            "Segredos vão em GitHub Secrets e nunca em arquivos versionados.",
          ],
      },
    ),
  ],
  exercises: [
    choice(
      'git-init',
      'Iniciando um repositório',
      'Qual comando cria um repositório Git em uma pasta existente?',
      ['`git start`', '`git init`', '`git new`', '`git clone`'],
      1,
      '`git init` cria a pasta oculta `.git` e transforma a pasta atual em um repositório, começando o versionamento do zero. `git clone` copia um repositório que já existe no remoto; `git start` e `git new` não existem no Git.',
      'O comando compartilha a raiz com a palavra “inicializar”.',
    ),
    choice(
      'git-vs-github',
      'Git e GitHub',
      'Qual afirmação diferencia corretamente Git e GitHub?',
      ['Git é uma plataforma online; GitHub é um programa local', 'Git controla versões localmente; GitHub hospeda repositórios e ferramentas de colaboração', 'Os dois são a mesma ferramenta com nomes diferentes', 'GitHub só funciona com repositórios públicos'],
      1,
      'Git é o programa local de controle de versão e funciona até sem internet. GitHub é um serviço na web que hospeda repositórios Git e acrescenta pull requests, issues e automações. Por isso não são a mesma ferramenta, e o GitHub oferece planos gratuitos com repositórios públicos e privados.',
      'Um funciona mesmo sem internet; o outro é um serviço na web.',
    ),
    choice(
      'pull-request',
      'O papel do pull request',
      'Para que serve um pull request no GitHub?',
      ['Para apagar uma branch permanentemente', 'Para propor e revisar a integração de mudanças de uma branch em outra', 'Para baixar o repositório para a máquina local', 'Para criar um novo repositório vazio'],
      1,
      'O pull request propõe juntar as mudanças de uma branch na outra e abre espaço para revisão, comentários e checagens antes do merge. Ele não apaga branches, não baixa o repositório (isso é `git clone`) e não cria um repositório vazio.',
      'O nome fala em “puxar” alterações para outra branch.',
    ),
    choice(
      'gitignore',
      'Ignorando arquivos',
      'Qual é a função de um arquivo `.gitignore`?',
      ['Listar arquivos que o Git deve deixar de rastrear', 'Apagar arquivos do computador', 'Compactar o repositório antes do push', 'Definir quem pode contribuir no GitHub'],
      0,
      'O `.gitignore` lista caminhos que o Git deve ignorar, como `node_modules/`, builds e arquivos `.env`. Ele não apaga nada do computador, não compacta o repositório e não controla permissões de contribuidores; só evita que arquivos indesejados sejam rastreados e commitados.',
      'Pense em arquivos gerados automaticamente e em segredos que não devem ir para o repositório.',
    ),
    choice(
      'conflito-merge',
      'Conflito de merge',
      'Quando um conflito de merge acontece?',
      ['Quando duas branches alteram as mesmas linhas de um arquivo de formas diferentes', 'Quando o repositório tem mais de 100 commits', 'Quando o commit não tem mensagem', 'Quando o remoto se chama origin'],
      0,
      'O conflito aparece quando as duas branches alteram o mesmo trecho do mesmo arquivo de jeitos diferentes e o Git não consegue decidir sozinho qual versão vale. Tamanho do histórico, mensagem de commit ausente e nome do remoto não causam conflito; o conflito é sobre linhas disputadas.',
      'Pense em duas pessoas editando a mesma linha do mesmo arquivo.',
    ),
    choice(
      'git-add-funcao',
      'Para que serve o git add',
      'Para que serve o comando `git add .`?',
      ['Para salvar permanentemente as alterações no histórico', 'Para criar uma nova branch', 'Para colocar as alterações na área de preparação antes do commit', 'Para enviar o código para o GitHub'],
      2,
      '`git add .` leva as alterações da pasta atual para a área de preparação (staging), onde ficam prontas para o próximo commit. Quem salva no histórico é `git commit -m`, quem cria branch é `git switch -c` e quem envia para o GitHub é `git push`.',
      'Pense na etapa que vem logo antes do commit.',
    ),
    choice(
      'commit-o-que-e',
      'O que é um commit',
      'O que um commit representa no Git?',
      ['Um retrato das alterações preparadas, com mensagem, autor e data', 'Um backup automático feito pelo GitHub', 'Um arquivo `.zip` com o projeto inteiro', 'Uma branch principal do repositório'],
      0,
      'Um commit é um retrato (snapshot) das alterações que estavam na área de preparação, acompanhado de mensagem, autor e data. Ele não é um backup do GitHub nem um arquivo `.zip`, e a branch principal é a `main`, que aponta para uma sequência desses commits.',
      'Pense na “foto” do projeto salva com uma mensagem.',
    ),
    choice(
      'git-status-comando',
      'Inspecionando o estado',
      'Qual comando mostra quais arquivos foram modificados e quais já estão preparados para o próximo commit?',
      ['`git log`', '`git status`', '`git init`', '`git push`'],
      1,
      '`git status` mostra o estado atual: arquivos alterados, arquivos na área de preparação e commits pendentes. `git log` mostra o histórico de commits já salvos, `git init` cria o repositório e `git push` envia commits para o remoto; nenhum deles informa o que está pronto para o próximo commit.',
      'O nome do comando lembra “estado atual”.',
    ),
    choice(
      'branch-conceito',
      'O que é uma branch',
      'O que é uma branch no Git?',
      ['Uma cópia permanente do repositório que não pode ser alterada', 'Uma linha paralela de commits que permite trabalhar sem mexer na `main`', 'Uma pasta dentro do GitHub', 'Um tipo especial de commit automático'],
      1,
      'Uma branch é uma linha paralela de desenvolvimento: novos commits feitos nela não alteram a `main` até um merge. Ela não é uma cópia congelada nem uma pasta do GitHub, e sim um ponteiro móvel para um commit. Com `git switch -c` você cria e entra em uma branch nova.',
      'Pense em um rascunho paralelo do projeto, que depois pode ser juntado.',
    ),
    choice(
      'markdown-titulo',
      'Títulos em Markdown',
      'Em Markdown, qual linha cria um título de nível 1?',
      ['`# Título`', '`## Título`', '`- Título`', '`**Título**`'],
      0,
      'Um `#` seguido de espaço cria o título de nível 1, o maior da página. `## Título` cria título de nível 2, `- Título` cria um item de lista e `**Título**` deixa o texto em negrito. Em Markdown, o espaço depois do `#` é obrigatório.',
      'Quanto menos sinais de `#`, maior é o título.',
    ),
    code(
      'commit-inicial',
      'Primeiro commit',
      'Prepare todos os arquivos e crie um commit com a mensagem `chore: cria estrutura inicial`.',
      `# escreva os comandos aqui
`,
      [
        has('Adiciona todos os arquivos à área de staging', /git\s+add\s+(?:\.(?:\s|$)|-A\b|--all\b)/),
        has('Cria commit com a mensagem pedida', /git\s+commit\s+-m\s+["']chore:\s*cria estrutura inicial["']/),
      ],
      `git add .
git commit -m "chore: cria estrutura inicial"`,
      '`git add .` prepara todas as alterações da pasta atual e das subpastas; `git commit -m` salva esse conjunto como um novo commit com a mensagem entre aspas.',
      [
        'Você precisa preparar os arquivos e depois salvar o retrato. São duas etapas diferentes, cada uma com seu comando.',
        'Use `git add .` na primeira linha e `git commit -m` com a mensagem pedida entre aspas na segunda.',
        `Resposta completa: \`git add .\` e \`git commit -m "chore: cria estrutura inicial"\` — a solução também está liberada abaixo.`,
      ],
    ),
    code(
      'branch-push',
      'Criando e enviando uma branch',
      'Crie e entre na branch `feat/login` e envie-a para o remoto `origin`, configurando o upstream.',
      `# escreva os comandos aqui
`,
      [
        has('Cria e troca para a branch feat/login', /git\s+(switch\s+-c|checkout\s+-b)\s+feat\/login/),
        has('Envia a branch com upstream para origin', /git\s+push\s+-u\s+origin\s+feat\/login/),
      ],
      `git switch -c feat/login
git push -u origin feat/login`,
      '`git switch -c feat/login` cria a branch e já muda para ela (em versões antigas, `git checkout -b`). `git push -u origin feat/login` envia a branch para o remoto e o `-u` configura o acompanhamento, então os próximos envios podem usar só `git push`.',
      [
        'Criar a branch e já entrar nela é um comando só; depois é só enviar essa branch para o remoto com upstream.',
        'Use `git switch -c feat/login` e, na linha seguinte, `git push -u origin feat/login`.',
        'Resposta completa: `git switch -c feat/login` seguido de `git push -u origin feat/login` — solução liberada abaixo.',
      ],
    ),
    code(
      'readme-markdown',
      'README em Markdown',
      'Crie um README com um título de nível 1 chamado “Meu Projeto”, um parágrafo curto de descrição e uma lista com os itens “Instalação” e “Uso”.',
      `<!-- escreva o README aqui -->
`,
      [
        has('Tem título h1 Meu Projeto', /^#\s+Meu Projeto\s*$/m),
        has('Tem um parágrafo de descrição', /^(?!<!--)[^#\-\n<].{14,}$/m),
        has('Tem lista com Instalação e Uso', /^[*-]\s+Instalação\s*$[\s\S]*^[*-]\s+Uso\s*$/m),
      ],
      `# Meu Projeto

Uma aplicação simples para organizar tarefas do dia a dia.

- Instalação
- Uso`,
      'Em Markdown, `#` com espaço cria o título de nível 1, uma linha em branco separa blocos e uma frase comum vira parágrafo. Itens de lista começam com `-` (ou `*`) seguidos de espaço.',
      [
        'Pense no README como uma página: título grande, um parágrafo curto explicando o projeto e dois itens de lista.',
        'Comece com `# Meu Projeto`, escreva uma frase de descrição e liste `- Instalação` e `- Uso`, cada um em sua linha.',
        'Resposta completa: `# Meu Projeto`, uma frase de descrição e as linhas `- Instalação` e `- Uso` — a solução está liberada abaixo.',
      ],
    ),
    code(
      'status-log',
      'Inspecionando o repositório',
      'Escreva os dois comandos para ver o estado atual dos arquivos e o histórico resumido de commits.',
      `# escreva os comandos aqui
`,
      [
        has('Mostra o estado do repositório', /git\s+status\b/),
        has('Mostra o histórico resumido', /git\s+log\s+--oneline\b/),
      ],
      `git status
git log --oneline`,
      '`git status` mostra o estado da pasta: o que mudou, o que está preparado e se há commits pendentes. `git log --oneline` mostra o histórico em formato curto, um commit por linha. Os dois comandos só leem informações, não alteram nada.',
      [
        'Os dois comandos servem para inspecionar o repositório: um olha o presente e o outro olha o passado.',
        'Use `git status` e `git log --oneline`; o `--oneline` deixa o histórico com uma linha por commit.',
        'Resposta completa: `git status` e `git log --oneline` — a solução também fica liberada abaixo.',
      ],
    ),
    code(
      'commit-convencional',
      'Conventional Commits',
      'Crie um commit para uma nova funcionalidade de autenticação seguindo Conventional Commits. Use o prefixo `feat:` e uma mensagem curta em português.',
      `# escreva o comando aqui
`,
      [
        has('Usa git commit -m', /git\s+commit\s+-m\s+["']/),
        has('Começa a mensagem com feat:', /["']feat:\s+[^"']+["']/),
      ],
      `git add .
git commit -m "feat: adiciona autenticação de usuário"`,
      'O padrão Conventional Commits pede um tipo antes dos dois-pontos e um resumo curto depois. Aqui usamos `feat:` porque a mudança adiciona uma funcionalidade nova (autenticação). Preparar os arquivos com `git add .` antes do commit garante que a alteração entre no retrato.',
      [
        'Você vai criar um commit de uma funcionalidade nova seguindo o padrão `tipo: resumo`. Qual prefixo representa funcionalidade?',
        'Use `git add .` e depois `git commit -m "feat: ..."` com uma mensagem curta em português.',
        'Resposta completa: `git add .` e `git commit -m "feat: adiciona autenticação de usuário"` — solução liberada abaixo.',
      ],
    ),
    code(
      'git-init-status',
      'Iniciando e conferindo o repositório',
      'Inicialize um repositório Git na pasta atual e, em seguida, rode o comando que mostra o estado dos arquivos.',
      `# escreva os comandos aqui
`,
      [
        has('Inicializa o repositório com git init', /^git\s+init\s*$/m),
        has('Mostra o estado com git status', /^git\s+status\s*$/m),
      ],
      `git init
git status`,
      '`git init` cria a pasta oculta `.git` e começa o versionamento na pasta atual. Depois, `git status` mostra o que está acontecendo: quais arquivos são novos, quais foram modificados e o que já está preparado para commit.',
      [
        'São dois comandos em sequência: primeiro você cria o repositório, depois pergunta ao Git o que ele está vendo.',
        'Use `git init` na primeira linha e `git status` na segunda.',
        'Resposta completa: `git init` e `git status`, um por linha — a solução está liberada abaixo.',
      ],
    ),
    code(
      'git-log-dois-commits',
      'Dois commits e o histórico',
      'Crie dois commits preparando os arquivos antes de cada um: o primeiro com a mensagem `docs: adiciona README` e o segundo com `feat: cria pagina inicial`. No final, exiba o histórico resumido com uma linha por commit.',
      `# escreva os comandos aqui
`,
      [
        has('Prepara arquivos com git add', /^git\s+add\s+(?:\.|-A|--all)\s*$/m),
        has('Faz o commit docs: adiciona README', /git\s+commit\s+-m\s+["']docs:\s+adiciona README["']/),
        has('Faz o commit feat: cria pagina inicial', /git\s+commit\s+-m\s+["']feat:\s+cria pagina inicial["']/),
        has('Mostra o histórico resumido', /git\s+log\s+--oneline\b/),
      ],
      `git add .
git commit -m "docs: adiciona README"
git add .
git commit -m "feat: cria pagina inicial"
git log --oneline`,
      'Cada commit precisa de arquivos preparados, por isso `git add .` aparece antes de cada `git commit -m`. As mensagens seguem o padrão `docs:` para documentação e `feat:` para funcionalidade. No fim, `git log --oneline` lista os dois commits, um por linha, com hash curto e mensagem.',
      [
        'Cada commit é um retrato separado: antes de cada um, os arquivos precisam estar na área de preparação.',
        'Alterne `git add .` com `git commit -m "..."` para cada mensagem pedida e termine com `git log --oneline`.',
        'Resposta completa: `git add .`, `git commit -m "docs: adiciona README"`, `git add .`, `git commit -m "feat: cria pagina inicial"`, `git log --oneline` — solução liberada abaixo.',
      ],
    ),
    code(
      'branch-fix-main',
      'Correção em branch e volta para a main',
      'Crie e entre na branch `fix/typo`, prepare os arquivos com `git add .`, faça um commit com uma mensagem que comece com `fix:` e, no final, volte para a branch `main`.',
      `# escreva os comandos aqui
`,
      [
        has('Cria e entra na branch fix/typo', /git\s+(?:switch\s+-c|checkout\s+-b)\s+fix\/typo\b/),
        has('Prepara os arquivos com git add', /^git\s+add\s+(?:\.|-A|--all)\s*$/m),
        has('Faz commit com mensagem iniciada por fix:', /git\s+commit\s+-m\s+["']fix:\s+[^"']+["']/),
        has('Volta para a branch main', /git\s+(?:switch|checkout)\s+main\b/),
      ],
      `git switch -c fix/typo
git add .
git commit -m "fix: corrige erro de digitacao no README"
git switch main`,
      '`git switch -c fix/typo` cria a branch e já muda para ela. `git add .` e `git commit -m` salvam a correção nessa branch, usando o prefixo `fix:` do padrão de commits. No fim, `git switch main` volta para a branch principal sem misturar as mudanças ainda.',
      [
        'Você vai sair da `main`, salvar um commit em outra branch e depois retornar. A ordem dos comandos importa.',
        'Use `git switch -c fix/typo`, `git add .`, `git commit -m "fix: ..."` e `git switch main`.',
        'Resposta completa: `git switch -c fix/typo`, `git add .`, `git commit -m "fix: corrige erro de digitacao no README"`, `git switch main` — solução abaixo.',
      ],
    ),
    code(
      'readme-comandos',
      'README com lista e bloco de código',
      'Crie um trecho de README com o título de nível 2 “Como executar”, uma lista com os itens “Instalar dependências” e “Rodar projeto” e um bloco de código `bash` contendo `npm install`.',
      `# Meu Projeto

<!-- complete o README -->
`,
      [
        has('Título de nível 2 "Como executar"', /^##\s+Como executar\s*$/m),
        has('Item de lista "Instalar dependências"', /^[-*]\s+Instalar dependências\s*$/m),
        has('Item de lista "Rodar projeto"', /^[-*]\s+Rodar projeto\s*$/m),
        has('Bloco bash com npm install', /```bash[\s\S]*npm\s+install[\s\S]*```/),
      ],
      `## Como executar

- Instalar dependências
- Rodar projeto

\`\`\`bash
npm install
npm run dev
\`\`\``,
      '`##` com espaço cria um título de nível 2. Linhas que começam com `-` viram itens de lista, e três crases seguidas da palavra `bash` abrem um bloco de código com destaque para comandos de terminal. O bloco só termina quando encontramos outras três crases em uma linha.',
      [
        'Você vai misturar três elementos de Markdown: título de nível 2, dois itens de lista e um bloco de código com linguagem.',
        'Escreva `## Como executar`, depois `- Instalar dependências` e `- Rodar projeto`, e por fim abra um bloco com três crases e `bash` antes do comando `npm install`.',
        'Resposta completa: título `## Como executar`, itens `- Instalar dependências` e `- Rodar projeto` e um bloco entre três crases com `bash` e `npm install` dentro — solução abaixo.',
      ],
    ),
    code(
      'git-clone-status',
      'Clonando um repositório',
      'Baixe uma cópia do repositório `https://github.com/curso/taskly.git` com `git clone` e, na linha seguinte, rode o comando que mostra o estado dos arquivos.',
      `# escreva os comandos aqui
`,
      [
        has('Usa git clone com a URL informada', /git\s+clone\s+https:\/\/github\.com\/curso\/taskly\.git/),
        has('Mostra o estado com git status', /^git\s+status\s*$/m),
      ],
      `git clone https://github.com/curso/taskly.git
git status`,
      '`git clone` copia um repositório que já existe no GitHub para a sua máquina, trazendo os arquivos e todo o histórico de commits. Depois do clone, `git status` confirma que a pasta está saudável e mostra se há algo modificado. O `git init` não serve aqui, pois ele começa um repositório vazio do zero.',
      [
        'Você quer uma cópia de um projeto que já existe, não começar um projeto novo. Qual comando baixa o repositório inteiro?',
        'Use `git clone` com a URL exatamente como foi passada e depois `git status`.',
        'Resposta completa: `git clone https://github.com/curso/taskly.git` seguido de `git status` — solução liberada abaixo.',
      ],
    ),
  ],
});
