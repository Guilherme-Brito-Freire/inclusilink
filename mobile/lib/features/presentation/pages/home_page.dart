import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/notification_api_service.dart';
import 'package:inclusilink_mobile/core/widgets/custom_navigation_bar.dart';
import 'package:inclusilink_mobile/core/widgets/home_app_bar.dart';
import 'package:inclusilink_mobile/features/presentation/controllers/navigation_controller.dart';
import 'package:inclusilink_mobile/features/presentation/pages/main_pages/explore_page.dart';
import 'package:inclusilink_mobile/features/presentation/pages/main_pages/initial_page.dart';
import 'package:inclusilink_mobile/features/presentation/pages/main_pages/notifications_page.dart';
import 'package:inclusilink_mobile/features/presentation/pages/main_pages/profile_page.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final NavigationController _navigationController = NavigationController();
  late final PageController _pageController;
  bool _isSyncing = false;

  final List<Widget> _pages = const [
    InitialPage(),
    ExplorePage(),
    NotificationsPage(),
    ProfilePage(),
  ];

  @override
  void initState() {
    super.initState();
    _pageController = PageController(initialPage: _navigationController.selectedIndex);
    _navigationController.addListener(_onNavigationChanged);
    _fetchUnreadCount();
  }

  void _fetchUnreadCount() {
    NotificationApiService.getUnreadCount();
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
            children: _pages,
          ),
          bottomNavigationBar: ValueListenableBuilder<int>(
            valueListenable: NotificationApiService.unreadCountNotifier,
            builder: (context, unreadCount, _) {
              return CustomNavigationBar(
                selectedIndex: selectedIndex,
                unreadNotificationsCount: unreadCount,
                onDestinationSelected: (index) {
                  _navigationController.setSelectedIndex(index);
                },
              );
            },
          ),
        );
      },
    );
  }
}
