import type React from "react";

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  robots?: string;
  keywords?: string;
}