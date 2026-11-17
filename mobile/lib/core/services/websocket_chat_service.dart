import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:stomp_dart_client/stomp_dart_client.dart';
import '../api/api_client.dart';
import '../api/api_config.dart';
import '../api/chat_api_service.dart';
import '../../features/data/models/chat_instance_model.dart';
import '../../features/data/models/chat_message_model.dart';

/// Serviço gerenciador de conexão STOMP sobre WebSockets para chat em tempo real
class WebSocketChatService {
  final ChatInstanceModel instance;

  StompClient? _stompClient;
  final StreamController<ChatMessageModel> _messageController =
      StreamController<ChatMessageModel>.broadcast();
  final ValueNotifier<bool> isConnectedNotifier = ValueNotifier<bool>(false);
  final ValueNotifier<String> connectionStatusNotifier =
      ValueNotifier<String>('Conectando...');

  Stream<ChatMessageModel> get messageStream => _messageController.stream;

  WebSocketChatService({required this.instance});

  /// Inicializa e ativa a conexão STOMP WebSocket
  Future<void> connect() async {
    connectionStatusNotifier.value = 'Conectando ao chat...';

    final token = await ApiClient.getToken();

    // Converte a base URL HTTP em WebSocket (ws:// ou wss://)
    final httpBase = ApiConfig.baseUrl;
    final wsBase = httpBase.startsWith('https://')
        ? httpBase.replaceFirst('https://', 'wss://')
        : httpBase.replaceFirst('http://', 'ws://');

    final wsUrl = '$wsBase${instance.wsEndpoint}?ticket=${Uri.encodeComponent(instance.sessionTicket)}';

    _stompClient = StompClient(
      config: StompConfig(
        url: wsUrl,
        onConnect: _onConnect,
        onWebSocketError: (dynamic error) {
          debugPrint('WebSocket Chat Error: $error');
          isConnectedNotifier.value = false;
          connectionStatusNotifier.value = 'Reconectando...';
        },
        onStompError: (StompFrame frame) {
          debugPrint('STOMP Error: ${frame.body}');
          isConnectedNotifier.value = false;
          connectionStatusNotifier.value = 'Erro na conexão';
        },
        onDisconnect: (StompFrame frame) {
          debugPrint('STOMP Disconnected');
          isConnectedNotifier.value = false;
          connectionStatusNotifier.value = 'Desconectado';
        },
        stompConnectHeaders: {
          'X-Session-Ticket': instance.sessionTicket,
          if (token != null) 'Authorization': 'Bearer $token',
        },
        webSocketConnectHeaders: {
          if (token != null) 'Authorization': 'Bearer $token',
        },
        reconnectDelay: const Duration(seconds: 4),
      ),
    );

    _stompClient?.activate();
  }

  void _onConnect(StompFrame frame) {
    debugPrint('STOMP Conectado com sucesso ao chat ${instance.chatId}!');
    isConnectedNotifier.value = true;
    connectionStatusNotifier.value = 'Online';

    // Assina o tópico exclusivo da conversa (ex: /topic/chats/14)
    _stompClient?.subscribe(
      destination: instance.topicDestination,
      callback: (StompFrame frame) {
        if (frame.body != null && frame.body!.isNotEmpty) {
          try {
            final data = jsonDecode(frame.body!) as Map<String, dynamic>;
            final message = ChatMessageModel.fromJson(data);
            _messageController.add(message);
          } catch (e) {
            debugPrint('Erro ao decodificar mensagem recebida via WebSocket: $e');
          }
        }
      },
    );

    // Se houver canal pessoal de notificações de novas mensagens, assina também
    if (instance.userNotificationDestination.isNotEmpty) {
      _stompClient?.subscribe(
        destination: instance.userNotificationDestination,
        callback: (StompFrame frame) {
          // Permite processar alertas ou badges globais
        },
      );
    }
  }

  /// Envia mensagem instantaneamente via STOMP ou via fallback REST
  Future<void> sendMessage(String text) async {
    final clean = text.trim();
    if (clean.isEmpty) return;

    if (_stompClient != null && _stompClient!.connected) {
      final payload = jsonEncode({'content': clean});
      _stompClient!.send(
        destination: instance.appSendDestination,
        body: payload,
      );
    } else {
      // Fallback HTTP caso o WebSocket esteja oscilando
      try {
        final sent = await ChatApiService.sendMessageRest(
          chatId: instance.chatId,
          content: clean,
        );
        if (sent != null) {
          _messageController.add(sent);
        }
      } catch (err) {
        debugPrint('Erro no fallback REST de envio de mensagem: $err');
        rethrow;
      }
    }
  }

  /// Encerra a conexão e libera os recursos
  void dispose() {
    _stompClient?.deactivate();
    _messageController.close();
    isConnectedNotifier.dispose();
    connectionStatusNotifier.dispose();
  }
}
