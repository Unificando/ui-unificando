import { useEffect, useState } from "react";
import type { ProjectCardData } from "../features/home/components/ProjectCard";
import { applyHubStatus, fetchHubStatus } from "../utils/hubStatus";
import { applyCases, fetchCases } from "../utils/cases";

/** Cards com status e link para o case vindos do cortex; sem resposta (hub fora, dev local), mantém o que está no código. */
export function useHubStatus(cards: ProjectCardData[]): ProjectCardData[] {
  const [live, setLive] = useState(cards);
  useEffect(() => {
    const ac = new AbortController();
    fetchHubStatus(ac.signal)
      .then((items) => setLive(applyHubStatus(cards, items)))
      .catch(() => {});
    fetchCases(ac.signal)
      .then((items) => setLive((prev) => applyCases(prev, items)))
      .catch(() => {});
    return () => ac.abort();
  }, [cards]);
  return live;
}
