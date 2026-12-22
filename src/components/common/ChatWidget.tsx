import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CHAT_LIMITS,
  ChatRequestError,
  sendChatFeedback,
  streamChat,
  type ChatSource,
  type ChatTurn,
} from "../../utils/chat";
import {
  ArrowDownIcon,
  BookIcon,
  ChatBubbleIcon,
  CheckIcon,
  CloseIcon,
  CollapseIcon,
  CopyIcon,
  ExpandIcon,
  RefreshIcon,
  SendIcon,
  StopIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  TrashIcon,
} from "./chat/ChatIcons";
import { ChatMessageContent } from "./chat/ChatMessageContent";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  traceId?: string | null;
  rating?: 1 | -1;
  error?: boolean;
  retryPrompt?: string;
}

const STORAGE_KEY = "unificando:tinho-chat:v1";
const MAX_PERSISTED_MESSAGES = 30;

const STARTER_PROMPTS = [
  "Quais projetos autorais o Renato já criou?",
  "Como a Unificando aplica IA em produtos reais?",
  "Me indique um artigo do blog para começar",
] as const;

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadPersistedMessages(): Message[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is Message =>
          Boolean(m) &&
          typeof m === "object" &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.text === "string" &&
          m.text.length > 0,
      )
      .slice(-MAX_PERSISTED_MESSAGES)
      .map((m) => ({
        ...m,
        id: typeof m.id === "string" ? m.id : makeId(),
      }));
  } catch {
    return [];
  }
}

function savePersistedMessages(messages: Message[]): void {
  try {
    const toStore = messages
      .filter((m) => m.text.trim().length > 0)
      .slice(-MAX_PERSISTED_MESSAGES);
    if (toStore.length === 0) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    }
  } catch {
    // sessionStorage unavailable (private mode or quota)
  }
}

function errorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    if (e.status === 429) return "Muitas perguntas seguidas. Tente de novo em instantes.";
    if (e.status === 503) return "O assistente está indisponível no momento.";
  }
  return "Não consegui responder agora. Tente novamente em instantes.";
}

/** Só as fontes que a resposta cita ([n]). */
const cited = (text: string, sources: ChatSource[]) => {
  const used = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  return sources.filter((s) => used.has(s.n));
};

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

