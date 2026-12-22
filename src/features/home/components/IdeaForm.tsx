import React, { useState } from "react";
import { IDEA_LIMITS, IdeaRequestError, submitIdea } from "../../../utils/ideas";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "done"; duplicate: boolean } | { kind: "error"; message: string };

function errorMessage(e: unknown): string {
  if (e instanceof IdeaRequestError) {
    if (e.status === 429) return "Muitas ideias seguidas. Tente de novo mais tarde.";
    if (e.status === 400 && e.message) return e.message; // ex.: "Não inclua dados pessoais..."
  }
  return "Não consegui enviar agora. Tente novamente em instantes.";
}

export const IdeaForm: React.FC = () => {
  const [value, setValue] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const text = value.trim();
  const tooShort = text.length < IDEA_LIMITS.min;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (tooShort || state.kind === "sending") return;
    setState({ kind: "sending" });
    try {
      const { duplicate } = await submitIdea(text);
      setValue("");
      setState({ kind: "done", duplicate });
    } catch (err) {
      setState({ kind: "error", message: errorMessage(err) });
    }
  }

  return (
    <form onSubmit={submit} className="mt-16 max-w-2xl border-4 border-white p-6">
      <label htmlFor="idea" className="block font-black uppercase tracking-widest text-xs text-[#ccff00] mb-3">
        Tem uma ideia para o laboratório?
      </label>
      <textarea
        id="idea"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={IDEA_LIMITS.max}
        rows={3}
        placeholder="Descreva em poucas linhas o que você gostaria de ver."
        className="w-full bg-white text-slate-950 border-4 border-slate-950 px-4 py-3 text-base font-medium outline-none"
      />
      <p className="mt-2 text-xs text-slate-400">
        Não envie dados pessoais: a ideia é guardada sem nome ou contato.
      </p>
      <button
        type="submit"
        disabled={tooShort || state.kind === "sending"}
        className="mt-4 bg-[#ccff00] text-slate-950 border-4 border-slate-950 px-6 py-3 font-black uppercase text-sm shadow-[4px_4px_0px_#fff] disabled:opacity-50"
      >
        {state.kind === "sending" ? "Enviando…" : "Enviar ideia"}
      </button>
      <div aria-live="polite" className="mt-3 text-sm font-medium">
        {state.kind === "done" && (
          <p className="text-[#ccff00]">
            {state.duplicate ? "Obrigado! Essa ideia já tinha chegado por aqui, e isso reforça o interesse." : "Obrigado! Sua ideia foi recebida."}
          </p>
        )}
        {state.kind === "error" && <p className="text-red-400">{state.message}</p>}
      </div>
    </form>
  );
};
