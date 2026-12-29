# DualDev Academy

Plataforma em português para aprender programação direto no navegador: 13 trilhas guiadas, 65 aulas, 260 exercícios com correção automática e execução de código, playground com execução em todas as linguagens, gamificação, snippets, privacidade pensada para a LGPD e acessibilidade (VLibras, controle de fonte, navegação por teclado e autocomplete estilo VS Code).

Não há backend: login, progresso, preferências e telemetria ficam no `localStorage` do próprio navegador. A única saída de dados é opcional: ao clicar em **Executar** nas linguagens com execução remota, o código é enviado ao serviço público Wandbox.

## Como rodar

Pré-requisitos: Node.js 20 ou superior (testado com Node 26) e npm.

```bash
cd /home/johi/Downloads/Dualdev
npm install        # as dependências já estão instaladas
npm run dev        # desenvolvimento em http://localhost:5173
```

Para gerar e servir a versão de produção:

```bash
npm run build
npm run preview    # http://localhost:4173
```

Para validar o conteúdo (13 trilhas, 65 aulas, 260 exercícios, links de vídeo, critérios de correção):

```bash
npm run check
```

## Login com Google (opcional)

Sem configuração, a janela “Entrar” avisa que o Google não está configurado e oferece **Entrar em modo demonstração** (perfil local `demo:local`). Para habilitar o botão real:

1. Copie `.env.example` para `.env`.
2. No Google Cloud Console, crie um **ID do cliente OAuth** do tipo *Aplicativo da Web*.
3. Em **Origens JavaScript autorizadas**, inclua `http://localhost:5173` e `http://localhost:4173` (e a origem real onde for publicado).
4. Preencha `VITE_GOOGLE_CLIENT_ID=<seu-id>` no `.env` e reinicie o `npm run dev` / gere um novo build. Se baixou o JSON do cliente, copie só o `client_id` e guarde o JSON fora da pasta do projeto (ele contém o `client_secret` e o Vite serve arquivos da raiz em desenvolvimento).
5. O login abre uma janela do Google; se o script do Google não carregar (rede bloqueada, por exemplo), a janela mostra o erro e mantém o modo demonstração.

O login usa o Google Identity Services no navegador. A credencial (JWT) é decodificada no cliente e são conferidos `iss`, `aud`, `exp`, `sub`, `email` e `email_verified`. **Não há validação de assinatura nem sessão no servidor** — por isso o app não deve ser usado para dados sensíveis ou como único controle de acesso a recursos protegidos. Para produção real, valide o token no backend.

## O que tem pronto

- **13 trilhas**: Java, Python, JavaScript, HTML5, CSS3, GitHub, SQL, Node.js, React, PHP, C, C++ e C#. Cada uma com 5 aulas e 20 exercícios (10 de múltipla escolha e 10 de código) e links de vídeos externos do YouTube; as aulas e exercícios também comparam diferenças entre linguagens (por exemplo, C# com Java, C++ e Python).
- **Aulas guiadas**: texto explicativo, exemplo de código com sintaxe colorida e botão de copiar, dica prática e vídeos opcionais.
- **Correção automática + execução**: exercícios de código avaliam critérios objetivos com expressões regulares e mostram o que passou/falhou; após 2 tentativas (ou um acerto) há solução de referência. Não é um compilador. O botão **Executar código** roda o código de verdade (no navegador ou via Wandbox) e mostra a saída antes de você verificar.
- **Playground com execução em todas as linguagens**: editor com autocomplete e rascunho salvo por linguagem.
  - **Local, no navegador**: HTML, CSS e JavaScript em `iframe` isolado (`sandbox="allow-scripts"`, sem `allow-same-origin`) com captura de `console.log`, avisos e erros; React com JSX transpilado por `sucrase` e React/ReactDOM empacotados no app (`src/lib/vendor/react-vendor.js`); Git e Markdown em simulação local (comandos Git simulados e prévia de Markdown).
  - **Remota, sob demanda (Wandbox)**: Python, Java, Node.js (com shim de `express`/`fetch` e conversão ESM→CommonJS), PHP (com `PDO` SQLite em memória), C, C++ (gcc), C# (Mono, UTF-8) e SQL (SQLite com schema de exemplo `clientes`, `pedidos`, `produtos`, `funcionarios`). O código só é enviado ao clicar em **Executar**; há fila com intervalo mínimo de 1,5 s, timeout de 45 s e feedback de erro/latência. Se o Wandbox falhar (rede, HTTP 429 ou timeout), o app tenta uma **simulação local offline** (`src/lib/localFallback.js` + `src/lib/localRunners/`, adaptada do repositório `pontooi/teste13`) para Python, Java, Node.js, C, C++, C# e SQL; o resultado é sinalizado como “simulação local”. PHP não tem fallback local.
