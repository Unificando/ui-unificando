import React from "react";
import { ProjectCard } from "./ProjectCard";
import { NeedSearch } from "./NeedSearch";
import { useVitrine } from "../../../hooks/useVitrine";

export const ProjectsSection: React.FC = () => {
  const { projects, devtools, servers } = useVitrine();
  return (
    <section
      id="projetos"
      className="py-24 md:py-32 bg-white border-b-2 border-slate-950 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="mb-10">
          <span className="inline-block bg-slate-950 text-[#ccff00] font-black uppercase tracking-[0.2em] text-[10px] px-3 py-1 mb-6">
            PROJETOS EM DESTAQUE
          </span>
          <h2 className="text-4xl md:text-7xl font-black text-slate-950 uppercase tracking-tighter leading-[0.9] mb-6">
            O QUE{" "}
            <span className="bg-[#ccff00] px-2 inline-block border-2 border-slate-950 shadow-[4px_4px_0px_#000]">
              CONSTRUÍMOS
            </span>
          </h2>
          <p className="text-slate-700 font-medium max-w-xl leading-relaxed border-l-4 border-[#ccff00] pl-4">
            Produtos reais, no ar. Cada projeto é uma demonstração do que
            sabemos fazer.
          </p>
        </div>

        <NeedSearch cards={[...projects, ...devtools, ...servers]} />

        <div id="projetos-lista" className="grid md:grid-cols-2 gap-6 scroll-mt-24">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};
