import React from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../routes";
import { SOCIAL_LINKS } from "../../constants/social";
import { isLive } from "../../constants/projects";
import { useVitrine } from "../../hooks/useVitrine";
import { openConsentPreferences } from "../../utils/consent";
import LogoUnificando from "../../assets/img/LOGO_UNIFICANDO.svg";

const GITHUB_URL = "https://github.com/renatojuniordw";
const AUTHOR_URL = "https://renatobezerra.com.br";

// Só o que está no ar: itens desativados continuam visíveis na Home, não no rodapé.
const linkCls =
  "inline-flex items-center min-h-[44px] lg:min-h-[32px] px-1.5 -mx-1.5 text-xs font-black uppercase tracking-widest hover:bg-[#ccff00] focus-visible:bg-[#ccff00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 transition-colors";
const iconCls =
  "bg-slate-950 text-[#ccff00] hover:bg-[#ccff00] hover:text-slate-950 w-11 h-11 flex items-center justify-center transition-colors border-4 border-slate-950 shadow-[3px_3px_0px_#000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950";
const headingCls =
  "inline-block bg-slate-950 text-[#ccff00] px-2 py-1 text-sm font-black uppercase tracking-widest mb-4 border-2 border-slate-950 shadow-[3px_3px_0px_#000]";

const External: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
    {children}
    <span aria-hidden="true">&nbsp;↗</span>
    <span className="sr-only"> (abre em nova aba)</span>
  </a>
);

export const Footer: React.FC = () => {
  const vitrine = useVitrine();
  const products = [...vitrine.projects, ...vitrine.servers].filter(isLive);
  const devtools = vitrine.devtools.filter(isLive);
  return (
    <footer className="bg-white text-slate-950 pt-10 md:pt-14 pb-6 border-t-8 border-slate-950">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-4 text-left">
          <Link
            to={ROUTES.HOME}
            aria-label="Unificando — voltar ao início"
            className="inline-block mb-5 bg-[#ccff00] p-2.5 border-4 border-slate-950 shadow-[4px_4px_0px_#000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
          >
            <img src={LogoUnificando} alt="" width={167} height={40} className="h-7 w-auto" />
          </Link>
          <p className="max-w-sm mb-5 text-xs md:text-sm font-mono font-bold uppercase p-4 border-l-4 border-slate-950 bg-slate-50">
            Laboratório independente de produtos digitais e ferramentas de IA, por Renato Bezerra — Recife, PE.
          </p>
          <div className="flex gap-3">
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub (abre em nova aba)" className={iconCls}>
              <svg aria-hidden="true" className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
              </svg>
            </a>
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram (abre em nova aba)" className={iconCls}>
              <svg aria-hidden="true" className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>
          </div>
        </div>

        <nav aria-label="Navegação do rodapé" className="sm:col-span-2 lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8 lg:gap-10">
          <div className="text-left">
            <h2 className={headingCls}>PRODUTOS</h2>
            <ul>
              {products.map((p) => (
                <li key={p.title}>
                  <External href={p.link!}>{p.title}</External>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-left">
            <h2 className={headingCls}>DEVTOOLS</h2>
            <ul>
              {devtools.map((d) => (
                <li key={d.title}>
                  <External href={d.link!}>{d.title}</External>
                </li>
              ))}
              <li>
                <External href={GITHUB_URL}>Código aberto no GitHub</External>
              </li>
            </ul>
          </div>

          <div className="text-left">
            <h2 className={headingCls}>MAIS</h2>
            <ul>
              <li>
                <Link to={ROUTES.LINKS} className={linkCls}>
                  Central de links
                </Link>
              </li>
              <li>
                <External href={AUTHOR_URL}>Sobre o autor</External>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-10 pt-6 border-t-4 border-slate-950 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-10 text-xs font-mono font-bold uppercase tracking-widest text-slate-700">
        <p>© {new Date().getFullYear()} Unificando • Recife, PE</p>
        <nav aria-label="Links legais" className="flex gap-6 font-sans font-black text-slate-950">
          <Link to={ROUTES.PRIVACY} className={linkCls}>
            Privacidade
          </Link>
          <Link to={ROUTES.TERMS} className={linkCls}>
            Termos
          </Link>
          <button type="button" onClick={openConsentPreferences} className={linkCls}>
            Cookies
          </button>
        </nav>
      </div>
    </footer>
  );
};
