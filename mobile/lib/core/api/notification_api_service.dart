import 'dart:math';
import 'package:flutter/foundation.dart';
import 'api_client.dart';

class NotificationApiService {
  /// Notifier reativo para sincronizar o badge na barra de navegação e em qualquer tela
  static final ValueNotifier<int> unreadCountNotifier = ValueNotifier<int>(0);

  /// Lista todas as notificações do usuário
  static Future<List<dynamic>> getNotifications() async {
    final response = await ApiClient.get('/notifications');
    return response is List ? response : [];
  }

  /// Obtém a quantidade de notificações não lidas e atualiza o unreadCountNotifier
  static Future<int> getUnreadCount() async {
    try {
      final response = await ApiClient.get('/notifications/unread/count');
      if (response is Map && response['count'] != null) {
        final count = (response['count'] as num).toInt();
        unreadCountNotifier.value = count;
        return count;
      }
      return unreadCountNotifier.value;
    } catch (_) {
      return unreadCountNotifier.value;
    }
  }

  /// Marca uma notificação individual como lida
  static Future<void> markAsRead(int id) async {
    await ApiClient.patch('/notifications/$id/read');
    unreadCountNotifier.value = max(0, unreadCountNotifier.value - 1);
  }

  /// Marca todas as notificações como lidas
  static Future<void> markAllAsRead() async {
    await ApiClient.patch('/notifications/read-all');
    unreadCountNotifier.value = 0;
  }
}
