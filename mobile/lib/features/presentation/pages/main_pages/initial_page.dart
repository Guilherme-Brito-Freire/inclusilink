import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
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

  late final List<FeedPostModel> _posts = List<FeedPostModel>.from(kMockFeedPosts);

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

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: ListView.builder(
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
