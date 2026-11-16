import 'chat_message_model.dart';

class ChatInstanceModel {
  final int chatId;
  final String status;
  final String wsEndpoint;
  final String sessionTicket;
  final int ticketExpiresInSeconds;
  final String topicDestination;
  final String userNotificationDestination;
  final String appSendDestination;
  final InterlocutorModel interlocutor;
  final JobContextModel? jobContext;
  final List<ChatMessageModel> recentMessages;

  ChatInstanceModel({
    required this.chatId,
    required this.status,
    required this.wsEndpoint,
    required this.sessionTicket,
    required this.ticketExpiresInSeconds,
    required this.topicDestination,
    required this.userNotificationDestination,
    required this.appSendDestination,
    required this.interlocutor,
    this.jobContext,
    required this.recentMessages,
  });

  factory ChatInstanceModel.fromJson(Map<String, dynamic> json) {
    return ChatInstanceModel(
      chatId: json['chatId'] is num ? (json['chatId'] as num).toInt() : 0,
      status: json['status']?.toString() ?? 'ACTIVE',
      wsEndpoint: json['wsEndpoint']?.toString() ?? '/ws-chat',
      sessionTicket: json['sessionTicket']?.toString() ?? '',
      ticketExpiresInSeconds: json['ticketExpiresInSeconds'] is num
          ? (json['ticketExpiresInSeconds'] as num).toInt()
          : 60,
      topicDestination: json['topicDestination']?.toString() ?? '',
      userNotificationDestination: json['userNotificationDestination']?.toString() ?? '',
      appSendDestination: json['appSendDestination']?.toString() ?? '',
      interlocutor: InterlocutorModel.fromJson(
        json['interlocutor'] as Map<String, dynamic>? ?? {},
      ),
      jobContext: json['jobContext'] != null
          ? JobContextModel.fromJson(json['jobContext'] as Map<String, dynamic>)
          : null,
      recentMessages: (json['recentMessages'] as List<dynamic>? ?? [])
          .map((item) => ChatMessageModel.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }
}

class InterlocutorModel {
  final int id;
  final String name;
  final String email;
  final String role;
  final String? companyName;
  final String? avatarUrl;

  InterlocutorModel({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    this.companyName,
    this.avatarUrl,
  });

  factory InterlocutorModel.fromJson(Map<String, dynamic> json) {
    return InterlocutorModel(
      id: json['id'] is num ? (json['id'] as num).toInt() : 0,
      name: json['name']?.toString() ?? 'Recrutador(a)',
      email: json['email']?.toString() ?? '',
      role: json['role']?.toString() ?? 'ROLE_COMPANY',
      companyName: json['companyName']?.toString(),
      avatarUrl: json['avatarUrl']?.toString(),
    );
  }
}

class JobContextModel {
  final int id;
  final String title;
  final String? workModel;

  JobContextModel({
    required this.id,
    required this.title,
    this.workModel,
  });

  factory JobContextModel.fromJson(Map<String, dynamic> json) {
    return JobContextModel(
      id: json['id'] is num ? (json['id'] as num).toInt() : 0,
      title: json['title']?.toString() ?? 'Vaga',
      workModel: json['workModel']?.toString(),
    );
  }
}
