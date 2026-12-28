import React, { useEffect, useRef, useState } from "react";
import { SOCIAL_LINKS } from "../../../constants/social";
import { searchCards } from "../../../utils/needSearch";
import type { ProjectCardData } from "./ProjectCard";

const EXAMPLES = [
  "Juntar ou comprimir PDFs",
  "Buscar vagas e adaptar currículo",
  "Prompts prontos para auditar código",
];

export const NeedSearch: React.FC = () => {
  const [value, setValue] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [cards, setCards] = useState<ProjectCardData[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function run(raw: string) {
    const q = raw.trim();
    if (!q) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLastQuery(q);
    setState("loading");
    try {
      setCards(await searchCards(q, ac.signal));
      setState("idle");
    } catch {
      if (!ac.signal.aborted) setState("error");
    }
  }

  function pick(example: string) {
    setValue(example);
    run(example);
  }

  const linkCls = "font-black uppercase text-xs tracking-widest text-slate-950 border-b-2 border-slate-950 pb-1";
  const chips = (
    <div className="flex flex-wrap gap-2">
      {EXAMPLES.map((ex) => (
        <button
          key={ex}
          type="button"
          onClick={() => pick(ex)}
          className="border-2 border-slate-950 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-[#ccff00] transition-colors"
        >
          {ex}
        </button>
      ))}
    </div>
  );

  return (
    <div aria-labelledby="need-search-title" role="region" className="mb-16 border-4 border-slate-950 bg-slate-50 p-6 md:p-8">
      <h3 id="need-search-title" className="text-xl md:text-2xl font-black uppercase tracking-tighter text-slate-950">
        Encontre a ferramenta certa
      </h3>
      <p className="mt-2 mb-5 text-sm font-medium text-slate-700 max-w-xl">
        Descreva sua necessidade — a busca com IA recomenda até 3 projetos do laboratório.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
        role="search"
        className="flex flex-col sm:flex-row gap-3 mb-4"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          name="q"
          maxLength={200}
          aria-label="Descreva o que você precisa fazer"
          placeholder="Descreva o que você precisa fazer..."
          className="flex-1 bg-white border-4 border-slate-950 px-4 py-3 text-base font-medium text-slate-950 outline-none focus:bg-[#ccff00]/20 focus-visible:ring-4 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
        />
        <button
          type="submit"
          disabled={state === "loading" || !value.trim()}
          className="bg-[#ccff00] border-4 border-slate-950 px-6 py-3 font-black uppercase text-sm text-slate-950 shadow-[4px_4px_0px_#000] disabled:opacity-50"
        >
          {state === "loading" ? "Buscando…" : "Buscar"}
        </button>
      </form>

      {chips}

      <div aria-live="polite" aria-busy={state === "loading"} className="mt-6 space-y-3 empty:mt-0">
        {state === "error" && (
          <div className="space-y-3">
            <p className="font-medium text-red-700">Não foi possível consultar a busca agora.</p>
            <div className="flex flex-wrap gap-6">
              <button type="button" onClick={() => run(lastQuery)} className={linkCls}>
                Tentar novamente
              </button>
              <a href="#projetos-lista" className={linkCls}>
                Ver projetos abaixo ↓
              </a>
            </div>
          </div>
        )}

        {state === "loading" &&
          !cards &&
          [0, 1].map((i) => <div key={i} className="h-20 border-4 border-slate-300 bg-slate-200 animate-pulse" />)}

        {state !== "error" && cards?.length === 0 && (
          <div className="space-y-3">
            <p className="font-medium text-slate-700">
              Nenhum projeto encontrado para “{lastQuery}”. Hoje temos ferramentas de PDF, busca de vagas e devtools de IA.
            </p>
            <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className={linkCls}>
              Falar sobre uma ideia no WhatsApp →
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        )}

        {state !== "error" && cards && cards.length > 0 && (
          <div className={`space-y-3 transition-opacity ${state === "loading" ? "opacity-40" : ""}`}>
            {cards.map((c) => {
              const body = (
                <>
                  <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    <span className={`w-2 h-2 rounded-full ${c.statusColor}`} />
                    {c.status}
                  </span>
                  <span className="block font-black uppercase text-slate-950">
                    {c.title}
                    {c.link && <span aria-hidden="true"> ↗</span>}
                  </span>
                  <span className="block text-sm text-slate-700">{c.description}</span>
                  {c.link && <span className="sr-only">(abre em nova aba)</span>}
                </>
              );
              const cls = "block border-4 border-slate-950 p-4 bg-white shadow-[4px_4px_0px_#000]";
              return c.link ? (
                <a key={c.title} href={c.link} target="_blank" rel="noopener noreferrer" className={`${cls} hover:bg-[#ccff00]/20`}>
                  {body}
                </a>
              ) : (
                <div key={c.title} className={cls}>
                  {body}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
