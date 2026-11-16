import 'chat_message_model.dart';

class ChatRoomModel {
  final int id;
  final int user1Id;
  final String user1Name;
  final String user1Email;
  final int user2Id;
  final String user2Name;
  final String user2Email;
  final String status;
  final DateTime createdAt;
  final int totalMessages;
  final ChatMessageModel? lastMessage;

  ChatRoomModel({
    required this.id,
    required this.user1Id,
    required this.user1Name,
    required this.user1Email,
    required this.user2Id,
    required this.user2Name,
    required this.user2Email,
    required this.status,
    required this.createdAt,
    required this.totalMessages,
    this.lastMessage,
  });

  factory ChatRoomModel.fromJson(Map<String, dynamic> json) {
    return ChatRoomModel(
      id: json['id'] is num ? (json['id'] as num).toInt() : 0,
      user1Id: json['user1Id'] is num ? (json['user1Id'] as num).toInt() : 0,
      user1Name: json['user1Name']?.toString() ?? '',
      user1Email: json['user1Email']?.toString() ?? '',
      user2Id: json['user2Id'] is num ? (json['user2Id'] as num).toInt() : 0,
      user2Name: json['user2Name']?.toString() ?? '',
      user2Email: json['user2Email']?.toString() ?? '',
      status: json['status']?.toString() ?? 'ACTIVE',
      createdAt: json['createdAt'] != null
          ? DateTime.tryParse(json['createdAt'].toString()) ?? DateTime.now()
          : DateTime.now(),
      totalMessages: json['totalMessages'] is num
          ? (json['totalMessages'] as num).toInt()
          : 0,
      lastMessage: json['lastMessage'] != null
          ? ChatMessageModel.fromJson(json['lastMessage'] as Map<String, dynamic>)
          : null,
    );
  }

  String getOtherUserName(int currentUserId) {
    return currentUserId == user1Id ? user2Name : user1Name;
  }

  int getOtherUserId(int currentUserId) {
    return currentUserId == user1Id ? user2Id : user1Id;
  }
}
