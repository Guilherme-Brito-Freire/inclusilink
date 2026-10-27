import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class CustomAppBar extends StatelessWidget implements PreferredSizeWidget {
  final String? title;
  final List<Widget>? actions;

  const CustomAppBar({
    super.key,
    this.title,
    this.actions,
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
      iconTheme: const IconThemeData(color: AppColors.primary),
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
      actions: actions,
    );
  }

  @override
  Size get preferredSize => const Size.fromHeight(69.5);
}
