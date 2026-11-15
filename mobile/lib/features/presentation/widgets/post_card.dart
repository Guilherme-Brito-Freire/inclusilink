import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:inclusilink_mobile/core/api/feed_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/animated_like_button.dart';
import 'package:inclusilink_mobile/features/data/models/feed_post_model.dart';
import 'package:inclusilink_mobile/features/presentation/pages/fullscreen_image_page.dart';
import 'package:inclusilink_mobile/features/presentation/pages/post_details_page.dart';
import 'package:inclusilink_mobile/features/presentation/widgets/comments_bottom_sheet.dart';

class PostCard extends StatefulWidget {
  final FeedPostModel post;

  const PostCard({super.key, required this.post});

  @override
  State<PostCard> createState() => _PostCardState();
}

class _PostCardState extends State<PostCard> {
  late List<PostCommentModel> _comments;

  @override
  void initState() {
    super.initState();
    _comments = List<PostCommentModel>.from(widget.post.comments);
  }

  void _openComments() {
    CommentsBottomSheet.show(
      context: context,
      post: widget.post,
      comments: _comments,
      onCommentAdded: (newComment) {
        setState(() {
          _comments.add(newComment);
        });
      },
    );
  }

  void _openPostDetails() {
    Navigator.of(context).push(
      PostDetailsPage.route(
        post: widget.post,
        comments: _comments,
        onCommentAdded: (newComment) {
          setState(() {
            _comments.add(newComment);
          });
        },
      ),
    );
  }

