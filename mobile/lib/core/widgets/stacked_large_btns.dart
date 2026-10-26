import 'package:flutter/material.dart';
import 'large_btn.dart';

class StackedLargeBtns extends StatelessWidget {
  final List<LargeBtn> children;

  const StackedLargeBtns({super.key, required this.children});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: children.asMap().entries.map((entry) {
        final index = entry.key;
        final btn = entry.value;
        final isLast = index == children.length - 1;

        return btn.copyWith(
          showBottomBorder: isLast,
          showTopBorder: true,
        );
      }).toList(),
    );
  }
}
