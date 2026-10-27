import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'large_btn.dart';

class StackedLargeBtns extends StatelessWidget {
  final List<LargeBtn> children;

  const StackedLargeBtns({super.key, required this.children});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.12),
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.black.withValues(alpha: 0.03),
            blurRadius: 6,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(6),
        child: Column(
          children: children.asMap().entries.map((entry) {
            final index = entry.key;
            final btn = entry.value;
            final isLast = index == children.length - 1;

            return btn.copyWith(
              showTopBorder: false,
              showBottomBorder: !isLast,
            );
          }).toList(),
        ),
      ),
    );
  }
}
