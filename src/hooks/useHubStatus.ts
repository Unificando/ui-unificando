import { useEffect, useState } from "react";
import type { ProjectCardData } from "../features/home/components/ProjectCard";
import { applyHubStatus, fetchHubStatus } from "../utils/hubStatus";
import { applyCases, fetchCases } from "../utils/cases";

// Uma busca por carga de página, compartilhada entre os usos do hook; falha limpa o cache para tentar de novo.
let shared: Promise<[Awaited<ReturnType<typeof fetchHubStatus>>, Awaited<ReturnType<typeof fetchCases>>]> | undefined;
const load = () =>
  (shared ??= Promise.all([fetchHubStatus(), fetchCases()]).catch((e) => {
    shared = undefined;
    throw e;
  }));

/** Cards com status e link para o case vindos do cortex; sem resposta (hub fora, dev local), mantém o que está no código. */
export function useHubStatus(cards: ProjectCardData[]): ProjectCardData[] {
  const [live, setLive] = useState(cards);
  useEffect(() => {
    let alive = true;
    load()
      .then(([status, cases]) => alive && setLive(applyCases(applyHubStatus(cards, status), cases)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [cards]);
  return live;
}