  Widget _buildBannerContent({double height = 220}) {
    return Container(
      width: double.infinity,
      height: height,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(4),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            AppColors.primary,
            AppColors.primary.withValues(alpha: 0.88),
            AppColors.secondary,
          ],
        ),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: AppColors.white.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(6),
            ),
            child: Icon(
              widget.post.bannerIcon,
              size: 42,
              color: AppColors.accent,
            ),
          ),
          const SizedBox(height: 14),
          Text(
            widget.post.bannerHighlight,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: AppColors.white,
              fontSize: 17,
              fontWeight: FontWeight.bold,
              letterSpacing: 0.4,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAvatarSquare(String initials, {double size = 44}) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [AppColors.primary, AppColors.secondary],
        ),
        borderRadius: BorderRadius.circular(6),
        boxShadow: [
          BoxShadow(
            color: AppColors.primary.withValues(alpha: 0.25),
            blurRadius: 6,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      alignment: Alignment.center,
      child: Text(
        initials,
        style: TextStyle(
          color: AppColors.white,
          fontWeight: FontWeight.bold,
          fontSize: size * 0.36,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final post = widget.post;
    final String initials = post.authorName
        .split(' ')
        .take(2)
        .map((part) => part.isNotEmpty ? part[0].toUpperCase() : '')
        .join();

    final String bannerHeroTag = 'banner_${post.id}';
    final String avatarHeroTag = 'avatar_${post.id}';

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: AppColors.white,
        // Arredondamento bem leve (mais quadrado)
        borderRadius: BorderRadius.circular(6),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.12),
          width: 1,
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.black.withValues(alpha: 0.04),
            blurRadius: 8,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(6),
          onTap: _openPostDetails,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
          // Header do Post
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 14, 14, 10),
            child: Row(
              children: [
                GestureDetector(
                  onTap: () {
                    Navigator.of(context).push(
                      FullscreenImagePage.route(
                        heroTag: avatarHeroTag,
                        title: post.authorName,
                        subtitle: post.authorRole,
                        visualContent: _buildAvatarSquare(initials, size: 220),
                      ),
                    );
                  },
                  child: Hero(
                    tag: avatarHeroTag,
                    child: _ScrollTiltAvatar(
                      child: _buildAvatarSquare(initials),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        post.authorName,
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 15,
                          color: AppColors.black,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${post.authorRole} • ${post.timeAgo}',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.grey,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.secondary.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text(
                    post.tag,
                    style: const TextStyle(
                      color: AppColors.secondary,
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Texto do Post
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Text(
              post.title,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 16,
                color: AppColors.black,
              ),
            ),
          ),
          const SizedBox(height: 6),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Text(
              post.content,
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 14,
                color: AppColors.black87,
                height: 1.4,
              ),
            ),
          ),
          const SizedBox(height: 6),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 14),
            child: Text(
              'Ver publicação completa →',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: AppColors.primary,
              ),
            ),
          ),
          const SizedBox(height: 12),

          // Bloco visual clicável para abrir em Tela Cheia com animação
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: GestureDetector(
              onTap: () {
                Navigator.of(context).push(
                  FullscreenImagePage.route(
                    heroTag: bannerHeroTag,
                    title: post.authorName,
                    subtitle: post.title,
                    visualContent: _buildBannerContent(height: 320),
                  ),
                );
              },
              child: Hero(
                tag: bannerHeroTag,
                child: Material(
                  color: Colors.transparent,
                  child: _buildBannerContent(height: 210),
                ),
              ),
            ),
          ),

          const SizedBox(height: 10),
          Divider(height: 1, color: AppColors.grey.withValues(alpha: 0.15)),

          // Barra de ações inferior (Like SVG animado, Comentários Bottom Sheet, Compartilhar)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            child: Row(
              children: [
                AnimatedLikeButton(
                  initialIsLiked: post.isLiked,
                  initialLikeCount: post.initialLikes,
                  onChanged: (isLiked) {
                    final intId = int.tryParse(post.id);
                    if (intId != null && intId > 0) {
                      if (isLiked) {
                        FeedApiService.likePost(intId).catchError((_) {});
                      } else {
                        FeedApiService.unlikePost(intId).catchError((_) {});
                      }
                    }
                  },
                ),
                const SizedBox(width: 22),
                InkWell(
                  borderRadius: BorderRadius.circular(6),
                  onTap: _openComments,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      vertical: 6,
                      horizontal: 6,
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.mode_comment_outlined,
                          size: 22,
                          color: AppColors.grey,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          '${_comments.length}',
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: AppColors.grey,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const Spacer(),
                IconButton(
                  icon: const Icon(
                    Icons.share_outlined,
                    size: 21,
                    color: AppColors.grey,
                  ),
                  tooltip: 'Compartilhar',
                  onPressed: () {
                    Clipboard.setData(
                      ClipboardData(
                        text: 'https://inclusilink.com.br/comunidade/${widget.post.id}',
                      ),
                    );
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Link copiado para a área de transferência!'),
                        duration: Duration(seconds: 2),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Inclina gradualmente a imagem do autor na diagonal conforme sobe na tela
/// ("quanto mais pra cima, mais inclinado").
class _ScrollTiltAvatar extends StatefulWidget {
  final Widget child;

  const _ScrollTiltAvatar({required this.child});

  @override
  State<_ScrollTiltAvatar> createState() => _ScrollTiltAvatarState();
}

class _ScrollTiltAvatarState extends State<_ScrollTiltAvatar> {
  ScrollPosition? _scrollPosition;
  double _tiltAngle = 0.0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _scrollPosition?.removeListener(_updateTilt);
    _scrollPosition = Scrollable.maybeOf(context)?.position;
    _scrollPosition?.addListener(_updateTilt);
    WidgetsBinding.instance.addPostFrameCallback((_) => _updateTilt());
  }

  @override
  void dispose() {
    _scrollPosition?.removeListener(_updateTilt);
    super.dispose();
  }

  void _updateTilt() {
    if (!mounted) return;
    final renderObject = context.findRenderObject();
    if (renderObject is! RenderBox || !renderObject.hasSize) return;

    final screenHeight = MediaQuery.of(context).size.height;
    if (screenHeight <= 0) return;

    final globalOffset = renderObject.localToGlobal(Offset.zero);
    // Normaliza de 0.0 (base da tela) até 1.0 (topo da tela):
    // quanto mais para cima na tela, maior a inclinação diagonal!
    final double upwardProgress = (1.0 - (globalOffset.dy / screenHeight))
        .clamp(0.0, 1);

    // Inclinação máxima
    final double newAngle = upwardProgress * 0.2;

    if ((newAngle - _tiltAngle).abs() > 0.005) {
      setState(() {
        _tiltAngle = newAngle;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Transform.rotate(angle: _tiltAngle, child: widget.child);
  }
}
