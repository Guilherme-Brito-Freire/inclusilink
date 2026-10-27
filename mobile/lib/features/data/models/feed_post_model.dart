import 'package:flutter/material.dart';

class FeedPostModel {
  final String authorName;
  final String authorRole;
  final String timeAgo;
  final String tag;
  final String title;
  final String content;
  final IconData bannerIcon;
  final String bannerHighlight;
  final int initialLikes;
  final int initialComments;
  final bool isLiked;

  const FeedPostModel({
    required this.authorName,
    required this.authorRole,
    required this.timeAgo,
    required this.tag,
    required this.title,
    required this.content,
    required this.bannerIcon,
    required this.bannerHighlight,
    required this.initialLikes,
    required this.initialComments,
    this.isLiked = false,
  });
}
