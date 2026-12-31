import { useEffect, useState } from "react";
import { DEVTOOLS, OTHER_TOOLS } from "../constants/devtools";
import { PROJECTS } from "../constants/projects";
import { loadCases } from "../utils/cases";
import { toVitrine, type Vitrine } from "../utils/vitrine";

const FALLBACK: Vitrine = { projects: PROJECTS, devtools: DEVTOOLS, servers: OTHER_TOOLS };

/** Cards vindos dos cases do cortex; sem resposta (hub fora, dev local), valem os do código. */
export function useVitrine(): Vitrine {
  const [vitrine, setVitrine] = useState(FALLBACK);
  useEffect(() => {
    let alive = true;
    loadCases()
      .then((cases) => alive && cases.length && setVitrine(toVitrine(cases)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return vitrine;
}
