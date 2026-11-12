import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AccessIcon,
  ArrowRight,
  ChatIcon,
  PinIcon,
  SendIcon,
  ShareIcon,
} from "../../components/ui/Icons";
import type { FeedPost } from "../../types";
import { AnimatedLikeButton } from "./AnimatedLikeButton";
import { PostBanner } from "./PostBanner";

export const PostCard = ({
  post,
  onToggleLike,
  onAddComment,
  onOpenBanner,
}: {
  post: FeedPost;
  onToggleLike: () => void;
  onAddComment: (text: string) => void;
  onOpenBanner?: (post: FeedPost) => void;
}) => {
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const initials = post.authorName
    .split(" ")
    .slice(0, 2)
    .map((part) => (part ? part[0].toUpperCase() : ""))
    .join("");

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(commentText);
    setCommentText("");
  };

  const handleShare = () => {
    const postUrl = `${window.location.origin}/comunidade/${post.id}`;
    navigator.clipboard?.writeText(postUrl);
    setSharedFeedback(true);
    window.setTimeout(() => setSharedFeedback(false), 2000);
  };

  return (
    <article className="rounded-2xl border border-line bg-white p-6 shadow-xs hover:shadow-md transition-shadow">
      {/* Cabeçalho do Autor */}
      <div className="flex items-start justify-between gap-3">
        <div
          onClick={() => {
            const authorId = post.authorId || 1;
            navigate(`/perfil/${authorId}`);
          }}
          className="flex items-center gap-3 cursor-pointer group"
          title={`Ver perfil de ${post.authorName}`}
        >
          <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal text-white font-bold text-sm flex items-center justify-center shrink-0 group-hover:ring-2 group-hover:ring-brand-blue transition-all">
            {initials}
          </span>
          <div>
            <h3 className="text-base font-bold text-brand-navy leading-tight group-hover:text-brand-blue group-hover:underline transition-colors">
              {post.authorName}
            </h3>
            <p className="text-xs text-muted mt-0.5">
              {post.authorRole} • {post.timeAgo}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-md bg-brand-mint text-brand-teal text-xs font-bold">
          {post.tag}
        </span>
      </div>

      {/* Localização */}
      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-brand-blue">
        <PinIcon className="w-3.5 h-3.5" /> {post.location}
      </p>

      {/* Título e resumo */}
      <button
        type="button"
        onClick={() => navigate(`/comunidade/${post.id}`)}
        className="mt-2 text-left block w-full group cursor-pointer"
      >
        <h4 className="text-lg font-extrabold text-ink group-hover:text-brand-blue transition-colors">
          {post.title}
        </h4>
        <p className="mt-2 text-sm text-muted leading-relaxed">{post.content}</p>
      </button>

      {/* Banner Visual (abre tela cheia ou detalhes) */}
      <div className="mt-4">
        <PostBanner
          iconType={post.bannerIcon}
          highlight={post.bannerHighlight}
          onClick={() => (onOpenBanner ? onOpenBanner(post) : navigate(`/comunidade/${post.id}`))}
        />
      </div>

      {/* Badges de Acessibilidade */}
      {post.accessibilityFeatures.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {post.accessibilityFeatures.map((feat) => (
            <span
              key={feat}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-brand-sky text-brand-blue"
            >
              <AccessIcon className="w-3.5 h-3.5" /> {feat}
            </span>
          ))}
        </div>
      )}

      {/* Barra de ações (Curtir, Comentários, Compartilhar, Ver Detalhes) */}
      <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <AnimatedLikeButton
            isLiked={post.isLiked}
            likeCount={post.initialLikes}
            onToggle={onToggleLike}
          />
          <button
            type="button"
            onClick={() => setShowComments((s) => !s)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand-blue cursor-pointer"
          >
            <ChatIcon className="w-4 h-4" />
            <span>{post.comments.length} comentários</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-blue cursor-pointer"
          >
            <ShareIcon className="w-4 h-4" />
            <span>{sharedFeedback ? "Link copiado!" : "Compartilhar"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/comunidade/${post.id}`)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:underline cursor-pointer"
        >
          Ver publicação completa <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Gaveta de Comentários Rápidos (igual ao CommentsBottomSheet do mobile) */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-line space-y-3">
          {post.comments.length === 0 ? (
            <p className="text-xs text-muted">Nenhum comentário ainda. Seja o primeiro a comentar!</p>
          ) : (
            post.comments.map((c) => (
              <div key={c.id} className="rounded-xl bg-surface p-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-brand-navy">{c.authorName}</span>
                  <span className="text-xs text-muted">{c.timeAgo}</span>
                </div>
                <p className="text-xs text-muted">{c.authorRole}</p>
                <p className="mt-1.5 text-ink">{c.text}</p>
              </div>
            ))
          )}

          <form onSubmit={handleSendComment} className="flex gap-2 pt-1">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Escreva um comentário..."
              className="flex-1 h-10 rounded-lg border border-line bg-white px-3.5 text-sm text-ink focus:border-brand-teal"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SendIcon className="w-4 h-4" /> Enviar
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
