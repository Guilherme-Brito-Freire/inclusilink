import { useState } from "react";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import {
  AccessIcon,
  ArrowRight,
  BellIcon,
  BriefcaseIcon,
  CameraIcon,
  CheckCircle,
  ChevronRight,
  DocumentIcon,
  HeartHand,
  LockIcon,
  LogoutIcon,
  PencilIcon,
  PinIcon,
  ShareIcon,
  ShieldIcon,
} from "../components/ui/Icons";
import { IMG_AVATAR } from "../config/images";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import type { Page } from "../types";

export const ProfilePage = ({ go: goProp }: { go?: (p: Page) => void }) => {
  const { go: navGo } = useNavigation();
  const { appliedJobIds, posts } = useAppState();
  const go = goProp ?? navGo;
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const careerItems = [
    {
      icon: <DocumentIcon className="w-5 h-5" />,
      title: "Meu Currículo & Laudo PCD",
      text: "PDF atualizado • Recursos assistivos configurados",
      onClick: () => go("explorar"),
    },
    {
      icon: <BriefcaseIcon className="w-5 h-5" />,
      title: "Minhas Candidaturas",
      text: "Acompanhe seus processos seletivos em andamento",
      onClick: () => go("explorar"),
    },
    {
      icon: <AccessIcon className="w-5 h-5" />,
      title: "Preferências de Acessibilidade",
      text: "Intérprete de Libras, piso tátil e trabalho híbrido",
      onClick: () => go("explorar"),
    },
  ];

  const accountItems = [
    {
      icon: <BellIcon className="w-5 h-5" />,
      title: "Configurações de Notificações",
      text: "Alertas de vagas próximas e mensagens",
      onClick: () => go("notificacoes"),
      destructive: false,
    },
    {
      icon: <ShieldIcon className="w-5 h-5" />,
      title: "Privacidade e Segurança",
      text: "Gerenciar senha e visibilidade do perfil",
      onClick: () => {},
      destructive: false,
    },
    {
      icon: <LogoutIcon className="w-5 h-5" />,
      title: "Sair da Conta",
      text: "Encerrar sessão no dispositivo atual",
      onClick: () => go("login"),
      destructive: true,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "GS", name: "Gabriel Silva", role: "Minha conta" }} />
      <PageBanner
        crumbs={["Início", "Minha conta", "Perfil"]}
        title="Perfil"
        subtitle="Seu espaço para cuidar da sua conta e dar o próximo passo na sua carreira."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8 grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Coluna esquerda (com foto centralizada acima do card e estatísticas de Seguidores, igual ao mobile) */}
        <aside className="space-y-5">
          <div className="pt-2">
            {/* Foto centralizada no topo, acima de tudo */}
            <div className="relative w-28 h-28 mx-auto -mb-12 z-10">
              <img
                src={IMG_AVATAR}
                alt="Foto de perfil"
                className="w-28 h-28 rounded-2xl border-4 border-white shadow-md object-cover bg-brand-sky"
              />
              <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-lg bg-brand-blue border-2 border-white text-white flex items-center justify-center shadow">
                <CameraIcon className="w-4 h-4" />
              </span>
            </div>

            <div className="rounded-2xl bg-white border border-line pt-16 pb-6 px-5 text-center shadow-xs">
              <h2 className="text-xl font-bold text-brand-navy">Gabriel Silva</h2>
              <p className="mt-1 text-xs font-bold text-brand-blue">
                Desenvolvedor Mobile & Web • Acessibilidade
              </p>
              <p className="mt-1.5 flex items-center justify-center gap-1 text-xs text-muted">
                <PinIcon className="w-3.5 h-3.5" /> São Paulo, SP • Disponível para vagas
              </p>

              {/* Estatísticas Rápidas (Candidaturas, Seguidores, Publicações) */}
              <div className="mt-5 grid grid-cols-3 rounded-xl bg-surface py-3 px-2 border border-line/60">
                <div>
                  <p className="text-lg font-extrabold text-brand-blue">{appliedJobIds.length + 3}</p>
                  <p className="text-[11px] font-semibold text-muted">Candidaturas</p>
                </div>
                <div className="border-x border-line">
                  <p className="text-lg font-extrabold text-brand-blue">38</p>
                  <p className="text-[11px] font-semibold text-muted">Seguidores</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-brand-blue">{posts.length + 8}</p>
                  <p className="text-[11px] font-semibold text-muted">Publicações</p>
                </div>
              </div>

              {/* Botões concisos lado a lado (Editar Perfil e Compartilhar) */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  className="h-10 px-3 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <PencilIcon className="w-3.5 h-3.5" /> Editar Perfil
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSharedFeedback(true);
                    window.setTimeout(() => setSharedFeedback(false), 2000);
                  }}
                  className="h-10 px-3 rounded-lg border border-brand-blue text-brand-blue hover:bg-brand-sky text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShareIcon className="w-3.5 h-3.5" />
                  <span>{sharedFeedback ? "Copiado!" : "Compartilhar"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-brand-mint p-5">
            <HeartHand className="w-6 h-6 text-brand-teal" />
            <p className="mt-3 text-base font-bold text-brand-teal">Conte com a gente.</p>
            <p className="mt-2 text-sm text-emerald-800">
              Precisa de apoio ou encontrou alguma barreira na plataforma?
            </p>
            <a href="#" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-teal">
              Fale com nossa equipe <ArrowRight />
            </a>
          </div>
        </aside>

        {/* Coluna direita */}
        <div className="space-y-5">
          {/* Carreira & Acessibilidade */}
          <section className="rounded-2xl bg-white border border-line p-7">
            <h2 className="text-xl font-bold text-brand-navy">Carreira & Acessibilidade</h2>
            <p className="mt-1 text-sm text-muted">
              Gerencie seu currículo, laudo PCD, candidaturas e recursos assistivos.
            </p>
            <ul className="mt-4 divide-y divide-line">
              {careerItems.map((s) => (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={s.onClick}
                    className="w-full py-4 flex items-center gap-4 text-left hover:bg-surface/60 rounded-lg px-2 transition-colors cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-lg bg-brand-mint text-brand-teal flex items-center justify-center shrink-0">
                      {s.icon}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-brand-navy">{s.title}</span>
                      <span className="block text-xs text-muted">{s.text}</span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Suas informações */}
          <section className="rounded-2xl bg-white border border-line p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-brand-navy">Suas informações</h2>
              <span className="flex items-center gap-1.5 text-xs text-brand-teal font-semibold">
                <CheckCircle className="w-4 h-4" /> E-mail verificado
              </span>
            </div>
            <dl className="mt-5 grid sm:grid-cols-2 gap-y-5 gap-x-10 text-sm">
              {[
                ["Nome completo", "Gabriel Silva"],
                ["E-mail", "gabriel.silva@email.com"],
                ["Telefone", "(11) 98765-4321"],
                ["Localização", "São Paulo, SP"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-center gap-1.5 text-xs text-muted">
              <LockIcon className="w-3.5 h-3.5" /> Seus dados são protegidos e tratados com respeito à sua
              privacidade.
            </p>
          </section>

          {/* Conta & Sistema */}
          <section className="rounded-2xl bg-white border border-line p-7">
            <h2 className="text-xl font-bold text-brand-navy">Conta & Sistema</h2>
            <p className="mt-1 text-sm text-muted">
              Suas preferências, alertas de notificações e segurança em um só lugar.
            </p>
            <ul className="mt-4 divide-y divide-line">
              {accountItems.map((s) => (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={s.onClick}
                    className="w-full py-4 flex items-center gap-4 text-left hover:bg-surface/60 rounded-lg px-2 transition-colors cursor-pointer"
                  >
                    <span
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        s.destructive
                          ? "bg-rose-100 text-rose-600"
                          : "bg-brand-sky text-brand-blue"
                      }`}
                    >
                      {s.icon}
                    </span>
                    <span className="flex-1">
                      <span
                        className={`block text-sm font-bold ${
                          s.destructive ? "text-rose-600" : "text-brand-navy"
                        }`}
                      >
                        {s.title}
                      </span>
                      <span className="block text-xs text-muted">{s.text}</span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-brand-sky p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-base font-bold text-brand-navy">Seu próximo capítulo começa aqui.</p>
              <p className="text-sm text-muted">
                Explore vagas com cálculo de distância via GPS e rota no mapa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => go("explorar")}
              className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-brand-navy hover:border-brand-blue cursor-pointer"
            >
              Explorar vagas próximas
            </button>
          </section>
        </div>
      </main>
      <SimpleFooter />
    </div>
  );
};

export default ProfilePage;
