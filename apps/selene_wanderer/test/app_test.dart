import 'package:flutter_test/flutter_test.dart';
import 'package:selene_wanderer/main.dart';

void main() {
  testWidgets('player can explore a branch and restart', (tester) async {
    await tester.pumpWidget(const SeleneApp());
    expect(find.text('An uncharted beginning'), findsOneWidget);
    await tester.tap(find.text('Listen to the quiet'));
    await tester.pumpAndSettle();
    expect(find.text('They pause and listen. The crossing remains behind them, and another path is still open.'), findsOneWidget);
    await tester.tap(find.text('Continue together'));
    await tester.pumpAndSettle();
    expect(find.text('The next chapter awaits'), findsOneWidget);
    await tester.tap(find.text('Start again'));
    await tester.pumpAndSettle();
    expect(find.text('An uncharted beginning'), findsOneWidget);
  });
}
