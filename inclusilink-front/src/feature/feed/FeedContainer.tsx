import React, { useState } from "react";
import { useFeed } from "../../hooks/useFeed";
import { PostCard } from "./PostCard";
import { CreatePostModal } from "./CreatePostModal";
import { FullscreenBannerModal } from "./FullscreenBannerModal";
import { PostCardSkeleton } from "../../components/feedback/PostCardSkeleton";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import { PlusIcon } from "../../components/ui/Icons";
import type { FeedPost } from "../../types";

export const FeedContainer: React.FC = () => {
  const { posts, loading, error, refetch, toggleLike, addComment, addPost } = useFeed();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBannerPost, setSelectedBannerPost] = useState<FeedPost | null>(null);

  return (
    <section className="space-y-6">
      {/* Barra de Ação da Comunidade */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-line shadow-xs">
        <div>
          <h2 className="text-base font-bold text-brand-navy">Comunidade & Conexões</h2>
          <p className="text-xs text-muted">Compartilhe conquistas, dicas de acessibilidade e vagas</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-teal-dark text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Criar publicação</span>
        </button>
      </div>

      {/* Estado de Carregamento com Spinner e Skeletons */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-center p-6 bg-brand-mint/40 rounded-2xl border border-brand-teal/20">
            <InclusiSpinner size="lg" label="Carregando publicações da comunidade..." showText />
          </div>
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {/* Estado de Erro com Fallback */}
      {!loading && error && (
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-center space-y-3">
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

      {/* Lista de Postagens */}
      {!loading && !error && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-line">
              <p className="text-base font-bold text-ink">Nenhuma publicação encontrada</p>
              <p className="text-xs text-muted mt-1">Seja o primeiro a compartilhar uma conquista ou dica!</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onToggleLike={() => toggleLike(post.id)}
                onAddComment={(text) => addComment(post.id, text)}
                onOpenBanner={(p) => setSelectedBannerPost(p)}
              />
            ))
          )}
        </div>
      )}

      {/* Modais */}
      <CreatePostModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (data) => {
          await addPost(data);
          setModalOpen(false);
        }}
      />

      <FullscreenBannerModal
        post={selectedBannerPost}
        onClose={() => setSelectedBannerPost(null)}
      />
    </section>
  );
};
