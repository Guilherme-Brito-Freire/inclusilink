import 'package:flutter_test/flutter_test.dart';
import 'package:inclusilink_mobile/main.dart';

void main() {
  testWidgets('App renders HomePage feed smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const MyApp());
    await tester.pumpAndSettle();

    expect(find.text('TechNova Brasil'), findsOneWidget);
  });
}
