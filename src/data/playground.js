export const PLAYGROUND_LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', runnable: true, mode: 'live', runtime: 'Executa no navegador' },
  { id: 'html', name: 'HTML5', runnable: true, mode: 'live', runtime: 'Executa no navegador' },
  { id: 'css', name: 'CSS3', runnable: true, mode: 'live', runtime: 'Executa no navegador' },
  { id: 'react', name: 'React', runnable: true, mode: 'local', runtime: 'React local no navegador' },
  { id: 'python', name: 'Python', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'java', name: 'Java', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'node', name: 'Node.js', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'php', name: 'PHP', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'c', name: 'C', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'cpp', name: 'C++', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'csharp', name: 'C#', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'sql', name: 'SQL', runnable: true, mode: 'remote', runtime: 'Execução remota (Wandbox)' },
  { id: 'git', name: 'Git e Markdown', runnable: true, mode: 'local', runtime: 'Simulação local' },
];

export const PLAYGROUND_STARTERS = {
  javascript: `function apresentar(nome, linguagem) {\n  return \`\${nome} está estudando \${linguagem}.\`;\n}\n\nconst tecnologias = ["HTML", "CSS", "JavaScript"];\n\ntecnologias.forEach((tech, indice) => {\n  console.log(\`\${indice + 1}. \${tech}\`);\n});\n\nconst lista = document.createElement("ul");\ntecnologias.forEach((tech) => {\n  const item = document.createElement("li");\n  item.textContent = tech;\n  lista.append(item);\n});\ndocument.getElementById("__dd_root").append(lista);\n\nconsole.log(apresentar("Ana", "JavaScript"));\n\n// Experimente: digite "console." e pressione Ctrl+Espaço.\n// Use Tab ou Enter para aceitar uma sugestão.`,
  html: `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n  <meta charset="UTF-8">\n  <title>Meu playground</title>\n  <style>\n    body { font-family: system-ui, sans-serif; padding: 24px; }\n    .cartao {\n      padding: 20px;\n      border: 1px solid #e4e4e7;\n      border-radius: 14px;\n      max-width: 360px;\n    }\n  </style>\n</head>\n<body>\n  <div class="cartao">\n    <h1>Olá, navegador!</h1>\n    <p>Edite o HTML e veja o resultado ao vivo.</p>\n    <button id="botao">Clique em mim</button>\n  </div>\n  <script>\n    document.getElementById("botao").addEventListener("click", () => {\n      console.log("Botão clicado!");\n    });\n  </script>\n</body>\n</html>`,
  css: `:root {\n  --cor-acento: #c81e1e;\n  --cor-texto: #0d0d0f;\n}\n\nbody {\n  color: var(--cor-texto);\n  background: #ffffff;\n}\n\nh1 {\n  font-size: 2.2rem;\n  color: var(--cor-acento);\n  letter-spacing: -0.02em;\n}\n\n.cartao {\n  background: #fff;\n  border: 1px solid #e4e4e7;\n  border-radius: 16px;\n  padding: 24px;\n  box-shadow: 0 12px 30px -22px rgba(13, 13, 15, 0.35);\n}\n\n.galeria .item {\n  background: #f4f4f5;\n  transition: transform 0.2s ease;\n}\n\n.galeria .item:hover {\n  transform: translateY(-3px);\n}\n\n.botao:hover {\n  background: var(--cor-acento);\n  color: #fff;\n}\n\n@media (max-width: 600px) {\n  .galeria { flex-direction: column; }\n}`,
  python: `from dataclasses import dataclass\n\n@dataclass\nclass Estudante:\n    nome: str\n    trilha: str\n    xp: int = 0\n\n    def concluir_aula(self) -> None:\n        self.xp += 10\n\nana = Estudante("Ana", "Python")\nana.concluir_aula()\nprint(f"{ana.nome} tem {ana.xp} XP em {ana.trilha}.")`,
  java: `public class Main {\n    public static void main(String[] args) {\n        String[] trilhas = {"Java", "Python", "JavaScript"};\n\n        for (int i = 0; i < trilhas.length; i++) {\n            System.out.println((i + 1) + ". " + trilhas[i]);\n        }\n    }\n}`,
  node: `import http from "node:http";\n\nconst servidor = http.createServer((req, res) => {\n  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });\n  res.end(JSON.stringify({ status: "ok", rota: req.url }));\n});\n\nservidor.listen(3000, () => {\n  console.log("Servidor em http://localhost:3000");\n});`,
  react: `import { useState } from "react";\n\nexport default function Contador() {\n  const [total, setTotal] = useState(0);\n\n  return (\n    <section>\n      <h2>Contador</h2>\n      <p>Cliques: {total}</p>\n      <button onClick={() => setTotal((atual) => atual + 1)}>\n        Somar um\n      </button>\n    </section>\n  );\n}`,
  php: `<?php\n$produtos = [\n    ["nome" => "Caneca", "preco" => 29.90],\n    ["nome" => "Caderno", "preco" => 19.90],\n];\n\nforeach ($produtos as $produto) {\n    echo htmlspecialchars($produto["nome"], ENT_QUOTES, "UTF-8");\n    echo " — R$ " . number_format($produto["preco"], 2, ",", ".") . PHP_EOL;\n}`,
  c: `#include <stdio.h>\n\nint soma(int a, int b) {\n    return a + b;\n}\n\nint main(void) {\n    int numeros[] = {2, 4, 6};\n    int total = 0;\n\n    for (int i = 0; i < 3; i++) {\n        total = soma(total, numeros[i]);\n    }\n\n    printf("Total: %d\\n", total);\n    return 0;\n}`,
  cpp: `#include <iostream>\n#include <memory>\n#include <string>\n#include <vector>\n\nclass Aluno {\n    std::string nome;\npublic:\n    explicit Aluno(std::string nome) : nome(std::move(nome)) {}\n    const std::string& getNome() const { return nome; }\n};\n\nint main() {\n    auto aluna = std::make_unique<Aluno>("Ana");\n    std::vector<int> notas = {8, 9, 10};\n    int soma = 0;\n    for (int nota : notas) soma += nota;\n\n    std::cout << aluna->getNome() << ": média " << soma / 3.0 << '\\n';\n    return 0;\n}`,
  csharp: `using System;\nusing System.Linq;\n\nclass Program {\n    static void Main() {\n        var trilhas = new[] { "C#", "Java", "Python" };\n\n        foreach (var trilha in trilhas) {\n            Console.WriteLine($"Estudando {trilha}");\n        }\n\n        Console.WriteLine($"Total: {trilhas.Length} trilhas");\n    }\n}`,
  sql: `SELECT c.nome, COUNT(p.id) AS pedidos, SUM(p.total) AS total_gasto\nFROM clientes AS c\nLEFT JOIN pedidos AS p ON p.cliente_id = c.id\nWHERE c.ativo = 1\nGROUP BY c.nome\nHAVING COUNT(p.id) >= 1\nORDER BY total_gasto DESC\nLIMIT 10;`,
  git: `# Meu projeto\n\nAplicação para organizar tarefas do dia a dia.\n\n## Como rodar\n\n\`\`\`bash\ngit clone https://github.com/seu-usuario/meu-projeto.git\ncd meu-projeto\nnpm install\nnpm run dev\n\`\`\`\n\n## Checklist\n\n- [x] Estrutura inicial\n- [ ] Autenticação\n- [ ] Testes\n\n> Dica: use Ctrl+Espaço para sugestões de comandos Git.`,
};

export const TRACK_PLAYGROUND_LANGUAGE = {
  java: 'java',
  python: 'python',
  javascript: 'javascript',
  html: 'html',
  css: 'css',
  github: 'git',
  sql: 'sql',
  node: 'node',
  react: 'react',
  php: 'php',
  c: 'c',
  cpp: 'cpp',
  csharp: 'csharp',
};

export function playgroundLanguage(id) {
  return PLAYGROUND_LANGUAGES.find((lang) => lang.id === id) ?? PLAYGROUND_LANGUAGES[0];
}
