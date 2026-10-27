import { useState } from "react";
import { HeartIcon } from "../../components/ui/Icons";

export const AnimatedLikeButton = ({
  isLiked,
  likeCount,
  onToggle,
}: {
  isLiked: boolean;
  likeCount: number;
  onToggle: () => void;
}) => {
  const [animating, setAnimating] = useState(false);

  const handleClick = () => {
    setAnimating(true);
    onToggle();
    window.setTimeout(() => setAnimating(false), 260);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isLiked ? "Descurtir publicação" : "Curtir publicação"}
      className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
        isLiked ? "text-rose-600" : "text-muted hover:text-brand-blue"
      }`}
    >
      <span
        className={`inline-flex transition-transform duration-200 ${
          animating ? "scale-125" : "scale-100"
        }`}
      >
        <HeartIcon className="w-5 h-5" filled={isLiked} />
      </span>
      <span>{likeCount}</span>
    </button>
  );
};
