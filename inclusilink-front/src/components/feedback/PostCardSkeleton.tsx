import React from "react";

export const PostCardSkeleton: React.FC = () => {
  return (
    <article
      className="rounded-2xl border border-line bg-white p-6 shadow-xs animate-pulse"
      aria-hidden="true"
    >
      {/* Cabeçalho do post: Avatar e Autor */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-full bg-slate-200 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-4 w-36 bg-slate-200 rounded" />
          <div className="h-3 w-48 bg-slate-100 rounded" />
        </div>
        <div className="h-6 w-24 bg-blue-100/60 rounded-full" />
      </div>

      {/* Título do post */}
      <div className="h-5 w-4/5 bg-slate-200 rounded mb-3" />

      {/* Conteúdo textual */}
      <div className="space-y-2 mb-4">
        <div className="h-3.5 w-full bg-slate-100 rounded" />
        <div className="h-3.5 w-11/12 bg-slate-100 rounded" />
        <div className="h-3.5 w-2/3 bg-slate-100 rounded" />
      </div>

      {/* Banner / Destaque do post */}
      <div className="h-28 w-full rounded-xl bg-slate-100 mb-4" />

      {/* Barra de ações (Curtir, Comentar, Compartilhar) */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="flex items-center gap-4">
          <div className="h-8 w-20 bg-slate-100 rounded-lg" />
          <div className="h-8 w-24 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-8 w-10 bg-slate-100 rounded-lg" />
      </div>
    </article>
  );
};
