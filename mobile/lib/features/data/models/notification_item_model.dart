import 'package:flutter/material.dart';

class NotificationItemModel {
  final String id;
  final String title;
  final String message;
  final String timeAgo;
  final String category;
  final IconData icon;
  final bool isUnread;

  const NotificationItemModel({
    required this.id,
    required this.title,
    required this.message,
    required this.timeAgo,
    required this.category,
    required this.icon,
    this.isUnread = false,
  });

  factory NotificationItemModel.fromJson(Map<String, dynamic> json) {
    IconData resolveIcon(String? iconType) {
      switch (iconType?.toLowerCase()) {
        case 'celebration':
          return Icons.celebration_rounded;
        case 'work':
        case 'bag':
          return Icons.work_outline_rounded;
        case 'school':
          return Icons.school_outlined;
        case 'verified':
        case 'check':
          return Icons.verified_user_outlined;
        default:
          return Icons.notifications_none_rounded;
      }
    }

    String resolveTimeAgo(dynamic createdAt) {
      if (createdAt == null) return 'agora';
      try {
        final parsed = DateTime.parse(createdAt.toString());
        final diff = DateTime.now().difference(parsed);
        if (diff.inMinutes < 60) {
          return '${diff.inMinutes <= 0 ? 1 : diff.inMinutes}m atrás';
        } else if (diff.inHours < 24) {
          return '${diff.inHours}h atrás';
        } else {
          return '${diff.inDays}d atrás';
        }
      } catch (_) {
        return createdAt.toString();
      }
    }

    return NotificationItemModel(
      id: json['id']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      message: json['message']?.toString() ?? '',
      timeAgo: resolveTimeAgo(json['createdAt']),
      category: json['category']?.toString() ?? 'Geral',
      icon: resolveIcon(json['iconType']?.toString()),
      isUnread: json['isUnread'] == true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'message': message,
      'timeAgo': timeAgo,
      'category': category,
      'isUnread': isUnread,
    };
  }

  NotificationItemModel copyWith({
    bool? isUnread,
  }) {
    return NotificationItemModel(
      id: id,
      title: title,
      message: message,
      timeAgo: timeAgo,
      category: category,
      icon: icon,
      isUnread: isUnread ?? this.isUnread,
    );
  }
}

