import { Fragment, useMemo, type ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface RichContentProps {
  content: string;
  inline?: boolean;
  className?: string;
}

type BlockNode =
  | { type: 'math'; expr: string }
  | { type: 'figural'; lines: string[] }
  | {
      type: 'table';
      headers: string[];
      alignments: Array<'left' | 'center' | 'right'>;
      rows: string[][];
    }
  | { type: 'text'; lines: string[] };

const TABLE_SEP_RE = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/;

function splitPipeRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseAlignments(sepLine: string): Array<'left' | 'center' | 'right'> {
  return splitPipeRow(sepLine).map((cell) => {
    const starts = cell.startsWith(':');
    const ends = cell.endsWith(':');
    if (starts && ends) return 'center';
    if (ends) return 'right';
    return 'left';
  });
}

function renderKatexHtml(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return expr;
  }
}

/**
 * Splits text into structured blocks: display math ($$...$$), pipe tables, and text lines.
 */
function parseBlocks(input: string): BlockNode[] {
  const normalized = input.replace(/\r\n/g, '\n');
  const blocks: BlockNode[] = [];

  // First separate $$...$$ display math blocks (single-line or multi-line)
  const segments: Array<{ kind: 'math' | 'raw'; value: string }> = [];
  let cursor = 0;
  while (cursor < normalized.length) {
    const startIdx = normalized.indexOf('$$', cursor);
    if (startIdx === -1) {
      segments.push({ kind: 'raw', value: normalized.slice(cursor) });
      break;
    }
    const endIdx = normalized.indexOf('$$', startIdx + 2);
    if (endIdx === -1) {
      segments.push({ kind: 'raw', value: normalized.slice(cursor) });
      break;
    }
    if (startIdx > cursor) {
      segments.push({ kind: 'raw', value: normalized.slice(cursor, startIdx) });
    }
    segments.push({ kind: 'math', value: normalized.slice(startIdx + 2, endIdx) });
    cursor = endIdx + 2;
  }

  for (const seg of segments) {
    if (seg.kind === 'math') {
      if (seg.value.trim()) {
        blocks.push({ type: 'math', expr: seg.value.trim() });
      }
      continue;
    }

    const lines = seg.value.split('\n');
    let textBuffer: string[] = [];
    const flushText = () => {
      // Trim leading/trailing pure-blank lines inside buffer
      let start = 0;
      let end = textBuffer.length;
      while (start < end && textBuffer[start]!.trim() === '') start++;
      while (end > start && textBuffer[end - 1]!.trim() === '') end--;
      if (end > start) {
        blocks.push({ type: 'text', lines: textBuffer.slice(start, end) });
      }
      textBuffer = [];
    };

    let i = 0;
    while (i < lines.length) {
      const cur = lines[i] ?? '';
      const next = lines[i + 1] ?? '';

      if (cur.trim().startsWith('```figural')) {
        flushText();
        const figLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i]!.trim().startsWith('```')) {
          figLines.push(lines[i]!);
          i++;
        }
        if (i < lines.length && lines[i]!.trim().startsWith('```')) {
          i++;
        }
        if (figLines.some((l) => l.trim().length > 0)) {
          blocks.push({ type: 'figural', lines: figLines });
        }
        continue;
      }

      if (cur.includes('|') && i + 1 < lines.length && TABLE_SEP_RE.test(next.trim())) {
        flushText();
        const headers = splitPipeRow(cur);
        const alignments = parseAlignments(next);
        const rows: string[][] = [];
        i += 2;
        while (i < lines.length) {
          const rowLine = lines[i] ?? '';
          if (!rowLine.trim() || !rowLine.includes('|')) break;
          rows.push(splitPipeRow(rowLine));
          i++;
        }
        blocks.push({ type: 'table', headers, alignments, rows });
        continue;
      }

      textBuffer.push(cur);
      i++;
    }
    flushText();
  }

  return blocks;
}

/**
 * Renders inline tokens: $inline math$, **bold**, and plain text (XSS-safe React nodes).
 */