- **Identidade visual e personalização**: página **Configurações** (`#/configuracoes`) para alterar o nome do perfil, escolher entre 12 presets de tema (Clássico, Solarized Light, Catppuccin, Rosé Pine Dawn, Tokyo Night, Dracula, Nord, Gruvbox, Matrix, Synthwave etc.) e trocar o estilo de fonte de todo o site (Clássico, Dot matrix, Pixel, Terminal e Monoespaçada). Tudo fica salvo no navegador (`src/lib/theme.js`, `src/styles/themes.css`); o botão de sol/lua no topo continua alternando claro/escuro e respeita `prefers-color-scheme`. Ícones SVG coloridos para as 13 linguagens (`src/components/LanguageIcon.jsx`, baseados nas marcas do repositório `pontooi/teste13`; PHP com marca própria) e animações sutis que respeitam `prefers-reduced-motion`.
- **Autocomplete estilo VS Code** (CodeMirror 6): abre ao digitar ou com `Ctrl+Espaço`, aceita com `Tab` ou `Enter`, fecha com `Esc`; fora do popup, `Tab` continua movendo o foco normalmente. Cada linguagem tem sua própria lista de sugestões.
- **Progresso e gamificação**: XP (aula +10, exercício acertado pela primeira vez +20, missões e conquistas com bônus), níveis com títulos, 3 missões diárias, 3 semanais e 13 conquistas.
- **Snippets**: 25 trechos úteis filtráveis por linguagem/tags, com busca e cópia para a área de transferência.
- **Privacidade/LGPD**: página com tabela do que é guardado, consentimento de telemetria (desligada até você aceitar), exportação/importação em JSON, direitos do titular e exclusão de tudo. A página também informa o envio opcional de código ao Wandbox nas execuções remotas.
- **Acessibilidade**: VLibras oficial (`vlibras.gov.br`, some sozinho se o script não carregar), controle de tamanho de fonte (88%–150%, persistido), skip link “Pular para o conteúdo”, foco visível, `prefers-reduced-motion`, modais com foco preso e restaurado, menu lateral vira gaveta no celular.

## Dados no navegador

| Chave | Conteúdo |
| --- | --- |
| `dd_session_v1` | Perfil conectado (Google ou demonstração) |
| `dd_progress_v1:<uid>` | XP, aulas, exercícios, rascunhos, missões, conquistas, estatísticas e atividade diária |
| `dd_telemetry_v1:<uid>` | Eventos de uso (somente com consentimento; máx. 2.000) |
| `dd_consent_v1` | Decisão sobre telemetria e data/hora |
| `dd_font_scale_v1` | Percentual de fonte escolhido |
| `dd_theme_v1` | Preset de tema escolhido (ex.: `tokyo-night`, `dracula`) |
| `dd_font_style_v1` | Estilo de fonte escolhido (ex.: `dotmatrix`) |
| `dd_playground_v1` | Rascunhos do playground por linguagem |

A telemetria é local: nada dela é enviado a servidores. “Exportar JSON” baixa um arquivo com os eventos; “Importar JSON” aceita esse arquivo (ou um array de eventos) e ignora duplicados e inválidos. “Apagar todos os dados locais” remove todas as chaves `dd_*` e recarrega a página.

O código do playground e dos exercícios só sai do dispositivo quando você clica em **Executar** em uma linguagem remota; ele é enviado ao Wandbox (`https://wandbox.org/api/compile.json`) e não é gravado pela DualDev, que não possui backend. Se o Wandbox falhar, a simulação local offline roda no próprio navegador sem enviar nada.

## Limitações conhecidas

- A execução remota depende de rede e do serviço público Wandbox (disponibilidade, latência de ~2–25 s, limite de requisições/HTTP 429 e timeout de 45 s). Se o serviço falhar, o app tenta a simulação local offline (Python, Java, Node.js, C, C++, C#, SQL) — que cobre o essencial e pode não reproduzir todos os recursos da linguagem; em PHP, ou se a simulação também falhar, mostra o erro e permite tentar de novo. O código é enviado a terceiros apenas ao clicar em Executar.
- Node.js no playground usa uma simulação de rotas do Express e um `fetch` de exemplo para URLs externas (não há servidor real nem acesso à internet de dentro do sandbox do Wandbox). Git é uma simulação local de comandos comuns; Markdown tem prévia local. SQL usa SQLite com um schema de exemplo; PHP cria um banco SQLite em memória quando o código usa `$pdo`.
- React local usa React 19 empacotado no app; componentes de exercícios sem exportação são detectados e montados automaticamente. Se o código não tiver componente, o playground explica em vez de renderizar. Para regenerar o pacote após atualizar React: `node scripts/build-react-vendor.mjs`.
- A execução não é um sandbox de segurança perfeito para código local (HTML/CSS/JS roda em iframe sem `allow-same-origin`; React executa no iframe isolado), e a correção dos exercícios de código continua sendo por expressões regulares: nomes diferentes dos sugeridos na dica podem não passar. Leia os critérios exibidos no resultado.
- C# usa o realce de sintaxe de C++ no editor (não há pacote C# instalado), mantendo o autocomplete de C#.
- Os vídeos são links externos do YouTube (abrem em nova aba) e alguns podem ser removidos/ficar indisponíveis; a página não incorpora player.
- VLibras e Google Identity Services dependem de rede externa. Sem rede, o VLibras é ocultado e o login Google mostra erro, oferecendo o modo demonstração.
- O login Google não é validado por servidor (veja acima). O modo demonstração não tem senha e é apenas um perfil local.
- O progresso é por navegador e por perfil: não sincroniza entre dispositivos. Limpar os dados do site apaga tudo.

## Estrutura

```
src/
  data/            trilhas (tracks/*.js), snippets, gamificação, autocomplete, playground
  lib/             correção, gamificação, datas, armazenamento, telemetria, Google, runner, executor, localFallback, localRunners (simulação offline), theme, router, vendor/react
  state/           LearnContext (estado global e ações)
  components/      editor CodeMirror, modais, toasts, shell, VLibras, cookies, autenticação, LanguageIcon, RunOutput, ThemeToggle
  pages/           landing, painel, trilhas, aula, exercício, playground, snippets, progresso, privacidade
  styles/          base, landing, app, editor, content, progress
scripts/
  check-content.mjs         valida conteúdo, links de vídeos, critérios e snippets
  build-react-vendor.mjs    regenera src/lib/vendor/react-vendor.js a partir de react/react-dom
```

Para adicionar conteúdo, edite os arquivos em `src/data/tracks/` (cada trilha exporta aulas e exercícios) e rode `npm run check` antes do build.
