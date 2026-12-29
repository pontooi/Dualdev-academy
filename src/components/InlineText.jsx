import { Fragment } from 'react';

// Renders the small Markdown subset used by lesson texts and exercise prompts:
// inline `code`, **bold** and fenced code blocks.

function renderInline(text, keyPrefix) {
  const parts = String(text).split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return <code key={key} className="inline-code">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function InlineText({ text, className = '' }) {
  const source = String(text ?? '');
  const blocks = source.split(/```[a-zA-Z0-9+#-]*\n?([\s\S]*?)```/g);
  return (
    <div className={`inline-text ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (index % 2 === 1) {
          return (
            <pre key={`code-${index}`} className="inline-codeblock" tabIndex={0}>
              <code>{block.replace(/\n$/, '')}</code>
            </pre>
          );
        }
        const trimmed = block.replace(/^\n+|\n+$/g, '');
        if (!trimmed) return null;
        return <p key={`text-${index}`}>{renderInline(trimmed, `t-${index}`)}</p>;
      })}
    </div>
  );
}
