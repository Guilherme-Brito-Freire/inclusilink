import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo";
import { MainHeader } from "../components/MainHeader";
import { SimpleFooter } from "../components/SimpleFooter";
import {
  AccessIcon,
  ArrowRight,
  CheckCircle,
  HeartHand,
  PinIcon,
  SearchIcon,
  UsersIcon,
} from "../components/ui/Icons";
import { IMG_COMPANY, IMG_HERO } from "../config/images";
import { JobCard } from "../feature/jobs/JobCard";
import { filterMap, filters } from "../feature/jobs/jobsData";
import { useAppState } from "../hooks/useAppState";
import { useJobs } from "../hooks/useJobs";
import { useNavigation } from "../hooks/useNavigation";
import { formatDistance } from "../services/locationService";
import { inputBase } from "../styles/formStyles";
import type { Page } from "../types";

export const HomePage = ({ go: goProp }: { go?: (p: Page) => void }) => {
  const navigate = useNavigate();
  const { go: navGo } = useNavigation();
  const { jobs: apiJobs, jobDistancesKm: apiDistances } = useJobs();
  const { jobList: mockJobs, jobDistancesKm: mockDistances } = useAppState();
  const go = goProp ?? navGo;

  const [searchQuery, setSearchQuery] = useState("");
  const [placeQuery, setPlaceQuery] = useState("");
  const [filter, setFilter] = useState("Todas as vagas");

  const effectiveJobs = apiJobs.length > 0 ? apiJobs : mockJobs;
  const effectiveDistances = apiJobs.length > 0 ? apiDistances : mockDistances;

  const rule = filterMap[filter];
  const list = rule === null ? effectiveJobs : effectiveJobs.filter((j) => j.mode === rule);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = [searchQuery.trim(), placeQuery.trim()].filter(Boolean).join(" ");
    if (query) {
      navigate(`/explorar?search=${encodeURIComponent(query)}`);
    } else {
      go("explorar");
    }
  };

  const handleTagClick = (tag: string) => {
    navigate(`/explorar?search=${encodeURIComponent(tag)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <MainHeader go={go} />

      {/* Hero */}
      <section className="bg-brand-sky" id="como-funciona">
        <div className="mx-auto max-w-6xl px-6 pt-14 pb-10 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-brand-teal uppercase">
              <span className="w-6 h-0.5 bg-brand-teal" /> Carreiras sem barreiras
            </p>
            <h1 className="mt-5 text-5xl font-extrabold text-brand-navy leading-[1.1]">
              Seu talento merece
              <br />
              um mundo de
              <br />
              <span className="text-brand-blue">oportunidades.</span>
            </h1>
            <p className="mt-5 text-muted max-w-md">
              Conectamos pessoas com deficiência a empresas que valorizam a diversidade. Encontre seu próximo
              passo aqui.
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => go("explorar")}
                className="h-11 px-5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                Explorar Vagas com GPS <ArrowRight />
              </button>
              <button
                type="button"
                onClick={() => go("comunidade")}
                className="h-11 px-5 rounded-lg bg-white border border-line hover:border-brand-blue text-brand-navy text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                Acessar Feed da Comunidade
              </button>
            </div>
            <div className="mt-5 flex gap-6 text-xs text-ink">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-teal" /> Cadastro gratuito
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-teal" /> Empresas comprometidas
              </span>
            </div>
          </div>
          <div className="relative">
            <img
              src={IMG_HERO}
              alt="Pessoa com deficiência em reunião de trabalho com colega"
              className="w-full h-78 object-cover rounded-3xl bg-white"
            />
            <div className="absolute -bottom-4 right-4 bg-white rounded-xl shadow-md px-4 py-3 flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-brand-mint text-brand-teal flex items-center justify-center">
                <HeartHand />
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold text-ink">Inclusão de verdade.</p>
                <p className="text-[11px] text-muted">Do primeiro contato ao próximo capítulo.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Busca */}
        <div className="mx-auto max-w-6xl px-6 pb-10">
          <form className="bg-white rounded-2xl p-6 shadow-sm" onSubmit={handleSearchSubmit}>
            <p className="text-sm font-bold text-ink mb-3">Qual oportunidade combina com você?</p>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-[1.4]">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                  <SearchIcon />
                </span>
                <input
                  aria-label="Cargo, palavra-chave ou empresa"
                  placeholder="Cargo, palavra-chave ou empresa"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`${inputBase} pl-10`}
                />
              </div>
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                  <PinIcon />
                </span>
                <input
                  aria-label="Cidade, estado ou remoto"
                  placeholder="Cidade, estado ou remoto"
                  value={placeQuery}
                  onChange={(e) => setPlaceQuery(e.target.value)}
                  className={`${inputBase} pl-10`}
                />
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Buscar vagas <ArrowRight />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>Em alta:</span>
              {["Administrativo", "Tecnologia", "Atendimento", "Trabalho remoto"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTagClick(t)}
                  className="px-3 py-1 rounded-full border border-line bg-brand-sky/60 text-brand-blue font-medium hover:bg-brand-sky cursor-pointer"
                >
                  {t}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* Faixa de valores */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-sm">
          <p className="text-xs text-muted leading-tight">
            Diferentes talentos.
            <br />
            Um compromisso em comum.
          </p>
          {[
            [<UsersIcon key="1" className="w-5 h-5" />, "Mais diversidade"],
            [<AccessIcon key="2" className="w-5 h-5" />, "Mais acessibilidade"],
            [<HeartHand key="3" className="w-5 h-5" />, "Mais pertencimento"],
          ].map(([icon, label]) => (
            <span key={label as string} className="flex items-center gap-2 font-semibold text-brand-blue">
              {icon} {label}
            </span>
          ))}
        </div>
      </section>

      {/* Vagas */}
      <section id="vagas" className="bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">
                Encontre seu próximo passo
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-brand-navy">Oportunidades para o seu talento.</h2>
              <p className="mt-2 text-sm text-muted">
                Clique em qualquer vaga para ver a distância via GPS, rota no mapa e recursos de acessibilidade.
              </p>
            </div>
            <button
              type="button"
              onClick={() => go("explorar")}
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline cursor-pointer"
            >
              Ver todas as vagas <ArrowRight />
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtro de vagas">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-9 px-4 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  filter === f
                    ? "bg-brand-blue border-brand-blue text-white"
                    : "bg-white border-line text-ink hover:border-brand-blue"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((j) => {
              const distKm = effectiveDistances[j.id];
              const distText = distKm !== undefined ? formatDistance(distKm) : undefined;
              return <JobCard key={j.id} j={j} distanceText={distText} />;
            })}
          </div>
          {list.length === 0 && (
            <p className="mt-6 text-sm text-muted">Nenhuma vaga encontrada neste filtro por enquanto.</p>
          )}

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => go("explorar")}
              className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-brand-navy flex items-center gap-2 hover:border-brand-blue cursor-pointer"
            >
              Explorar todas as oportunidades com GPS <ArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* Para empresas */}
      <section id="empresas" className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">Simples, do seu jeito</p>
              <h2 className="mt-2 text-3xl font-extrabold text-brand-navy">Uma conexão pode mudar tudo.</h2>
            </div>
            <p className="text-sm text-muted max-w-xs">
              Da descoberta à candidatura, você tem autonomia para construir sua jornada.
            </p>
          </div>

          <div className="mt-8 rounded-3xl overflow-hidden bg-brand-navy grid md:grid-cols-2">
            <div className="p-10 text-white flex flex-col justify-center">
              <p className="text-[11px] font-bold tracking-wide text-emerald-300 uppercase">
                Para empresas que fazem a diferença
              </p>
              <h3 className="mt-4 text-3xl font-bold leading-tight">
                Mais diversidade na sua equipe.
                <br />
                Mais possibilidades no seu negócio.
              </h3>
              <p className="mt-4 text-sm text-white/85">
                Conecte sua empresa a profissionais com deficiência e transforme seu compromisso com a inclusão em
                oportunidades reais.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => go("cadastro-empresa")}
                  className="h-11 px-5 rounded-lg bg-white text-brand-navy text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  Quero divulgar uma vaga <ArrowRight />
                </button>
                <button
                  type="button"
                  onClick={() => go("comunidade")}
                  className="text-sm font-semibold text-white hover:underline cursor-pointer"
                >
                  Conheça a comunidade
                </button>
              </div>
            </div>
            <img
              src={IMG_COMPANY}
              alt="Equipe diversa reunida em um escritório"
              className="w-full h-full min-h-64 object-cover bg-brand-blue/40"
            />
          </div>
        </div>
      </section>

      {/* Faixa de feedback */}
      <section className="bg-brand-mint">
        <div className="mx-auto max-w-6xl px-6 py-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AccessIcon className="w-6 h-6 text-emerald-700" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-emerald-800">A inclusão também está na experiência.</p>
              <p className="text-xs text-emerald-700">
                Precisou de algum recurso ou encontrou uma barreira? Queremos ouvir você.
              </p>
            </div>
          </div>
          <a
            href="mailto:contato@inclusilink.com.br"
            className="flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline cursor-pointer"
          >
            Fale com nossa equipe <ArrowRight />
          </a>
        </div>
      </section>

      {/* Footer completo */}
      <footer className="bg-white border-t border-line">
         <div className="mx-auto max-w-6xl px-6 py-16 grid gap-y-10 gap-x-12 md:gap-x-16 lg:gap-x-24 md:grid-cols-4">
          <div>
            <Logo onClick={() => go("home")} />
            <p className="mt-4 text-xs text-muted max-w-[16rem]">
              Um encontro entre o seu potencial e um mercado de trabalho com mais inclusão.
            </p>
          </div>
          {[
            ["Para candidatos", ["Encontrar vagas", "Criar meu perfil", "Acessar minha conta"]],
            ["Para empresas", ["Divulgar uma vaga", "Recrutamento inclusivo", "Cadastrar empresa"]],
            ["InclusiLink", ["Sobre nós", "Central de ajuda", "Fale com a gente"]],
          ].map(([title, items]) => (
            <div key={title as string}>
              <p className="text-sm font-bold text-brand-navy mb-3">{title as string}</p>
              <ul className="space-y-2 text-xs text-muted">
                {(items as string[]).map((i) => {
                  const getAction = () => {
                    switch (i) {
                      case "Encontrar vagas":
                        return () => go("explorar");
                      case "Criar meu perfil":
                        return () => go("cadastro");
                      case "Acessar minha conta":
                        return () => go("login");
                      case "Divulgar uma vaga":
                        return () => go("vaga");
                      case "Recrutamento inclusivo":
                      case "Cadastrar empresa":
                        return () => go("cadastro-empresa");
                      case "Sobre nós":
                        return () => go("comunidade");
                      default:
                        return () => {
                          window.location.href = "mailto:suporte@inclusilink.com.br";
                        };
                    }
                  };

                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={getAction()}
                        className="hover:text-brand-blue cursor-pointer text-left"
                      >
                        {i}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <SimpleFooter long />
      </footer>
    </div>
  );
};

export default HomePage;
