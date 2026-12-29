export const SNIPPETS = [
  {
    id: 'js-debounce',
    trackId: 'javascript',
    title: 'Debounce para buscas',
    description: 'Adia uma função até que o usuário pare de digitar por um tempo.',
    tags: ['eventos', 'performance', 'busca'],
    code: `function debounce(fn, espera = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), espera);
  };
}

const buscar = debounce((termo) => {
  console.log("Buscando:", termo);
}, 400);

// buscar("html") a cada digitação; só executa após 400 ms de pausa`,
  },
  {
    id: 'js-fetch',
    trackId: 'javascript',
    title: 'fetch com erro legível',
    description: 'O fetch não rejeita em HTTP 404 ou 500. Verifique response.ok antes de ler o JSON.',
    tags: ['api', 'async', 'erros'],
    code: `async function buscarJson(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error("HTTP " + resposta.status);
  }
  return resposta.json();
}

buscarJson("https://api.exemplo.com/dados")
  .then((dados) => console.log(dados))
  .catch((erro) => console.error("Falha na requisição:", erro.message));`,
  },
  {
    id: 'js-moeda',
    trackId: 'javascript',
    title: 'Formatar valores em reais',
    description: 'Intl.NumberFormat evita arredondamentos manuais e formata no padrão brasileiro.',
    tags: ['intl', 'moeda', 'pt-br'],
    code: `const real = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

console.log(real.format(1299.9)); // R$ 1.299,90`,
  },
  {
    id: 'js-copiar',
    trackId: 'javascript',
    title: 'Copiar texto para a área de transferência',
    description: 'A Clipboard API é assíncrona e exige uma ação da pessoa usuária, como um clique.',
    tags: ['clipboard', 'navegador', 'async'],
    code: `async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch (erro) {
    console.error("Não foi possível copiar:", erro);
    return false;
  }
}`,
  },
  {
    id: 'html-base',
    trackId: 'html',
    title: 'Documento HTML acessível',
    description: 'Ponto de partida com idioma, charset, viewport, skip link e estrutura semântica.',
    tags: ['acessibilidade', 'estrutura', 'template'],
    code: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Nome da página</title>
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header>
    <nav aria-label="Navegação principal">...</nav>
  </header>
  <main id="conteudo">
    <h1>Título da página</h1>
  </main>
</body>
</html>`,
  },
  {
    id: 'css-visually-hidden',
    trackId: 'css',
    title: 'Esconder apenas visualmente',
    description: 'Mantém o texto disponível para leitores de tela, ao contrário de display: none.',
    tags: ['acessibilidade', 'utilitário'],
    code: `.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}`,
  },
  {
    id: 'css-centralizar',
    trackId: 'css',
    title: 'Centralizar com Grid',
    description: 'Centraliza um conteúdo nos dois eixos com três linhas, sem margens mágicas.',
    tags: ['grid', 'layout', 'centralizar'],
    code: `.tela-cheia {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
}`,
  },
  {
    id: 'css-tipografia-fluida',
    trackId: 'css',
    title: 'Tipografia fluida com clamp',
    description: 'Um título que cresce com a tela, mas respeita limites mínimo e máximo.',
    tags: ['tipografia', 'responsivo', 'clamp'],
    code: `h1 {
  font-size: clamp(2rem, 1.2rem + 3.2vw, 4rem);
  line-height: 1.05;
  text-wrap: balance;
}`,
  },
  {
    id: 'css-foco',
    trackId: 'css',
    title: 'Anel de foco para teclado',
    description: ':focus-visible mostra o foco só quando a navegação é por teclado, sem atrapalhar o clique.',
    tags: ['acessibilidade', 'foco', 'teclado'],
    code: `:where(a, button, input, select, textarea):focus-visible {
  outline: 2px solid #1f4fd1;
  outline-offset: 3px;
  border-radius: 6px;
}`,
  },
  {
    id: 'react-fetch-effect',
    trackId: 'react',
    title: 'Buscar dados com useEffect',
    description: 'Efeito com estados de carregamento, erro e limpeza para ignorar respostas antigas.',
    tags: ['hooks', 'fetch', 'async'],
    code: `import { useEffect, useState } from "react";

function useDados(url) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ignorar = false;
    setCarregando(true);
    fetch(url)
      .then((resposta) => {
        if (!resposta.ok) throw new Error("HTTP " + resposta.status);
        return resposta.json();
      })
      .then((json) => { if (!ignorar) setDados(json); })
      .catch((e) => { if (!ignorar) setErro(e.message); })
      .finally(() => { if (!ignorar) setCarregando(false); });

    return () => { ignorar = true; };
  }, [url]);

  return { dados, erro, carregando };
}`,
  },
  {
    id: 'react-use-local-storage',
    trackId: 'react',
    title: 'Estado sincronizado com localStorage',
    description: 'Hook com inicialização preguiçosa e escrita protegida por try/catch.',
    tags: ['hooks', 'localstorage', 'estado'],
    code: `import { useEffect, useState } from "react";

