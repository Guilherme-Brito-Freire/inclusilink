import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/notification_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_button.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/core/widgets/skeletons/shimmer_skeletons.dart';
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

  List<NotificationItemModel> _notifications = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    try {
      final rawNotifs = await NotificationApiService.getNotifications();
      await NotificationApiService.getUnreadCount();

      if (!mounted) return;

      if (rawNotifs.isNotEmpty) {
        setState(() {
          _notifications = rawNotifs
              .map((item) => NotificationItemModel.fromJson(item as Map<String, dynamic>))
              .toList();
          _isLoading = false;
        });
      } else {
        setState(() {
          _notifications = [];
          _isLoading = false;
        });
      }
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _notifications = [];
        _isLoading = false;
      });
    }
  }

  Future<void> _markAllAsRead() async {
    setState(() {
      for (int i = 0; i < _notifications.length; i++) {
        _notifications[i] = _notifications[i].copyWith(isUnread: false);
      }
    });

    try {
      await NotificationApiService.markAllAsRead();
    } catch (_) {}
  }

  Future<void> _toggleRead(int index) async {
    final current = _notifications[index];
    final newStatus = !current.isUnread;

    setState(() {
      _notifications[index] = current.copyWith(isUnread: newStatus);
    });

    final intId = int.tryParse(current.id);
    if (intId != null && intId > 0 && !newStatus) {
      try {
        await NotificationApiService.markAsRead(intId);
      } catch (_) {}
    } else {
      NotificationApiService.unreadCountNotifier.value =
          _notifications.where((n) => n.isUnread).length;
    }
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
              SizedBox(
                width: double.infinity,
                child: CustomButton(
                  text: 'Marcar todas como lidas',
                  icon: Icons.done_all_rounded,
                  isOutlined: true,
                  onPressed: _notifications.isEmpty ? null : () {
                    _markAllAsRead();
                  },
                ),
              ),
            ],
          ),
        ),
        Divider(height: 1, color: AppColors.grey.withValues(alpha: 0.2)),

        // Lista de notificações
        Expanded(
          child: RefreshIndicator(
            color: AppColors.primary,
            onRefresh: _loadNotifications,
            child: _isLoading
                ? ListView(
                    physics: const AlwaysScrollableScrollPhysics(
                      parent: BouncingScrollPhysics(),
                    ),
                    padding: const EdgeInsets.fromLTRB(14, 12, 14, 40),
                    children: const [
                      Center(
                        child: Padding(
                          padding: EdgeInsets.symmetric(vertical: 8),
                          child: InclusiSpinner(size: InclusiSpinnerSize.md),
                        ),
                      ),
                      NotificationSkeleton(),
                      NotificationSkeleton(),
                      NotificationSkeleton(),
                      NotificationSkeleton(),
                    ],
                  )
                : _notifications.isEmpty
                    ? ListView(
                        physics: const AlwaysScrollableScrollPhysics(
                          parent: BouncingScrollPhysics(),
                        ),
                        padding: const EdgeInsets.fromLTRB(20, 60, 20, 40),
                        children: const [
                          Icon(Icons.notifications_off_outlined, size: 54, color: AppColors.grey),
                          SizedBox(height: 14),
                          Text(
                            'Nenhuma notificação por enquanto',
                            textAlign: TextAlign.center,
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.black),
                          ),
                          SizedBox(height: 6),
                          Text(
                            'Você será notificado sobre atualizações de processos seletivos e mensagens da comunidade.',
                            textAlign: TextAlign.center,
                            style: TextStyle(fontSize: 13, color: AppColors.grey),
                          ),
                        ],
                      )
                    : ListView.separated(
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
                                          ? AppColors.secondary
                                              .withValues(alpha: 0.15)
                                          : AppColors.primary
                                              .withValues(alpha: 0.08),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Icon(
                                      item.icon,
                                      color: item.isUnread
                                          ? AppColors.secondary
                                          : AppColors.grey,
                                      size: 22,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          children: [
                                            Container(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                horizontal: 6,
                                                vertical: 2,
                                              ),
                                              decoration: BoxDecoration(
                                                color: AppColors.primary
                                                    .withValues(alpha: 0.08),
                                                borderRadius:
                                                    BorderRadius.circular(3),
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
        ),
      ],
    );
  }
}
