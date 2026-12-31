import { useEffect, useRef, useState } from "react";
import {
  CHAT_LIMITS,
  ChatRequestError,
  sendChatFeedback,
  streamChat,
  type ChatSource,
  type ChatTurn,
} from "../utils/chat";
import { loadCases } from "../utils/cases";
import { chatPage, sourceHref } from "../utils/chatLinks";
import {
  cited,
  loadPersistedMessages,
  makeId,
  savePersistedMessages,
  type Message,
} from "../utils/chatMessages";

function errorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    if (e.status === 429) return "Muitas perguntas seguidas. Tente de novo em instantes.";
    if (e.status === 503) return "O assistente está indisponível no momento.";
  }
  return "Não consegui responder agora. Tente novamente em instantes.";
}

/** Estado e fluxo do chat: histórico persistido, stream da resposta, aborto, feedback. */
export function useChat(announce: (text: string) => void) {
  const [messages, setMessages] = useState<Message[]>(() => loadPersistedMessages());
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Abort active request on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  // Persist completed messages in sessionStorage
  useEffect(() => {
    if (!busy) savePersistedMessages(messages);
  }, [messages, busy]);

  const patchLast = (patch: Partial<Message>) =>
    setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, ...patch } : m)));

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || busy || trimmed.length > CHAT_LIMITS.message) return;

    const history: ChatTurn[] = messages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-CHAT_LIMITS.sentHistory)
      .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.historyContent) }));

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
      // sem a lista de cases o chat funciona igual, só sem `page` e sem links
      const cases = await loadCases().catch(() => []);
      const page = chatPage(window.location.pathname, cases);
      for await (const ev of streamChat({ message: trimmed, history, page }, ac.signal)) {
        if (ev.type === "meta") patchLast({ traceId: ev.traceId });
        else if (ev.type === "sources") sources = ev.sources;
        else if (ev.type === "token") {
          text += ev.text;
          patchLast({ text });
        } else if (ev.type === "error") throw new Error(ev.message);
      }
      if (!text) throw new Error("empty");
      patchLast({ text, sources: cited(text, sources).map((s) => ({ ...s, href: sourceHref(s, cases) })) });
    } catch (e) {
      if (ac.signal.aborted) {
        patchLast({
          text: text ? `${text}\n\n*(resposta interrompida)*` : "Resposta interrompida.",
          error: true,
          retryPrompt: trimmed,
        });
        announce("Geração da resposta interrompida.");
      } else {
        patchLast({ text: errorText(e), error: true, retryPrompt: trimmed });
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

  const stop = () => abortRef.current?.abort();

  function clear() {
    stop();
    setMessages([]);
    savePersistedMessages([]);
  }

  return { messages, busy, ask, rate, stop, clear };
}
