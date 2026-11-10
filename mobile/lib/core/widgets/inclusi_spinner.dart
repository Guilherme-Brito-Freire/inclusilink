import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

enum InclusiSpinnerSize { sm, md, lg }

class InclusiSpinner extends StatefulWidget {
  final InclusiSpinnerSize size;
  final String? label;
  final bool showText;

  const InclusiSpinner({
    super.key,
    this.size = InclusiSpinnerSize.md,
    this.label,
    this.showText = false,
  });

  @override
  State<InclusiSpinner> createState() => _InclusiSpinnerState();
}

class _InclusiSpinnerState extends State<InclusiSpinner>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  double get _dimension {
    switch (widget.size) {
      case InclusiSpinnerSize.sm:
        return 24.0;
      case InclusiSpinnerSize.md:
        return 44.0;
      case InclusiSpinnerSize.lg:
        return 64.0;
    }
  }

  @override
  Widget build(BuildContext context) {
    final dim = _dimension;

    final spinner = AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return CustomPaint(
          size: Size(dim, dim),
          painter: _InclusiSpinnerPainter(
            progress: _controller.value,
          ),
        );
      },
    );

    if (!widget.showText && widget.label == null) {
      return spinner;
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        spinner,
        const SizedBox(height: 12),
        Text(
          widget.label ?? 'Carregando...',
          style: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: AppColors.primary,
          ),
        ),
      ],
    );
  }
}

class _InclusiSpinnerPainter extends CustomPainter {
  final double progress;

  _InclusiSpinnerPainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2;

    // 1. Anel externo - Rotação horária (Azul InclusiLink)
    final outerPaint = Paint()
      ..color = AppColors.primary
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.10
      ..strokeCap = StrokeCap.round;

    final outerStartAngle = progress * 2 * math.pi;
    const outerSweepAngle = 1.3 * math.pi;
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius * 0.85),
      outerStartAngle,
      outerSweepAngle,
      false,
      outerPaint,
    );

    // 2. Anel interno - Rotação anti-horária (Teal / Verde Acessibilidade)
    final innerPaint = Paint()
      ..color = const Color(0xFF14B8A6)
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.08
      ..strokeCap = StrokeCap.round;

    final innerStartAngle = -progress * 2 * math.pi * 1.4;
    const innerSweepAngle = 1.1 * math.pi;
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius * 0.55),
      innerStartAngle,
      innerSweepAngle,
      false,
      innerPaint,
    );

    // 3. Ponto central pulsante (Símbolo de conexão e inclusão)
    final pulseScale = 0.8 + 0.3 * math.sin(progress * 2 * math.pi);
    final dotPaint = Paint()
      ..color = AppColors.brandNavy
      ..style = PaintingStyle.fill;

    canvas.drawCircle(center, radius * 0.18 * pulseScale, dotPaint);
  }

  @override
  bool shouldRepaint(covariant _InclusiSpinnerPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}
