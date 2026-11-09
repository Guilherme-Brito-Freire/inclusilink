import React from "react";

export const NotificationSkeleton: React.FC = () => {
  return (
    <div
      className="rounded-xl border border-line bg-white p-4 flex items-start gap-4 animate-pulse"
      aria-hidden="true"
    >
      {/* Ícone de categoria */}
      <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />

      {/* Conteúdo da notificação */}
      <div className="flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-4 w-44 bg-slate-200 rounded" />
          <div className="h-3 w-16 bg-slate-100 rounded" />
        </div>
        <div className="h-3.5 w-full bg-slate-100 rounded" />
        <div className="h-3.5 w-3/4 bg-slate-100 rounded" />
        <div className="h-5 w-20 bg-slate-100 rounded-full mt-2" />
      </div>
    </div>
  );
};
