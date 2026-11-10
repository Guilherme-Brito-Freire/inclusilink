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

  factory PostCommentModel.fromJson(Map<String, dynamic> json) {
    return PostCommentModel(
      authorName: json['authorName']?.toString() ?? 'Membro InclusiLink',
      authorRole: json['authorRole']?.toString() ?? 'Comunidade',
      timeAgo: 'recente',
      text: json['text']?.toString() ?? '',
    );
  }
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

  factory FeedPostModel.fromJson(Map<String, dynamic> json) {
    final rawComments = json['comments'];
    final List<PostCommentModel> comments = rawComments is List
        ? rawComments
            .map((c) => PostCommentModel.fromJson(c as Map<String, dynamic>))
            .toList()
        : [];

    final rawFeatures = json['accessibilityFeatures'];
    final List<String> accessibilityFeatures = rawFeatures is List
        ? rawFeatures.map((f) => f.toString()).toList()
        : ['Acessibilidade InclusiLink'];

    final rawHighlights = json['highlights'];
    final List<String> highlights = rawHighlights is List
        ? rawHighlights.map((h) => h.toString()).toList()
        : ['Compartilhado com a rede InclusiLink'];

    final tag = json['tag']?.toString() ?? 'Comunidade';
    IconData icon = Icons.lightbulb_outline_rounded;
    if (tag.toLowerCase().contains('vaga')) {
      icon = Icons.laptop_mac_rounded;
    } else if (tag.toLowerCase().contains('conquista')) {
      icon = Icons.emoji_events_outlined;
    } else if (tag.toLowerCase().contains('curso') ||
        tag.toLowerCase().contains('estudo')) {
      icon = Icons.school_outlined;
    }

    return FeedPostModel(
      id: json['id']?.toString() ?? '0',
      authorName: json['authorName']?.toString() ?? 'Comunidade InclusiLink',
      authorRole: json['location']?.toString() ?? 'Membro da Comunidade',
      timeAgo: 'Recente',
      tag: tag,
      title: json['name']?.toString() ??
          json['title']?.toString() ??
          'Publicação Inclusiva',
      content: json['description']?.toString() ??
          json['content']?.toString() ??
          '',
      fullDescription: json['content']?.toString() ??
          json['description']?.toString() ??
          '',
      location: json['location']?.toString() ?? 'Brasil • Remoto',
      accessibilityFeatures: accessibilityFeatures,
      highlights: highlights,
      bannerIcon: icon,
      bannerHighlight: json['bannerHighlight']?.toString() ??
          json['name']?.toString() ??
          'Destaque Inclusivo',
      initialLikes: (json['likes'] as num?)?.toInt() ?? 0,
      isLiked: false,
      comments: comments,
    );
  }

  FeedPostModel copyWith({
    String? id,
    String? authorName,
    String? authorRole,
    String? timeAgo,
    String? tag,
    String? title,
    String? content,
    String? fullDescription,
    String? location,
    List<String>? accessibilityFeatures,
    List<String>? highlights,
    IconData? bannerIcon,
    String? bannerHighlight,
    int? initialLikes,
    bool? isLiked,
    List<PostCommentModel>? comments,
  }) {
    return FeedPostModel(
      id: id ?? this.id,
      authorName: authorName ?? this.authorName,
      authorRole: authorRole ?? this.authorRole,
      timeAgo: timeAgo ?? this.timeAgo,
      tag: tag ?? this.tag,
      title: title ?? this.title,
      content: content ?? this.content,
      fullDescription: fullDescription ?? this.fullDescription,
      location: location ?? this.location,
      accessibilityFeatures:
          accessibilityFeatures ?? this.accessibilityFeatures,
      highlights: highlights ?? this.highlights,
      bannerIcon: bannerIcon ?? this.bannerIcon,
      bannerHighlight: bannerHighlight ?? this.bannerHighlight,
      initialLikes: initialLikes ?? this.initialLikes,
      isLiked: isLiked ?? this.isLiked,
      comments: comments ?? this.comments,
    );
  }
}
