import 'dart:async';
import 'package:flutter/material.dart';
import '../../../../core/api/auth_service.dart';
import '../../../../core/api/chat_api_service.dart';
import '../../../../core/services/websocket_chat_service.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/widgets/inclusi_spinner.dart';
import '../../data/models/chat_instance_model.dart';
import '../../data/models/chat_message_model.dart';
import '../widgets/chat_bubble_tile.dart';

class ChatConversationPage extends StatefulWidget {
  final int targetUserId;
  final String? targetUserName;
  final int? jobId;
  final ChatInstanceModel? initialInstance;
  final String? initialTopic;

  const ChatConversationPage({
    super.key,
    required this.targetUserId,
    this.targetUserName,
    this.jobId,
    this.initialInstance,
    this.initialTopic,
  });

  @override
  State<ChatConversationPage> createState() => _ChatConversationPageState();
}

class _ChatConversationPageState extends State<ChatConversationPage> {
  final TextEditingController _inputController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  ChatInstanceModel? _instance;
  WebSocketChatService? _wsService;
  StreamSubscription<ChatMessageModel>? _messageSub;

  List<ChatMessageModel> _messages = [];
  bool _isLoading = true;
  bool _isLoadingOlder = false;
  bool _hasMoreOlderMessages = true;
  int _page = 0;
  String? _errorMessage;
  int _currentUserId = 0;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    if (widget.initialTopic != null && widget.initialTopic!.isNotEmpty) {
      _inputController.text = widget.initialTopic!;
    }
    _loadUserAndInitChat();
  }

  @override
  void dispose() {
    _scrollController.removeListener(_onScroll);
    _messageSub?.cancel();
    _wsService?.dispose();
    _inputController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scrollController.hasClients &&
        _scrollController.position.pixels <= 100 &&
        !_isLoadingOlder &&
        _hasMoreOlderMessages &&
        !_isLoading &&
        _instance != null) {
      _loadOlderMessages();
    }
  }

  Future<void> _loadOlderMessages() async {
    if (_isLoadingOlder || !_hasMoreOlderMessages || _instance == null) return;

    setState(() => _isLoadingOlder = true);

    try {
      final oldestId = _messages.isNotEmpty
          ? _messages.firstWhere((m) => m.id > 0, orElse: () => _messages.first).id
          : null;

      final nextPage = _page + 1;
      final olderMessages = await ChatApiService.getMessages(
        _instance!.chatId,
        page: nextPage,
        size: 30,
        beforeId: (oldestId != null && oldestId > 0) ? oldestId : null,
      );

      if (!mounted) return;

      if (olderMessages.isEmpty) {
        setState(() {
          _hasMoreOlderMessages = false;
          _isLoadingOlder = false;
        });
        return;
      }

      // Evita duplicatas com IDs já presentes na lista
      final existingIds = _messages.map((m) => m.id).toSet();
      final filteredNew = olderMessages.where((m) => !existingIds.contains(m.id)).toList();

      if (filteredNew.isEmpty) {
        setState(() {
          _hasMoreOlderMessages = false;
          _isLoadingOlder = false;
        });
        return;
      }

      final prevOffset = _scrollController.hasClients ? _scrollController.offset : 0.0;
      final prevMaxExtent = _scrollController.hasClients ? _scrollController.position.maxScrollExtent : 0.0;

      setState(() {
        _page = nextPage;
        _messages.insertAll(0, filteredNew);
        if (olderMessages.length < 30) {
          _hasMoreOlderMessages = false;
        }
        _isLoadingOlder = false;
      });

      // Preserva o ponto de rolagem para que a visualização não pule
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (_scrollController.hasClients) {
          final newMaxExtent = _scrollController.position.maxScrollExtent;
          final diff = newMaxExtent - prevMaxExtent;
          if (diff > 0) {
            _scrollController.jumpTo(prevOffset + diff);
          }
        }
      });
    } catch (_) {
      if (mounted) {
        setState(() => _isLoadingOlder = false);
      }
    }
  }

  Future<void> _loadUserAndInitChat() async {
    try {
      final me = await AuthService.getMe();
      if (me != null && me['id'] != null) {
        _currentUserId = me['id'] is num ? (me['id'] as num).toInt() : 0;
      }

      ChatInstanceModel inst;
      if (widget.initialInstance != null) {
        inst = widget.initialInstance!;
      } else {
        inst = await ChatApiService.initiateInstance(
          targetUserId: widget.targetUserId,
          jobId: widget.jobId,
        );
      }

      if (!mounted) return;

      final recent = List<ChatMessageModel>.from(inst.recentMessages);
      setState(() {
        _instance = inst;
        _messages = recent;
        _hasMoreOlderMessages = recent.length >= 30;
        _page = 0;
        _isLoading = false;
      });

      _initWebSocket(inst);
      _scrollToBottom();
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isLoading = false;
        _errorMessage =
            'Não foi possível inicializar a conversa. Verifique sua conexão e login.';
      });
    }
  }

  void _initWebSocket(ChatInstanceModel inst) {
    _wsService = WebSocketChatService(instance: inst);
    _wsService!.connect();

    _messageSub = _wsService!.messageStream.listen((newMsg) {
      if (!mounted) return;
      setState(() {
        // Evita duplicatas se o ID já estiver presente
        final exists = _messages.any((m) => m.id > 0 && m.id == newMsg.id);
        if (!exists) {
          _messages.add(newMsg);
        }
      });
      _scrollToBottom();
    });
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent + 60,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _handleSend() async {
    final text = _inputController.text.trim();
    if (text.isEmpty || _instance == null) return;

    _inputController.clear();

    // Mensagem otimista na tela enquanto envia
    final optimisticMsg = ChatMessageModel(
      id: -DateTime.now().millisecondsSinceEpoch,
      chatId: _instance!.chatId,
      senderId: _currentUserId,
      senderName: 'Você',
      content: text,
      sentAt: DateTime.now(),
      isPending: true,
    );

    setState(() {
      _messages.add(optimisticMsg);
    });
    _scrollToBottom();

    try {
      await _wsService?.sendMessage(text);
    } catch (_) {
      // Se falhar, exibe aviso
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Falha ao enviar mensagem. Tente novamente.'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final interlocutorName =
        _instance?.interlocutor.name ?? widget.targetUserName ?? 'Conversa';
    final companyName = _instance?.interlocutor.companyName;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        elevation: 1,
        backgroundColor: AppColors.white,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppColors.brandNavy),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: Center(
                child: Text(
                  interlocutorName.isNotEmpty
                      ? interlocutorName.substring(0, 1).toUpperCase()
                      : 'C',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primary,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    interlocutorName,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.bold,
                      color: AppColors.black,
                    ),
                  ),
                  if (_wsService != null)
                    ValueListenableBuilder<String>(
                      valueListenable: _wsService!.connectionStatusNotifier,
                      builder: (context, status, _) {
                        final isOnline = status == 'Online';
                        return Row(
                          children: [
                            Container(
                              width: 7,
                              height: 7,
                              margin: const EdgeInsets.only(right: 5),
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                color: isOnline
                                    ? const Color(0xFF16A34A)
                                    : Colors.orange,
                              ),
                            ),
                            Text(
                              companyName != null ? '$companyName • $status' : status,
                              style: TextStyle(
                                fontSize: 11,
                                color: isOnline
                                    ? const Color(0xFF16A34A)
                                    : AppColors.grey,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        );
                      },
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Banner de contexto da vaga se presente
          if (_instance?.jobContext != null)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              color: AppColors.primary.withValues(alpha: 0.08),
              child: Row(
                children: [
                  const Icon(
                    Icons.work_outline_rounded,
                    size: 16,
                    color: AppColors.primary,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Vaga: ${_instance!.jobContext!.title}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppColors.brandNavy,
                      ),
                    ),
                  ),
                ],
              ),
            ),

          // Área das mensagens
          Expanded(
            child: _isLoading
                ? const Center(
                    child: InclusiSpinner(size: InclusiSpinnerSize.md),
                  )
                : _errorMessage != null
                    ? Center(
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(
                                Icons.error_outline_rounded,
                                size: 48,
                                color: Colors.red,
                              ),
                              const SizedBox(height: 12),
                              Text(
                                _errorMessage!,
                                textAlign: TextAlign.center,
                                style: const TextStyle(
                                  fontSize: 14,
                                  color: AppColors.black87,
                                ),
                              ),
                              const SizedBox(height: 16),
                              ElevatedButton(
                                onPressed: _loadUserAndInitChat,
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: AppColors.primary,
                                  foregroundColor: AppColors.white,
                                ),
                                child: const Text('Tentar novamente'),
                              ),
                            ],
                          ),
                        ),
                      )
                    : _messages.isEmpty
                        ? Center(
                            child: Padding(
                              padding: const EdgeInsets.all(32),
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(
                                    Icons.chat_bubble_outline_rounded,
                                    size: 56,
                                    color: AppColors.grey.withValues(alpha: 0.4),
                                  ),
                                  const SizedBox(height: 14),
                                  const Text(
                                    'Inicie a conversa!',
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.bold,
                                      color: AppColors.black,
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    'Envie uma mensagem para tirar dúvidas sobre o processo seletivo ou acessibilidade com $interlocutorName.',
                                    textAlign: TextAlign.center,
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      color: AppColors.grey,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          )
                        : ListView.builder(
                            controller: _scrollController,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            itemCount: _messages.length + 1,
                            itemBuilder: (context, index) {
                              if (index == 0) {
                                if (_isLoadingOlder) {
                                  return const Padding(
                                    padding: EdgeInsets.symmetric(vertical: 12),
                                    child: Center(
                                      child: Row(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          InclusiSpinner(size: InclusiSpinnerSize.sm),
                                          SizedBox(width: 8),
                                          Text(
                                            'Carregando mensagens anteriores...',
                                            style: TextStyle(fontSize: 12, color: AppColors.grey),
                                          ),
                                        ],
                                      ),
                                    ),
                                  );
                                }
                                if (_hasMoreOlderMessages) {
                                  return Padding(
                                    padding: const EdgeInsets.symmetric(vertical: 6),
                                    child: Center(
                                      child: TextButton.icon(
                                        onPressed: _loadOlderMessages,
                                        icon: const Icon(
                                          Icons.history_rounded,
                                          size: 16,
                                          color: AppColors.primary,
                                        ),
                                        label: const Text(
                                          'Carregar mensagens anteriores',
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: AppColors.primary,
                                            fontWeight: FontWeight.w600,
                                          ),
                                        ),
                                      ),
                                    ),
                                  );
                                }
                                return Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 8),
                                  child: Center(
                                    child: Text(
                                      'Início da conversa',
                                      style: TextStyle(
                                        fontSize: 11,
                                        color: AppColors.grey.withValues(alpha: 0.7),
                                        fontWeight: FontWeight.w500,
                                      ),
                                    ),
                                  ),
                                );
                              }

                              final msg = _messages[index - 1];
                              final isOutgoing = msg.senderId == _currentUserId ||
                                  msg.senderName == 'Você';
                              return ChatBubbleTile(
                                message: msg,
                                isOutgoing: isOutgoing,
                              );
                            },
                          ),
          ),

          // Barra inferior de envio
          Container(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
            decoration: BoxDecoration(
              color: AppColors.white,
              border: Border(
                top: BorderSide(
                  color: AppColors.grey.withValues(alpha: 0.18),
                ),
              ),
            ),
            child: SafeArea(
              top: false,
              child: Row(
                children: [
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14),
                      decoration: BoxDecoration(
                        color: AppColors.background,
                        borderRadius: BorderRadius.circular(24),
                        border: Border.all(
                          color: AppColors.primary.withValues(alpha: 0.15),
                        ),
                      ),
                      child: TextField(
                        controller: _inputController,
                        textInputAction: TextInputAction.send,
                        onSubmitted: (_) => _handleSend(),
                        maxLines: null,
                        decoration: const InputDecoration(
                          hintText: 'Digite sua mensagem acessível...',
                          hintStyle: TextStyle(
                            fontSize: 13.5,
                            color: AppColors.grey,
                          ),
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.symmetric(vertical: 10),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Semantics(
                    button: true,
                    label: 'Enviar mensagem',
                    child: Container(
                      decoration: const BoxDecoration(
                        color: AppColors.primary,
                        shape: BoxShape.circle,
                      ),
                      child: IconButton(
                        icon: const Icon(
                          Icons.send_rounded,
                          color: AppColors.white,
                          size: 20,
                        ),
                        onPressed: _handleSend,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
