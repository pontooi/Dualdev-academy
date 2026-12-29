// Gera o pacote do React (produção) usado pelo runtime local do playground.
// Rode `node scripts/build-react-vendor.mjs` se atualizar react/react-dom.
import { rolldown } from 'rolldown';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const virtualEntry = '\0dualdev-react-vendor';

const bundle = await rolldown({
  input: virtualEntry,
  platform: 'browser',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [
    {
      name: 'virtual-entry',
      resolveId(id) {
        if (id === virtualEntry) return id;
        return null;
      },
      load(id) {
        if (id !== virtualEntry) return null;
        return `
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as JsxRuntime from 'react/jsx-runtime';
window.React = React;
window.ReactDOM = ReactDOM;
window.ReactDOMClient = ReactDOMClient;
window.ReactJsxRuntime = JsxRuntime;
`;
      },
    },
  ],
});

await bundle.write({
  file: path.join(root, 'src/lib/vendor/react-vendor.js'),
  format: 'iife',
  minify: true,
});
await bundle.close();
console.log('react-vendor.js gerado.');
