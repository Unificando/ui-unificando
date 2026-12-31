import React from "react";
import { Link } from "react-router-dom";
import { isSafeHref } from "../../../utils/chatMarkdown";
import type { Message } from "../../../utils/chatMessages";
import {
  BookIcon,
  CheckIcon,
  CopyIcon,
  RefreshIcon,
  ThumbDownIcon,
  ThumbUpIcon,
} from "./ChatIcons";
import { ChatMessageContent } from "./ChatMessageContent";

const ThinkingIndicator: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => (
  <div className="flex items-center gap-2 py-0.5 text-xs font-bold uppercase tracking-wider text-slate-600">
    <span>Tinho pensando</span>
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className={`inline-block h-1.5 w-1.5 bg-slate-950 ${
            reducedMotion ? "" : "animate-bounce"
          }`}
          style={reducedMotion ? undefined : { animationDelay: `${dot * 120}ms` }}
        />
      ))}
    </span>
  </div>
);

const linkCls = "font-bold underline decoration-2 underline-offset-2 hover:bg-[#ccff00]";

// `href` volta do sessionStorage: só é usado se passar no `isSafeHref`.
const SourceTitle: React.FC<{ title: string; href?: string }> = ({ title, href }) => {
  if (!href || !isSafeHref(href)) return <>{title}</>;
  return href.startsWith("/") ? (
    <Link to={href} className={linkCls}>
      {title}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
      {title}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
};

interface ChatMessageProps {
  message: Message;
  index: number;
  isLast: boolean;
  busy: boolean;
  reducedMotion: boolean;
  sourcesOpen: boolean;
  highlightedN: number | null;
  copied: boolean;
  onAsk: (question: string) => void;
  onToggleSources: () => void;
  onCitationClick: (n: number) => void;
  onCopy: () => void;
  onRate: (index: number, rating: 1 | -1) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message: m,
  index: i,
  isLast,
  busy,
  reducedMotion,
  sourcesOpen: isSourcesOpen,
  highlightedN,
  copied,
  onAsk,
  onToggleSources,
  onCitationClick,
  onCopy,
  onRate,
}) => {
  const isUser = m.role === "user";
  const isStreamingThis = !isUser && isLast && busy;
  const hasSources = Boolean(m.sources && m.sources.length > 0);

  return (
    <article
      aria-label={isUser ? "Sua mensagem" : "Resposta do Tinho"}
      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
    >
      <span className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
        {isUser ? "Você" : "Tinho"}
      </span>

      <div
        role={m.error ? "alert" : undefined}
        className={`max-w-[92%] border-2 border-slate-950 px-3.5 py-2.5 ${
          isUser
            ? "bg-slate-950 text-white shadow-[3px_3px_0px_#ccff00]"
            : m.error
              ? "bg-red-50 text-red-900 shadow-[3px_3px_0px_#000]"
              : "bg-white text-slate-900 shadow-[3px_3px_0px_#000]"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{m.text}</p>
        ) : !m.text ? (
          <ThinkingIndicator reducedMotion={reducedMotion} />
        ) : m.error ? (
          <div className="space-y-2">
            <ChatMessageContent text={m.text} />
            {m.retryPrompt && !busy && (
              <button
                type="button"
                onClick={() => onAsk(m.retryPrompt!)}
                className="inline-flex min-h-9 items-center gap-1.5 border-2 border-slate-950 bg-white px-2.5 py-1 text-xs font-black uppercase tracking-wider text-slate-950 transition-colors hover:bg-[#ccff00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>
        ) : (
          <ChatMessageContent text={m.text} sources={m.sources} onCitationClick={onCitationClick} />
        )}
      </div>

      {/* Cited sources */}
      {!isUser && hasSources && m.sources && (
        <div className="mt-2 w-full max-w-[92%]">
          <button
            type="button"
            onClick={onToggleSources}
            aria-expanded={isSourcesOpen}
            aria-controls={`sources-list-${m.id}`}
            className="inline-flex min-h-8 items-center gap-1.5 border-2 border-slate-950 bg-white px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-slate-950 transition-colors hover:bg-[#ccff00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
          >
            <BookIcon className="h-3.5 w-3.5" />
            <span>
              Fontes ({m.sources.length}) {isSourcesOpen ? "−" : "+"}
            </span>
          </button>

          {isSourcesOpen && (
            <ul
              id={`sources-list-${m.id}`}
              className="mt-1.5 space-y-1 border-2 border-slate-950 bg-white p-2.5 text-xs"
            >
              {m.sources.map((s) => (
                <li
                  key={s.n}
                  id={`source-${m.id}-${s.n}`}
                  className={`flex items-start gap-2 px-1.5 py-1 transition-colors ${
                    highlightedN === s.n ? "bg-[#ccff00] font-bold" : ""
                  }`}
                >
                  <span className="mt-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center border border-slate-950 bg-slate-950 px-1 font-mono text-[10px] font-black text-[#ccff00]">
                    {s.n}
                  </span>
                  <span className="min-w-0 leading-snug text-slate-900">
                    <SourceTitle title={s.title} href={s.href} />
                    {s.heading ? <span className="text-slate-600"> — {s.heading}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Assistant action bar (copy + feedback) */}
      {!isUser && !m.error && m.text && !isStreamingThis && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={onCopy}
            aria-label={copied ? "Resposta copiada" : "Copiar resposta"}
            className="inline-flex min-h-8 items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 transition-colors hover:border-slate-950 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
          >
            {copied ? (
              <>
                <CheckIcon className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <CopyIcon className="h-3.5 w-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>

          {m.traceId && (
            <div className="inline-flex items-center gap-1" role="group" aria-label="Avaliar resposta">
              {m.rating ? (
                <span className="px-1.5 text-[11px] font-bold text-slate-600">Obrigado pelo feedback</span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onRate(i, 1)}
                    aria-label="Marcar resposta como útil"
                    title="Resposta útil"
                    className="inline-flex h-8 w-8 items-center justify-center border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-950 hover:bg-[#ccff00] hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                  >
                    <ThumbUpIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRate(i, -1)}
                    aria-label="Marcar resposta como pouco útil"
                    title="Resposta pouco útil"
                    className="inline-flex h-8 w-8 items-center justify-center border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-950 hover:bg-red-100 hover:text-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                  >
                    <ThumbDownIcon className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
