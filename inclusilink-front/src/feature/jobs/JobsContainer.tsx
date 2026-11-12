import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useJobs } from "../../hooks/useJobs";
import { JobCard } from "./JobCard";
import { JobCardSkeleton } from "../../components/feedback/JobCardSkeleton";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import { TuneIcon } from "../../components/ui/Icons";

export const JobsContainer: React.FC = () => {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const {
    jobs,
    loading,
    error,
    refetch,
    search,
    setSearch,
    workModel,
    setWorkModel,
    jobDistancesKm,
  } = useJobs({ initialSearch: urlSearch });

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null && q !== search) {
      setSearch(q);
    }
  }, [searchParams]);

  const filterTabs = [
    { label: "Todas as vagas", value: "" },
    { label: "100% Remoto", value: "Remoto" },
    { label: "Híbrido", value: "Híbrido" },
    { label: "Presencial", value: "Presencial" },
  ];

  return (
    <section className="space-y-6">
      {/* Barra de Filtros e Busca Rápida */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-line">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <TuneIcon className="w-4 h-4 text-brand-blue shrink-0 ml-1" />
          {filterTabs.map((tab) => {
            const isActive = workModel === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setWorkModel(tab.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "bg-brand-blue text-white shadow-xs"
                    : "bg-surface hover:bg-slate-100 text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="search"
            placeholder="Buscar por cargo, empresa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-64 px-3 py-1.5 text-xs rounded-lg border border-line bg-surface focus:bg-white focus:outline-brand-teal transition-all"
          />
          {loading && <InclusiSpinner size="sm" />}
        </div>
      </div>

      {/* Estado de Carregamento: Skeletons e Spinner */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-center p-6 bg-brand-sky/40 rounded-xl border border-brand-blue/10">
            <InclusiSpinner size="lg" label="Buscando vagas no InclusiLink..." showText />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
          </div>
        </div>
      )}

      {/* Estado de Erro com Fallback */}
      {!loading && error && (
        <div className="p-6 rounded-xl bg-red-50 border border-red-200 text-center space-y-3">
          <p className="text-sm font-semibold text-red-800">{error}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Lista de Vagas Carregada */}
      {!loading && !error && (
        <>
          <div className="flex items-center justify-between text-xs text-muted font-medium px-1">
            <span>
              Mostrando <strong>{jobs.length}</strong> oportunidade{jobs.length !== 1 ? "s" : ""}
            </span>
            <span>Distâncias calculadas via GPS</span>
          </div>

          {jobs.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-line">
              <p className="text-base font-bold text-ink">Nenhuma vaga encontrada</p>
              <p className="text-xs text-muted mt-1">Tente ajustar seus filtros ou termo de busca.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {jobs.map((j) => {
                const dist = jobDistancesKm[j.id];
                const distanceText =
                  dist !== undefined ? `${dist.toFixed(1).replace(".", ",")} km` : undefined;
                return <JobCard key={j.id} j={j} distanceText={distanceText} />;
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
};
