import React, { useEffect, useRef, useState } from "react";
import {
  CHAT_LIMITS,
  ChatRequestError,
  sendChatFeedback,
  streamChat,
  type ChatSource,
  type ChatTurn,
} from "../../utils/chat";

interface Message {
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  traceId?: string | null;
  rated?: boolean;
  error?: boolean;
}

function errorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    if (e.status === 429) return "Muitas perguntas seguidas. Tente de novo em instantes.";
    if (e.status === 503) return "O assistente está indisponível no momento.";
  }
  return "Não consegui responder agora.";
}

/** Só as fontes que a resposta cita ([n]). */
const cited = (text: string, sources: ChatSource[]) => {
  const used = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  return sources.filter((s) => used.has(s.n));
};

const ChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const patchLast = (patch: Partial<Message>) =>
    setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, ...patch } : m)));

  async function ask(question: string) {
    const history: ChatTurn[] = messages
      .filter((m) => !m.error)
      .slice(-CHAT_LIMITS.sentHistory)
      .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.historyContent) }));
    setMessages((prev) => [...prev, { role: "user", text: question }, { role: "assistant", text: "" }]);
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);

    let text = "";
    let sources: ChatSource[] = [];
    try {
      for await (const ev of streamChat({ message: question, history }, ac.signal)) {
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
      patchLast(
        ac.signal.aborted
          ? { text: text ? `${text}\n\n(cancelado)` : "(cancelado)", error: true }
          : { text: errorText(e), error: true },
      );
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  async function rate(index: number, rating: 1 | -1) {
    const traceId = messages[index]?.traceId;
    if (!traceId) return;
    setMessages((prev) => prev.map((m, i) => (i === index ? { ...m, rated: true } : m)));
    if (!(await sendChatFeedback(traceId, rating))) {
      setMessages((prev) => prev.map((m, i) => (i === index ? { ...m, rated: false } : m)));
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q || busy || q.length > CHAT_LIMITS.message) return;
    setValue("");
    void ask(q);
  }

  return (
    <div className="fixed bottom-36 md:bottom-24 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          role="dialog"
          aria-label="Assistente de IA"
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="flex h-[min(32rem,70vh)] w-[min(24rem,calc(100vw-3rem))] flex-col bg-white border-4 border-slate-950 shadow-[8px_8px_0px_#000]"
        >
          <header className="flex items-center justify-between bg-[#ccff00] border-b-4 border-slate-950 px-4 py-3">
            <span className="text-xs font-black uppercase tracking-widest text-slate-950">Pergunte à IA</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar assistente" className="font-black text-slate-950">
              ✕
            </button>
          </header>

          <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 text-sm text-slate-950">
            {messages.length === 0 && <p>Pergunte sobre o Renato, seus projetos e artigos.</p>}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <div
                  className={`inline-block max-w-full whitespace-pre-wrap border-2 border-slate-950 px-3 py-2 text-left ${
                    m.role === "user" ? "bg-slate-100" : m.error ? "text-red-700" : "bg-white"
                  }`}
                >
                  {m.role === "assistant" && !m.text ? "pensando…" : m.text}
                </div>
                {m.sources && m.sources.length > 0 && (
                  <details className="mt-1 text-xs">
                    <summary className="cursor-pointer select-none font-bold">fontes ({m.sources.length})</summary>
                    <ul className="mt-1 space-y-0.5 pl-4">
                      {m.sources.map((s) => (
                        <li key={s.n}>
                          [{s.n}] {s.title}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {m.traceId && !m.error && !busy && (
                  <div className="mt-1 flex gap-2 text-xs">
                    {m.rated ? (
                      <span>obrigado pelo feedback!</span>
                    ) : (
                      <>
                        <button type="button" onClick={() => rate(i, 1)} aria-label="Resposta útil">
                          👍
                        </button>
                        <button type="button" onClick={() => rate(i, -1)} aria-label="Resposta ruim">
                          👎
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t-4 border-slate-950 px-3 py-3">
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              maxLength={CHAT_LIMITS.message}
              aria-label="Sua pergunta"
              placeholder="Digite sua pergunta…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-base text-slate-950 outline-none md:text-sm"
            />
            {busy ? (
              <button type="button" onClick={() => abortRef.current?.abort()} className="text-xs font-black uppercase">
                Parar
              </button>
            ) : (
              <button type="submit" disabled={!value.trim()} className="text-xs font-black uppercase disabled:opacity-40">
                Enviar
              </button>
            )}
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Fechar assistente de IA" : "Abrir assistente de IA"}
        className="flex h-14 w-14 items-center justify-center bg-white border-4 border-slate-950 text-2xl shadow-[4px_4px_0px_#000] transition-all hover:shadow-[8px_8px_0px_#000] hover:bg-[#ccff00] md:h-16 md:w-16"
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
};

export default ChatWidget;
