import { useState } from "react";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { CloseIcon, MyLocationIcon, SearchIcon, TuneIcon } from "../components/ui/Icons";
import { JobCard } from "../feature/jobs/JobCard";
import { kExploreFilters } from "../feature/jobs/jobsData";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import { formatDistance } from "../services/locationService";
import { inputBase } from "../styles/formStyles";

const DISTANCE_RADII = ["Até 3 km", "Até 5 km", "Até 10 km", "Qualquer distância"];

export const ExploreJobsPage = () => {
  const { go } = useNavigation();
  const { jobList, jobDistancesKm } = useAppState();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState(kExploreFilters[0]);
  const [selectedRadius, setSelectedRadius] = useState("Qualquer distância");
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const filteredJobs = jobList
    .filter((job) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesText =
          job.title.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.address.toLowerCase().includes(q) ||
          job.place.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      if (selectedFilter === "Híbrido" && job.mode !== "Híbrido") return false;
      if (selectedFilter === "Presencial" && job.mode !== "Presencial") return false;
      if (selectedFilter === "Remoto" && job.mode !== "Remoto") return false;
      if (
        selectedFilter === "Libras" &&
        !job.accessibilityBadges.some((b) => b.toLowerCase().includes("libras"))
      ) {
        return false;
      }
      if (
        selectedFilter === "Cadeirante" &&
        !job.accessibilityBadges.some(
          (b) =>
            b.toLowerCase().includes("rampa") ||
            b.toLowerCase().includes("elevador") ||
            b.toLowerCase().includes("degraus") ||
            b.toLowerCase().includes("banheiro"),
        )
      ) {
        return false;
      }

      const dist = jobDistancesKm[job.id] ?? 0;
      if (selectedFilter === "Até 5 km" && dist > 5) return false;
      if (selectedRadius === "Até 3 km" && dist > 3) return false;
      if (selectedRadius === "Até 5 km" && dist > 5) return false;
      if (selectedRadius === "Até 10 km" && dist > 10) return false;

      return true;
    })
    .sort((a, b) => {
      if (selectedFilter === "Mais próximas") {
        return (jobDistancesKm[a.id] ?? 999) - (jobDistancesKm[b.id] ?? 999);
      }
      return 0;
    });

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }} />
      <PageBanner
        crumbs={["Início", "Explorar Vagas", "Busca com GPS"]}
        title="Explorar Oportunidades Próximas"
        subtitle="Distâncias calculadas via GPS até o endereço de cada empresa e filtros de acessibilidade."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
        {/* Barra de busca + Botão de Filtros */}
        <div className="rounded-2xl bg-white border border-line p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-blue">
                <SearchIcon className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar cargo, empresa ou endereço..."
                className={`${inputBase} pl-10`}
              />
            </div>
            <button
              type="button"
              onClick={() => setFilterModalOpen(true)}
              className="h-11 px-5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <TuneIcon className="w-4 h-4" /> Filtros ({selectedRadius})
            </button>
          </div>

          {/* Chips rápidos horizontais (iguais ao ExplorePage do mobile) */}
          <div className="mt-4 flex flex-wrap gap-2">
            {kExploreFilters.map((filter) => {
              const active = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? "bg-brand-teal border-brand-teal text-white"
                      : "bg-surface border-line text-ink hover:border-brand-blue"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status do GPS */}
        <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-muted">
          <MyLocationIcon className="w-4 h-4 text-brand-blue" />
          <span>
            {filteredJobs.length} vagas encontradas • Distâncias calculadas via GPS ({selectedRadius})
          </span>
        </div>

        {/* Grid de Vagas */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => {
            const distKm = jobDistancesKm[job.id];
            const distText = distKm !== undefined ? formatDistance(distKm) : "Calculando...";
            return <JobCard key={job.id} j={job} distanceText={distText} />;
          })}
        </div>

        {filteredJobs.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white border border-line p-8 text-center">
            <p className="text-base font-bold text-brand-navy">Nenhuma vaga encontrada neste filtro</p>
            <p className="mt-1 text-xs text-muted">
              Experimente ampliar o raio de distância para "Qualquer distância" ou limpar a busca.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedFilter(kExploreFilters[0]);
                setSelectedRadius("Qualquer distância");
                setSearchQuery("");
              }}
              className="mt-4 h-10 px-5 rounded-lg bg-brand-blue text-white text-xs font-bold cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </main>

      {/* Modal de Raio de Distância (igual ao FilterMenuSheet do mobile) */}
      {filterModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2 text-brand-navy font-bold">
                <TuneIcon className="w-5 h-5 text-brand-blue" />
                <span>Filtrar Vagas e Distância</span>
              </div>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-4 text-xs font-bold text-ink">Raio de distância do seu endereço</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DISTANCE_RADII.map((radius) => {
                const active = selectedRadius === radius;
                return (
                  <button
                    key={radius}
                    type="button"
                    onClick={() => setSelectedRadius(radius)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                      active
                        ? "bg-brand-mint border-brand-teal text-brand-teal"
                        : "bg-surface border-line text-ink hover:border-brand-blue"
                    }`}
                  >
                    {radius}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFilterModalOpen(false)}
              className="mt-6 w-full h-11 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-bold cursor-pointer"
            >
              Aplicar Filtros
            </button>
          </div>
        </div>
      )}

      <SimpleFooter />
    </div>
  );
};

export default ExploreJobsPage;
