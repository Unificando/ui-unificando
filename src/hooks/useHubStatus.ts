import { useEffect, useState } from "react";
import type { ProjectCardData } from "../features/home/components/ProjectCard";
import { applyHubStatus, fetchHubStatus } from "../utils/hubStatus";

/** Cards com o status vindo do cortex; sem resposta (hub fora, dev local), mantém o que está no código. */
export function useHubStatus(cards: ProjectCardData[]): ProjectCardData[] {
  const [live, setLive] = useState(cards);
  useEffect(() => {
    const ac = new AbortController();
    fetchHubStatus(ac.signal)
      .then((items) => setLive(applyHubStatus(cards, items)))
      .catch(() => {});
    return () => ac.abort();
  }, [cards]);
  return live;
}
