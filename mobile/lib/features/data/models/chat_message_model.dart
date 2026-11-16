class ChatMessageModel {
  final int id;
  final int chatId;
  final int senderId;
  final String senderName;
  final String content;
  final DateTime sentAt;
  final bool isPending;

  ChatMessageModel({
    required this.id,
    required this.chatId,
    required this.senderId,
    required this.senderName,
    required this.content,
    required this.sentAt,
    this.isPending = false,
  });

  factory ChatMessageModel.fromJson(Map<String, dynamic> json) {
    return ChatMessageModel(
      id: json['id'] is num ? (json['id'] as num).toInt() : 0,
      chatId: json['chatId'] is num ? (json['chatId'] as num).toInt() : 0,
      senderId: json['senderId'] is num ? (json['senderId'] as num).toInt() : 0,
      senderName: json['senderName']?.toString() ?? 'Usuário',
      content: json['content']?.toString() ?? '',
      sentAt: json['sentAt'] != null
          ? DateTime.tryParse(json['sentAt'].toString()) ?? DateTime.now()
          : DateTime.now(),
      isPending: false,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'chatId': chatId,
    'senderId': senderId,
    'senderName': senderName,
    'content': content,
    'sentAt': sentAt.toIso8601String(),
  };

  ChatMessageModel copyWith({
    int? id,
    int? chatId,
    int? senderId,
    String? senderName,
    String? content,
    DateTime? sentAt,
    bool? isPending,
  }) {
    return ChatMessageModel(
      id: id ?? this.id,
      chatId: chatId ?? this.chatId,
      senderId: senderId ?? this.senderId,
      senderName: senderName ?? this.senderName,
      content: content ?? this.content,
      sentAt: sentAt ?? this.sentAt,
      isPending: isPending ?? this.isPending,
    );
  }

  String get formattedTime {
    final h = sentAt.hour.toString().padLeft(2, '0');
    final m = sentAt.minute.toString().padLeft(2, '0');
    return '$h:$m';
  }
}
