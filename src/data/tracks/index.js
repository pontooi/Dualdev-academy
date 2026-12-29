import java from './java.js';
import python from './python.js';
import javascript from './javascript.js';
import html from './html.js';
import css from './css.js';
import github from './github.js';
import sql from './sql.js';
import node from './node.js';
import react from './react.js';
import php from './php.js';
import c from './c.js';
import cpp from './cpp.js';
import csharp from './csharp.js';

export const TRACKS = [java, python, javascript, html, css, github, sql, node, react, php, c, cpp, csharp];

export const TRACK_BY_ID = Object.fromEntries(TRACKS.map((track) => [track.id, track]));

export const CATEGORIES = [
  { id: 'web', label: 'Para a web', description: 'Páginas, interfaces e a linguagem do navegador.' },
  { id: 'linguagens', label: 'Linguagens e fundamentos', description: 'Da lógica e dos tipos à orientação a objetos.' },
  { id: 'ferramentas', label: 'Dados e ferramentas', description: 'Versione código, consulte dados e crie APIs.' },
];

export const LESSON_XP = 10;
export const EXERCISE_XP = 20;
