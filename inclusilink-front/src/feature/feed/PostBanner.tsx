import { AwardIcon, LaptopIcon, SchoolIcon, SparklesIcon } from "../../components/ui/Icons";
import type { BannerIconType } from "../../types";

export const BannerIcon = ({ type, className = "w-10 h-10" }: { type: BannerIconType; className?: string }) => {
  switch (type) {
    case "laptop":
      return <LaptopIcon className={className} />;
    case "award":
      return <AwardIcon className={className} />;
    case "school":
      return <SchoolIcon className={className} />;
    default:
      return <SparklesIcon className={className} />;
  }
};

export const PostBanner = ({
  iconType,
  highlight,
  heightClass = "h-44",
  onClick,
}: {
  iconType: BannerIconType;
  highlight: string;
  heightClass?: string;
  onClick?: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full ${heightClass} rounded-xl bg-gradient-to-br from-brand-blue via-brand-navy to-brand-teal p-6 flex flex-col items-center justify-center text-center transition-transform hover:scale-[1.01] cursor-pointer`}
  >
    <span className="p-3.5 rounded-xl bg-white/15 text-emerald-300 mb-3">
      <BannerIcon type={iconType} className="w-9 h-9" />
    </span>
    <span className="text-white font-bold text-base sm:text-lg tracking-wide max-w-lg">
      {highlight}
    </span>
  </button>
);
