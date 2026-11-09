import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { AccessIcon, ArrowRight, HeartHand } from "../components/ui/Icons";
import { FeedContainer } from "../feature/feed/FeedContainer";
import { useNavigation } from "../hooks/useNavigation";

export const FeedPage = () => {
  const { go } = useNavigation();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader />
      <PageBanner
        crumbs={["Início", "Comunidade", "Feed"]}
        title="Comunidade InclusiLink"
        subtitle="Compartilhe conquistas, dicas de carreira, cursos acessíveis e oportunidades afirmativas."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8 grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Componente Auto-suficiente do Feed */}
        <FeedContainer />

        {/* Barra lateral da comunidade */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-white border border-line p-6">
            <div className="flex items-center gap-2.5 text-brand-blue font-bold text-sm">
              <AccessIcon className="w-5 h-5" />
              <span>Feed 100% Acessível</span>
            </div>
            <p className="mt-2 text-xs text-muted leading-relaxed">
              Todas as publicações contam com indicação de recursos de acessibilidade e suporte para leitores de
              tela.
            </p>
            <button
              type="button"
              onClick={() => go("explorar")}
              className="mt-4 w-full h-10 rounded-lg bg-brand-sky text-brand-blue text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-brand-blue hover:text-white transition-colors cursor-pointer"
            >
              Explorar vagas próximas via GPS <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-2xl bg-brand-mint p-6">
            <HeartHand className="w-6 h-6 text-brand-teal" />
            <p className="mt-3 text-base font-bold text-brand-teal">Conexões que abrem portas</p>
            <p className="mt-1.5 text-xs text-emerald-800 leading-relaxed">
              Interaja com publicações de empresas parceiras e profissionais com deficiência em todo o Brasil.
            </p>
          </div>
        </aside>
      </main>

      <SimpleFooter />
    </div>
  );
};

export default FeedPage;
