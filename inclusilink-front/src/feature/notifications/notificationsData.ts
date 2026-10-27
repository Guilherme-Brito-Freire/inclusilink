import type { NotificationItem } from "../../types";

export const initialNotifications: NotificationItem[] = [
  {
    id: "notif_1",
    title: "Entrevista Agendada com Intérprete de Libras",
    message:
      "A InovaTech Soluções confirmou sua entrevista técnica para amanhã às 14h com suporte completo de acessibilidade.",
    timeAgo: "há 15 min",
    category: "Candidatura",
    iconType: "video",
    isUnread: true,
  },
  {
    id: "notif_2",
    title: "Nova vaga compatível a 1,2 km de você",
    message:
      'A vaga "Analista de Suporte e Acessibilidade" corresponde às suas preferências de inclusão.',
    timeAgo: "há 1h",
    category: "Vaga Próxima",
    iconType: "work",
    isUnread: true,
  },
  {
    id: "notif_3",
    title: "Mariana Costa comentou na sua publicação",
    message: '"Excelente iniciativa! Compartilhei com a equipe de design acessível."',
    timeAgo: "há 3h",
    category: "Comunidade",
    iconType: "comment",
    isUnread: false,
  },
  {
    id: "notif_4",
    title: "Seu perfil foi visualizado por 6 recrutadores",
    message: "Empresas parceiras do InclusiLink visitaram seu currículo acessível nesta semana.",
    timeAgo: "há 1d",
    category: "Perfil",
    iconType: "eye",
    isUnread: false,
  },
];
