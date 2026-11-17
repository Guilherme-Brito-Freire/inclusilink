export type Page =
  | "home"
  | "comunidade"
  | "post-detalhes"
  | "explorar"
  | "vaga-detalhes"
  | "notificacoes"
  | "login"
  | "cadastro"
  | "cadastro-empresa"
  | "perfil"
  | "vaga"
  | "empresa"
  | "empresas"
  | "empresa-detalhes"
  | "mensagens";

export type AccountRole = "candidato" | "empresa";

export type IconProps = {
  className?: string;
};

export interface NavUser {
  initials: string;
  name: string;
  role: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface JobItem {
  id: string;
  co: string;
  company: string;
  time: string;
  title: string;
  place: string;
  address: string;
  mode: string;
  salary: string;
  note: string;
  accessibilityBadges: string[];
  fullDescription: string;
  requirements: string[];
  benefits: string[];
  coordinates: LatLng;
}

export interface PostComment {
  id: string;
  authorId?: number;
  authorName: string;
  authorRole: string;
  timeAgo: string;
  text: string;
}

export type BannerIconType = "laptop" | "award" | "school" | "tips";

export interface FeedPost {
  id: string;
  authorId?: number;
  authorName: string;
  authorRole: string;
  timeAgo: string;
  tag: string;
  title: string;
  content: string;
  fullDescription: string;
  location: string;
  accessibilityFeatures: string[];
  highlights: string[];
  bannerIcon: BannerIconType;
  bannerHighlight: string;
  initialLikes: number;
  isLiked: boolean;
  comments: PostComment[];
}

export type NotificationIconType = "video" | "work" | "comment" | "eye" | "celebration";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  category: string;
  iconType: NotificationIconType;
  isUnread: boolean;
}
