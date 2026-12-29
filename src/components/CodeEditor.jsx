import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor, rectangularSelection, crosshairCursor } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { syntaxHighlighting, HighlightStyle, indentOnInput, bracketMatching, foldGutter, foldKeymap } from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap, startCompletion, acceptCompletion, completionStatus } from '@codemirror/autocomplete';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { tags as t } from '@lezer/highlight';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { sql } from '@codemirror/lang-sql';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { php } from '@codemirror/lang-php';
import { cpp } from '@codemirror/lang-cpp';
import { COMPLETIONS } from '../data/completions.js';

function languageExtension(language) {
  switch (language) {
    case 'javascript':
    case 'node':
      return javascript();
    case 'react':
      return javascript({ jsx: true });
    case 'python':
      return python();
    case 'java':
      return java();
    case 'sql':
      return sql();
    case 'html':
      return html({ autoCloseTags: true });
    case 'css':
      return css();
    case 'php':
      return php();
    case 'c':
    case 'cpp':
    case 'csharp':
      return cpp();
    default:
      return [];
  }
}

const highlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.moduleKeyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword], color: 'var(--syn-keyword)' },
  { tag: [t.name, t.variableName, t.labelName], color: 'var(--syn-text)' },
  { tag: [t.propertyName, t.attributeName], color: 'var(--syn-property)' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: 'var(--syn-function)' },
  { tag: [t.typeName, t.className, t.namespace, t.standard(t.typeName), t.definition(t.typeName)], color: 'var(--syn-type)' },
  { tag: [t.string, t.special(t.string), t.regexp, t.character], color: 'var(--syn-string)' },
  { tag: [t.number, t.bool, t.null, t.atom, t.constant(t.variableName)], color: 'var(--syn-number)' },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: 'var(--syn-comment)', fontStyle: 'italic' },
  { tag: [t.tagName], color: 'var(--syn-tag)' },
  { tag: [t.operator, t.punctuation, t.separator, t.bracket, t.angleBracket], color: 'var(--syn-punct)' },
  { tag: [t.meta, t.processingInstruction, t.annotation], color: 'var(--syn-meta)' },
  { tag: [t.heading], color: 'var(--syn-keyword)', fontWeight: '600' },
  { tag: [t.link, t.url], color: 'var(--syn-function)', textDecoration: 'underline' },
  { tag: [t.invalid], color: '#ff8a8a' },
]);

const editorTheme = EditorView.theme({
  '&': {
    color: 'var(--ed-text)',
    backgroundColor: 'var(--ed-bg)',
    fontSize: 'var(--ed-font-size, 0.9rem)',
    height: '100%',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': {
    fontFamily: '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
    lineHeight: '1.65',
    overflow: 'auto',
  },
  '.cm-content': {
    caretColor: 'var(--ed-caret)',
    padding: '14px 0',
    tabSize: '2',
  },
  '.cm-line': { padding: '0 16px' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--ed-caret)', borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'var(--ed-selection)',
  },
  '.cm-gutters': {
    backgroundColor: 'var(--ed-gutter)',
    color: 'var(--ed-gutter-text)',
    border: 'none',
    borderRight: '1px solid var(--ed-border)',
    paddingLeft: '8px',
  },
  '.cm-activeLineGutter': { backgroundColor: 'var(--ed-active-line)', color: 'var(--ed-text)' },
  '.cm-activeLine': { backgroundColor: 'var(--ed-active-line)' },
  '.cm-matchingBracket': { backgroundColor: 'var(--ed-selection)', outline: '1px solid var(--ed-border)' },
  '.cm-foldGutter .cm-gutterElement': { color: 'var(--ed-gutter-text)' },
  '.cm-panels': { backgroundColor: 'var(--ed-bg)', color: 'var(--ed-text)', borderColor: 'var(--ed-border)' },
  '.cm-searchMatch': { backgroundColor: 'rgba(255, 210, 100, 0.25)' },
  '.cm-tooltip': {
    backgroundColor: 'var(--ed-popup-bg)',
    color: 'var(--ed-text)',
    border: '1px solid var(--ed-popup-border)',
    borderRadius: '10px',
    boxShadow: '0 16px 40px -18px rgba(0,0,0,0.55)',
    overflow: 'hidden',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': {
    fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
    fontSize: '0.84rem',
    maxHeight: '15.5em',
    minWidth: '260px',
    padding: '4px',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li': {
    padding: '4px 8px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    lineHeight: '1.5',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'var(--ed-popup-selected)',
    color: 'var(--ed-popup-selected-text)',
  },
  '.cm-completionLabel': { flex: '1 1 auto' },
  '.cm-completionMatchedText': { textDecoration: 'none', fontWeight: '600', color: 'inherit' },
  '.cm-completionDetail': {
    fontStyle: 'normal',
    fontSize: '0.72rem',
    opacity: '0.72',
    marginLeft: 'auto',
    paddingLeft: '12px',
    whiteSpace: 'nowrap',
  },
  '.cm-completionIcon': { width: '1.1em', paddingRight: '0', opacity: '0.85' },
  '.cm-tooltip-footer': { display: 'none' },
  '.cm-completionInfo': { display: 'none' },
});

