export const IDEA_LIMITS = { min: 10, max: 500 } as const;

export class IdeaRequestError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Envia a ideia ao cortex (via proxy do nginx). Devolve se ela já era conhecida; erros viram IdeaRequestError. */
export async function submitIdea(text: string, signal?: AbortSignal): Promise<{ duplicate: boolean }> {
  const res = await fetch("/api/v1/ideas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal,
  });
  const body = (await res.json().catch(() => null)) as {
    data?: { duplicate: boolean };
    error?: { message?: string };
  } | null;
  if (!res.ok || !body?.data) throw new IdeaRequestError(res.status, body?.error?.message ?? "");
  return { duplicate: body.data.duplicate };
}
