import React from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../routes";
import { SEO } from "../components/common/SEO";
import { PageTransition } from "../components/common/PageTransition";

const linkCls =
  "inline-block px-8 py-4 text-sm font-black uppercase tracking-widest border-4 border-slate-950 shadow-[6px_6px_0px_#000] hover:-translate-y-1 transition-transform";

export const NotFound: React.FC = () => {
  return (
    <PageTransition>
      <SEO
        title="Página não encontrada | Unificando"
        description="A página que você está procurando não existe. Volte para a página inicial."
        robots="noindex, nofollow"
      />
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-white">
        <p aria-hidden="true" className="text-9xl font-black text-slate-950 mb-4 select-none">
          404
        </p>
        <h1 className="text-3xl md:text-4xl font-black text-slate-950 mb-6 uppercase tracking-tighter">
          Página não encontrada
        </h1>
        <p className="text-lg text-slate-700 mb-10 font-medium max-w-md">
          O conteúdo que você buscou não existe ou foi movido.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to={ROUTES.HOME} className={`${linkCls} bg-[#ccff00] text-slate-950`}>
            Voltar para o Início
          </Link>
          <Link to={ROUTES.LAB} className={`${linkCls} bg-white text-slate-950`}>
            Ver o Laboratório
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};
