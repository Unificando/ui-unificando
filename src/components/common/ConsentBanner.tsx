import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../routes";
import { CONSENT_OPEN_EVENT, getConsent, setConsent, type Consent } from "../../utils/consent";

const btnCls =
  "min-h-[44px] px-5 text-xs font-black uppercase tracking-widest border-4 border-slate-950 shadow-[3px_3px_0px_#000] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950";

export const ConsentBanner: React.FC = () => {
  const [open, setOpen] = useState(() => getConsent() === null);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (value: Consent) => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <section
      aria-label="Preferências de cookies"
      className="fixed inset-x-0 bottom-0 z-[60] border-t-4 border-slate-950 bg-white p-4 md:p-5"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm font-medium leading-relaxed text-slate-900">
          Usamos o Google Analytics para medir audiência, e só depois do seu aceite. Veja a{" "}
          <Link to={ROUTES.PRIVACY} className="font-black underline underline-offset-2">
            Política de Privacidade
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <button type="button" onClick={() => choose("denied")} className={`${btnCls} bg-white text-slate-950`}>
            Recusar
          </button>
          <button type="button" onClick={() => choose("granted")} className={`${btnCls} bg-[#ccff00] text-slate-950`}>
            Aceitar
          </button>
        </div>
      </div>
    </section>
  );
};
