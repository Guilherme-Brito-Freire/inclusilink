import { CloseIcon } from "../../components/ui/Icons";
import type { FeedPost } from "../../types";
import { PostBanner } from "./PostBanner";

export const FullscreenBannerModal = ({
  post,
  onClose,
}: {
  post: FeedPost | null;
  onClose: () => void;
}) => {
  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-navy/95 flex flex-col justify-between p-6 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
    >
      <div className="mx-auto w-full max-w-4xl flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-emerald-300 uppercase">{post.authorName}</p>
          <h2 className="text-lg font-bold">{post.title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar visualização em tela cheia"
          className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="mx-auto w-full max-w-3xl my-auto">
        <PostBanner
          iconType={post.bannerIcon}
          highlight={post.bannerHighlight}
          heightClass="h-80 sm:h-96"
        />
      </div>

      <p className="text-center text-xs text-white/70">
        Visualização ampliada • Clique no botão fechar no canto superior direito para voltar
      </p>
    </div>
  );
};
