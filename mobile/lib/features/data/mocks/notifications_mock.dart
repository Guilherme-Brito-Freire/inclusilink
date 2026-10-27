import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/features/data/models/notification_item_model.dart';

const List<NotificationItemModel> kMockNotifications = [
  NotificationItemModel(
    id: 'notif_1',
    title: 'Entrevista Agendada com Intérprete de Libras',
    message:
        'A InovaTech Soluções confirmou sua entrevista técnica para amanhã às 14h com suporte completo de acessibilidade.',
    timeAgo: 'há 15 min',
    category: 'Candidatura',
    icon: Icons.videocam_rounded,
    isUnread: true,
  ),
  NotificationItemModel(
    id: 'notif_2',
    title: 'Nova vaga compatível a 1,2 km de você',
    message:
        'A vaga "Analista de Suporte e Acessibilidade" corresponde às suas preferências de inclusão.',
    timeAgo: 'há 1h',
    category: 'Vaga Próxima',
    icon: Icons.work_outline_rounded,
    isUnread: true,
  ),
  NotificationItemModel(
    id: 'notif_3',
    title: 'Mariana Costa comentou na sua publicação',
    message:
        '"Excelente iniciativa! Compartilhei com a equipe de design acessível."',
    timeAgo: 'há 3h',
    category: 'Comunidade',
    icon: Icons.mode_comment_outlined,
    isUnread: false,
  ),
  NotificationItemModel(
    id: 'notif_4',
    title: 'Seu perfil foi visualizado por 6 recrutadores',
    message:
        'Empresas parceiras do InclusiLink visitaram seu currículo acessível nesta semana.',
    timeAgo: 'há 1d',
    category: 'Perfil',
    icon: Icons.visibility_outlined,
    isUnread: false,
  ),
];
