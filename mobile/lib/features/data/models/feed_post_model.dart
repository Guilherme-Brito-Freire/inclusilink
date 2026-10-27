import 'package:flutter/material.dart';

class PostCommentModel {
  final String authorName;
  final String authorRole;
  final String timeAgo;
  final String text;

  const PostCommentModel({
    required this.authorName,
    required this.authorRole,
    required this.timeAgo,
    required this.text,
  });
}

class FeedPostModel {
  final String id;
  final String authorName;
  final String authorRole;
  final String timeAgo;
  final String tag;
  final String title;
  final String content;
  final String fullDescription;
  final String location;
  final List<String> accessibilityFeatures;
  final List<String> highlights;
  final IconData bannerIcon;
  final String bannerHighlight;
  final int initialLikes;
  final bool isLiked;
  final List<PostCommentModel> comments;

  const FeedPostModel({
    required this.id,
    required this.authorName,
    required this.authorRole,
    required this.timeAgo,
    required this.tag,
    required this.title,
    required this.content,
    this.fullDescription = '',
    this.location = 'Brasil • Remoto',
    this.accessibilityFeatures = const [],
    this.highlights = const [],
    required this.bannerIcon,
    required this.bannerHighlight,
    required this.initialLikes,
    this.isLiked = false,
    this.comments = const [],
  });
}
