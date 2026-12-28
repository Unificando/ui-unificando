import type { ChatSource } from "./chat";

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  traceId?: string | null;
  rating?: 1 | -1;
  error?: boolean;
  retryPrompt?: string;
}

export const STORAGE_KEY = "unificando:tinho-chat:v1";
export const MAX_PERSISTED_MESSAGES = 30;

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadPersistedMessages(store?: Store): Message[] {
  try {
    const raw = (store ?? window.sessionStorage).getItem(STORAGE_KEY);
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

export function savePersistedMessages(messages: Message[], store?: Store): void {
  try {
    const s = store ?? window.sessionStorage;
    const toStore = messages
      .filter((m) => m.text.trim().length > 0)
      .slice(-MAX_PERSISTED_MESSAGES);
    if (toStore.length === 0) {
      s.removeItem(STORAGE_KEY);
    } else {
      s.setItem(STORAGE_KEY, JSON.stringify(toStore));
    }
  } catch {
    // sessionStorage unavailable (private mode or quota)
  }
}

/** Só as fontes que a resposta cita ([n]). */
export const cited = (text: string, sources: ChatSource[]) => {
  const used = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
  return sources.filter((s) => used.has(s.n));
};