const ChatWidget: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => loadPersistedMessages());
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");
  const [openSourcesIds, setOpenSourcesIds] = useState<Record<string, boolean>>({});
  const [highlightedSource, setHighlightedSource] = useState<{
    messageId: string;
    n: number;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isNearBottomRef = useRef(true);
  const wasOpenRef = useRef(false);

  const announce = useCallback((text: string) => {
    setStatusAnnouncement("");
    window.requestAnimationFrame(() => setStatusAnnouncement(text));
  }, []);

  // Abort active request on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  // Persist completed messages in sessionStorage
  useEffect(() => {
    if (!busy) {
      savePersistedMessages(messages);
    }
  }, [messages, busy]);

  // Smart auto-scroll: only scroll if user is already near bottom
  useEffect(() => {
    const el = logRef.current;
    if (!el || !isNearBottomRef.current) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [messages, prefersReducedMotion]);

  // Focus management on open/close
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus({ preventScroll: true });
      });
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // Mobile fullscreen body scroll lock + focus trap
  useEffect(() => {
    if (!open) return;
    const isMobileViewport = () => window.matchMedia("(max-width: 767px)").matches;
    const prevOverflow = document.body.style.overflow;
    if (isMobileViewport()) {
      document.body.style.overflow = "hidden";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !isMobileViewport()) return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Auto-resize textarea height
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 128)}px`;
  }, [value, open]);

  const handleLogScroll = () => {
    const el = logRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 64;
    isNearBottomRef.current = nearBottom;
    setShowScrollBottom(!nearBottom);
  };

  const scrollToBottom = () => {
    const el = logRef.current;
    if (!el) return;
    isNearBottomRef.current = true;
    setShowScrollBottom(false);
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const patchLast = (patch: Partial<Message>) =>
    setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, ...patch } : m)));

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || busy || trimmed.length > CHAT_LIMITS.message) return;

    const history: ChatTurn[] = messages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-CHAT_LIMITS.sentHistory)
      .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.historyContent) }));

    isNearBottomRef.current = true;
    setShowScrollBottom(false);
    setMessages((prev) => [
      ...prev,
      { id: makeId(), role: "user", text: trimmed },
      { id: makeId(), role: "assistant", text: "" },
    ]);

    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);

    let text = "";
    let sources: ChatSource[] = [];
    try {
      for await (const ev of streamChat({ message: trimmed, history }, ac.signal)) {
        if (ev.type === "meta") patchLast({ traceId: ev.traceId });
        else if (ev.type === "sources") sources = ev.sources;
        else if (ev.type === "token") {
          text += ev.text;
          patchLast({ text });
        } else if (ev.type === "error") throw new Error(ev.message);
      }
      if (!text) throw new Error("empty");
      patchLast({ text, sources: cited(text, sources) });
    } catch (e) {
      if (ac.signal.aborted) {
        patchLast({
          text: text ? `${text}\n\n*(resposta interrompida)*` : "Resposta interrompida.",
          error: true,
          retryPrompt: trimmed,
        });
        announce("Geração da resposta interrompida.");
      } else {
        patchLast({
          text: errorText(e),
          error: true,
          retryPrompt: trimmed,
        });
        announce("Erro ao obter resposta do assistente.");
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  async function rate(index: number, rating: 1 | -1) {
    const msg = messages[index];
    if (!msg?.traceId || msg.rating) return;
    setMessages((prev) => prev.map((m, i) => (i === index ? { ...m, rating } : m)));
    if (await sendChatFeedback(msg.traceId, rating)) {
      announce("Obrigado pelo feedback.");
    } else {
      setMessages((prev) => prev.map((m, i) => (i === index ? { ...m, rating: undefined } : m)));
    }
  }

  async function copyMessage(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      announce("Resposta copiada para a área de transferência.");
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      announce("Não foi possível copiar o texto.");
    }
  }

  function clearConversation() {
    abortRef.current?.abort();
    setMessages([]);
    setOpenSourcesIds({});
    setHighlightedSource(null);
    setShowScrollBottom(false);
    savePersistedMessages([]);
    announce("Conversa limpa.");
    textareaRef.current?.focus({ preventScroll: true });
  }

  function handleCitationClick(messageId: string, n: number) {
    setOpenSourcesIds((prev) => ({ ...prev, [messageId]: true }));
    setHighlightedSource({ messageId, n });
    window.setTimeout(() => {
      const target = document.getElementById(`source-${messageId}-${n}`);
      target?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
    }, 50);
    window.setTimeout(() => {
      setHighlightedSource((curr) =>
        curr && curr.messageId === messageId && curr.n === n ? null : curr,
      );
    }, 2400);
  }

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const q = value.trim();
    if (!q || busy || q.length > CHAT_LIMITS.message) return;
    setValue("");
    void ask(q);
  }

  function handleTextareaKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const remaining = CHAT_LIMITS.message - value.length;
  const showCharCounter = value.length >= 350;

  return (
    <div className="fixed bottom-36 right-6 z-50 flex flex-col items-end gap-3 md:bottom-24">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </div>

      <AnimatePresence>
        {open && (
          <motion.section
            ref={dialogRef}
            id="tinho-chat-dialog"
            role="dialog"
            aria-labelledby="tinho-chat-title"
            aria-describedby="tinho-chat-desc"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.12 }
                : { type: "spring", stiffness: 380, damping: 30 }
            }
            className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col border-0 bg-white md:static md:border-4 md:border-slate-950 md:shadow-[8px_8px_0px_#000] ${
              expanded
                ? "md:h-[min(46rem,84dvh)] md:w-[min(42rem,calc(100vw-3rem))]"
                : "md:h-[min(36rem,74dvh)] md:w-[min(26rem,calc(100vw-3rem))]"
            }`}
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-2 border-b-4 border-slate-950 bg-[#ccff00] px-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2.5 w-2.5 shrink-0 border-2 border-slate-950 ${
                      busy ? "bg-slate-950" : "bg-white"
                    }`}
                    aria-hidden="true"
                  />
                  <h2
                    id="tinho-chat-title"
                    className="truncate text-xs font-black uppercase tracking-widest text-slate-950"
                  >
                    Tinho · IA do Renato
                  </h2>
                </div>
                <p id="tinho-chat-desc" className="mt-0.5 truncate text-[11px] font-semibold text-slate-900">
                  {busy ? "Respondendo com base nos projetos e artigos…" : "Pergunte sobre projetos, artigos e IA"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={clearConversation}
                    aria-label="Limpar conversa"
                    title="Limpar conversa"
                    className="inline-flex h-10 w-10 items-center justify-center border-2 border-transparent text-slate-950 transition-colors hover:border-slate-950 hover:bg-white focus-visible:border-slate-950 focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  aria-label={expanded ? "Reduzir janela do chat" : "Expandir janela do chat"}
                  aria-pressed={expanded}
                  title={expanded ? "Reduzir janela" : "Expandir janela"}
                  className="hidden h-10 w-10 items-center justify-center border-2 border-transparent text-slate-950 transition-colors hover:border-slate-950 hover:bg-white focus-visible:border-slate-950 focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 md:inline-flex"
                >
                  {expanded ? <CollapseIcon className="h-4 w-4" /> : <ExpandIcon className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar assistente"
                  title="Fechar (Esc)"
                  className="inline-flex h-10 w-10 items-center justify-center border-2 border-slate-950 bg-white text-slate-950 transition-transform hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                >
                  <CloseIcon className="h-5 w-5" />
                </button>
              </div>
            </header>

            {/* Message Log */}
            <div className="relative flex-1 overflow-hidden bg-slate-50">
              <div
                ref={logRef}
                role="log"
                aria-live="polite"
                aria-relevant="additions text"
                aria-busy={busy}
                onScroll={handleLogScroll}
                className="h-full space-y-4 overflow-y-auto p-4 text-sm text-slate-950"
              >
                {messages.length === 0 ? (
                  <div className="space-y-4 pt-1">
                    <div className="border-2 border-slate-950 bg-white p-4 shadow-[4px_4px_0px_#000]">
                      <p className="text-xs font-black uppercase tracking-widest text-slate-600">
                        Bem-vindo
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-900">
                        Oi, sou o <strong className="font-extrabold">Tinho</strong> — apelido de colégio do Renato que virou assistente de IA. Posso responder com base nos projetos, experimentos e artigos publicados aqui na Unificando.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-black uppercase tracking-widest text-slate-600">
                        Sugestões para começar
                      </p>
                      <div className="flex flex-col gap-2">
                        {STARTER_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void ask(prompt)}
                            disabled={busy}
                            className="group flex min-h-11 w-full items-center justify-between gap-2 border-2 border-slate-950 bg-white px-3.5 py-2.5 text-left text-xs font-bold text-slate-950 shadow-[3px_3px_0px_#000] transition-all hover:-translate-y-0.5 hover:bg-[#ccff00] hover:shadow-[5px_5px_0px_#000] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 disabled:opacity-50"
                          >
                            <span>{prompt}</span>
                            <SendIcon className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((m, i) => {
                    const isUser = m.role === "user";
                    const isLast = i === messages.length - 1;
                    const isStreamingThis = !isUser && isLast && busy;
                    const hasSources = Boolean(m.sources && m.sources.length > 0);
                    const isSourcesOpen = Boolean(openSourcesIds[m.id]);

                    return (
                      <article
                        key={m.id}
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
                            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                              {m.text}
                            </p>
                          ) : !m.text ? (
                            <ThinkingIndicator reducedMotion={prefersReducedMotion} />
                          ) : m.error ? (
                            <div className="space-y-2">
                              <ChatMessageContent text={m.text} />
                              {m.retryPrompt && !busy && (
                                <button
                                  type="button"
                                  onClick={() => void ask(m.retryPrompt!)}
                                  className="inline-flex min-h-9 items-center gap-1.5 border-2 border-slate-950 bg-white px-2.5 py-1 text-xs font-black uppercase tracking-wider text-slate-950 transition-colors hover:bg-[#ccff00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                                >
                                  <RefreshIcon className="h-3.5 w-3.5" />
                                  <span>Tentar novamente</span>
                                </button>
                              )}
                            </div>
                          ) : (
                            <ChatMessageContent
                              text={m.text}
                              sources={m.sources}
                              onCitationClick={(n) => handleCitationClick(m.id, n)}
                            />
                          )}
                        </div>

                        {/* Cited sources */}
                        {!isUser && hasSources && m.sources && (
                          <div className="mt-2 w-full max-w-[92%]">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenSourcesIds((prev) => ({ ...prev, [m.id]: !prev[m.id] }))
                              }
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
                                {m.sources.map((s) => {
                                  const isHighlighted =
                                    highlightedSource?.messageId === m.id &&
                                    highlightedSource.n === s.n;
                                  return (
                                    <li
                                      key={s.n}
                                      id={`source-${m.id}-${s.n}`}
                                      className={`flex items-start gap-2 px-1.5 py-1 transition-colors ${
                                        isHighlighted ? "bg-[#ccff00] font-bold" : ""
                                      }`}
                                    >
                                      <span className="mt-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center border border-slate-950 bg-slate-950 px-1 font-mono text-[10px] font-black text-[#ccff00]">
                                        {s.n}
                                      </span>
                                      <span className="min-w-0 leading-snug text-slate-900">
                                        {s.title}
                                        {s.heading ? (
                                          <span className="text-slate-600"> — {s.heading}</span>
                                        ) : null}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        )}

                        {/* Assistant action bar (copy + feedback) */}
                        {!isUser && !m.error && m.text && !isStreamingThis && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() => void copyMessage(m.id, m.text)}
                              aria-label={copiedId === m.id ? "Resposta copiada" : "Copiar resposta"}
                              className="inline-flex min-h-8 items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 transition-colors hover:border-slate-950 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                            >
                              {copiedId === m.id ? (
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
                                  <span className="px-1.5 text-[11px] font-bold text-slate-600">
                                    Obrigado pelo feedback
                                  </span>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => void rate(i, 1)}
                                      aria-label="Marcar resposta como útil"
                                      title="Resposta útil"
                                      className="inline-flex h-8 w-8 items-center justify-center border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-950 hover:bg-[#ccff00] hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                                    >
                                      <ThumbUpIcon className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void rate(i, -1)}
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
                  })
                )}
              </div>

              {/* Scroll-to-bottom floating button */}
              {showScrollBottom && (
                <button
                  type="button"
                  onClick={scrollToBottom}
                  aria-label="Ir para as mensagens mais recentes"
                  className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1.5 border-2 border-slate-950 bg-[#ccff00] px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-950 shadow-[3px_3px_0px_#000] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                >
                  <ArrowDownIcon className="h-3.5 w-3.5" />
                  <span>Final</span>
                </button>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="shrink-0 border-t-4 border-slate-950 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <div className="flex items-end gap-2 border-2 border-slate-950 bg-slate-50 p-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-950 focus-within:ring-offset-1">
                <label htmlFor="tinho-chat-input" className="sr-only">
                  Sua pergunta para o Tinho
                </label>
                <textarea
                  id="tinho-chat-input"
                  ref={textareaRef}
                  rows={1}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  maxLength={CHAT_LIMITS.message}
                  aria-describedby="tinho-chat-hint"
                  placeholder="Digite sua pergunta…"
                  autoComplete="off"
                  className="max-h-32 min-h-[2.5rem] min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-base leading-snug text-slate-950 placeholder:text-slate-500 focus:outline-none md:text-sm"
                />

                {busy ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    aria-label="Interromper resposta"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 border-2 border-slate-950 bg-red-600 px-3 text-xs font-black uppercase tracking-wider text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                  >
                    <StopIcon className="h-3.5 w-3.5" />
                    <span>Parar</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!value.trim()}
                    aria-label="Enviar pergunta"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 border-2 border-slate-950 bg-[#ccff00] px-3 text-xs font-black uppercase tracking-wider text-slate-950 transition-all hover:-translate-y-0.5 hover:bg-slate-950 hover:text-[#ccff00] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <span>Enviar</span>
                    <SendIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-1.5 flex items-center justify-between px-0.5 text-[11px] font-medium text-slate-500">
                <span id="tinho-chat-hint">Enter envia · Shift+Enter quebra linha</span>
                {showCharCounter && (
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      remaining <= 30 ? "text-red-700" : "text-slate-600"
                    }`}
                    aria-live="polite"
                  >
                    {value.length}/{CHAT_LIMITS.message}
                  </span>
                )}
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="tinho-chat-dialog"
        aria-label={open ? "Fechar assistente de IA Tinho" : "Abrir assistente de IA Tinho"}
        className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-950"
      >
        {!open && (
          <span className="hidden border-4 border-slate-950 bg-white px-3.5 py-2 text-xs font-black uppercase tracking-widest text-slate-950 shadow-[4px_4px_0px_#000] transition-transform duration-200 group-hover:-translate-x-1 md:inline-block">
            PERGUNTE AO TINHO
          </span>
        )}
        <span
          className={`flex h-14 w-14 items-center justify-center border-4 border-slate-950 shadow-[4px_4px_0px_#000] transition-all group-hover:-translate-y-0.5 group-hover:shadow-[8px_8px_0px_#000] active:translate-y-0 md:h-16 md:w-16 ${
            open
              ? "bg-slate-950 text-[#ccff00]"
              : "bg-white text-slate-950 group-hover:bg-[#ccff00]"
          }`}
        >
          {open ? <CloseIcon className="h-6 w-6" /> : <ChatBubbleIcon className="h-7 w-7" />}
        </span>
      </button>
    </div>
  );
};

export default ChatWidget;
