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
