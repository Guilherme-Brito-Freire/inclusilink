import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class AnimatedLikeButton extends StatefulWidget {
  final bool initialIsLiked;
  final int initialLikeCount;
  final double size;
  final ValueChanged<bool>? onChanged;

  const AnimatedLikeButton({
    super.key,
    this.initialIsLiked = false,
    this.initialLikeCount = 0,
    this.size = 26,
    this.onChanged,
  });

  @override
  State<AnimatedLikeButton> createState() => _AnimatedLikeButtonState();
}

class _AnimatedLikeButtonState extends State<AnimatedLikeButton>
    with SingleTickerProviderStateMixin {
  late bool _isLiked;
  late int _likeCount;
  late final AnimationController _controller;
  late final Animation<double> _scaleAnimation;
  late final Animation<double> _shakeAnimation;

  static const LinearGradient _heartGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFFFF1744), // Vermelho vivo
      Color(0xFFFF4081), // Rosa vibrante
      Color(0xFFF50057), // Pink intenso
    ],
  );

  @override
  void initState() {
    super.initState();
    _isLiked = widget.initialIsLiked;
    _likeCount = widget.initialLikeCount;

    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 520),
    );

    // Zoom up, hold while shaking, slight bounce back to 1.0
    _scaleAnimation = TweenSequence<double>([
      TweenSequenceItem(
        tween: Tween<double>(begin: 1.0, end: 1.48)
            .chain(CurveTween(curve: Curves.easeOutCubic)),
        weight: 28,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: 1.48, end: 1.38),
        weight: 42,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: 1.38, end: 0.92)
            .chain(CurveTween(curve: Curves.easeInCubic)),
        weight: 18,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: 0.92, end: 1.0)
            .chain(CurveTween(curve: Curves.easeOutBack)),
        weight: 12,
      ),
    ]).animate(_controller);

    // Shake ("chacoalhada") while zoomed in, then settle back to 0
    _shakeAnimation = TweenSequence<double>([
      TweenSequenceItem(
        tween: Tween<double>(begin: 0.0, end: -0.26),
        weight: 16,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: -0.26, end: 0.26),
        weight: 18,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: 0.26, end: -0.20),
        weight: 18,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: -0.20, end: 0.14),
        weight: 18,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: 0.14, end: -0.07),
        weight: 15,
      ),
      TweenSequenceItem(
        tween: Tween<double>(begin: -0.07, end: 0.0),
        weight: 15,
      ),
    ]).animate(_controller);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _toggleLike() {
    setState(() {
      _isLiked = !_isLiked;
      _likeCount += _isLiked ? 1 : -1;
    });

    if (_isLiked) {
      _controller.forward(from: 0.0);
    } else {
      _controller.reverse(from: 0.35);
    }

    widget.onChanged?.call(_isLiked);
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: _toggleLike,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            AnimatedBuilder(
              animation: _controller,
              builder: (context, child) {
                return Transform.scale(
                  scale: _scaleAnimation.value,
                  child: Transform.rotate(
                    angle: _shakeAnimation.value,
                    child: child,
                  ),
                );
              },
              child: _isLiked
                  ? ShaderMask(
                      shaderCallback: (bounds) =>
                          _heartGradient.createShader(bounds),
                      blendMode: BlendMode.srcIn,
                      child: SvgPicture.asset(
                        'assets/icons/heart_filled.svg',
                        width: widget.size,
                        height: widget.size,
                      ),
                    )
                  : SvgPicture.asset(
                      'assets/icons/heart_outline.svg',
                      width: widget.size,
                      height: widget.size,
                      colorFilter: const ColorFilter.mode(
                        AppColors.grey,
                        BlendMode.srcIn,
                      ),
                    ),
            ),
            const SizedBox(width: 6),
            AnimatedDefaultTextStyle(
              duration: const Duration(milliseconds: 200),
              style: TextStyle(
                fontSize: 14,
                fontWeight: _isLiked ? FontWeight.bold : FontWeight.w600,
                color: _isLiked ? const Color(0xFFF50057) : AppColors.grey,
              ),
              child: Text('$_likeCount'),
            ),
          ],
        ),
      ),
    );
  }
}
