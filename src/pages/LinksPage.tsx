import React from "react";
import { Link } from "react-router-dom";
import { SEO } from "../components/common/SEO";
import { ROUTES } from "../routes";
import LogoUnificando from "../assets/img/LOGO_UNIFICANDO.svg";
import { SOCIAL_LINKS } from "../constants/social";
import { PROJECTS } from "../constants/projects";
import { trackCtaClick } from "../utils/analytics";

const cardCls =
  "group block w-full bg-white border-4 border-slate-950 p-4 shadow-[6px_6px_0px_#000] hover:-translate-y-1 hover:bg-[#ccff00] transition-all";

const live = PROJECTS.filter((p) => p.link && p.status === "No ar");

export const LinksPage: React.FC = () => {
  const track = (label: string, location: string, to: string) =>
    trackCtaClick({ label, location, to });

  return (
    <>
      <SEO
        title="Links | Unificando — Laboratório de Projetos Autorais & IA"
        description="Projetos no ar, WhatsApp e redes do laboratório Unificando."
        canonical={ROUTES.LINKS}
        robots="noindex, follow"
      />

      <div className="min-h-screen bg-white flex flex-col items-center px-6 py-12">
        <div className="w-full max-w-md flex flex-col items-center gap-8">
          <div className="text-center space-y-4">
            <div className="inline-block bg-[#ccff00] p-3 border-4 border-slate-950 shadow-[6px_6px_0px_#000]">
              <img src={LogoUnificando} alt="Unificando" width={100} height={24} className="h-8 w-auto" />
            </div>
            <h1 className="text-2xl font-black text-slate-950 uppercase tracking-tighter">
              Unificando • Laboratório
            </h1>
            <p className="text-slate-700 text-sm font-medium leading-relaxed max-w-xs mx-auto">
              Projetos autorais, ferramentas utilitárias e sistemas com IA — da ideia ao deploy.
            </p>
          </div>

          <nav aria-label="Projetos no ar" className="w-full space-y-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-950 bg-[#ccff00] inline-block px-2 py-1 border-2 border-slate-950">
              No ar
            </h2>
            {live.map((p) => (
              <a
                key={p.title}
                href={p.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track(p.title, "links_project", p.link!)}
                className={cardCls}
              >
                <span className="block font-black uppercase text-slate-950">
                  {p.title} <span aria-hidden="true">↗</span>
                </span>
                <span className="block text-xs text-slate-700 mt-1">{p.description}</span>
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            ))}
          </nav>

          <div className="w-full space-y-4">
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("Falar no WhatsApp", "links_whatsapp", "external_whatsapp")}
              className={cardCls}
            >
              <span className="block font-black uppercase text-slate-950">Falar no WhatsApp <span aria-hidden="true">↗</span></span>
              <span className="sr-only">(abre em nova aba)</span>
            </a>
            <Link
              to={ROUTES.HOME}
              onClick={() => track("Visitar o site", "links_site", ROUTES.HOME)}
              className={cardCls}
            >
              <span className="block font-black uppercase text-slate-950">Conhecer o site</span>
            </Link>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("Instagram", "links_instagram", "external_instagram")}
              className={cardCls}
            >
              <span className="block font-black uppercase text-slate-950">Instagram <span aria-hidden="true">↗</span></span>
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </div>

          <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">
            © {new Date().getFullYear()} Unificando
          </p>
        </div>
      </div>
    </>
  );
};
