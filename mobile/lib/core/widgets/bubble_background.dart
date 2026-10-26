import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class BubbleBackground extends StatefulWidget {
  final Widget child;

  const BubbleBackground({super.key, required this.child});

  @override
  State<BubbleBackground> createState() => _BubbleBackgroundState();
}

class _BubbleBackgroundState extends State<BubbleBackground> {
  bool _showBubbles = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        setState(() {
          _showBubbles = true;
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.of(context).size;
    final screenWidth = size.width;

    return Stack(
      fit: StackFit.expand,
      children: [
        AnimatedPositioned(
          duration: const Duration(seconds: 2),
          curve: Curves.easeOutBack,
          top: _showBubbles ? -screenWidth * 0.8 : -screenWidth * 2,
          right: screenWidth * 0.2,
          child: _buildCircle(screenWidth * 1.5),
        ),
        AnimatedPositioned(
          duration: const Duration(seconds: 2),
          curve: Curves.easeOutBack,
          bottom: _showBubbles ? -screenWidth * 0.8 : -screenWidth * 2,
          left: screenWidth * 0.2,
          child: _buildCircle(screenWidth * 1.5),
        ),
        AnimatedOpacity(
          duration: const Duration(milliseconds: 800),
          opacity: _showBubbles ? 1.0 : 0.0,
          child: widget.child,
        ),
      ],
    );
  }

  Widget _buildCircle(double size) {
    return Container(
      width: size,
      height: size,
      decoration: const BoxDecoration(
        color: AppColors.primaryLight,
        shape: BoxShape.circle,
      ),
    );
  }
}
