import 'package:flutter/material.dart';
import 'app_colors.dart';

abstract class AppTypography {
  // Estilo para Títulos Grandes
  static const displayStyle = TextStyle(
    fontFamily: 'Karla',
    fontSize: 45,
    fontWeight: FontWeight.bold,
    color: AppColors.black,
    letterSpacing: 5,
  );

  // Estilo para Títulos
  static const titleStyle = TextStyle(
    fontFamily: 'Karla',
    fontSize: 20,
    fontWeight: FontWeight.w600,
    color: AppColors.black,
  );

  // Estilo para o corpo do texto
  static const bodyStyle = TextStyle(
    fontSize: 16,
    fontWeight: FontWeight.normal,
    color: AppColors.black87,
    height: 1.5,
  );
}

final TextTheme defaultText = TextTheme(
  displayLarge: AppTypography.displayStyle,
  displayMedium: AppTypography.displayStyle.copyWith(fontSize: 28),
  displaySmall: AppTypography.displayStyle.copyWith(fontSize: 24),
  titleLarge: AppTypography.titleStyle,
  titleMedium: AppTypography.titleStyle.copyWith(fontSize: 18),
  titleSmall: AppTypography.titleStyle.copyWith(fontSize: 16),
  bodyLarge: AppTypography.bodyStyle,
  bodyMedium: AppTypography.bodyStyle.copyWith(fontSize: 14),
  labelSmall: const TextStyle(color: AppColors.grey, fontSize: 12),
);

ThemeData getTheme() {
  return ThemeData(
    useMaterial3: true,
    scaffoldBackgroundColor: AppColors.background,
    colorScheme: ColorScheme.fromSeed(
      seedColor: AppColors.primary,
      primary: AppColors.primary,
      secondary: AppColors.secondary,
      surface: AppColors.surface,
    ),
    textTheme: defaultText,
    primaryTextTheme: defaultText,
  );
}
