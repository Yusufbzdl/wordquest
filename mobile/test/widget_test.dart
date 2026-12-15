import 'package:flutter_test/flutter_test.dart';
import 'package:wordquest_mobile/main.dart';

void main() {
  testWidgets('WordQuest mobile app smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const WordQuestApp());
    expect(find.text('WordQuest'), findsOneWidget);
  });
}