function renderInlineTokens(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Matches either inline KaTeX $...$ (non-empty, not starting/ending with space) or **bold**
  const tokenRe = /(?<!\\)\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$|\*\*([^*\n]+?)\*\*/g;

  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(
        <Fragment key={`${keyPrefix}-t-${tokenIdx++}`}>
          {text.slice(lastIdx, match.index).replace(/\\\$/g, '$')}
        </Fragment>,
      );
    }

    if (match[1] !== undefined) {
      const html = renderKatexHtml(match[1], false);
      nodes.push(
        <span
          key={`${keyPrefix}-m-${tokenIdx++}`}
          className="skd-math-inline"
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${tokenIdx++}`} className="font-bold text-slate-900">
          {renderInlineTokens(match[2], `${keyPrefix}-bi-${tokenIdx}`)}
        </strong>,
      );
    }

    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(
      <Fragment key={`${keyPrefix}-tail`}>
        {text.slice(lastIdx).replace(/\\\$/g, '$')}
      </Fragment>,
    );
  }

  return nodes;
}

export function RichContent({ content, inline = false, className = '' }: RichContentProps) {
  const rendered = useMemo(() => {
    if (!content) return null;

    if (inline) {
      // Inline mode: flatten fenced figural blocks and convert $$...$$ to inline math
      const inlineText = content
        .replace(/```figural\s*\n([\s\S]*?)```/g, (_m, body: string) =>
          body
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .join(' '),
        )
        .replace(/\$\$([\s\S]+?)\$\$/g, (_m, expr: string) => `$${expr.trim()}$`);
      return renderInlineTokens(inlineText, 'in');
    }

    const blocks = parseBlocks(content);
    return blocks.map((block, bIdx) => {
      if (block.type === 'figural') {
        return (
          <div
            key={`b-${bIdx}`}
            className="skd-scroll-subtle my-3 min-w-0 max-w-full overflow-x-auto rounded-xl border border-indigo-200/80 bg-indigo-50/40 px-3 py-3 text-center font-mono text-sm font-semibold leading-relaxed tracking-[0.06em] text-slate-900 select-none sm:px-5 sm:py-4 sm:text-xl sm:tracking-[0.14em] md:text-2xl"
          >
            <div className="mx-auto w-fit">
              {block.lines.map((line, lIdx) => (
                <div key={`fl-${lIdx}`} className="whitespace-pre">
                  {line}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (block.type === 'math') {
        const html = renderKatexHtml(block.expr, true);
        return (
          <div
            key={`b-${bIdx}`}
            className="skd-math-block skd-scroll-subtle my-2.5 min-w-0 max-w-full overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-2.5 text-center sm:px-4"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }

      if (block.type === 'table') {
        return (
          <div
            key={`b-${bIdx}`}
            className="skd-scroll-subtle my-3 min-w-0 max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-white"
          >
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  {block.headers.map((header, hIdx) => {
                    const align = block.alignments[hIdx] ?? 'left';
                    const alignClass =
                      align === 'center'
                        ? 'text-center'
                        : align === 'right'
                          ? 'text-right'
                          : 'text-left';
                    return (
                      <th
                        key={`th-${hIdx}`}
                        className={`break-words border-b border-slate-200 px-2.5 py-2 font-bold sm:px-3.5 sm:py-2.5 ${alignClass}`}
                      >
                        {renderInlineTokens(header, `b${bIdx}-h${hIdx}`)}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {block.rows.map((row, rIdx) => (
                  <tr key={`tr-${rIdx}`} className="hover:bg-slate-50/50">
                    {block.headers.map((_h, cIdx) => {
                      const cell = row[cIdx] ?? '';
                      const align = block.alignments[cIdx] ?? 'left';
                      const alignClass =
                        align === 'center'
                          ? 'text-center'
                          : align === 'right'
                            ? 'text-right'
                            : 'text-left';
                      return (
                        <td
                          key={`td-${cIdx}`}
                          className={`break-words px-2.5 py-2 text-slate-800 sm:px-3.5 sm:py-2.5 ${alignClass}`}
                        >
                          {renderInlineTokens(cell, `b${bIdx}-r${rIdx}-c${cIdx}`)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      // Text lines grouped into paragraphs separated by blank lines
      const paragraphs: string[][] = [];
      let currentPara: string[] = [];
      for (const line of block.lines) {
        if (line.trim() === '') {
          if (currentPara.length > 0) {
            paragraphs.push(currentPara);
            currentPara = [];
          }
        } else {
          currentPara.push(line);
        }
      }
      if (currentPara.length > 0) paragraphs.push(currentPara);

      return (
        <div key={`b-${bIdx}`} className="min-w-0 space-y-2 break-words">
          {paragraphs.map((paraLines, pIdx) => (
            <div key={`p-${pIdx}`} className="min-w-0 space-y-1">
              {paraLines.map((line, lIdx) => {
                const trimmed = line.trim();
                const isBullet = trimmed.startsWith('• ') || trimmed.startsWith('- ');
                if (isBullet) {
                  return (
                    <div key={`l-${lIdx}`} className="flex items-start gap-2 pl-1">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                      <span className="min-w-0 flex-1 break-words">
                        {renderInlineTokens(trimmed.slice(2), `b${bIdx}-p${pIdx}-l${lIdx}`)}
                      </span>
                    </div>
                  );
                }
                return (
                  <p key={`l-${lIdx}`} className="break-words leading-relaxed">
                    {renderInlineTokens(line, `b${bIdx}-p${pIdx}-l${lIdx}`)}
                  </p>
                );
              })}
            </div>
          ))}
        </div>
      );
    });
  }, [content, inline]);

  if (inline) {
    return <span className={`break-words ${className}`}>{rendered}</span>;
  }

  return <div className={`min-w-0 space-y-2 break-words ${className}`}>{rendered}</div>;
}
