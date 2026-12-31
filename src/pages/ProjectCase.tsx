import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ROUTES } from "../routes";
import { SEO } from "../components/common/SEO";
import { PageTransition } from "../components/common/PageTransition";
import { LoadingFallback } from "../components/common/LoadingFallback";
import { ChatMessageContent } from "../components/common/chat/ChatMessageContent";
import { isSafeHref } from "../utils/chatMarkdown";
import { fetchCase, type Case } from "../utils/cases";
import { NotFound } from "./NotFound";

type State = { slug: string; data: Case | null } | "error";

export const ProjectCase: React.FC = () => {
  const { slug = "" } = useParams();
  const [state, setState] = useState<State | undefined>();

  useEffect(() => {
    const ac = new AbortController();
    fetchCase(slug, ac.signal)
      .then((data) => setState({ slug, data }))
      .catch(() => !ac.signal.aborted && setState("error"));
    return () => ac.abort();
  }, [slug]);

  if (state === undefined || (state !== "error" && state.slug !== slug)) return <LoadingFallback />;
  if (state === "error")
    return (
      <PageTransition>
        <SEO title="Case indisponível | Unificando" description="Não foi possível carregar este case agora." robots="noindex, nofollow" />
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <p className="mb-6 font-bold text-slate-950">Não consegui carregar este case agora.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="border-4 border-slate-950 bg-[#ccff00] px-8 py-4 text-sm font-black uppercase tracking-widest"
          >
            Tentar de novo
          </button>
        </div>
      </PageTransition>
    );
  if (!state.data) return <NotFound />;
  const c = state.data;

  return (
    <PageTransition>
      <SEO title={`${c.title} | Unificando`} description={c.seoDescription} canonical={`/projetos/${c.slug}`} />
      <article className="max-w-4xl mx-auto px-6 lg:px-12 py-16 md:py-24">
        <Link to={`${ROUTES.HOME}#projetos`} className="text-xs font-black uppercase tracking-widest border-b-2 border-slate-950">
          ← Projetos
        </Link>
        <span className="block mt-8 mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{c.category}</span>
        <h1 className="text-4xl md:text-7xl font-black text-slate-950 uppercase tracking-tighter leading-[0.9] mb-6">{c.title}</h1>
        <div className="border-l-4 border-[#ccff00] pl-4 mb-6">
          <ChatMessageContent text={c.tagline} />
        </div>
        <div className="flex flex-wrap gap-2 mb-6">
          {c.techs.map((t) => (
            <span key={t} className="text-[10px] font-black uppercase tracking-widest bg-slate-950 text-white px-3 py-1">
              {t}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-6 mb-12">
          {c.liveUrl && isSafeHref(c.liveUrl) && (
            <a href={c.liveUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-black uppercase tracking-widest border-b-2 border-slate-950">
              Acessar →
            </a>
          )}
          {c.githubUrl && isSafeHref(c.githubUrl) && (
            <a href={c.githubUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-black uppercase tracking-widest border-b-2 border-slate-950">
              GitHub →
            </a>
          )}
        </div>

        {c.role && (
          <Block title="Meu papel">
            <ChatMessageContent text={c.role} />
          </Block>
        )}

        <Block title={c.overviewTitle}>
          <ChatMessageContent text={c.overview} />
        </Block>

        {c.features.length > 0 && (
          <Block title={c.featuresTitle}>
            <ul className="grid md:grid-cols-2 gap-4">
              {c.features.map((f) => (
                <li key={f.title} className="p-4 border-2 border-slate-950 bg-white">
                  <h3 className="font-black uppercase tracking-tight mb-1">{f.title}</h3>
                  <p className="text-sm text-slate-700">{f.description}</p>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {c.caseStudy && (
          <>
            <Block title="Desafio">
              <ChatMessageContent text={c.caseStudy.challenge} />
            </Block>
            <Block title="Solução">
              <ChatMessageContent text={c.caseStudy.solution} />
            </Block>
            <Block title="Resultado">
              <ChatMessageContent text={c.caseStudy.result} />
            </Block>
          </>
        )}

        {c.sections.map((s) => (
          <Block key={s.title} title={s.title}>
            <ChatMessageContent text={s.body} />
          </Block>
        ))}

        {c.sidebar.length > 0 && (
          <Block title={c.sidebarTitle}>
            <dl className="grid md:grid-cols-2 border-2 border-slate-950">
              {c.sidebar.map((item) => (
                <div key={item.label} className="p-4 border border-slate-950">
                  <dt className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.label}</dt>
                  <dd className="text-sm font-bold text-slate-950">{item.name}</dd>
                </div>
              ))}
            </dl>
          </Block>
        )}

        {c.cards.map((card) => (
          <Block key={card.title} title={card.title}>
            {card.body && <ChatMessageContent text={card.body} />}
            <div className="flex flex-wrap gap-6 mt-3">
              {[...(card.link ? [card.link] : []), ...card.links]
                .filter((l) => isSafeHref(l.href))
                .map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-black uppercase tracking-widest border-b-2 border-slate-950"
                  >
                    {l.label} →<span className="sr-only"> (abre em nova aba)</span>
                  </a>
                ))}
            </div>
          </Block>
        ))}
      </article>
    </PageTransition>
  );
};

const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="mb-12">
    <h2 className="text-2xl md:text-3xl font-black text-slate-950 uppercase tracking-tighter mb-4">{title}</h2>
    {children}
  </section>
);
