import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../data/models/chat_message_model.dart';

class ChatBubbleTile extends StatelessWidget {
  final ChatMessageModel message;
  final bool isOutgoing;

  const ChatBubbleTile({
    super.key,
    required this.message,
    required this.isOutgoing,
  });

  @override
  Widget build(BuildContext context) {
    final senderLabel = isOutgoing ? 'Você' : message.senderName;
    final semanticAnnouncement =
        'Mensagem de $senderLabel, enviada às ${message.formattedTime}: ${message.content}';

    return Semantics(
      label: semanticAnnouncement,
      container: true,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 12),
        child: Row(
          mainAxisAlignment:
              isOutgoing ? MainAxisAlignment.end : MainAxisAlignment.start,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            if (!isOutgoing) ...[
              Container(
                width: 32,
                height: 32,
                margin: const EdgeInsets.only(right: 8, bottom: 2),
                decoration: BoxDecoration(
                  color: AppColors.primary.withValues(alpha: 0.1),
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: Text(
                    message.senderName.isNotEmpty
                        ? message.senderName.substring(0, 1).toUpperCase()
                        : '?',
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                ),
              ),
            ],
            ConstrainedBox(
              constraints: BoxConstraints(
                maxWidth: MediaQuery.of(context).size.width * 0.74,
              ),
              child: Container(
                padding: const EdgeInsets.fromLTRB(14, 10, 14, 8),
                decoration: BoxDecoration(
                  color: isOutgoing ? AppColors.brandNavy : AppColors.white,
                  borderRadius: BorderRadius.only(
                    topLeft: const Radius.circular(14),
                    topRight: const Radius.circular(14),
                    bottomLeft: Radius.circular(isOutgoing ? 14 : 2),
                    bottomRight: Radius.circular(isOutgoing ? 2 : 14),
                  ),
                  border: isOutgoing
                      ? null
                      : Border.all(color: AppColors.grey.withValues(alpha: 0.2)),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.black.withValues(alpha: 0.04),
                      blurRadius: 4,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: isOutgoing
                      ? CrossAxisAlignment.end
                      : CrossAxisAlignment.start,
                  children: [
                    if (!isOutgoing) ...[
                      Text(
                        message.senderName,
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                          color: AppColors.secondary,
                        ),
                      ),
                      const SizedBox(height: 2),
                    ],
                    Text(
                      message.content,
                      style: TextStyle(
                        fontSize: 14.5,
                        height: 1.35,
                        color: isOutgoing ? AppColors.white : AppColors.black87,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          message.formattedTime,
                          style: TextStyle(
                            fontSize: 10,
                            color: isOutgoing
                                ? AppColors.white.withValues(alpha: 0.75)
                                : AppColors.grey,
                          ),
                        ),
                        if (isOutgoing) ...[
                          const SizedBox(width: 4),
                          Icon(
                            message.isPending
                                ? Icons.access_time_rounded
                                : Icons.done_all_rounded,
                            size: 13,
                            color: isOutgoing
                                ? AppColors.white.withValues(alpha: 0.85)
                                : AppColors.secondary,
                          ),
                        ],
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
