import React, { useMemo, useState } from "react";
import type { ChatSource } from "../../../utils/chat";
import { parseMarkdown, type InlineToken } from "../../../utils/chatMarkdown";
import { CheckIcon, CopyIcon } from "./ChatIcons";

interface ChatMessageContentProps {
  text: string;
  sources?: ChatSource[];
  onCitationClick?: (n: number) => void;
}

const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="my-2 border-2 border-slate-950 bg-slate-950 text-slate-50">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
        <span>{lang || "código"}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Código copiado" : "Copiar bloco de código"}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 text-slate-200 transition-colors hover:bg-[#ccff00] hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ccff00]"
        >
          {copied ? <CheckIcon className="h-3 w-3" /> : <CopyIcon className="h-3 w-3" />}
          <span>{copied ? "Copiado" : "Copiar"}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInline(
  tokens: InlineToken[],
  sourceMap: Map<number, ChatSource>,
  onCitationClick?: (n: number) => void,
  keyPrefix = "",
): React.ReactNode {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case "text":
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
      case "bold":
        return (
          <strong key={key} className="font-extrabold text-slate-950">
            {renderInline(token.children, sourceMap, onCitationClick, key)}
          </strong>
        );
      case "italic":
        return (
          <em key={key} className="italic">
            {renderInline(token.children, sourceMap, onCitationClick, key)}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] font-semibold text-slate-950"
          >
            {token.value}
          </code>
        );
      case "link": {
        const isExternal = /^https?:\/\//i.test(token.href);
        return (
          <a
            key={key}
            href={token.href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-bold text-slate-950 underline decoration-2 underline-offset-2 transition-colors hover:bg-[#ccff00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
          >
            {token.label}
          </a>
        );
      }
      case "citation": {
        const source = sourceMap.get(token.n);
        if (source && onCitationClick) {
          return (
            <button
              key={key}
              type="button"
              onClick={() => onCitationClick(token.n)}
              title={`Fonte ${token.n}: ${source.title}`}
              aria-label={`Ver fonte ${token.n}: ${source.title}`}
              className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center border-2 border-slate-950 bg-[#ccff00] px-1 align-baseline font-mono text-[10px] font-black leading-none text-slate-950 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-950"
            >
              {token.n}
            </button>
          );
        }
        return (
          <span
            key={key}
            className="mx-0.5 inline-flex h-4 min-w-4 items-center justify-center border border-slate-400 bg-slate-100 px-1 font-mono text-[10px] font-bold leading-none text-slate-700"
          >
            {token.n}
          </span>
        );
      }
    }
  });
}

export const ChatMessageContent: React.FC<ChatMessageContentProps> = ({
  text,
  sources,
  onCitationClick,
}) => {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  const sourceMap = useMemo(() => {
    const map = new Map<number, ChatSource>();
    sources?.forEach((s) => map.set(s.n, s));
    return map;
  }, [sources]);

  return (
    <div className="space-y-2.5 break-words text-sm leading-relaxed text-slate-900">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading": {
            const sizeClass =
              block.level === 1
                ? "text-base font-black uppercase tracking-tight text-slate-950"
                : block.level === 2
                  ? "text-sm font-black uppercase tracking-wide text-slate-950"
                  : "text-sm font-extrabold text-slate-950";
            return (
              <p key={idx} className={`${sizeClass} pt-1`}>
                {renderInline(block.children, sourceMap, onCitationClick, `h-${idx}`)}
              </p>
            );
          }
          case "paragraph":
            return (
              <p key={idx}>
                {block.lines.map((lineTokens, lineIdx) => (
                  <React.Fragment key={lineIdx}>
                    {lineIdx > 0 && <br />}
                    {renderInline(lineTokens, sourceMap, onCitationClick, `p-${idx}-${lineIdx}`)}
                  </React.Fragment>
                ))}
              </p>
            );
          case "ul":
            return (
              <ul key={idx} className="space-y-1.5 pl-4">
                {block.items.map((itemTokens, itemIdx) => (
                  <li key={itemIdx} className="relative pl-2 before:absolute before:-left-2.5 before:top-[0.6em] before:h-1.5 before:w-1.5 before:bg-slate-950">
                    {renderInline(itemTokens, sourceMap, onCitationClick, `ul-${idx}-${itemIdx}`)}
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={idx} className="list-decimal space-y-1.5 pl-5 marker:font-mono marker:font-black marker:text-slate-950">
                {block.items.map((itemTokens, itemIdx) => (
                  <li key={itemIdx} className="pl-1">
                    {renderInline(itemTokens, sourceMap, onCitationClick, `ol-${idx}-${itemIdx}`)}
                  </li>
                ))}
              </ol>
            );
          case "blockquote":
            return (
              <blockquote
                key={idx}
                className="border-l-4 border-slate-950 bg-slate-100 px-3 py-2 text-slate-800"
              >
                {block.lines.map((lineTokens, lineIdx) => (
                  <p key={lineIdx}>
                    {renderInline(lineTokens, sourceMap, onCitationClick, `bq-${idx}-${lineIdx}`)}
                  </p>
                ))}
              </blockquote>
            );
          case "codeblock":
            return <CodeBlock key={idx} lang={block.lang} code={block.code} />;
        }
      })}
    </div>
  );
};