function useLocalStorage(chave, inicial) {
  const [valor, setValor] = useState(() => {
    try {
      const salvo = localStorage.getItem(chave);
      return salvo ? JSON.parse(salvo) : inicial;
    } catch {
      return inicial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      // armazenamento indisponível ou cheio
    }
  }, [chave, valor]);

  return [valor, setValor];
}`,
  },
  {
    id: 'python-ler-arquivo',
    trackId: 'python',
    title: 'Ler um arquivo de texto',
    description: 'pathlib e with garantem fechamento do arquivo mesmo se ocorrer um erro.',
    tags: ['arquivos', 'pathlib', 'with'],
    code: `from pathlib import Path

caminho = Path("dados") / "clientes.csv"
with caminho.open("r", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print(linha.strip())`,
  },
  {
    id: 'python-contador',
    trackId: 'python',
    title: 'Contar ocorrências com Counter',
    description: 'Conta a frequência de itens e mostra os três mais comuns.',
    tags: ['collections', 'listas', 'dados'],
    code: `from collections import Counter

palavras = ["python", "dados", "python", "web", "dados", "python"]
contagem = Counter(palavras)
print(contagem.most_common(3))
# [('python', 3), ('dados', 2), ('web', 1)]`,
  },
  {
    id: 'python-json',
    trackId: 'python',
    title: 'Ler e gravar JSON',
    description: 'Serialização com acentos preservados usando ensure_ascii=False.',
    tags: ['json', 'arquivos', 'dados'],
    code: `import json
from pathlib import Path

caminho = Path("progresso.json")
dados = {"nome": "Ana", "xp": 120}

caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
lido = json.loads(caminho.read_text(encoding="utf-8"))
print(lido["xp"])  # 120`,
  },
  {
    id: 'java-try-with-resources',
    trackId: 'java',
    title: 'Ler arquivo com try-with-resources',
    description: 'O BufferedReader é fechado automaticamente ao final do bloco, mesmo com exceção.',
    tags: ['arquivos', 'io', 'exceções'],
    code: `import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class Leitor {
    public static void main(String[] args) {
        try (BufferedReader br = new BufferedReader(new FileReader("dados.txt"))) {
            String linha;
            while ((linha = br.readLine()) != null) {
                System.out.println(linha);
            }
        } catch (IOException e) {
            System.err.println("Erro ao ler: " + e.getMessage());
        }
    }
}`,
  },
  {
    id: 'php-pdo',
    trackId: 'php',
    title: 'Conexão PDO segura',
    description: 'PDO com exceções, prepared statements desligados por padrão e charset utf8mb4.',
    tags: ['pdo', 'banco', 'segurança'],
    code: `<?php
$dsn = "mysql:host=localhost;dbname=escola;charset=utf8mb4";
$pdo = new PDO($dsn, "root", "", [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
]);

$stmt = $pdo->prepare("SELECT nome FROM alunos WHERE turma = :turma");
$stmt->execute(["turma" => "3A"]);
$alunos = $stmt->fetchAll();`,
  },
  {
    id: 'php-escape',
    trackId: 'php',
    title: 'Helper para escapar saída HTML',
    description: 'Atalho para evitar XSS ao imprimir dados que vieram de pessoas usuárias.',
    tags: ['segurança', 'xss', 'html'],
    code: `<?php
function e(string $valor): string {
    return htmlspecialchars($valor, ENT_QUOTES, "UTF-8");
}
?>
<p>Olá, <?= e($_POST["nome"] ?? "visitante") ?></p>`,
  },
  {
    id: 'sql-paginacao',
    trackId: 'sql',
    title: 'Paginação com LIMIT e OFFSET',
    description: 'Busca uma página de resultados; o offset é (página - 1) vezes o tamanho da página.',
    tags: ['select', 'paginação', 'limit'],
    code: `-- Página 3, com 10 registros por página
SELECT id, nome, criado_em
FROM clientes
ORDER BY criado_em DESC, id DESC
LIMIT 10 OFFSET 20;`,
  },
  {
    id: 'sql-duplicados',
    trackId: 'sql',
    title: 'Encontrar registros duplicados',
    description: 'Agrupa pela coluna que deveria ser única e mostra os grupos repetidos.',
    tags: ['group by', 'having', 'qualidade'],
    code: `SELECT email, COUNT(*) AS ocorrencias
FROM clientes
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY ocorrencias DESC;`,
  },
  {
    id: 'sql-ultimo-por-grupo',
    trackId: 'sql',
    title: 'Último pedido de cada cliente',
    description: 'Window function numera as linhas por grupo para pegar só a mais recente.',
    tags: ['window function', 'join', 'rank'],
    code: `WITH numerados AS (
  SELECT
    p.*,
    ROW_NUMBER() OVER (
      PARTITION BY p.cliente_id
      ORDER BY p.criado_em DESC
    ) AS posicao
  FROM pedidos p
)
SELECT cliente_id, id AS pedido_id, total, criado_em
FROM numerados
WHERE posicao = 1;`,
  },
  {
    id: 'git-desfazer',
    trackId: 'github',
    title: 'Desfazer o último commit sem perder o código',
    description: 'Volta o último commit para a área de staging, mantendo todas as alterações.',
    tags: ['git', 'reset', 'commits'],
    code: `# Desfaz o commit e mantém as mudanças prontas para novo commit
git reset --soft HEAD~1

# Corrige a mensagem do último commit
git commit --amend -m "feat: mensagem corrigida"

# Remove arquivos não rastreados com segurança (mostra antes)
git clean -nd
git clean -fd`,
  },
  {
    id: 'node-json-file',
    trackId: 'node',
    title: 'Ler e gravar JSON no Node',
    description: 'Usa fs/promises para ler e escrever sem callbacks e com UTF-8 explícito.',
    tags: ['fs', 'json', 'async'],
    code: `import { readFile, writeFile } from "node:fs/promises";

const caminho = new URL("./dados.json", import.meta.url);

async function atualizar(contador) {
  let dados = { total: 0 };
  try {
    dados = JSON.parse(await readFile(caminho, "utf8"));
  } catch (erro) {
    if (erro.code !== "ENOENT") throw erro;
  }
  dados.total += contador;
  await writeFile(caminho, JSON.stringify(dados, null, 2), "utf8");
  return dados;
}`,
  },
  {
    id: 'c-trocar',
    trackId: 'c',
    title: 'Trocar dois valores com ponteiros',
    description: 'Função clássica para entender passagem por endereço e desreferenciação.',
    tags: ['ponteiros', 'funções'],
    code: `void trocar(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 3, y = 7;
    trocar(&x, &y); // x = 7, y = 3
    return 0;
}`,
  },
  {
    id: 'cpp-unique-ptr',
    trackId: 'cpp',
    title: 'unique_ptr com make_unique',
    description: 'Posse exclusiva e liberação automática, sem new/delete manuais.',
    tags: ['raii', 'smart pointers', 'memória'],
    code: `#include <memory>

auto conta = std::make_unique<Conta>(100.0);
conta->depositar(50.0);

// Transfere a posse; "conta" fica nullptr
auto titular = std::move(conta);

// Ao sair do escopo, o objeto é destruído automaticamente`,
  },
  {
    id: 'csharp-linq',
    trackId: 'csharp',
    title: 'Consultas com LINQ',
    description: 'Filtre, ordene e projete coleções com sintaxe de método.',
    tags: ['linq', 'coleções', 'lambda'],
    code: `using System.Linq;

var alunos = new[] {
    new { Nome = "Ana", Nota = 8.5 },
    new { Nome = "Bia", Nota = 6.0 },
    new { Nome = "Caio", Nota = 9.0 },
};

var aprovados = alunos
    .Where(a => a.Nota >= 7)
    .OrderByDescending(a => a.Nota)
    .Select(a => a.Nome)
    .ToList();

// aprovados: ["Caio", "Ana"]`,
  },
];
