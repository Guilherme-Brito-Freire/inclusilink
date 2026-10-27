import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class LargeBtn extends StatefulWidget {
  final String text;
  final String? subtitle;
  final VoidCallback onPressed;
  final Color? backgroundColor;
  final Color? textColor;
  final Color? iconColor;
  final bool showBottomBorder;
  final bool showTopBorder;
  final IconData? icon;
  final Widget? trailing;
  final bool isDestructive;

  const LargeBtn({
    super.key,
    required this.text,
    this.subtitle,
    required this.onPressed,
    this.backgroundColor,
    this.textColor,
    this.iconColor,
    this.showBottomBorder = true,
    this.showTopBorder = false,
    this.icon,
    this.trailing,
    this.isDestructive = false,
  });

  LargeBtn copyWith({
    String? text,
    String? subtitle,
    VoidCallback? onPressed,
    Color? backgroundColor,
    Color? textColor,
    Color? iconColor,
    bool? showBottomBorder,
    bool? showTopBorder,
    IconData? icon,
    Widget? trailing,
    bool? isDestructive,
  }) {
    return LargeBtn(
      key: key,
      text: text ?? this.text,
      subtitle: subtitle ?? this.subtitle,
      onPressed: onPressed ?? this.onPressed,
      backgroundColor: backgroundColor ?? this.backgroundColor,
      textColor: textColor ?? this.textColor,
      iconColor: iconColor ?? this.iconColor,
      showBottomBorder: showBottomBorder ?? this.showBottomBorder,
      showTopBorder: showTopBorder ?? this.showTopBorder,
      icon: icon ?? this.icon,
      trailing: trailing ?? this.trailing,
      isDestructive: isDestructive ?? this.isDestructive,
    );
  }

  @override
  State<LargeBtn> createState() => _LargeBtnState();
}

class _LargeBtnState extends State<LargeBtn>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 90),
    );
    _scaleAnimation = Tween<double>(begin: 1.0, end: 0.98).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOut),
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
    final Color effectiveAccent = widget.isDestructive
        ? const Color(0xFFE11D48)
        : (widget.iconColor ?? AppColors.primary);
    final Color effectiveText = widget.isDestructive
        ? const Color(0xFFE11D48)
        : (widget.textColor ?? AppColors.black);

    return AnimatedBuilder(
      animation: _scaleAnimation,
      builder: (context, child) => Transform.scale(
        scale: _scaleAnimation.value,
        child: child,
      ),
      child: Material(
        color: widget.backgroundColor ?? AppColors.white,
        child: InkWell(
          onTap: _handleTap,
          child: Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 14),
            decoration: BoxDecoration(
              border: Border(
                top: widget.showTopBorder
                    ? BorderSide(
                        color: AppColors.primary.withValues(alpha: 0.1),
                      )
                    : BorderSide.none,
                bottom: widget.showBottomBorder
                    ? BorderSide(
                        color: AppColors.primary.withValues(alpha: 0.1),
                      )
                    : BorderSide.none,
              ),
            ),
            child: Row(
              children: [
                if (widget.icon != null) ...[
                  Container(
                    width: 38,
                    height: 38,
                    decoration: BoxDecoration(
                      color: effectiveAccent.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Icon(
                      widget.icon,
                      color: effectiveAccent,
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 12),
                ],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.text,
                        style: TextStyle(
                          color: effectiveText,
                          fontSize: 15,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      if (widget.subtitle != null) ...[
                        const SizedBox(height: 2),
                        Text(
                          widget.subtitle!,
                          style: const TextStyle(
                            color: AppColors.grey,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                widget.trailing ??
                    Icon(
                      Icons.chevron_right_rounded,
                      color: effectiveAccent.withValues(alpha: 0.6),
                      size: 22,
                    ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
