import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class FullscreenImagePage extends StatelessWidget {
  final String heroTag;
  final String title;
  final String subtitle;
  final Widget visualContent;

  const FullscreenImagePage({
    super.key,
    required this.heroTag,
    required this.title,
    required this.subtitle,
    required this.visualContent,
  });

  static Route<void> route({
    required String heroTag,
    required String title,
    required String subtitle,
    required Widget visualContent,
  }) {
    return PageRouteBuilder<void>(
      opaque: false,
      barrierDismissible: true,
      barrierColor: Colors.black87,
      transitionDuration: const Duration(milliseconds: 420),
      reverseTransitionDuration: const Duration(milliseconds: 320),
      pageBuilder: (context, animation, secondaryAnimation) {
        return FullscreenImagePage(
          heroTag: heroTag,
          title: title,
          subtitle: subtitle,
          visualContent: visualContent,
        );
      },
      transitionsBuilder: (context, animation, secondaryAnimation, child) {
        final curved = CurvedAnimation(
          parent: animation,
          curve: Curves.easeOutBack,
          reverseCurve: Curves.easeInCubic,
        );
        final fade = CurvedAnimation(
          parent: animation,
          curve: Curves.easeOut,
        );

        return FadeTransition(
          opacity: fade,
          child: ScaleTransition(
            scale: Tween<double>(begin: 0.82, end: 1.0).animate(curved),
            child: child,
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black.withValues(alpha: 0.92),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: const IconThemeData(color: AppColors.white),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: const TextStyle(
                color: AppColors.white,
                fontSize: 16,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              subtitle,
              style: TextStyle(
                color: AppColors.white.withValues(alpha: 0.7),
                fontSize: 12,
              ),
            ),
          ],
        ),
      ),
      body: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: () => Navigator.of(context).pop(),
        child: Center(
          child: InteractiveViewer(
            minScale: 0.8,
            maxScale: 4.0,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Hero(
                tag: heroTag,
                child: Material(
                  color: Colors.transparent,
                  child: visualContent,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