const completionTypes = {
  keyword: 'k',
  function: 'ƒ',
  property: 'p',
  class: 'C',
  constant: 'c',
  snippet: 's',
  text: 't',
};

function makeSource(language) {
  const items = COMPLETIONS[language] ?? [];
  return (context) => {
    const raw = context.matchBefore(/[<\w$#@.-]*$/u);
    if (!raw || raw.text === '-') return null;
    const prefixRaw = raw.text;
    const prefix = prefixRaw.replace(/^</, '').toLowerCase();
    if (!prefix && !context.explicit && prefixRaw !== '<') return null;
    const htmlMode = language === 'html';
    const scored = [];
    for (const item of items) {
      const label = String(item.label);
      const lower = label.toLowerCase();
      let score = 0;
      if (prefix) {
        if (lower === prefix) score = 3;
        else if (lower.startsWith(prefix)) score = 2;
        else if (lower.includes(prefix)) score = 1;
        else if (!context.explicit) continue;
      }
      if (htmlMode && prefixRaw.startsWith('<') && !HTML_TAGS.has(label)) continue;
      scored.push({ score, item });
    }
    if (scored.length === 0) return null;
    scored.sort((a, b) => b.score - a.score);
    return {
      from: raw.from,
      options: scored.slice(0, 40).map(({ item }) => ({
        label: item.label,
        type: item.type,
        detail: item.detail,
        apply: item.apply,
        boost: scored.find((s) => s.item === item)?.score ?? 0,
      })),
      validFor: /^[<\w$#@.-]*$/u,
    };
  };
}

const HTML_TAGS = new Set(['html', 'head', 'body', 'title', 'meta', 'link', 'header', 'nav', 'main', 'section', 'article', 'aside', 'footer', 'h1', 'h2', 'h3', 'p', 'a', 'img', 'ul', 'ol', 'li', 'div', 'span', 'strong', 'em', 'form', 'label', 'input', 'button', 'select', 'option', 'textarea', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption', 'script', 'style', 'br', 'hr', 'video', 'audio']);

/**
 * CodeMirror 6 editor with a VS Code–like completion popup:
 * opens while typing, Tab/Enter accept when active, Esc closes, Ctrl+Space forces it.
 * When the popup is closed, Tab is not handled so the browser moves focus normally.
 */
export function CodeEditor({
  value,
  onChange,
  language = 'javascript',
  ariaLabel = 'Editor de código',
  readOnly = false,
  height,
  className = '',
  autoFocus = false,
  onSubmitShortcut,
}) {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const submitRef = useRef(onSubmitShortcut);
  onChangeRef.current = onChange;
  submitRef.current = onSubmitShortcut;

  useEffect(() => {
    if (!hostRef.current) return undefined;
    const source = makeSource(language);
    const state = EditorState.create({
      doc: value ?? '',
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        foldGutter(),
        history(),
        drawSelection(),
        dropCursor(),
        EditorState.allowMultipleSelections.of(true),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        rectangularSelection(),
        crosshairCursor(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        EditorView.lineWrapping,
        EditorState.readOnly.of(Boolean(readOnly)),
        EditorView.editable.of(!readOnly),
        EditorView.contentAttributes.of({
          'aria-label': ariaLabel,
          'aria-readonly': readOnly ? 'true' : 'false',
          spellcheck: 'false',
          autocapitalize: 'off',
          autocorrect: 'off',
        }),
        languageExtension(language),
        syntaxHighlighting(highlightStyle),
        autocompletion({
          override: [source],
          activateOnTyping: true,
          closeOnBlur: false,
          maxRenderedOptions: 14,
          icons: true,
          defaultKeymap: false,
          interactionDelay: 80,
        }),
        // Tab accepts only while the popup is active; otherwise the browser moves focus.
        // completionKeymap adds Enter (accept), Escape (close) and Ctrl-Space (open) bindings.
        keymap.of([
          { key: 'Tab', run: (view) => (completionStatus(view.state) === 'active' ? acceptCompletion(view) : false) },
          { key: 'Ctrl-Space', run: startCompletion },
        ]),
        keymap.of([...closeBracketsKeymap, ...completionKeymap, ...defaultKeymap, ...historyKeymap, ...foldKeymap, ...searchKeymap]),
        editorTheme,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChangeRef.current?.(update.state.doc.toString());
        }),
      ],
    });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    if (autoFocus) view.focus();
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, readOnly, ariaLabel]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if ((value ?? '') !== current) {
      view.dispatch({ changes: { from: 0, to: current.length, insert: value ?? '' } });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      className={`code-editor ${className}`.trim()}
      style={height ? { height } : undefined}
      data-language={language}
    />
  );
}
