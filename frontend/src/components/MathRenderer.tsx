import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRendererProps {
  text?: string;
  className?: string;
  inline?: boolean;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ text = '', className = '', inline = true }) => {
  const renderedHtml = useMemo(() => {
    if (!text) return '';

    const hasDelimiters = /(\$\$[\s\S]*?\$\$|\$[^\$]+?\$|\\\[[\s\S]*?\\\]|\\\(.*?\\\))/.test(text);

    if (hasDelimiters) {
      const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$]+?\$|\\\[[\s\S]*?\\\]|\\\(.*?\\\))/g);
      return parts
        .map(part => {
          if (!part) return '';
          try {
            if (part.startsWith('$$') && part.endsWith('$$')) {
              return katex.renderToString(part.slice(2, -2).trim(), { displayMode: true, throwOnError: false });
            }
            if (part.startsWith('$') && part.endsWith('$')) {
              return katex.renderToString(part.slice(1, -1).trim(), { displayMode: false, throwOnError: false });
            }
            if (part.startsWith('\\[') && part.endsWith('\\]')) {
              return katex.renderToString(part.slice(2, -2).trim(), { displayMode: true, throwOnError: false });
            }
            if (part.startsWith('\\(') && part.endsWith('\\)')) {
              return katex.renderToString(part.slice(2, -2).trim(), { displayMode: false, throwOnError: false });
            }
          } catch {
            return part;
          }
          return escapeHtml(part);
        })
        .join('');
    }

    const hasLatexMacro = /\\[a-zA-Z]+/.test(text);

    if (hasLatexMacro) {
      try {
        const fullRender = katex.renderToString(text.trim(), { displayMode: !inline, throwOnError: false });
        if (!fullRender.includes('katex-error')) {
          return fullRender;
        }
      } catch {
      }

      try {
        const parsed = text.replace(
          /(\\[a-zA-Z]+(?:\{[^{}]*\}|\[[^\[\]]*\])?(?:\^\{[^{}]*\}|_\{[^{}]*\}|\^[0-9a-zA-Z]|_[0-9a-zA-Z])*(?:\\[a-zA-Z]+(?:\{[^{}]*\}|\[[^\[\]]*\])?|[=+\-*/0-9a-zA-Z,\(\)\s\^_~<>|])*(?<=[^\s]))/g,
          match => {
            try {
              const res = katex.renderToString(match.trim(), { displayMode: false, throwOnError: false });
              if (!res.includes('katex-error')) return res;
            } catch {
            }
            return match;
          }
        );
        return parsed;
      } catch {
        return escapeHtml(text);
      }
    }

    return escapeHtml(text);
  }, [text, inline]);

  return (
    <span
      className={`math-rendered-content ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default MathRenderer;
