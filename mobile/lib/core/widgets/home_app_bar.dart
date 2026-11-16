import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/features/presentation/pages/chat_list_page.dart';

class HomeAppBar extends StatelessWidget implements PreferredSizeWidget {
  final int selectedIndex;

  const HomeAppBar({
    super.key,
    required this.selectedIndex,
  });

  @override
  Widget build(BuildContext context) {
    return AppBar(
      centerTitle: false,
      toolbarHeight: 68,
      title: Image.asset(
        'assets/images/logoSemTexto.png',
        height: 44,
        fit: BoxFit.contain,
      ),
      actions: [
        IconButton(
          icon: const Icon(
            Icons.chat_bubble_outline_rounded,
            color: AppColors.primary,
            size: 24,
          ),
          tooltip: 'Conversas & Chat',
          onPressed: () {
            Navigator.of(context).push(
              MaterialPageRoute(
                builder: (_) => const ChatListPage(),
              ),
            );
          },
        ),
        const SizedBox(width: 8),
      ],
      backgroundColor: AppColors.white,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      bottom: PreferredSize(
        preferredSize: const Size.fromHeight(1.5),
        child: Container(
          height: 1.5,
          color: AppColors.secondary.withValues(alpha: 0.25),
        ),
      ),
    );
  }

  @override
  Size get preferredSize => const Size.fromHeight(69.5);
}
