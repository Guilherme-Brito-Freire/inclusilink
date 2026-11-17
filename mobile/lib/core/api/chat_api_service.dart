import 'api_client.dart';
import '../../features/data/models/chat_instance_model.dart';
import '../../features/data/models/chat_message_model.dart';
import '../../features/data/models/chat_room_model.dart';

class ChatApiService {
  /// Obtém ou inicializa uma instância de sessão de chat no backend
  static Future<ChatInstanceModel> initiateInstance({
    required int targetUserId,
    int? jobId,
  }) async {
    final payload = {
      'targetUserId': targetUserId,
      if (jobId != null) 'jobId': jobId,
    };

    try {
      final response = await ApiClient.post('/chats/instance', payload);
      if (response is Map<String, dynamic>) {
        return ChatInstanceModel.fromJson(response);
      }
    } catch (e) {
      // Fallback resiliente: se o backend ainda não tiver reiniciado com a nova rota /chats/instance
      if (targetUserId > 0) {
        try {
          final legacyChat = await ApiClient.post('/chats', {
            'recipientId': targetUserId,
          });
          if (legacyChat is Map<String, dynamic> && legacyChat['id'] != null) {
            final chatId = (legacyChat['id'] as num).toInt();
            final history = await getMessages(chatId);
            return ChatInstanceModel(
              chatId: chatId,
              status: 'ACTIVE',
              wsEndpoint: '/ws-chat',
              sessionTicket: 'ticket_fallback_$chatId',
              ticketExpiresInSeconds: 60,
              topicDestination: '/topic/chats/$chatId',
              userNotificationDestination: '/topic/users/messages',
              appSendDestination: '/app/chat/$chatId/send',
              interlocutor: InterlocutorModel(
                id: targetUserId,
                name: 'Destinatário',
                email: '',
                role: 'ROLE_CUSTOMER',
              ),
              recentMessages: history,
            );
          }
        } catch (_) {}
      }
      rethrow;
    }
    throw Exception('Falha ao instanciar sessão de chat.');
  }

  /// Lista todas as conversas do usuário logado
  static Future<List<ChatRoomModel>> getUserChats() async {
    final response = await ApiClient.get('/chats');
    if (response is List) {
      return response
          .map((item) => ChatRoomModel.fromJson(item as Map<String, dynamic>))
          .toList();
    }
    return [];
  }

  /// Busca histórico de mensagens de uma conversa com suporte a paginação
  static Future<List<ChatMessageModel>> getMessages(
    int chatId, {
    int page = 0,
    int size = 30,
    int? beforeId,
  }) async {
    final queryParams = <String>[
      'page=$page',
      'size=$size',
      if (beforeId != null && beforeId > 0) 'beforeId=$beforeId',
    ].join('&');

    final response = await ApiClient.get('/chats/$chatId/messages?$queryParams');
    if (response is List) {
      return response
          .map((item) => ChatMessageModel.fromJson(item as Map<String, dynamic>))
          .toList();
    }
    return [];
  }

  /// Envia mensagem via HTTP REST (usado também como fallback resiliente)
  static Future<ChatMessageModel?> sendMessageRest({
    required int chatId,
    required String content,
  }) async {
    final payload = {'content': content};
    final response = await ApiClient.post('/chats/$chatId/messages', payload);
    if (response is Map<String, dynamic>) {
      return ChatMessageModel.fromJson(response);
    }
    return null;
  }
}
