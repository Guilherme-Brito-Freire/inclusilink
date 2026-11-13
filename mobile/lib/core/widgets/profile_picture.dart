import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/api_config.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';

class ProfilePicture extends StatelessWidget {
  final double size;
  final String? imageUrl;
  final String? name;

  const ProfilePicture({
    super.key,
    required this.size,
    this.imageUrl,
    this.name,
  });

  String _resolveUrl(String url) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    final base = ApiConfig.baseUrl;
    final path = url.startsWith('/') ? url : '/$url';
    return '$base$path';
  }

  @override
  Widget build(BuildContext context) {
    final hasImage = imageUrl != null && imageUrl!.trim().isNotEmpty;

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        border: Border.all(
          color: AppColors.white,
          width: 3.0,
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.black.withValues(alpha: 0.08),
            blurRadius: 8,
            offset: const Offset(0, 3),
          ),
        ],
        color: AppColors.primary,
      ),
      child: ClipOval(
        child: hasImage
            ? Image.network(
                _resolveUrl(imageUrl!),
                key: ValueKey(imageUrl),
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) => _buildPlaceholder(),
              )
            : _buildPlaceholder(),
      ),
    );
  }

  Widget _buildPlaceholder() {
    if (name != null && name!.trim().isNotEmpty) {
      final trimmed = name!.trim();
      final parts = trimmed.split(' ');
      String initials;
      if (parts.length >= 2 && parts[0].isNotEmpty && parts[1].isNotEmpty) {
        initials = '${parts[0][0]}${parts[1][0]}'.toUpperCase();
      } else {
        initials = (trimmed.length >= 2 ? trimmed.substring(0, 2) : trimmed).toUpperCase();
      }

      return Container(
        color: AppColors.primary,
        alignment: Alignment.center,
        child: Text(
          initials,
          style: TextStyle(
            color: AppColors.white,
            fontSize: size * 0.40,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.0,
          ),
        ),
      );
    }

    return Container(
      color: AppColors.primary,
      alignment: Alignment.center,
      child: Icon(
        Icons.person_rounded,
        size: size * 0.55,
        color: AppColors.white,
      ),
    );
  }
}
