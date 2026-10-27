import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import {
  AccessIcon,
  ArrowLeft,
  ArrowUpRight,
  BriefcaseIcon,
  CheckCircle,
  MyLocationIcon,
  PinIcon,
  RouteIcon,
  SendIcon,
  StarIcon,
} from "../components/ui/Icons";
import { RouteMap } from "../feature/jobs/RouteMap";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import {
  calculateDistanceKm,
  fetchOsrmRoute,
  formatDistance,
} from "../services/locationService";
import type { LatLng } from "../types";

export const JobDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { go } = useNavigation();
  const { jobList, userLocation, appliedJobIds, applyToJob } = useAppState();

  const job = jobList.find((j) => j.id === id) ?? jobList[0];
  const hasApplied = appliedJobIds.includes(job.id);

  const [routePoints, setRoutePoints] = useState<LatLng[]>([userLocation, job.coordinates]);
  const [distanceText, setDistanceText] = useState<string>(() =>
    formatDistance(calculateDistanceKm(userLocation, job.coordinates)),
  );
  const [loadingRoute, setLoadingRoute] = useState(true);

  useEffect(() => {
    let active = true;
    fetchOsrmRoute(userLocation, job.coordinates).then((res) => {
      if (!active) return;
      setRoutePoints(res.points);
      if (res.distanceKm !== null) {
        setDistanceText(formatDistance(res.distanceKm));
      } else {
        setDistanceText(formatDistance(calculateDistanceKm(userLocation, job.coordinates)));
      }
      setLoadingRoute(false);
    });
    return () => {
      active = false;
    };
  }, [userLocation, job.coordinates]);

  const openExternalGps = () => {
    const origin = `${userLocation.lat},${userLocation.lng}`;
    const destination = encodeURIComponent(job.address);
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }} />
      <PageBanner
        crumbs={["Início", "Explorar Vagas", job.title]}
        title={job.title}
        subtitle={`${job.company} • ${job.place} • ${job.time}`}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
        <button
          type="button"
          onClick={() => navigate("/explorar")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Explorar Vagas
        </button>

        <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
          {/* Coluna Esquerda: Detalhes da Vaga */}
          <div className="space-y-6">
            {/* Cabeçalho da Vaga */}
            <section className="rounded-2xl bg-white border border-line p-7">
              <div className="flex items-start gap-4">
                <span className="w-14 h-14 rounded-xl bg-brand-sky text-brand-blue font-extrabold text-lg flex items-center justify-center shrink-0">
                  {job.co}
                </span>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-brand-navy">{job.title}</h2>
                  <p className="text-sm text-muted mt-1">
                    {job.company} • Publicada {job.time.toLowerCase()}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-mint text-brand-teal text-xs font-bold">
                  <MyLocationIcon className="w-3.5 h-3.5" /> {distanceText}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-sky text-brand-blue text-xs font-bold">
                  <BriefcaseIcon className="w-3.5 h-3.5" /> {job.mode}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line text-ink text-xs font-bold">
                  {job.salary}
                </span>
              </div>

              <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                <PinIcon className="w-4 h-4 text-brand-blue shrink-0" />
                <span>{job.address}</span>
              </p>
            </section>

            {/* Sobre a Vaga, Acessibilidade, Requisitos e Benefícios */}
            <section className="rounded-2xl bg-white border border-line p-7 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-brand-navy">Sobre a Vaga</h3>
                <p className="mt-2.5 text-sm text-ink leading-relaxed whitespace-pre-line">
                  {job.fullDescription}
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand-navy">
                  Acessibilidade no Local de Trabalho
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.accessibilityBadges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-mint text-emerald-800 text-xs font-bold"
                    >
                      <AccessIcon className="w-4 h-4 text-brand-teal" /> {badge}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand-navy">Requisitos</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink">
                  {job.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5">
                      <CheckCircle className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand-navy">Benefícios</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink">
                  {job.benefits.map((ben) => (
                    <li key={ben} className="flex items-start gap-2.5">
                      <StarIcon className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Coluna Direita: GPS, Mapa Interativo e Candidatura */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <section className="rounded-2xl bg-white border border-line p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-brand-navy font-bold text-base">
                  <RouteIcon className="w-5 h-5 text-brand-blue" />
                  <span>Rota e GPS até o Trabalho</span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                {loadingRoute
                  ? "Calculando rota real pelas ruas (OSRM)..."
                  : `Distância calculada via GPS até ${job.address}`}
              </p>

              <div className="mt-4">
                <RouteMap
                  userLocation={userLocation}
                  workplaceLocation={job.coordinates}
                  routePoints={routePoints}
                  companyName={job.company}
                />
              </div>

              <button
                type="button"
                onClick={openExternalGps}
                className="mt-4 w-full h-11 rounded-lg border-2 border-brand-blue text-brand-blue hover:bg-brand-sky text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Abrir Rota no Google Maps / GPS <ArrowUpRight className="w-4 h-4" />
              </button>
            </section>

            {/* Card de Candidatura */}
            <section className="rounded-2xl bg-white border border-line p-6">
              <h3 className="text-base font-bold text-brand-navy">Pronto para se candidatar?</h3>
              <p className="mt-1 text-xs text-muted">
                Seu perfil acessível e suas preferências de inclusão serão enviados diretamente para{" "}
                <strong>{job.company}</strong>.
              </p>

              <button
                type="button"
                onClick={() => applyToJob(job.id)}
                className={`mt-4 w-full h-12 rounded-lg text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  hasApplied
                    ? "bg-brand-teal hover:bg-brand-teal-dark"
                    : "bg-brand-blue hover:bg-brand-navy"
                }`}
              >
                {hasApplied ? (
                  <>
                    <CheckCircle className="w-5 h-5" /> Candidatura Enviada!
                  </>
                ) : (
                  <>
                    <SendIcon className="w-4 h-4" /> Candidatar-se à Vaga
                  </>
                )}
              </button>
            </section>
          </aside>
        </div>
      </main>

      <SimpleFooter />
    </div>
  );
};

export default JobDetailsPage;
