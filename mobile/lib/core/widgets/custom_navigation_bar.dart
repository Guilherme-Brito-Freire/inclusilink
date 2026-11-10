import 'package:animated_bottom_navigation_bar/animated_bottom_navigation_bar.dart';
import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/l10n/generated/app_localizations.dart';

/// Data class to define navigation destinations
class NavItem {
  final IconData icon;
  final IconData selectedIcon;
  final String Function(AppLocalizations) getLabel;

  const NavItem({
    required this.icon,
    required this.selectedIcon,
    required this.getLabel,
  });
}

/// Constant list to control the navigation buttons efficiently
final List<NavItem> kNavigationDestinations = [
  NavItem(
    icon: Icons.home_outlined,
    selectedIcon: Icons.home,
    getLabel: (l10n) => l10n.navHome,
  ),
  NavItem(
    icon: Icons.explore_outlined,
    selectedIcon: Icons.explore,
    getLabel: (l10n) => l10n.navExplore,
  ),
  NavItem(
    icon: Icons.notifications_outlined,
    selectedIcon: Icons.notifications,
    getLabel: (l10n) => l10n.navNotifications,
  ),
  NavItem(
    icon: Icons.person_outline,
    selectedIcon: Icons.person,
    getLabel: (l10n) => l10n.navProfile,
  ),
];

class CustomNavigationBar extends StatelessWidget {
  final int selectedIndex;
  final ValueChanged<int> onDestinationSelected;
  final int unreadNotificationsCount;

  const CustomNavigationBar({
    super.key,
    required this.selectedIndex,
    required this.onDestinationSelected,
    this.unreadNotificationsCount = 0,
  });

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final double width = MediaQuery.of(context).size.width;
    // Centers for 4 icons: -0.75, -0.25, 0.25, 0.75
    final double alignmentX = (selectedIndex - 1.5) * 0.5;

    // Absolute center X for notch and diamond button
    final double centerX = width / 2 + (alignmentX * (width / 2));
    const double diamondSize = 50;
    const double currentRadius = 0;

    // 0.125 turns (45°) makes the square a diamond (losango);
    // adding 0.5 turns (180°) per index makes it spin on every tab change
    // and always land in the diamond orientation.
    final double targetTurns = 0.125 + (selectedIndex * 0.5);

    return Stack(
      clipBehavior: Clip.none,
      children: [
        // Custom Painter for the Moving Notch "Distortion" effect
        Positioned.fill(
          child: TweenAnimationBuilder<double>(
            tween: Tween<double>(begin: alignmentX, end: alignmentX),
            duration: const Duration(milliseconds: 300),
            curve: Curves.easeInOut,
            builder: (context, value, child) {
              return CustomPaint(
                painter: MovingNotchPainter(
                  alignmentX: value,
                  color: AppColors.primaryLight,
                  radius: currentRadius,
                ),
              );
            },
          ),
        ),

        AnimatedBottomNavigationBar.builder(
          itemCount: kNavigationDestinations.length,
          activeIndex: selectedIndex,
          onTap: onDestinationSelected,
          gapLocation: GapLocation.none,
          notchSmoothness: NotchSmoothness.verySmoothEdge,
          backgroundColor: Colors.transparent,
          leftCornerRadius: currentRadius,
          rightCornerRadius: currentRadius,
          elevation: 10,
          tabBuilder: (int index, bool isActive) {
            if (isActive) {
              return const SizedBox.shrink();
            }

            final item = kNavigationDestinations[index];
            final label = item.getLabel(l10n);

            Widget iconWidget = Icon(
              item.icon,
              size: 22,
              color: AppColors.white,
            );

            if (index == 2 && unreadNotificationsCount > 0) {
              iconWidget = Badge(
                backgroundColor: AppColors.secondary,
                label: Text(
                  unreadNotificationsCount > 99
                      ? '99+'
                      : '$unreadNotificationsCount',
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: AppColors.white,
                  ),
                ),
                child: iconWidget,
              );
            }

            return Column(
              mainAxisSize: MainAxisSize.min,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                iconWidget,
                const SizedBox(height: 2),
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: AppColors.white,
                    fontSize: 11,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            );
          },
        ),

        // Moving & Rotating Diamond (Losango) Button
        AnimatedPositioned(
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeInOut,
          left: centerX - (diamondSize / 2),
          top: -28,
          child: GestureDetector(
            onTap: () => onDestinationSelected(selectedIndex),
            child: SizedBox(
              width: diamondSize,
              height: diamondSize,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  AnimatedRotation(
                    turns: targetTurns,
                    duration: const Duration(milliseconds: 300),
                    curve: Curves.easeInOut,
                    child: Container(
                      width: diamondSize,
                      height: diamondSize,
                      decoration: BoxDecoration(
                        color: AppColors.primary,
                        borderRadius: BorderRadius.circular(10),
                        boxShadow: const [
                          BoxShadow(
                            color: Colors.black38,
                            blurRadius: 12,
                            offset: Offset(0, 6),
                          ),
                        ],
                      ),
                    ),
                  ),
                  Icon(
                    kNavigationDestinations[selectedIndex].selectedIcon,
                    color: Colors.white,
                    size: 26,
                  ),
                  if (selectedIndex == 2 && unreadNotificationsCount > 0)
                    Positioned(
                      top: 4,
                      right: 4,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 5,
                          vertical: 1.5,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.secondary,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: AppColors.white,
                            width: 1.5,
                          ),
                        ),
                        child: Text(
                          unreadNotificationsCount > 99
                              ? '99+'
                              : '$unreadNotificationsCount',
                          style: const TextStyle(
                            fontSize: 9,
                            fontWeight: FontWeight.bold,
                            color: AppColors.white,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class MovingNotchPainter extends CustomPainter {
  final double alignmentX;
  final Color color;
  final double radius;

  MovingNotchPainter({
    required this.alignmentX,
    required this.color,
    required this.radius,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill;

    final path = Path();
    final double centerX = size.width / 2 + (alignmentX * (size.width / 2));
    const double notchWidth = 100;
    const double notchHeight = 40;

    // Top Left Corner
    path.moveTo(0, radius);
    if (radius > 0) {
      path.quadraticBezierTo(0, 0, radius, 0);
    } else {
      path.lineTo(0, 0);
    }

    // Line to the notch
    path.lineTo(centerX - notchWidth / 2 - 30, 0);

    // Notch Distortion
    path.cubicTo(
      centerX - notchWidth / 2,
      0,
      centerX - notchWidth / 3,
      notchHeight,
      centerX,
      notchHeight,
    );
    path.cubicTo(
      centerX + notchWidth / 3,
      notchHeight,
      centerX + notchWidth / 2,
      0,
      centerX + notchWidth / 2 + 30,
      0,
    );

    // Top Right Corner
    path.lineTo(size.width - radius, 0);
    if (radius > 0) {
      path.quadraticBezierTo(size.width, 0, size.width, radius);
    } else {
      path.lineTo(size.width, 0);
    }

    path.lineTo(size.width, size.height);
    path.lineTo(0, size.height);
    path.close();

    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(MovingNotchPainter oldDelegate) =>
      oldDelegate.alignmentX != alignmentX ||
      oldDelegate.color != color ||
      oldDelegate.radius != radius;
}
