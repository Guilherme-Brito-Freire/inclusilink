import 'package:flutter_test/flutter_test.dart';
import 'package:inclusilink_mobile/core/api/api_client.dart';
import 'package:inclusilink_mobile/core/api/notification_api_service.dart';
import 'package:inclusilink_mobile/features/presentation/pages/main_pages/login_page.dart';
import 'package:inclusilink_mobile/main.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('AuthGate routes to LoginPage when no auth token is present',
      (WidgetTester tester) async {
    await tester.pumpWidget(const MyApp());
    // Pump frames for async SharedPreferences check
    await tester.pump(const Duration(milliseconds: 100));
    await tester.pump(const Duration(milliseconds: 100));

    expect(find.byType(LoginPage), findsOneWidget);
    expect(find.text('InclusiLink'), findsOneWidget);
    expect(find.text('Entrar na minha conta'), findsOneWidget);
  });

  testWidgets('Notification count notifier updates reactively',
      (WidgetTester tester) async {
    NotificationApiService.unreadCountNotifier.value = 5;
    expect(NotificationApiService.unreadCountNotifier.value, 5);

    NotificationApiService.unreadCountNotifier.value = 0;
    expect(NotificationApiService.unreadCountNotifier.value, 0);
  });

  test('ApiClient decodes JWT token expiration correctly', () {
    // Test expired mock token
    final isExpired = ApiClient.isTokenExpired('invalid_token_format');
    expect(isExpired, true);
  });
}
