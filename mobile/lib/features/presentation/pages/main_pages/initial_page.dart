import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/feed_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/core/widgets/skeletons/shimmer_skeletons.dart';
import 'package:inclusilink_mobile/features/data/mocks/feed_posts_mock.dart';
import 'package:inclusilink_mobile/features/data/models/feed_post_model.dart';
import 'package:inclusilink_mobile/features/presentation/widgets/create_post_bottom_sheet.dart';
import 'package:inclusilink_mobile/features/presentation/widgets/post_card.dart';

class InitialPage extends StatefulWidget {
  const InitialPage({super.key});

  @override
  State<InitialPage> createState() => _InitialPageState();
}

class _InitialPageState extends State<InitialPage>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  List<FeedPostModel> _posts = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadPosts();
  }

  Future<void> _loadPosts() async {
    try {
      final rawPosts = await FeedApiService.getPosts();
      if (!mounted) return;

      if (rawPosts.isNotEmpty) {
        setState(() {
          _posts = rawPosts
              .map((item) => FeedPostModel.fromJson(item as Map<String, dynamic>))
              .toList();
          _isLoading = false;
        });
      } else {
        setState(() {
          _posts = List<FeedPostModel>.from(kMockFeedPosts);
          _isLoading = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _posts = List<FeedPostModel>.from(kMockFeedPosts);
          _isLoading = false;
        });
      }
    }
  }

  void _openCreatePost() {
    CreatePostBottomSheet.show(
      context: context,
      onPostCreated: (newPost) {
        setState(() {
          _posts.insert(0, newPost);
        });
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);

    Widget content;
    if (_isLoading) {
      content = ListView(
        physics: const AlwaysScrollableScrollPhysics(
          parent: BouncingScrollPhysics(),
        ),
        padding: const EdgeInsets.fromLTRB(14, 14, 14, 90),
        children: const [
          Center(
            child: Padding(
              padding: EdgeInsets.only(bottom: 12),
              child: InclusiSpinner(size: InclusiSpinnerSize.md),
            ),
          ),
          PostCardSkeleton(),
          PostCardSkeleton(),
          PostCardSkeleton(),
        ],
      );
    } else if (_posts.isEmpty) {
      content = ListView(
        physics: const AlwaysScrollableScrollPhysics(
          parent: BouncingScrollPhysics(),
        ),
        padding: const EdgeInsets.fromLTRB(20, 80, 20, 90),
        children: [
          Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.dynamic_feed_outlined,
                  size: 64,
                  color: AppColors.grey.withValues(alpha: 0.5),
                ),
                const SizedBox(height: 16),
                const Text(
                  'Nenhuma publicação por aqui ainda',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: AppColors.black87,
                  ),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Seja a primeira pessoa a compartilhar algo com a comunidade!',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 13,
                    color: AppColors.grey,
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    } else {
      content = ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(
          parent: BouncingScrollPhysics(),
        ),
        padding: const EdgeInsets.fromLTRB(14, 14, 14, 90),
        itemCount: _posts.length,
        itemBuilder: (context, index) {
          return PostCard(
            key: ValueKey(_posts[index].id),
            post: _posts[index],
          );
        },
      );
    }

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        color: AppColors.primary,
        onRefresh: _loadPosts,
        child: content,
      ),
      floatingActionButton: Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: FloatingActionButton(
          heroTag: 'create_post_fab',
          onPressed: _openCreatePost,
          backgroundColor: AppColors.primary,
          foregroundColor: AppColors.white,
          elevation: 6,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10),
          ),
          child: const Icon(Icons.add_rounded, size: 30),
        ),
      ),
    );
  }
}
