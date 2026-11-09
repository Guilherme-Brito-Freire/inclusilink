import React from "react";

export const JobCardSkeleton: React.FC = () => {
  return (
    <div
      className="rounded-xl border border-line bg-white p-5 flex flex-col gap-3 animate-pulse"
      aria-hidden="true"
    >
      <div className="flex items-center gap-3">
        {/* Logo / Sigla da empresa */}
        <div className="w-10 h-10 rounded-lg bg-slate-200" />
        <div className="space-y-1.5 flex-1">
          {/* Nome da empresa */}
          <div className="h-4 w-32 bg-slate-200 rounded" />
          {/* Tempo relativo */}
          <div className="h-3 w-16 bg-slate-100 rounded" />
        </div>
        {/* Ícone de bookmark */}
        <div className="w-5 h-5 bg-slate-200 rounded" />
      </div>

      {/* Título da vaga */}
      <div className="h-6 w-3/4 bg-slate-200 rounded mt-1" />

      {/* Localização */}
      <div className="h-4 w-1/2 bg-slate-100 rounded" />

      {/* Tags de acessibilidade e modalidade */}
      <div className="flex flex-wrap gap-1.5 mt-1">
        <div className="h-6 w-28 bg-emerald-100/60 rounded-full" />
        <div className="h-6 w-20 bg-slate-100 rounded-full" />
        <div className="h-6 w-24 bg-blue-100/60 rounded-full" />
      </div>

      {/* Linha divisória */}
      <div className="h-px bg-slate-100 my-1" />

      {/* Rodapé do card: salário e botão */}
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 bg-slate-200 rounded" />
        <div className="h-4 w-20 bg-slate-200 rounded" />
      </div>
    </div>
  );
};
