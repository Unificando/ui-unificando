// Cliente do chat RAG do cortex (hub), via proxy same-origin do nginx (/api/v1/chat).
export interface ChatSource {
  n: number;
  title: string;
  heading: string | null;
  path?: string;
  route?: string; // path do case, quando a fonte é um projeto
  href?: string; // preenchido no front (`sourceHref`)
}
export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}
export type ChatEvent =
  | { type: "meta"; traceId: string | null }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "token"; text: string }
  | { type: "done" }
  | { type: "error"; message: string };

// Limites idênticos aos do hub (validar aqui evita ida e volta com 400).
export const CHAT_LIMITS = { message: 500, sentHistory: 6, historyContent: 4000 } as const;

export class ChatRequestError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`chat ${status}`);
    this.status = status;
  }
}

/** Parser SSE incremental: aceita pedaços cortados em qualquer ponto. */
export function createSseParser(onEvent: (event: string, data: string) => void) {
  let buffer = "";
  return (chunk: string) => {
    buffer += chunk.replace(/\r\n?/g, "\n");
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      let event = "message";
      const data: string[] = [];
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
      }
      if (data.length) onEvent(event, data.join("\n"));
    }
  };
}

export function toChatEvent(event: string, data: string): ChatEvent | null {
  let obj: Record<string, unknown>;
  try {
    obj = (JSON.parse(data) ?? {}) as Record<string, unknown>;
  } catch {
    return null;
  }
  switch (event) {
    case "sources":
      return { type: "sources", sources: Array.isArray(obj.sources) ? (obj.sources as ChatSource[]) : [] };
    case "token":
      return typeof obj.t === "string" ? { type: "token", text: obj.t } : null;
    case "done":
      return { type: "done" };
    case "error":
      return { type: "error", message: typeof obj.message === "string" ? obj.message : "Erro no chat." };
    default:
      return null;
  }
}

export async function* streamChat(
  body: { message: string; history: ChatTurn[]; page?: string },
  signal?: AbortSignal,
): AsyncGenerator<ChatEvent> {
  const res = await fetch("/api/v1/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) throw new ChatRequestError(res.status);

  yield { type: "meta", traceId: res.headers.get("x-request-id") };

  const queue: ChatEvent[] = [];
  const push = createSseParser((event, data) => {
    const parsed = toChatEvent(event, data);
    if (parsed) queue.push(parsed);
  });
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (value) push(value);
      while (queue.length) yield queue.shift()!;
      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
}

export async function sendChatFeedback(traceId: string, rating: 1 | -1): Promise<boolean> {
  try {
    const res = await fetch("/api/v1/chat/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ traceId, rating }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
