import React, { useEffect, useRef, useState } from "react";
import { searchCards } from "../../../utils/needSearch";
import type { ProjectCardData } from "./ProjectCard";

export const NeedSearch: React.FC = () => {
  const [value, setValue] = useState("");
  const [cards, setCards] = useState<ProjectCardData[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setState("loading");
    try {
      setCards(await searchCards(q, ac.signal));
      setState("idle");
    } catch {
      if (!ac.signal.aborted) setState("error");
    }
  }

  return (
    <section aria-label="Encontre o projeto certo" className="py-12 bg-white border-b-2 border-slate-950">
      <div className="max-w-3xl mx-auto px-6">
        <form onSubmit={submit} role="search" className="flex flex-col sm:flex-row gap-3">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            name="q"
            maxLength={200}
            aria-label="O que você precisa?"
            placeholder="O que você precisa? Ex.: juntar PDFs, achar vagas..."
            className="flex-1 border-4 border-slate-950 px-4 py-3 text-base font-medium text-slate-950 outline-none focus:bg-[#ccff00]/20"
          />
          <button
            type="submit"
            disabled={state === "loading" || !value.trim()}
            className="bg-[#ccff00] border-4 border-slate-950 px-6 py-3 font-black uppercase text-sm text-slate-950 shadow-[4px_4px_0px_#000] disabled:opacity-50"
          >
            {state === "loading" ? "Buscando…" : "Buscar"}
          </button>
        </form>

        <div aria-live="polite" className="mt-6 space-y-3">
          {state === "error" && <p className="font-medium text-red-700">Busca indisponível no momento.</p>}
          {state !== "error" && cards?.length === 0 && (
            <p className="font-medium text-slate-700">Nenhum projeto encontrado para essa busca.</p>
          )}
          {cards?.map((c) => (
            <a
              key={c.title}
              href={c.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block border-4 border-slate-950 p-4 bg-white shadow-[4px_4px_0px_#000] hover:bg-[#ccff00]/20"
            >
              <span className="block font-black uppercase text-slate-950">{c.title}</span>
              <span className="block text-sm text-slate-700">{c.description}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
