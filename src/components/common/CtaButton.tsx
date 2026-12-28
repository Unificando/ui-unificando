import React from "react";
import { SOCIAL_LINKS } from "../../constants/social";
import { trackCtaClick } from "../../utils/analytics";

interface CtaButtonProps {
  label?: string;
  size?: "md" | "lg";
  variant?: "lime" | "dark";
  className?: string;
  trackingLabel?: string;
  trackingLocation?: string;
}

export const CtaButton: React.FC<CtaButtonProps> = ({
  label = "Vamos construir algo?",
  size = "md",
  variant = "lime",
  className,
  trackingLabel,
  trackingLocation = "cta_button",
}) => {
  const sizeClasses =
    size === "lg" ? "px-12 py-6 text-base" : "px-10 py-5 text-sm md:text-base";

  const variantClasses =
    variant === "dark"
      ? "bg-slate-950 text-[#ccff00] border-2 border-slate-950 shadow-[6px_6px_0px_#000] hover:bg-slate-800"
      : "bg-[#ccff00] text-slate-950 hover:bg-white shadow-[6px_6px_0px_#fff]";

  return (
    <a
      href={SOCIAL_LINKS.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        trackCtaClick({
          label: trackingLabel ?? label,
          location: trackingLocation,
          to: "external_whatsapp",
        });
      }}
      className={`inline-block text-center font-black transition-all uppercase tracking-[0.2em] ${variantClasses} ${sizeClasses} ${
        className ?? ""
      }`}
    >
      {label}
      <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
    </a>
  );
};
