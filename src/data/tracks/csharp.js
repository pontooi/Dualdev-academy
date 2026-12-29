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
      'Use `Console.WriteLine($"Olá, {nome}");`.',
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
      'Use `public string Nome { get; set; }` e `public Aluno(string nome) { Nome = nome; }`.',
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
      'Use `var numeros = new List<int> { 1, 2, 3 }; foreach (var n in numeros) Console.WriteLine(n);`.',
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
      'Use `static int Dobro(int n) => n * 2;` ou `return n * 2;` dentro do bloco.',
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
      'Declare `double Area();` na interface e implemente `public double Area() => Lado * Lado;` na classe.',
    ),
  ],
});
