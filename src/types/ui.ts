import type React from "react";

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export type ProjectCardData = {
  title: string;
  status: string;
  statusColor: string;
  description: string;
  tags: string[];
  link?: string;
  ctaLabel?: string;
  hubSlug?: string; // slug do projeto no cortex: liga status, case e busca ao card
  caseSlug?: string; // preenchido quando o cortex tem case publicado do projeto
};

export interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  robots?: string;
}