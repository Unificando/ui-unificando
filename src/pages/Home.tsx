import React from "react";
import { SEO } from "../components/common/SEO";
import { PageTransition } from "../components/common/PageTransition";
import { ROUTES, SITE_URL } from "../routes";
import { useVitrine } from "../hooks/useVitrine";
import { HeroSection } from "../features/home/components/HeroSection";
import { ProjectsSection } from "../features/home/components/ProjectsSection";
import { DevToolsSection } from "../features/home/components/DevToolsSection";
import { RoadmapSection } from "../features/home/components/RoadmapSection";
import { CapabilitiesSection } from "../features/home/components/CapabilitiesSection";
import { SolutionsSection } from "../features/home/components/SolutionsSection";
import { JourneySection } from "../features/home/components/JourneySection";

export const Home: React.FC = () => {
  const { devtools, servers } = useVitrine();
  return (
    <PageTransition>
      <SEO
        title="Unificando | Laboratório de Projetos Autorais & IA"
        description="Laboratório de projetos autorais e P&D: ferramentas utilitárias, sistemas com inteligência artificial e produtos digitais — da ideia ao deploy."
        canonical={ROUTES.HOME}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              "name": "Unificando",
              "url": SITE_URL,
              "datePublished": "2024-01-01",
              "dateModified": __BUILD_DATE__,
            },
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              "name": "Unificando",
              "description": "Laboratório de Projetos Autorais & IA — ferramentas utilitárias, sistemas com inteligência artificial e produtos digitais.",
              "url": SITE_URL,
              "logo": `${SITE_URL}/LOGO_UNIFICANDO.svg`,
              "founder": {
                "@type": "Person",
                "name": "Renato Bezerra",
                "url": "https://renatobezerra.com.br",
                "jobTitle": "Engenheiro de Software",
              },

              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Recife",
                "addressRegion": "PE",
                "addressCountry": "BR",
              },
              "sameAs": ["https://instagram.com/unificando.digital"],
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+55 81 99555-7302",
                "contactType": "customer service",
                "areaServed": "BR",
                "availableLanguage": "Portuguese",
              },
            },
          ],
        }}
      />

      <HeroSection />
      <ProjectsSection />
      <DevToolsSection
        id="devtools"
        title={
          <>
            FERRAMENTAS <span className="bg-[#ccff00] px-2 inline-block border-2 border-slate-950 shadow-[4px_4px_0px_#000]">ABERTAS</span>
          </>
        }
        description="P&D publicado como open source — CLIs de engenharia de prompt, extensão para Chrome e um servidor MCP."
        className="py-24 md:py-32 bg-slate-100 border-b-2 border-slate-950"
        items={[...devtools, ...servers]}
      />
      <RoadmapSection />
      <CapabilitiesSection />
      <SolutionsSection />
      <JourneySection />
    </PageTransition>
  );
};
