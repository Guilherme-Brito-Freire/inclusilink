import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class LargeBtn extends StatefulWidget {
  final String text;
  final VoidCallback onPressed;
  final Color? backgroundColor;
  final Color? textColor;
  final bool showBottomBorder;
  final bool showTopBorder;
  final IconData? icon;

  const LargeBtn({
    super.key,
    required this.text,
    required this.onPressed,
    this.backgroundColor,
    this.textColor,
    this.showBottomBorder = true,
    this.showTopBorder = true,
    this.icon,
  });

  LargeBtn copyWith({
    String? text,
    VoidCallback? onPressed,
    Color? backgroundColor,
    Color? textColor,
    bool? showBottomBorder,
    bool? showTopBorder,
    IconData? icon,
  }) {
    return LargeBtn(
      key: key,
      text: text ?? this.text,
      onPressed: onPressed ?? this.onPressed,
      backgroundColor: backgroundColor ?? this.backgroundColor,
      textColor: textColor ?? this.textColor,
      showBottomBorder: showBottomBorder ?? this.showBottomBorder,
      showTopBorder: showTopBorder ?? this.showTopBorder,
      icon: icon ?? this.icon,
    );
  }

  @override
  State<LargeBtn> createState() => _LargeBtnState();
}

class _LargeBtnState extends State<LargeBtn> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 100),
    );
    _scaleAnimation = Tween<double>(begin: 1.0, end: 1.2).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _handleTap() async {
    await _controller.forward();
    await _controller.reverse();
    widget.onPressed();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: _handleTap,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 16),
        decoration: BoxDecoration(
          color: widget.backgroundColor ?? AppColors.background,
          border: Border(
            top: widget.showTopBorder
                ? const BorderSide(color: AppColors.primary, width: 2.0)
                : BorderSide.none,
            bottom: widget.showBottomBorder
                ? const BorderSide(color: AppColors.primary, width: 2.0)
                : BorderSide.none,
          ),
        ),
        child: AnimatedBuilder(
          animation: _scaleAnimation,
          builder: (context, child) => Transform.scale(
            scale: _scaleAnimation.value,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (widget.icon != null) ...[
                  Icon(
                    widget.icon,
                    color: widget.textColor ?? AppColors.primary,
                    size: 20,
                  ),
                  const SizedBox(width: 10),
                ],
                Flexible(
                  child: Text(
                    widget.text.toUpperCase(),
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: widget.textColor ?? AppColors.primary,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.5,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
