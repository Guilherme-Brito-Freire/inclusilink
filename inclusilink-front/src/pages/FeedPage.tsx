import { useState } from "react";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import { AccessIcon, ArrowRight, HeartHand, PlusIcon } from "../components/ui/Icons";
import { CreatePostModal } from "../feature/feed/CreatePostModal";
import { FullscreenBannerModal } from "../feature/feed/FullscreenBannerModal";
import { PostCard } from "../feature/feed/PostCard";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";
import type { FeedPost } from "../types";

export const FeedPage = () => {
  const { go } = useNavigation();
  const { posts, addPost, togglePostLike, addPostComment } = useAppState();
  const [createOpen, setCreateOpen] = useState(false);
  const [fullscreenPost, setFullscreenPost] = useState<FeedPost | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }} />
      <PageBanner
        crumbs={["Início", "Comunidade", "Feed"]}
        title="Comunidade InclusiLink"
        subtitle="Compartilhe conquistas, dicas de carreira, cursos acessíveis e oportunidades afirmativas."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8 grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Lista de Publicações */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-line p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-brand-navy">Tem uma novidade, dica ou vaga inclusiva?</h2>
              <p className="text-xs text-muted">
                Publique no feed e conecte-se com profissionais e empresas parceiras.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="h-11 px-5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" /> Nova Publicação
            </button>
          </div>

          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onToggleLike={() => togglePostLike(post.id)}
              onAddComment={(text) => addPostComment(post.id, text)}
              onOpenBanner={(p) => setFullscreenPost(p)}
            />
          ))}
        </div>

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
              Clique no banner de qualquer publicação para visualizá-lo em tela cheia ou abra a publicação para
              ver os detalhes completos.
            </p>
          </div>
        </aside>
      </main>

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={addPost}
      />

      <FullscreenBannerModal
        post={fullscreenPost}
        onClose={() => setFullscreenPost(null)}
      />

      <SimpleFooter />
    </div>
  );
};

export default FeedPage;
