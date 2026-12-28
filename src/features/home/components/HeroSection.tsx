import React from "react";
import { motion } from "framer-motion";
import { SOCIAL_LINKS } from "../../../constants/social";
import { trackCtaClick } from "../../../utils/analytics";
import { NOISE_BACKGROUND } from "../../../constants/backgrounds";

export const HeroSection: React.FC = () => {
  return (
    <section className="relative pt-24 pb-12 md:pt-48 md:pb-32 overflow-hidden bg-slate-950 text-white selection:bg-[#ccff00] selection:text-slate-950">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay"
        style={{ backgroundImage: NOISE_BACKGROUND }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full flex flex-col items-start text-left">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl"
        >
          <div className="inline-flex items-center gap-3 border border-slate-800 bg-slate-900/50 px-4 py-2 text-[10px] font-mono tracking-[0.3em] text-slate-400 mb-6 md:mb-10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ccff00] animate-pulse shadow-[0_0_10px_#ccff00]" />
            LABORATÓRIO DE PROJETOS AUTORAIS & IA
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-[7rem] font-bold tracking-tighter leading-[0.9] text-white uppercase mb-6 md:mb-8 break-words">
            Construímos{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-600 ">
              produtos digitais
            </span>{" "}
            que resolvem problemas reais.
          </h1>

          <p className="text-lg md:text-2xl text-slate-400 max-w-2xl font-light tracking-wide leading-relaxed mb-8 md:mb-12">
            Ferramentas utilitárias, sistemas com inteligência artificial e projetos autorais — 
            da ideia ao deploy.
            <strong className="text-white font-medium block mt-2">
              IA • Utilitários • Sistemas & Web
            </strong>
          </p>

          <div className="flex flex-col sm:flex-row items-start lg:items-center gap-4 md:gap-6 mb-8 md:mb-12 border-l-2 pl-4 border-slate-800">
            <motion.button
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                document.getElementById("projetos")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-[#ccff00] text-slate-950 px-6 py-4 md:px-10 md:py-6 text-sm md:text-base font-black uppercase tracking-[0.2em] hover:bg-[#b3ff00] transition-colors"
              style={{ borderRadius: "1px" }}
            >
              <span className="flex items-center gap-3">
                VER PROJETOS
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </motion.button>

            <motion.a
              href={SOCIAL_LINKS.whatsapp}
              onClick={() => trackCtaClick({ label: "Falar sobre um projeto", location: "home_hero", to: "external_whatsapp" })}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="border-2 border-white text-white px-6 py-4 md:px-10 md:py-6 text-sm md:text-base font-black uppercase tracking-[0.2em] hover:bg-white hover:text-slate-950 transition-all"
              style={{ borderRadius: "1px" }}
            >
              FALAR SOBRE UM PROJETO
              <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
            </motion.a>
          </div>

        </motion.div>
      </div>
    </section>
  );
};
