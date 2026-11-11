import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MainHeader } from "../components/MainHeader";
import { PageBanner } from "../components/PageBanner";
import { SimpleFooter } from "../components/SimpleFooter";
import {
  AccessIcon,
  ArrowLeft,
  ChatIcon,
  CheckCircle,
  PinIcon,
  SendIcon,
  ShareIcon,
} from "../components/ui/Icons";
import { AnimatedLikeButton } from "../feature/feed/AnimatedLikeButton";
import { FullscreenBannerModal } from "../feature/feed/FullscreenBannerModal";
import { PostBanner } from "../feature/feed/PostBanner";
import { useAppState } from "../hooks/useAppState";
import { useNavigation } from "../hooks/useNavigation";

export const PostDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { go } = useNavigation();
  const { posts, togglePostLike, addPostComment } = useAppState();
  const [commentText, setCommentText] = useState("");
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const post = posts.find((p) => p.id === id) ?? posts[0];

  const initials = post.authorName
    .split(" ")
    .slice(0, 2)
    .map((part) => (part ? part[0].toUpperCase() : ""))
    .join("");

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addPostComment(post.id, commentText);
    setCommentText("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }} />
      <PageBanner
        crumbs={["Início", "Comunidade", post.title]}
        title={post.title}
        subtitle={`${post.authorName} • ${post.authorRole}`}
      />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => navigate("/comunidade")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para o Feed da Comunidade
        </button>

        {/* Card Principal */}
        <article className="rounded-2xl bg-white border border-line p-7 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div
              onClick={() => {
                const authorId = post.authorId || 1;
                window.location.href = `/perfil/${authorId}`;
              }}
              className="flex items-center gap-3.5 cursor-pointer group"
              title={`Ver perfil de ${post.authorName}`}
            >
              <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal text-white font-bold text-base flex items-center justify-center group-hover:ring-2 group-hover:ring-brand-blue transition-all">
                {initials}
              </span>
              <div>
                <h2 className="text-lg font-bold text-brand-navy group-hover:text-brand-blue group-hover:underline transition-colors">
                  {post.authorName}
                </h2>
                <p className="text-xs text-muted">
                  {post.authorRole} • {post.timeAgo}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-md bg-brand-mint text-brand-teal text-xs font-bold">
              {post.tag}
            </span>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-brand-blue">
            <PinIcon className="w-4 h-4" /> {post.location}
          </p>

          <div className="mt-4">
            <PostBanner
              iconType={post.bannerIcon}
              highlight={post.bannerHighlight}
              heightClass="h-56"
              onClick={() => setFullscreenOpen(true)}
            />
            <p className="mt-1.5 text-[11px] text-muted text-right">
              Clique no banner para abrir em tela cheia
            </p>
          </div>

          <div className="mt-6 space-y-4 text-sm text-ink leading-relaxed whitespace-pre-line">
            {post.fullDescription || post.content}
          </div>

          {post.accessibilityFeatures.length > 0 && (
            <div className="mt-7">
              <h3 className="text-sm font-bold text-brand-navy mb-3">
                Recursos de Acessibilidade & Inclusão
              </h3>
              <div className="flex flex-wrap gap-2">
                {post.accessibilityFeatures.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-brand-sky text-brand-blue"
                  >
                    <AccessIcon className="w-3.5 h-3.5" /> {feat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {post.highlights.length > 0 && (
            <div className="mt-7">
              <h3 className="text-sm font-bold text-brand-navy mb-3">Mais Detalhes</h3>
              <ul className="space-y-2.5 text-sm text-ink">
                {post.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-7 pt-4 border-t border-line flex items-center justify-between">
            <div className="flex items-center gap-6">
              <AnimatedLikeButton
                isLiked={post.isLiked}
                likeCount={post.initialLikes}
                onToggle={() => togglePostLike(post.id)}
              />
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-muted">
                <ChatIcon className="w-4 h-4" /> {post.comments.length} comentários
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSharedFeedback(true);
                window.setTimeout(() => setSharedFeedback(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline cursor-pointer"
            >
              <ShareIcon className="w-4 h-4" />
              <span>{sharedFeedback ? "Link copiado!" : "Compartilhar"}</span>
            </button>
          </div>
        </article>

        {/* Seção de Comentários */}
        <section className="rounded-2xl bg-white border border-line p-7">
          <h3 className="text-lg font-bold text-brand-navy">
            Comentários ({post.comments.length})
          </h3>

          <div className="mt-4 space-y-3">
            {post.comments.length === 0 ? (
              <p className="text-sm text-muted py-4 text-center">
                Nenhum comentário ainda. Seja o primeiro a comentar!
              </p>
            ) : (
              post.comments.map((c) => {
                const cInitials = c.authorName
                  .split(" ")
                  .slice(0, 2)
                  .map((part) => (part ? part[0].toUpperCase() : ""))
                  .join("");
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-line bg-surface p-4 flex items-start gap-3.5"
                  >
                    <span className="w-9 h-9 rounded-lg bg-brand-blue text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {cInitials}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-brand-navy">{c.authorName}</span>
                        <span className="text-xs text-muted">{c.timeAgo}</span>
                      </div>
                      <p className="text-xs text-muted">{c.authorRole}</p>
                      <p className="mt-1.5 text-sm text-ink">{c.text}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleCommentSubmit} className="mt-5 flex gap-3">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Escreva um comentário..."
              className="flex-1 h-11 rounded-lg border border-line bg-surface px-4 text-sm text-ink focus:border-brand-teal"
            />
            <button
              type="submit"
              className="h-11 px-5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <SendIcon className="w-4 h-4" /> Comentar
            </button>
          </form>
        </section>
      </main>

      <FullscreenBannerModal
        post={fullscreenOpen ? post : null}
        onClose={() => setFullscreenOpen(false)}
      />

      <SimpleFooter />
    </div>
  );
};

export default PostDetailsPage;
