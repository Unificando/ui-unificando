import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export const useHeaderMenu = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  // Fecha o menu ao trocar de rota.
  // Ajuste de estado durante o render (padrão "storing info from previous
  // renders") para evitar setState dentro de effect e renders em cascata.
  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsMenuOpen(false);
      // devolve o foco ao botão que abriu o menu (o drawer fica inert ao fechar)
      document.querySelector<HTMLElement>('[aria-controls="mobile-nav"]')?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);
  const closeAll = () => setIsMenuOpen(false);

  return { isMenuOpen, toggleMenu, closeMenu, closeAll };
};