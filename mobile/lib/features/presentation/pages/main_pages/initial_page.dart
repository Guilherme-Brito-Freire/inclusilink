import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/features/data/mocks/feed_posts_mock.dart';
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

  @override
  Widget build(BuildContext context) {
    super.build(context);

    return ListView.builder(
      physics: const AlwaysScrollableScrollPhysics(
        parent: BouncingScrollPhysics(),
      ),
      padding: const EdgeInsets.fromLTRB(14, 14, 14, 36),
      itemCount: kMockFeedPosts.length,
      itemBuilder: (context, index) {
        return PostCard(post: kMockFeedPosts[index]);
      },
    );
  }
}
