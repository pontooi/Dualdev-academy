import { track, lesson, choice, code, has } from '../schema.js';

export default track({
  id: 'csharp',
  name: 'C#',
  monogram: 'C#',
  category: 'linguagens',
  level: 'Intermediário',
  description: 'A linguagem tipada da plataforma .NET. Classes, propriedades e as diferenças em relação a Java, C++ e Python.',
  starter: `using System;

class Program {
    static void Main() {
        string nome = "Ana";
        Console.WriteLine($"Olá, {nome}! Bem-vinda ao C#.");
    }
}`,
  practice: [
    'Crie uma classe Produto com propriedades Nome e Preco e um método que calcule o valor com desconto percentual.',
    'Leia uma lista de números com List<int> e use LINQ para imprimir a soma e a média dos valores maiores que 5.',
    'Escreva um método assíncrono que aguarda 50 ms com Task.Delay e devolve o dobro de um número informado.',
    'Trate uma conversão de texto para int com int.TryParse ou try/catch e mostre uma mensagem amigável quando a entrada for inválida.',
  ],
  lessons: [
    lesson(
      'dotnet-tipos',
      'C#, .NET e tipos',
      7,
      'Entender onde o C# roda, como compilar com o .NET e usar tipos, var e interpolação.',
      [
        ['A plataforma .NET', 'C# é uma linguagem tipada e compilada para Intermediate Language (IL), executada pelo CLR (Common Language Runtime) com coleta de lixo. O SDK do .NET inclui o runtime e o comando `dotnet`. `dotnet new console -n App` cria um projeto e `dotnet run` compila e executa.'],
        ['Tipos e var', 'Tipos comuns: `int`, `double`, `decimal` (ideal para dinheiro), `bool`, `char` e `string`. `var` não é tipagem dinâmica: o compilador infere o tipo em tempo de compilação e ele não muda depois.'],
        ['Interpolação e nulos', 'Strings interpoladas usam `$"Olá, {nome}"`. Tipos de valor como `int` não aceitam `null`, a menos que você use `int?`. Tipos de referência como `string` podem ser nulos; o compilador emite avisos para ajudar a evitá-los.'],
        ['Em palavras simples: uma receita para o CLR', 'Pense no C# como uma receita escrita em português claro: o compilador traduz o texto para uma linguagem intermediária (IL) e o CLR executa essa receita no computador. Cada ingrediente (variável) precisa de um tipo: `int` para inteiros, `decimal` para dinheiro, `string` para textos.'],
        ['Sintaxe passo a passo', 'Todo programa começa em `class Program` com `static void Main()`. Declare variáveis como `var nome = "Ana";`, `int idade = 20;` ou `decimal preco = 29.90m;`. Para mostrar valores use `Console.WriteLine($"..." )` com `{variavel}` dentro das chaves; para valores monetários, `{preco:C}` formata como moeda.'],
      ],
      `using System;

class Program {
    static void Main() {
        var nome = "Ana";
        int idade = 20;
        decimal preco = 29.90m;

        Console.WriteLine($"{nome} tem {idade} anos.");
        Console.WriteLine($"Total: {preco * 3:C}");
    }
}`,
      'Use `decimal` para dinheiro e `double` para medidas científicas. `float` e `double` podem gerar erros de arredondamento em valores monetários.',
      [{ title: 'Curso Programação Completo C# – Aula 01', channel: 'CFBCursos', url: 'https://www.youtube.com/watch?v=dVzJ3bx68FA' }],
      {
        objectives: [
          'Reconhecer o papel do SDK, do compilador e do CLR na execução de um programa C#.',
          'Escolher entre int, double, decimal, bool, char e string para cada dado.',
          'Usar var, interpolação $ e tipos anuláveis como int? e string? com segurança.',
        ],
        walkthrough: [
          ['using System;', 'Importa o namespace com Console e outros tipos básicos, permitindo escrever `Console.WriteLine` sem o prefixo completo.'],
          ['var nome = "Ana";', 'O compilador infere que `nome` é `string`; o tipo fica fixo depois, então não é tipagem dinâmica.'],
          ['decimal preco = 29.90m;', 'O sufixo `m` cria um literal decimal, indicado para valores financeiros e para evitar erros de arredondamento.'],
          ['Console.WriteLine($"{nome} tem {idade} anos.");', 'O `$` antes das aspas ativa a interpolação: cada expressão entre `{ }` é substituída pelo valor correspondente.'],
          ['Console.WriteLine($"Total: {preco * 3:C}");', 'Multiplica `preco` por 3 e formata com `:C`, que mostra o valor no formato de moeda da cultura atual.'],
        ],
        tryIt: {
          prompt: 'Dentro da `Main`, declare `string nome = "Ana";` e `int idade = 20;` e imprima `Ana tem 20 anos.` com uma string interpolada usando `$`.',
          starter: 'using System;\n\nclass Program {\n    static void Main() {\n        // declare as variáveis e imprima com interpolação\n    }\n}\n',
          solution: 'using System;\n\nclass Program {\n    static void Main() {\n        string nome = "Ana";\n        int idade = 20;\n        Console.WriteLine($"{nome} tem {idade} anos.");\n    }\n}',
          checks: [
            has('Declara string nome = "Ana"', /string\s+nome\s*=\s*"Ana"\s*;/),
            has('Declara int idade = 20', /int\s+idade\s*=\s*20\s*;/),
            has('Imprime com Console.WriteLine e string interpolada', /Console\.WriteLine\s*\(\s*\$"[^"]*\{\s*nome\s*\}[^"]*\{\s*idade\s*\}[^"]*"\s*\)\s*;/),
          ],
        },
        mistakes: [
          'Usar `float` ou `double` para dinheiro: esses tipos são binários e podem gerar centavos errados; prefira `decimal` com sufixo `m`.',
          'Achar que `var` é tipagem dinâmica: em C# o tipo é inferido na compilação e não muda depois; para dinâmico existiria `dynamic`, raramente necessário.',
          'Esquecer o `$` antes das aspas: sem ele, `{nome}` aparece literalmente na tela em vez de ser substituído pelo valor.',
        ],
        summary: [
          'C# compila para IL e executa no CLR da plataforma .NET; o SDK traz o compilador e o comando `dotnet`.',
          'Tipos comuns: `int`, `double`, `decimal`, `bool`, `char` e `string`; `var` apenas infere o tipo em tempo de compilação.',
          'Interpolação usa `$"Texto {variavel}"` e formatos como `{valor:C}` para moeda.',
          '`int?` permite nulo em tipos de valor; tipos de referência como `string` aceitam nulo, mas o compilador avisa.',
        ],
      },
    ),
    lesson(
      'classes-propriedades',
      'Classes, propriedades e interfaces',
      8,
      'Modelar objetos com propriedades automáticas, construtores e contratos de interface.',
      [
        ['Classes e construtores', 'Uma classe define campos, propriedades, construtores e métodos. O construtor tem o mesmo nome da classe. `record` cria tipos imutáveis com igualdade por valor, úteis para dados.'],
        ['Propriedades', 'Em vez de getters e setters manuais, C# tem propriedades: `public string Nome { get; set; }`. Elas parecem campos para quem usa, mas são membros com lógica. É possível validar no `set` ou usar `init` para permitir atribuição só na criação.'],
        ['Herança e interfaces', 'Uma classe herda de outra com `: NomeDaBase` e implementa interfaces com `: IContrato`. Métodos sobrescritos usam `override` e exigem `virtual` ou `abstract` na base. Diferente de Java, a herança e a implementação de interface usam a mesma sintaxe de dois-pontos.'],
        ['Em palavras simples: molde, controle e contrato', 'Uma classe é o molde que junta dados e comportamentos. Uma propriedade é uma porta com controle de entrada (set) e saída (get) sobre um dado interno. Uma interface é um contrato que a classe assina: quem promete `IForma` precisa saber calcular `Area()`.'],
        ['Sintaxe passo a passo', 'Declare `class Aluno { public string Nome { get; set; } public Aluno(string nome) { Nome = nome; } }`. Para um contrato use `interface IForma { double Area(); }` e implemente com `class Quadrado : IForma { public double Lado { get; set; } public double Area() => Lado * Lado; }`.'],
      ],
      `using System;

interface IForma {
    double Area();
}

class Quadrado : IForma {
    public double Lado { get; set; }

    public Quadrado(double lado) {
        Lado = lado;
    }

    public double Area() => Lado * Lado;
}

class Program {
    static void Main() {
        IForma forma = new Quadrado(4);
        Console.WriteLine($"Área: {forma.Area()}");
    }
}`,
      'Só use herança quando a relação for “é um”. Para compartilhar comportamento sem hierarquia, prefira composição e interfaces.',
      [{ title: 'Orientação a objetos com C# – 01 Introdução', channel: 'Ralf Lima', url: 'https://www.youtube.com/watch?v=xTwfXCpMlrk' }],
      {
        objectives: [
          'Declarar classes com propriedades automáticas, construtores e membros init.',
          'Implementar interfaces usando dois-pontos e sobrescrever membros com override.',
          'Explicar quando usar record, herança e composição em C#.',
        ],
        walkthrough: [
          ['interface IForma { double Area(); }', 'Define um contrato que toda forma deve cumprir: quem implementar IForma precisa fornecer um método Area que devolva double.'],
          ['class Quadrado : IForma {', 'Declara a classe e diz que ela implementa a interface. Em C# a mesma sintaxe de dois-pontos serve para herdar de classe e para implementar interface.'],
          ['public double Lado { get; set; }', 'Propriedade automática pública: lê e escreve um double chamado Lado, com armazenamento gerado pelo compilador.'],
          ['public Quadrado(double lado) { Lado = lado; }', 'O construtor recebe o lado e usa a propriedade para guardar o valor no objeto recém-criado.'],
          ['public double Area() => Lado * Lado;', 'Método com corpo de expressão que devolve a área do quadrado; cumpre o contrato de IForma.'],
        ],
        tryIt: {
          prompt: 'Crie a classe `Retangulo` com as propriedades automáticas `public double Base { get; set; }` e `public double Altura { get; set; }` e um método `Area()` que devolva `Base * Altura`.',
          starter: 'class Retangulo {\n    // crie as propriedades Base e Altura e o método Area\n}\n',
          solution: 'class Retangulo {\n    public double Base { get; set; }\n    public double Altura { get; set; }\n\n    public double Area() => Base * Altura;\n}',
          checks: [
            has('Declara propriedade Base', /public\s+double\s+Base\s*\{\s*get\s*;\s*set\s*;\s*\}/),
            has('Declara propriedade Altura', /public\s+double\s+Altura\s*\{\s*get\s*;\s*set\s*;\s*\}/),
            has('Método Area devolve Base * Altura', /(?:double\s+Area\s*\(\s*\)\s*=>\s*Base\s*\*\s*Altura\s*;|double\s+Area\s*\(\s*\)\s*\{\s*return\s+Base\s*\*\s*Altura\s*;\s*\})/),
          ],
        },
        mistakes: [
          'Esquecer `public` nas propriedades: sem o modificador, os membros ficam privados e não podem ser acessados fora da classe.',
          'Usar `=` no lugar de `=>` em um método de expressão: `public double Area() => Base * Altura;` usa a seta para devolver o valor.',
          'Tentar herdar de duas classes ao mesmo tempo: C# permite implementar várias interfaces, mas herança de classes é apenas uma.',
        ],
        summary: [
          'Classes agrupam dados e comportamento; construtores inicializam o objeto e `record` cria tipos imutáveis comparados por valor.',
          'Propriedades `{ get; set; }` controlam leitura e escrita; `init` permite atribuir apenas na criação.',
          '`:` serve tanto para herdar de uma classe (`: Base`) quanto para implementar interfaces (`: IForma`).',
          'Métodos de expressão com `=>` resumem um único return; sobrescritas exigem `virtual`/`abstract` na base e `override` na derivada.',
        ],
      },
    ),
    lesson(
      'comparando-linguagens',
      'C# e suas diferenças: Java, C++ e Python',
      8,
      'Comparar C# com Java, C++ e Python em tipagem, memória, execução e paradigmas.',
      [
        ['C# e Java', 'As duas são tipadas estaticamente, compilam para bytecode/IL e usam coleta de lixo. Java tem JVM; C# tem CLR e .NET. C# traz propriedades, `var`, sobrecarga de operadores, LINQ, `async/await` nativo e structs personalizadas. Java usa getters/setters por convenção para propriedades.'],
        ['C# e C++', 'C++ compila para código nativo e dá controle manual de memória (new/delete, ponteiros, RAII, smart pointers), sem coleta de lixo. C# compila para IL, gerencia a memória de objetos com GC e não permite ponteiros fora de contexto `unsafe`. Em troca, C++ costuma ter previsibilidade de desempenho e roda em mais plataformas embarcadas.'],
        ['C# e Python', 'Python é dinamicamente tipada e interpretada, com sintaxe concisa e forte ecossistema de dados e IA. C# é estaticamente tipada, compilada e verbosa em comparação, com melhor verificação em tempo de compilação e desempenho típico maior. As duas usam coleta de lixo e suportam orientação a objetos e programação funcional.'],
        ['Em palavras simples: quatro ferramentas, quatro propósitos', 'C# e Java são primos que compilam para uma linguagem intermediária e usam coleta de lixo. C++ é uma oficina mecânica: dá controle manual e desempenho, mas exige cuidado. Python é um caderno ágil: escreve-se pouco e o interpretador resolve em tempo de execução.'],
        ['Sintaxe passo a passo', 'Em C#, some e imprima com `int soma = 2 + 3; Console.WriteLine($"Soma: {soma}");`. Em Java, use `System.out.println("Soma: " + soma);`; em C++, `std::cout << "Soma: " << soma << \'\\n\';`; em Python, `print(f"Soma: {soma}")`.'],
      ],
      `// C#: tipagem estática, compilado para IL, roda no CLR
int soma = 2 + 3;
Console.WriteLine($"Soma: {soma}");

// Java: tipagem estática, compilado para bytecode, roda na JVM
// int soma = 2 + 3;
// System.out.println("Soma: " + soma);

// C++: tipagem estática, compilado para código nativo, memória manual
// int soma = 2 + 3;
// std::cout << "Soma: " << soma << '\\n';

// Python: tipagem dinâmica, interpretado
// soma = 2 + 3
// print(f"Soma: {soma}")`,
      'A escolha depende do problema: C# brilha em aplicações .NET e games (Unity); C++ em sistemas e jogos de alto desempenho; Python em dados e automação; Java em grandes sistemas corporativos.',
      [{ title: 'Java vs C# – Batalha de Back-End', channel: 'Código Fonte TV', url: 'https://www.youtube.com/watch?v=AwYx-GC8n5I' }],
      {
        objectives: [
          'Comparar C# com Java em tipagem, compilação, memória e recursos como propriedades e LINQ.',
          'Explicar o que C++ controla manualmente e como C# usa o garbage collector.',
          'Identificar quando escolher C#, C++, Java ou Python conforme o projeto.',
        ],
        walkthrough: [
          ['int soma = 2 + 3;', 'C# exige tipo explícito para a variável e calcula a soma em tempo de execução, mas com verificação de tipos em compilação.'],
          ['Console.WriteLine($"Soma: {soma}");', 'Usa interpolação de string para montar a saída; o método pertence à classe Console do namespace System.'],
          ['// Java: ... System.out.println("Soma: " + soma);', 'Java resolve a saída com concatenação de strings e o método estático println da classe System.'],
          ["// C++: ... std::cout << \"Soma: \" << soma << '\\n';", 'C++ usa o operador de fluxo `<<` e compila para código nativo, permitindo controle manual de memória.'],
          ['// Python: soma = 2 + 3 ... print(f"Soma: {soma}")', 'Python é interpretado e dinamicamente tipado; a f-string faz a interpolação de forma parecida com C#.'],
        ],
        tryIt: {
          prompt: 'Escreva as versões em C#, Java e Python para somar `2 + 3` e imprimir `Soma: 5`. Em C# use interpolação; em Java, concatenação; em Python, f-string. As versões Java e Python podem ficar em comentários.',
          starter: '// C#: declare int soma = 2 + 3 e imprima com Console.WriteLine e interpolação\n\n// Java: imprima com System.out.println concatenando "Soma: " e soma\n\n// Python: imprima com print e uma f-string\n',
          solution: 'int soma = 2 + 3;\nConsole.WriteLine($"Soma: {soma}");\n\n// Java:\n// System.out.println("Soma: " + soma);\n\n// Python:\n// print(f"Soma: {soma}")',
          checks: [
            has('C# imprime Soma com interpolação', /Console\.WriteLine\s*\(\s*\$"Soma:\s*\{\s*soma\s*\}"\s*\)\s*;/),
            has('Java usa System.out.println com concatenação', /System\.out\.println\s*\(\s*"Soma:\s*"\s*\+\s*soma\s*\)\s*;/),
            has('Python usa print com f-string', /print\s*\(\s*f"Soma:\s*\{\s*soma\s*\}"\s*\)/),
          ],
        },
        mistakes: [
          'Dizer que C# compila direto para código nativo como C++: C# compila para IL e depende do CLR, enquanto C++ gera binário nativo da plataforma.',
          'Afirmar que Java tem herança múltipla de classes: assim como C#, Java permite apenas uma superclasse, mas várias interfaces.',
          'Confundir tipagem dinâmica com coleta de lixo: Python é dinâmico e C# é estático, mas os dois gerenciam objetos com GC.',
        ],
        summary: [
          'C# e Java são estaticamente tipados e rodam em runtime gerenciado (CLR e JVM), com coleta de lixo.',
          'C# tem propriedades, LINQ, async/await, structs e sobrecarga de operadores como recursos nativos; Java usa getters/setters por convenção.',
          'C++ compila para código nativo e dá controle manual de memória; Python é dinamicamente tipado e interpretado.',
          'Escolha a linguagem pelo contexto: .NET/Unity para C#, sistemas embarcados e alto desempenho para C++, dados e automação para Python.',
        ],
      },
    ),
    lesson(
      'colecoes-linq',
      'Coleções, LINQ e lambdas',
      9,
      'Usar List, Dictionary, expressões lambda e consultas LINQ para filtrar, ordenar e resumir coleções em C#.',
      [
        ['List e Dictionary', '`List<T>` é uma lista genérica que cresce dinamicamente, com `Add`, `Remove`, `Count` e indexação `lista[0]`. `Dictionary<TChave, TValor>` guarda pares chave-valor e busca por chave em tempo médio constante, usando `ContainsKey`, `TryGetValue` e o indexador. Para usar, inclua `using System.Collections.Generic;`.'],
        ['LINQ e lambdas', 'Com `using System.Linq;`, você consulta coleções com métodos como `Where`, `Select`, `OrderBy`, `Sum` e `Count`. Uma expressão lambda como `n => n > 5` é uma função curta: o lado esquerdo é o parâmetro e o direito é o resultado. `Where` filtra, `Select` transforma e `OrderBy` ordena.'],
        ['Métodos de consulta', 'LINQ não altera a coleção original: ele devolve uma nova sequência preguiçosa, avaliada quando você percorre com `foreach`, chama `ToList()` ou `Count()`. Para agregar valores use `Sum()`, `Average()`, `Max()` e `Any()`. Encadear `Where(...).OrderBy(...)` deixa a intenção do código legível.'],
        ['Em palavras simples: peneira e esteira', 'Imagine uma caixa com vários itens. Um `List` é a caixa onde você guarda e adiciona coisas. Um `Dictionary` é um armário com etiquetas: você encontra pelo nome da etiqueta, não pela posição. O LINQ é uma esteira com peneiras: `Where` deixa passar só o que interessa, `Select` transforma cada item e `OrderBy` organiza a fila.'],
        ['Sintaxe passo a passo', 'Crie a coleção com `var notas = new List<int> { 8, 5, 9, 6 };`. Para filtrar use `notas.Where(n => n >= 7)`; para projetar use `.Select(n => n * 10)`; para ordenar use `.OrderBy(n => n)`; para somar use `.Sum()`. Em `Dictionary`, adicione com `mapa["chave"] = 1` e verifique com `mapa.ContainsKey("chave")`.'],
      ],
      `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var notas = new List<int> { 8, 5, 9, 6 };
        var aprovadas = notas.Where(n => n >= 7).OrderBy(n => n);

        foreach (var nota in aprovadas) {
            Console.WriteLine($"Aprovada: {nota}");
        }

        var contagem = new Dictionary<string, int> {
            ["Ana"] = 1,
            ["Bia"] = 2
        };
        Console.WriteLine($"Total de notas: {notas.Sum()}");
        Console.WriteLine(contagem.ContainsKey("Ana"));
    }
}`,
      'Encadeie Where, OrderBy e Select em uma única consulta LINQ para expressar a intenção do código de forma declarativa. Evite modificar a coleção durante a iteração.',
      [{ title: 'Curso Programação Completo C# – Aula 01', channel: 'CFBCursos', url: 'https://www.youtube.com/watch?v=dVzJ3bx68FA' }],
      {
        objectives: [
          'Declarar e percorrer List<T> e Dictionary<TKey, TValue> usando os namespaces de coleções.',
          'Escrever expressões lambda e usá-las com Where, Select e OrderBy do LINQ.',
          'Agregar valores com Sum, Average e Count sem alterar a coleção original.',
        ],
        walkthrough: [
          ['var notas = new List<int> { 8, 5, 9, 6 };', 'Cria uma lista genérica de inteiros com quatro notas iniciais; o tipo do elemento fica explícito em List<int>.'],
          ['var aprovadas = notas.Where(n => n >= 7).OrderBy(n => n);', 'O Where filtra mantendo apenas notas maiores ou iguais a 7 e o OrderBy ordena do menor para o maior. O resultado é uma nova sequência.'],
          ['foreach (var nota in aprovadas) { ... }', 'Percorre a consulta preguiçosa: nesse momento o LINQ avalia o filtro e a ordenação e entrega cada nota aprovada.'],
          ['var contagem = new Dictionary<string, int> { ["Ana"] = 1, ["Bia"] = 2 };', 'Cria um dicionário que associa nomes a números usando a sintaxe de inicializador de índice.'],
          ['Console.WriteLine(contagem.ContainsKey("Ana"));', 'Verifica se a chave "Ana" existe no dicionário e imprime True; para ler o valor com segurança existe TryGetValue.'],
        ],
        tryIt: {
          prompt: 'Crie `var numeros = new List<int> { 3, 8, 2, 10, 5 };`, use LINQ `Where(n => n > 4).OrderBy(n => n)` e imprima cada resultado com `Console.WriteLine`.',
          starter: 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\n\nclass Program {\n    static void Main() {\n        // crie a lista e use LINQ para filtrar e ordenar\n    }\n}\n',
          solution: 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\n\nclass Program {\n    static void Main() {\n        var numeros = new List<int> { 3, 8, 2, 10, 5 };\n        var maiores = numeros.Where(n => n > 4).OrderBy(n => n);\n        foreach (var n in maiores) {\n            Console.WriteLine(n);\n        }\n    }\n}',
          checks: [
            has('Cria List<int> com 3, 8, 2, 10 e 5', /new\s+List\s*<\s*int\s*>\s*\{\s*3\s*,\s*8\s*,\s*2\s*,\s*10\s*,\s*5\s*\}/),
            has('Filtra com Where e lambda n => n > 4', /Where\s*\(\s*n\s*=>\s*n\s*>\s*4\s*\)/),
            has('Ordena com OrderBy e lambda n => n', /OrderBy\s*\(\s*n\s*=>\s*n\s*\)/),
            has('Percorre e imprime com Console.WriteLine', /foreach[\s\S]*Console\.WriteLine\s*\(\s*\w+\s*\)\s*;/),
          ],
        },
        mistakes: [
          'Modificar a lista dentro de um `foreach`: isso invalida a enumeração e gera `InvalidOperationException`; crie uma nova coleção ou use LINQ.',
          'Esquecer `using System.Linq;`: sem esse namespace, os métodos `Where`, `Select` e `OrderBy` não ficam disponíveis.',
          'Usar `[]` em um dicionário com chave inexistente: a leitura lança `KeyNotFoundException`; verifique com `ContainsKey` ou `TryGetValue`.',
        ],
        summary: [
          '`List<T>` é uma lista dinâmica indexada; `Dictionary<TKey, TValue>` guarda pares chave-valor com busca rápida.',
          'Lambdas `x => expressao` são funções curtas passadas para métodos e delegates.',
          'LINQ (`Where`, `Select`, `OrderBy`, `Sum`, `Count`) consulta coleções de forma declarativa sem alterar a original.',
          'Acrescente `using System.Collections.Generic;` e `using System.Linq;` para usar coleções e consultas.',
        ],
      },
    ),
    lesson(
      'excecoes-async',
      'Exceções, arquivos e async/await',
      9,
      'Tratar erros com try/catch/finally, ler e gravar arquivos com using e escrever métodos assíncronos com async/await.',
      [
        ['Tratamento de exceções', 'Um erro em tempo de execução lança uma exceção. O bloco `try` contém o código arriscado, `catch (TipoException ex)` captura e trata o erro e `finally` executa sempre, com ou sem falha. Lance seus próprios erros com `throw new ArgumentException("mensagem")`. Capture exceções específicas antes das genéricas.'],
        ['Arquivos e using', 'A classe `File` (namespace `System.IO`) oferece `ReadAllText`, `WriteAllText` e `Exists`. O `using` em um `StreamReader` ou `FileStream` garante que o recurso seja fechado e liberado mesmo se ocorrer exceção. Em C# moderno, `using var arquivo = new StreamWriter("saida.txt");` descarta o objeto ao fim do escopo.'],
        ['Programação assíncrona', '`async` marca um método que usa `await`, e `await` espera uma `Task` sem bloquear a thread enquanto a operação não termina. Um método `async Task<int>` devolve um inteiro quando concluído; `async Task` não devolve valor. O ponto de entrada pode ser `static async Task Main()`.'],
        ['Em palavras simples: rede de proteção e fila', '`try/catch` é uma rede de proteção: você tenta algo arriscado e, se der errado, cai no `catch` em vez de o programa travar. `using` é como devolver uma ferramenta alugada no fim do trabalho, mesmo se algo falhar. `async/await` é pedir uma entrega e continuar livre enquanto ela não chega, em vez de ficar parado esperando.'],
        ['Sintaxe passo a passo', 'Estruture `try { ... } catch (IOException ex) { ... } finally { ... }`. Para gravar use `File.WriteAllText("notas.txt", texto);` e para ler `string texto = File.ReadAllText("notas.txt");`. Em um método assíncrono escreva `await Task.Delay(100);` e devolva o valor com `return`. Chame-o com `await DobroAsync(10);` dentro de outro método `async`.'],
      ],
      `using System;
using System.IO;
using System.Threading.Tasks;

class Program {
    static async Task<int> DobroAsync(int n) {
        await Task.Delay(10);
        return n * 2;
    }

    static async Task Main() {
        try {
            File.WriteAllText("notas.txt", "C#");
            Console.WriteLine(File.ReadAllText("notas.txt"));
            Console.WriteLine(await DobroAsync(21));
        } catch (IOException ex) {
            Console.WriteLine($"Erro de arquivo: {ex.Message}");
        } finally {
            Console.WriteLine("Fim");
        }
    }
}`,
      'Capture exceções específicas (IOException, FormatException) antes de Exception e nunca deixe um catch vazio: trate ou registre o erro. Em async, não use .Result nem .Wait(), prefira await.',
      [{ title: 'Orientação a objetos com C# – 01 Introdução', channel: 'Ralf Lima', url: 'https://www.youtube.com/watch?v=xTwfXCpMlrk' }],
      {
        objectives: [
          'Estruturar try/catch/finally e lançar exceções com throw new.',
          'Ler e gravar arquivos com File e liberar recursos usando using.',
          'Escrever métodos async Task e Task<T> que aguardam operações com await.',
        ],
        walkthrough: [
          ['static async Task<int> DobroAsync(int n) {', 'Declara um método assíncrono que devolve uma Task<int>, ou seja, um inteiro que chegará quando a operação terminar.'],
          ['await Task.Delay(10);', 'Simula uma espera assíncrona de 10 ms sem bloquear a thread; o método pausa e devolve o controle ao chamador.'],
          ['return n * 2;', 'Quando a espera termina, o método calcula o dobro e conclui a Task com esse resultado.'],
          ['try { File.WriteAllText(...); ... } catch (IOException ex) { ... }', 'Agrupa operações de arquivo e captura somente erros de E/S, mostrando a mensagem em vez de encerrar o programa.'],
          ['finally { Console.WriteLine("Fim"); }', 'O bloco finally sempre roda, com sucesso ou com erro, e é útil para limpeza e mensagens de encerramento.'],
        ],
        tryIt: {
          prompt: 'Escreva um método `static async Task<int> TriploAsync(int n)` que aguarda `Task.Delay(10)` e devolve `n * 3`. Na `Main`, imprima `await TriploAsync(7)`.',
          starter: 'using System;\nusing System.Threading.Tasks;\n\nclass Program {\n    static async Task<int> TriploAsync(int n) {\n        // aguarde Task.Delay(10) e retorne n * 3\n    }\n\n    static async Task Main() {\n        // imprima await TriploAsync(7)\n    }\n}\n',
          solution: 'using System;\nusing System.Threading.Tasks;\n\nclass Program {\n    static async Task<int> TriploAsync(int n) {\n        await Task.Delay(10);\n        return n * 3;\n    }\n\n    static async Task Main() {\n        Console.WriteLine(await TriploAsync(7));\n    }\n}',
          checks: [
            has('Método async Task<int> TriploAsync', /async\s+Task\s*<\s*int\s*>\s+TriploAsync\s*\(\s*int\s+n\s*\)/),
            has('Aguarda Task.Delay com await', /await\s+Task\.Delay\s*\(\s*10\s*\)\s*;/),
            has('Retorna n * 3', /return\s+n\s*\*\s*3\s*;/),
            has('Imprime await TriploAsync(7)', /Console\.WriteLine\s*\(\s*await\s+TriploAsync\s*\(\s*7\s*\)\s*\)\s*;/),
          ],
        },
        mistakes: [
          'Deixar um `catch` vazio: o erro é engolido e fica difícil descobrir a causa; no mínimo registre a mensagem ou lance novamente com `throw;`.',
          'Chamar `Task.Delay(10).Wait()` em vez de `await Task.Delay(10)`: o Wait bloqueia a thread e anula a vantagem da programação assíncrona.',
          'Esquecer `using System.IO;` ao usar `File`: o código não compila porque a classe File pertence a esse namespace.',
        ],
        summary: [
          '`try` protege o código arriscado, `catch` trata exceções específicas e `finally` executa sempre.',
          'Use `throw new TipoException("mensagem")` para sinalizar erros e evite catch vazio.',
          '`File.ReadAllText` e `File.WriteAllText` leem e gravam arquivos; `using` libera recursos automaticamente.',
          '`async`/`await` executa operações longas sem bloquear a thread; `Task` representa uma operação em andamento e `Task<T>` devolve um valor.',
        ],
      },
    ),
  ],
  exercises: [
    choice(
      'runtime-csharp',
      'Runtime do C#',
      'Em qual runtime o código C# é executado?',
      ['JVM', 'CLR (.NET)', 'V8', 'CPython'],
      1,
      'C# compila para IL, que roda no CLR (Common Language Runtime) da plataforma .NET. A JVM executa Java; o V8 executa JavaScript; o CPython executa Python.',
      'Pense na sigla Common Language Runtime.',
    ),
    choice(
      'propriedade-csharp',
      'Sintaxe de propriedade',
      'Qual é a sintaxe correta de uma propriedade automática pública do tipo `string` chamada `Nome` em C#?',
      ['`public string Nome { get; set; }`', '`public string get Nome() { return; }`', '`String nome = get/set;`', '`property string Nome;`'],
      0,
      'C# tem propriedades nativas: `public string Nome { get; set; }`. Get e set são acessores dentro de um único membro.',
      'A propriedade usa chaves com `get;` e `set;`.',
    ),
    choice(
      'csharp-vs-java',
      'C# e Java',
      'Qual alternativa aponta uma diferença real entre C# e Java?',
      ['C# não tem coleta de lixo', 'Java é interpretado e C# não', 'C# tem propriedades como recurso da linguagem; Java usa getters e setters por convenção', 'Java permite herança múltipla de classes'],
      2,
      'As duas linguagens têm coleta de lixo e compilam para um formato intermediário. A diferença citada é verdadeira: propriedades são parte da linguagem C#, enquanto em Java o padrão é escrever getters e setters.',
      'Pense em `{ get; set; }`.',
    ),
    choice(
      'csharp-vs-cpp',
      'C# e C++',
      'Qual é a principal diferença entre C# e C++ em relação à memória?',
      ['C# não permite criar objetos', 'C# gerencia objetos gerenciados com coleta de lixo; C++ exige controle manual ou RAII/smart pointers', 'C++ não tem tipos inteiros', 'C# compila para código nativo e C++ para IL'],
      1,
      'Em C#, o GC libera objetos gerenciados automaticamente. Em C++, o programador controla o tempo de vida (new/delete, RAII, unique_ptr) e o código vira nativo.',
      'Um tem garbage collector; o outro trabalha com destrutores e ponteiros.',
    ),
    choice(
      'python-vs-csharp',
      'Python e C#',
      'Qual afirmação compara corretamente Python e C#?',
      ['Python é estaticamente tipado; C# é dinâmico', 'Ambos são dinamicamente tipados', 'Python é dinamicamente tipado; C# é estaticamente tipado', 'C# não tem tipos de referência'],
      2,
      'Python descobre tipos em tempo de execução. C# verifica tipos em tempo de compilação, o que pega muitos erros antes de o programa rodar.',
      'Pense em quando cada linguagem verifica se uma variável pode receber aquele valor.',
    ),
    choice(
      'tipo-var',
      'Inferência com var',
      'O que a palavra-chave `var` significa em C#?',
      [
        '`var` cria uma variável dinâmica que pode mudar de tipo a qualquer momento',
        '`var` pede ao compilador que infira o tipo em tempo de compilação; depois ele não muda',
        '`var` é um sinônimo de `object` que aceita qualquer valor sem conversão',
        '`var` só funciona para tipos primitivos como `int` e `double`',
      ],
      1,
      'Em C#, `var` é tipagem implícita em tempo de compilação: o compilador descobre o tipo pelo inicializador e o tipo fica fixo, como se você o tivesse escrito. `dynamic` é o recurso separado para tipagem dinâmica.',
      'Pense em quem descobre o tipo: o compilador ou o programa em execução?',
    ),
    choice(
      'nullable-int',
      'Tipos anuláveis',
      'Qual declaração permite que um `int` receba `null` em C#?',
      ['`int x = null;`', '`int? x = null;`', '`nullable int x = null;`', '`var x = null;`'],
      1,
      'Tipos de valor como `int` não aceitam null por padrão. O `?` depois do tipo cria um `Nullable<int>` (`int?`), que aceita um número ou null. `int x = null;` não compila.',
      'Tipos de valor usam um ponto de interrogação para permitir nulo.',
    ),
    choice(
      'interpolacao-csharp',
      'String interpolada',
      'Qual linha usa interpolação de string para imprimir `Olá, Ana` quando `string nome = "Ana";`?',
      [
        '`Console.WriteLine("Olá, " + nome);`',
        '`Console.WriteLine($"Olá, {nome}");`',
        '`Console.WriteLine("Olá, {nome}");`',
        '`Console.WriteLine($"Olá, nome");`',
      ],
      1,
      'A interpolação exige o prefixo `$` antes das aspas e coloca expressões entre chaves: `$"Olá, {nome}"`. Sem `$`, o texto `{nome}` aparece literalmente; com `$` e sem chaves, a palavra nome também fica literal.',
      'O prefixo `$` e as chaves `{ }` são obrigatórios.',
    ),
    choice(
      'linq-filtro',
      'Filtrando com LINQ',
      'Considerando `var numeros = new List<int> { 2, 7, 4, 9 };` e `using System.Linq;`, qual expressão devolve apenas os números maiores que 5?',
      ['`numeros.Filter(n => n > 5)`', '`numeros.Where(n => n > 5)`', '`numeros.Select(n => n > 5)`', '`numeros.Find(n > 5)`'],
      1,
      'No LINQ, `Where` filtra uma sequência com um predicado e devolve uma nova sequência com os itens que satisfazem a condição. `Select` transforma cada item; não existe `Filter` no LINQ.',
      'É o método de filtragem do LINQ que recebe um lambda de condição.',
    ),
    choice(
      'try-catch-csharp',
      'Tratando exceções',
      'Qual estrutura trata uma exceção em C#?',
      ['`try { ... } catch (Exception ex) { ... }`', '`if { ... } else { ... }`', '`switch { ... } case { ... }`', '`catch { ... } try { ... }`'],
      0,
      'O código que pode falhar fica dentro de `try` e o tratamento vai em `catch (TipoException ex)`. O `catch` precisa vir depois do `try`; inverter a ordem não compila.',
      'Primeiro você tenta (`try`), depois captura (`catch`) o erro.',
    ),
    code(
      'ola-csharp',
      'Olá com interpolação',
      'Complete o programa para declarar `string nome = "C#";` e imprimir `Olá, C#` usando interpolação com `$`.',
      `using System;

class Program {
    static void Main() {
        // seu código aqui
    }
}`,
      [
        has('Declara string nome com "C#"', /string\s+nome\s*=\s*"C#"\s*;/),
        has('Usa Console.WriteLine com string interpolada', /Console\.WriteLine\s*\(\s*\$"[^"]*\{\s*nome\s*\}[^"]*"\s*\)\s*;/),
      ],
      `using System;

class Program {
    static void Main() {
        string nome = "C#";
        Console.WriteLine($"Olá, {nome}");
    }
}`,
      'O prefixo `$` antes das aspas habilita a interpolação `{nome}`.',
      [
        'Declare a variável `string nome = "C#";` dentro da `Main`.',
        'Use `Console.WriteLine($"Olá, {nome}");` para imprimir com interpolação.',
        'A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'classe-aluno',
      'Classe com propriedade automática',
      'Crie a classe `Aluno` com a propriedade automática `public string Nome { get; set; }` e um construtor que recebe `nome` e atribui a `Nome`.',
      `class Aluno {
    // crie a propriedade e o construtor
}
`,
      [
        has('Declara a propriedade automática Nome', /public\s+string\s+Nome\s*\{\s*get\s*;\s*set\s*;\s*\}/),
        has('Cria construtor recebendo string nome', /public\s+Aluno\s*\(\s*string\s+nome\s*\)/),
        has('Atribui nome à propriedade Nome', /Nome\s*=\s*nome\s*;/),
      ],
      `class Aluno {
    public string Nome { get; set; }

    public Aluno(string nome) {
        Nome = nome;
    }
}`,
      'A propriedade automática já cria o armazenamento interno; no construtor basta atribuir `Nome = nome;`.',
      [
        'Declare `public string Nome { get; set; }` dentro da classe.',
        'Crie o construtor `public Aluno(string nome)` e atribua `Nome = nome;`.',
        'A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'lista-foreach',
      'Percorrendo uma List',
      'Crie `var numeros = new List<int> { 1, 2, 3 };`, percorra com `foreach` e imprima cada número com `Console.WriteLine`.',
      `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        // seu código aqui
    }
}`,
      [
        has('Cria List<int> com 1, 2 e 3', /new\s+List\s*<\s*int\s*>\s*\{\s*1\s*,\s*2\s*,\s*3\s*\}/),
        has('Percorre com foreach', /foreach\s*\(\s*(?:var|int)\s+\w+\s+in\s+numeros\s*\)/),
        has('Imprime com Console.WriteLine', /Console\.WriteLine\s*\(\s*\w+\s*\)\s*;/),
      ],
      `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        var numeros = new List<int> { 1, 2, 3 };
        foreach (var numero in numeros) {
            Console.WriteLine(numero);
        }
    }
}`,
      '`List<T>` é uma coleção genérica que cresce dinamicamente; `foreach` visita cada item na ordem.',
      [
        'Crie a lista com `var numeros = new List<int> { 1, 2, 3 };`.',
        'Percorra com `foreach (var numero in numeros)` e imprima cada item.',
        'A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'metodo-dobro',
      'Método com expressão',
      'Complete o método `Dobro` para retornar `n * 2`. Você pode usar corpo com `return` ou um método de expressão com `=>`.',
      `static int Dobro(int n) {
    // complete
}
`,
      [
        has('Declara static int Dobro(int n)', /static\s+int\s+Dobro\s*\(\s*int\s+n\s*\)/),
        has('Multiplica n por 2 e retorna', /(return\s+n\s*\*\s*2\s*;|=>\s*n\s*\*\s*2\s*;)/),
      ],
      `static int Dobro(int n) => n * 2;`,
      'Membros de expressão (`=>`) são açúcar sintático para um corpo com um único `return`.',
      [
        'Assinatura do método: `static int Dobro(int n)`.',
        'Use `=> n * 2;` ou `return n * 2;` dentro do bloco.',
        'A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'interface-forma',
      'Interface e implementação',
      'Complete a interface `IForma` com o método `double Area();` e a classe `Quadrado : IForma` com a propriedade `Lado` e o método `Area()` retornando `Lado * Lado`.',
      `interface IForma {
    // declare Area
}

class Quadrado : IForma {
    // propriedade Lado e método Area
}
`,
      [
        has('Interface declara double Area()', /interface\s+IForma\s*\{[\s\S]*?double\s+Area\s*\(\s*\)\s*;/),
        has('Quadrado implementa IForma com dois-pontos', /class\s+Quadrado\s*:\s*IForma/),
        has('Propriedade Lado com get e set', /public\s+double\s+Lado\s*\{\s*get\s*;\s*set\s*;\s*\}/),
        has('Area retorna Lado * Lado', /public\s+double\s+Area\s*\(\s*\)\s*(\{\s*return\s+Lado\s*\*\s*Lado\s*;\s*\}|=>\s*Lado\s*\*\s*Lado\s*;)/),
      ],
      `interface IForma {
    double Area();
}

class Quadrado : IForma {
    public double Lado { get; set; }

    public double Area() => Lado * Lado;
}`,
      'Em C#, tanto herança quanto implementação de interface usam `:`. Diferente de Java, que usa `implements` para interfaces.',
      [
        'Na interface, declare `double Area();`.',
        'Na classe, use `class Quadrado : IForma` e crie a propriedade `public double Lado { get; set; }`.',
        'Implemente `public double Area() => Lado * Lado;`. A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'contar-pares',
      'Contando pares de 1 a 10',
      'Declare `int pares = 0;` e percorra os números de 1 a 10 com um `for`. Quando o número for par (`i % 2 == 0`), incremente `pares`. No final, imprima `pares` com `Console.WriteLine`.',
      `using System;

class Program {
    static void Main() {
        // conte os números pares de 1 a 10 e imprima
    }
}`,
      [
        has('Declara int pares = 0', /int\s+pares\s*=\s*0\s*;/),
        has('Percorre de 1 a 10 com for', /for\s*\(\s*int\s+i\s*=\s*1\s*;\s*i\s*<=\s*10\s*;\s*i\s*\+\+\s*\)/),
        has('Verifica se i é par com módulo 2', /if\s*\(\s*i\s*%\s*2\s*==\s*0\s*\)/),
        has('Incrementa pares', /pares\s*(?:\+\+|\+=\s*1)\s*;/),
        has('Imprime pares com Console.WriteLine', /Console\.WriteLine\s*\(\s*pares\s*\)\s*;/),
      ],
      `using System;

class Program {
    static void Main() {
        int pares = 0;
        for (int i = 1; i <= 10; i++) {
            if (i % 2 == 0) {
                pares++;
            }
        }
        Console.WriteLine(pares);
    }
}`,
      'O laço começa em 1 e vai até 10. A cada volta, `i % 2 == 0` é verdadeiro apenas nos pares 2, 4, 6, 8 e 10, então o contador termina em 5.',
      [
        'Use um `for` que comece em 1 e continue enquanto `i <= 10`.',
        'Dentro do laço, verifique `if (i % 2 == 0)` e incremente `pares`.',
        'Resposta: `for (int i = 1; i <= 10; i++) { if (i % 2 == 0) pares++; }` e `Console.WriteLine(pares);`. A solução completa está liberada abaixo.',
      ],
    ),
    code(
      'contar-palavras',
      'Contando palavras com Dictionary',
      'Crie `string[] palavras = { "csharp", "java", "csharp" };` e um `Dictionary<string, int>` para contar quantas vezes cada palavra aparece. Use `ContainsKey` no `foreach` e imprima a contagem de `csharp` com `Console.WriteLine`.',
      `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        // conte as palavras e imprima a contagem de "csharp"
    }
}`,
      [
        has('Declara array palavras com csharp, java e csharp', /string\s*\[\s*\]\s+palavras\s*=\s*\{\s*"csharp"\s*,\s*"java"\s*,\s*"csharp"\s*\}\s*;/),
        has('Cria Dictionary<string, int>', /new\s+Dictionary\s*<\s*string\s*,\s*int\s*>\s*\(\s*\)/),
        has('Percorre palavras com foreach', /foreach\s*\(\s*var\s+\w+\s+in\s+palavras\s*\)/),
        has('Verifica a chave com ContainsKey', /\.ContainsKey\s*\(\s*\w+\s*\)/),
        has('Imprime a contagem com Console.WriteLine', /Console\.WriteLine\s*\(/),
      ],
      `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string[] palavras = { "csharp", "java", "csharp" };
        var contagem = new Dictionary<string, int>();
        foreach (var palavra in palavras) {
            if (contagem.ContainsKey(palavra)) {
                contagem[palavra]++;
            } else {
                contagem[palavra] = 1;
            }
        }
        Console.WriteLine($"csharp: {contagem["csharp"]}");
    }
}`,
      'O Dictionary guarda cada palavra como chave e a quantidade como valor. `ContainsKey` evita o erro de ler uma chave inexistente: se existe, incrementamos; se não, criamos com 1.',
      [
        'Declare `var contagem = new Dictionary<string, int>();` antes do `foreach`.',
        'Dentro do laço, use `if (contagem.ContainsKey(palavra))` para somar ou inicializar a contagem.',
        'Resposta: `if (contagem.ContainsKey(palavra)) contagem[palavra]++; else contagem[palavra] = 1;` e imprima `contagem["csharp"]`.',
      ],
    ),
    code(
      'linq-numeros',
      'Filtrando e ordenando com LINQ',
      'Crie `int[] numeros = { 5, 12, 3, 8, 20 };` e use LINQ para filtrar os maiores que 5 com `Where(n => n > 5)`, ordenar do menor para o maior com `OrderBy(n => n)` e imprimir cada resultado com `Console.WriteLine`.',
      `using System;
using System.Linq;

class Program {
    static void Main() {
        // crie o array e use LINQ para filtrar e ordenar
    }
}`,
      [
        has('Declara int[] numeros com 5, 12, 3, 8 e 20', /int\s*\[\s*\]\s+numeros\s*=\s*\{\s*5\s*,\s*12\s*,\s*3\s*,\s*8\s*,\s*20\s*\}\s*;/),
        has('Filtra com Where e lambda n => n > 5', /Where\s*\(\s*n\s*=>\s*n\s*>\s*5\s*\)/),
        has('Ordena com OrderBy e lambda n => n', /OrderBy\s*\(\s*n\s*=>\s*n\s*\)/),
        has('Percorre o resultado com foreach', /foreach\s*\(\s*var\s+\w+\s+in\s+\w+\s*\)/),
        has('Imprime cada valor com Console.WriteLine', /Console\.WriteLine\s*\(\s*\w+\s*\)\s*;/),
      ],
      `using System;
using System.Linq;

class Program {
    static void Main() {
        int[] numeros = { 5, 12, 3, 8, 20 };
        var resultado = numeros.Where(n => n > 5).OrderBy(n => n);
        foreach (var n in resultado) {
            Console.WriteLine(n);
        }
    }
}`,
      '`Where` mantém 12, 8 e 20; `OrderBy` coloca em ordem crescente (8, 12, 20). O `foreach` percorre a consulta e imprime cada valor.',
      [
        'Inclua `using System.Linq;` e declare o array de inteiros como pedido.',
        'Use `numeros.Where(n => n > 5).OrderBy(n => n)` e guarde o resultado em uma variável.',
        'Resposta: `var resultado = numeros.Where(n => n > 5).OrderBy(n => n);` seguido de um `foreach` com `Console.WriteLine(n);`.',
      ],
    ),
    code(
      'try-catch-divisao',
      'Divisão protegida com try/catch',
      'Na `Main`, declare `int divisor = 0;` e tente imprimir `10 / divisor` dentro de um `try`. Capture `DivideByZeroException` no `catch` e imprima `Erro: divisão por zero`.',
      `using System;

class Program {
    static void Main() {
        // use try/catch para tratar a divisão por zero
    }
}`,
      [
        has('Declara int divisor = 0', /int\s+divisor\s*=\s*0\s*;/),
        has('Abre um bloco try com a divisão 10 / divisor', /try\s*\{[\s\S]*10\s*\/\s*divisor/),
        has('Captura DivideByZeroException', /catch\s*\(\s*DivideByZeroException(?:\s+\w+)?\s*\)/),
        has('Imprime a mensagem no catch', /Console\.WriteLine\s*\(\s*"Erro:\s*divisão por zero"\s*\)\s*;/),
      ],
      `using System;

class Program {
    static void Main() {
        int divisor = 0;
        try {
            Console.WriteLine(10 / divisor);
        } catch (DivideByZeroException ex) {
            Console.WriteLine("Erro: divisão por zero");
        }
    }
}`,
      'Dividir um inteiro por zero lança `DivideByZeroException` em tempo de execução. O `try` envolve a operação e o `catch` captura o erro, permitindo mostrar uma mensagem amigável em vez de encerrar o programa.',
      [
        'Coloque a conta dentro de um bloco `try { ... }`.',
        'Use `catch (DivideByZeroException ex)` e, dentro dele, `Console.WriteLine("Erro: divisão por zero");`.',
        'Resposta: `try { Console.WriteLine(10 / divisor); } catch (DivideByZeroException ex) { Console.WriteLine("Erro: divisão por zero"); }`.',
      ],
    ),
    code(
      'async-dobro',
      'Método assíncrono com await',
      'Complete o método `static async Task<int> DobroAsync(int n)` para aguardar `Task.Delay(10)` e retornar `n * 2`. Na `Main`, imprima `await DobroAsync(21)`.',
      `using System;
using System.Threading.Tasks;

class Program {
    static async Task<int> DobroAsync(int n) {
        // aguarde Task.Delay(10) e retorne n * 2
    }

    static async Task Main() {
        // imprima await DobroAsync(21)
    }
}`,
      [
        has('Método async Task<int> DobroAsync', /async\s+Task\s*<\s*int\s*>\s+DobroAsync\s*\(\s*int\s+n\s*\)/),
        has('Aguarda Task.Delay com await', /await\s+Task\.Delay\s*\(\s*10\s*\)\s*;/),
        has('Retorna n * 2', /return\s+n\s*\*\s*2\s*;/),
        has('Imprime await DobroAsync(21)', /Console\.WriteLine\s*\(\s*await\s+DobroAsync\s*\(\s*21\s*\)\s*\)\s*;/),
      ],
      `using System;
using System.Threading.Tasks;

class Program {
    static async Task<int> DobroAsync(int n) {
        await Task.Delay(10);
        return n * 2;
    }

    static async Task Main() {
        Console.WriteLine(await DobroAsync(21));
    }
}`,
      '`async` permite usar `await`; `Task.Delay(10)` simula uma espera sem travar a thread. Depois da espera, o método devolve `n * 2` e a `Main` imprime 42.',
      [
        'Escreva `await Task.Delay(10);` como primeira linha do método.',
        'Depois use `return n * 2;` e, na `Main`, `Console.WriteLine(await DobroAsync(21));`.',
        'Resposta: `await Task.Delay(10); return n * 2;` no método e `Console.WriteLine(await DobroAsync(21));` na `Main`.',
      ],
    ),
  ],
});
