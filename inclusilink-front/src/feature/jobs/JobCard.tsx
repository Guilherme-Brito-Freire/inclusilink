import { useNavigate } from "react-router-dom";
import {
  AccessIcon,
  ArrowUpRight,
  BookmarkIcon,
  MyLocationIcon,
  PinIcon,
} from "../../components/ui/Icons";
import { Tag } from "../../components/ui/Tag";
import type { JobItem } from "../../types";

export const JobCard = ({
  j,
  distanceText,
}: {
  j: JobItem;
  distanceText?: string;
}) => {
  const navigate = useNavigate();

  return (
    <article
      onClick={() => navigate(`/vagas/${j.id}`)}
      className="rounded-xl border border-line bg-white p-5 flex flex-col gap-3 hover:shadow-md hover:border-brand-blue/40 transition-all cursor-pointer"
    >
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
          onClick={(e) => e.stopPropagation()}
          aria-label="Salvar vaga"
          className="text-muted hover:text-brand-blue cursor-pointer"
        >
          <BookmarkIcon />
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
