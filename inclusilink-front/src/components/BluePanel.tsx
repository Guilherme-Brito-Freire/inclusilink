import type { ReactNode } from "react";
import { IMG_TEAM } from "../config/images";
import { ShieldIcon } from "./ui/Icons";

export const BluePanel = ({
  eyebrow,
  title,
  text,
  badge,
}: {
  eyebrow: string;
  title: ReactNode;
  text: string;
  badge?: boolean;
}) => (
  <div className="rounded-3xl overflow-hidden bg-brand-blue shadow-sm">
    <div className="p-9 text-white">
      <p className="text-[11px] font-bold tracking-wide text-emerald-300 uppercase">{eyebrow}</p>
      <h2 className="mt-5 text-4xl font-bold leading-tight">{title}</h2>
      <p className="mt-5 text-sm text-white/90 max-w-sm">{text}</p>
    </div>
    {badge && (
      <div className="bg-white px-4 py-3 flex items-center gap-3">
        <span className="text-brand-blue">
          <ShieldIcon className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">Mais acesso. Mais possibilidades.</p>
          <p className="text-[11px] text-muted">Vagas inclusivas, respeito e autonomia.</p>
        </div>
      </div>
    )}
    <img
      src={IMG_TEAM}
      alt="Duas profissionais conversando em um escritório inclusivo, uma delas usa cadeira de rodas"
      className="w-full h-80 object-cover bg-brand-sky"
    />
  </div>
);
