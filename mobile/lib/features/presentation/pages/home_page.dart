import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/widgets/custom_navigation_bar.dart';
import 'package:inclusilink_mobile/core/widgets/home_app_bar.dart';
import 'package:inclusilink_mobile/features/presentation/controllers/navigation_controller.dart';
import 'package:inclusilink_mobile/l10n/generated/app_localizations.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final NavigationController _navigationController = NavigationController();
  late final PageController _pageController;
  bool _isSyncing = false;

  @override
  void initState() {
    super.initState();
    _pageController = PageController(initialPage: _navigationController.selectedIndex);
    _navigationController.addListener(_onNavigationChanged);
  }

  void _onNavigationChanged() async {
    if (_pageController.hasClients && !_isSyncing) {
      if (_pageController.page?.round() != _navigationController.selectedIndex) {
        _isSyncing = true;
        await _pageController.animateToPage(
          _navigationController.selectedIndex,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeInOut,
        );
        _isSyncing = false;
      }
    }
  }

  @override
  void dispose() {
    _navigationController.removeListener(_onNavigationChanged);
    _navigationController.dispose();
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;

    return ListenableBuilder(
      listenable: _navigationController,
      builder: (context, _) {
        final selectedIndex = _navigationController.selectedIndex;
        return Scaffold(
          appBar: HomeAppBar(selectedIndex: selectedIndex),
          body: PageView(
            controller: _pageController,
            onPageChanged: (index) {
              if (!_isSyncing && index != _navigationController.selectedIndex) {
                _navigationController.setSelectedIndex(index);
              }
            },
            children: [
              _SectionPlaceholder(title: l10n.homeTitle, subtitle: l10n.homeSubtitle),
              _SectionPlaceholder(title: l10n.exploreTitle, subtitle: l10n.exploreSubtitle),
              _SectionPlaceholder(title: l10n.notificationsTitle, subtitle: l10n.notificationsSubtitle),
              _SectionPlaceholder(title: l10n.profileTitle, subtitle: l10n.profileSubtitle),
            ],
          ),
          bottomNavigationBar: CustomNavigationBar(
            selectedIndex: selectedIndex,
            onDestinationSelected: (index) {
              _navigationController.setSelectedIndex(index);
            },
          ),
        );
      },
    );
  }
}

class _SectionPlaceholder extends StatelessWidget {
  final String title;
  final String subtitle;

  const _SectionPlaceholder({
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(title, style: Theme.of(context).textTheme.displayMedium),
          const SizedBox(height: 8),
          Text(subtitle, style: Theme.of(context).textTheme.bodyLarge),
        ],
      ),
    );
  }
}
