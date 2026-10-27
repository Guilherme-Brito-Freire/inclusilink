import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_button.dart';
import 'package:inclusilink_mobile/features/data/mocks/notifications_mock.dart';
import 'package:inclusilink_mobile/features/data/models/notification_item_model.dart';

class NotificationsPage extends StatefulWidget {
  const NotificationsPage({super.key});

  @override
  State<NotificationsPage> createState() => _NotificationsPageState();
}

class _NotificationsPageState extends State<NotificationsPage>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  late final List<NotificationItemModel> _notifications =
      List<NotificationItemModel>.from(kMockNotifications);

  void _simulateNewNotification() {
    final newItem = NotificationItemModel(
      id: 'notif_${DateTime.now().millisecondsSinceEpoch}',
      title: 'Banco Horizonte avançou seu currículo!',
      message:
          'Você passou para a etapa de conversa com o gestor na vaga de Desenvolvedor(a) Front-End Júnior.',
      timeAgo: 'agora',
      category: 'Processo Seletivo',
      icon: Icons.celebration_rounded,
      isUnread: true,
    );

    setState(() {
      _notifications.insert(0, newItem);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Nova notificação simulada recebida!'),
        backgroundColor: AppColors.primary,
        duration: Duration(seconds: 2),
      ),
    );
  }

  void _markAllAsRead() {
    setState(() {
      for (int i = 0; i < _notifications.length; i++) {
        _notifications[i] = _notifications[i].copyWith(isUnread: false);
      }
    });
  }

  void _toggleRead(int index) {
    setState(() {
      final current = _notifications[index];
      _notifications[index] = current.copyWith(isUnread: !current.isUnread);
    });
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);

    final int unreadCount = _notifications.where((n) => n.isUnread).length;

    return Column(
      children: [
        // Barra superior com botões concisos para simular e gerenciar notificações
        Container(
          color: AppColors.white,
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Text(
                    'Suas Notificações',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: AppColors.black,
                    ),
                  ),
                  const SizedBox(width: 8),
                  if (unreadCount > 0)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.secondary,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        '$unreadCount novas',
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                          color: AppColors.white,
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: CustomButton(
                      text: 'Simular Notificação',
                      icon: Icons.notifications_active_outlined,
                      onPressed: _simulateNewNotification,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: CustomButton(
                      text: 'Ler todas',
                      icon: Icons.done_all_rounded,
                      isOutlined: true,
                      onPressed: _markAllAsRead,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        Divider(height: 1, color: AppColors.grey.withValues(alpha: 0.2)),

        // Lista de notificações
        Expanded(
          child: ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(
              parent: BouncingScrollPhysics(),
            ),
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 40),
            itemCount: _notifications.length,
            separatorBuilder: (_, _) => const SizedBox(height: 10),
            itemBuilder: (context, index) {
              final item = _notifications[index];
              return Container(
                decoration: BoxDecoration(
                  color: item.isUnread
                      ? AppColors.white
                      : AppColors.white.withValues(alpha: 0.8),
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(
                    color: item.isUnread
                        ? AppColors.secondary.withValues(alpha: 0.5)
                        : AppColors.primary.withValues(alpha: 0.1),
                    width: item.isUnread ? 1.3 : 1.0,
                  ),
                ),
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(6),
                    onTap: () => _toggleRead(index),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            width: 42,
                            height: 42,
                            decoration: BoxDecoration(
                              color: item.isUnread
                                  ? AppColors.secondary.withValues(alpha: 0.15)
                                  : AppColors.primary.withValues(alpha: 0.08),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Icon(
                              item.icon,
                              color: item.isUnread
                                  ? AppColors.secondary
                                  : AppColors.primary,
                              size: 22,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 6,
                                        vertical: 2,
                                      ),
                                      decoration: BoxDecoration(
                                        color: AppColors.primary
                                            .withValues(alpha: 0.08),
                                        borderRadius: BorderRadius.circular(4),
                                      ),
                                      child: Text(
                                        item.category,
                                        style: const TextStyle(
                                          fontSize: 10,
                                          fontWeight: FontWeight.bold,
                                          color: AppColors.primary,
                                        ),
                                      ),
                                    ),
                                    const Spacer(),
                                    Text(
                                      item.timeAgo,
                                      style: const TextStyle(
                                        fontSize: 11,
                                        color: AppColors.grey,
                                      ),
                                    ),
                                    if (item.isUnread) ...[
                                      const SizedBox(width: 6),
                                      Container(
                                        width: 8,
                                        height: 8,
                                        decoration: const BoxDecoration(
                                          color: AppColors.secondary,
                                          shape: BoxShape.circle,
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  item.title,
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: item.isUnread
                                        ? FontWeight.bold
                                        : FontWeight.w600,
                                    color: AppColors.black,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  item.message,
                                  style: const TextStyle(
                                    fontSize: 13,
                                    color: AppColors.black87,
                                    height: 1.35,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
