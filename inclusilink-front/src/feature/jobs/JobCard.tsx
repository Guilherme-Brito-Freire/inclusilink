import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AccessIcon,
  ArrowUpRight,
  BookmarkIcon,
  CheckCircle,
  MyLocationIcon,
  PinIcon,
} from "../../components/ui/Icons";
import { Tag } from "../../components/ui/Tag";
import { useAppState } from "../../hooks/useAppState";
import { useJobApplications } from "../../hooks/useJobApplications";
import type { JobItem } from "../../types";

export const JobCard = ({
  j,
  distanceText,
  isApplied: propIsApplied,
}: {
  j: JobItem;
  distanceText?: string;
  isApplied?: boolean;
}) => {
  const navigate = useNavigate();
  const { appliedJobIds: localAppliedIds } = useAppState();
  const { isApplied: isApiApplied, appliedJobIds: apiAppliedIds } = useJobApplications();

  const [isSaved, setIsSaved] = useState<boolean>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("inclusilink:saved-jobs") || "[]");
      return Array.isArray(saved) && saved.includes(j.id);
    } catch {
      return false;
    }
  });

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const saved: string[] = JSON.parse(localStorage.getItem("inclusilink:saved-jobs") || "[]");
      const next = isSaved ? saved.filter((id) => id !== j.id) : [...saved, j.id];
      localStorage.setItem("inclusilink:saved-jobs", JSON.stringify(next));
      setIsSaved(!isSaved);
    } catch {
      setIsSaved(!isSaved);
    }
  };

  const numericId = String(parseInt(j.id.replace(/\D/g, ""), 10));

  const hasApplied =
    propIsApplied !== undefined
      ? propIsApplied
      : isApiApplied(j.id) ||
        isApiApplied(numericId) ||
        localAppliedIds.includes(j.id) ||
        localAppliedIds.includes(numericId) ||
        apiAppliedIds.includes(j.id) ||
        apiAppliedIds.includes(numericId);

  return (
    <article
      onClick={() => navigate(`/vagas/${j.id}`)}
      className={`relative rounded-xl border bg-white p-5 flex flex-col gap-3 transition-all cursor-pointer ${
        hasApplied
          ? "border-emerald-300 shadow-xs hover:shadow-md hover:border-emerald-500/70"
          : "border-line hover:shadow-md hover:border-brand-blue/40"
      }`}
    >
      {/* Floating Displaced Badge no topo do card */}
      {hasApplied && (
        <div
          className="absolute -top-3.5 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-extrabold shadow-md shadow-emerald-900/20 border-2 border-white tracking-wide"
          title="Você já se candidatou a esta vaga"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <CheckCircle className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Candidatado</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-lg bg-brand-sky text-brand-blue text-sm font-bold flex items-center justify-center">
          {j.co}
        </span>
        <div className="leading-tight flex-1">
          <p className="text-sm font-semibold text-ink">{j.company}</p>
          <p className="text-xs text-muted">{j.time}</p>
        </div>
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={isSaved ? "Remover dos favoritos" : "Salvar vaga"}
          title={isSaved ? "Vaga favoritada (salva)" : "Salvar vaga nos favoritos"}
          className={`cursor-pointer transition-colors p-1.5 rounded-lg ${
            isSaved ? "text-brand-blue bg-brand-sky" : "text-muted hover:text-brand-blue hover:bg-surface"
          }`}
        >
          <BookmarkIcon className={isSaved ? "fill-brand-blue" : ""} />
        </button>
      </div>

      <h3 className="text-lg font-bold text-brand-navy">{j.title}</h3>

      <p className="flex items-center gap-1.5 text-sm text-muted">
        <PinIcon className="w-3.5 h-3.5 shrink-0" /> {j.place}
      </p>

      <div className="flex flex-wrap gap-1.5">
        <Tag green>Exclusiva para PcD</Tag>
        <Tag>{j.mode}</Tag>
        {distanceText && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-brand-mint text-brand-teal">
            <MyLocationIcon className="w-3 h-3" /> {distanceText}
          </span>
        )}
      </div>

      <p className="text-sm font-semibold text-ink">{j.salary}</p>

      <p className="flex items-center gap-1.5 text-xs text-emerald-700">
        <AccessIcon className="w-3.5 h-3.5 shrink-0" /> {j.note}
      </p>

      <span className="mt-auto pt-3 border-t border-line flex items-center justify-between text-sm font-semibold text-brand-blue">
        Conhecer a vaga e rota GPS <ArrowUpRight />
      </span>
    </article>
  );
};
