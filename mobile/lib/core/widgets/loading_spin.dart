import 'package:flutter/material.dart';

class LoadingSpin extends StatelessWidget {
  final double size;
  final Color? color;
  final double strokeWidth;

  const LoadingSpin({
    super.key,
    this.size = 40.0,
    this.color,
    this.strokeWidth = 9.0,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SizedBox(
        width: size,
        height: size,
        child: CircularProgressIndicator(
          strokeWidth: strokeWidth,
          valueColor: AlwaysStoppedAnimation<Color>(
            color ?? Theme.of(context).primaryColor,
          ),
        ),
      ),
    );
  }
}
