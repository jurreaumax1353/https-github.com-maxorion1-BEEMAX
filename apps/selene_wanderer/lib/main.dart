import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:material_ui/material_ui.dart';
import 'story/story.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  if (kIsWeb) SemanticsBinding.instance.ensureSemantics();
  runApp(const SeleneApp());
}

class SeleneApp extends StatelessWidget {
  const SeleneApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Selene & The Wanderer',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          brightness: Brightness.dark,
          colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xffb7c997), brightness: Brightness.dark),
          fontFamily: 'Georgia',
          useMaterial3: true,
        ),
        home: const StoryPage(),
      );
}

class StoryPage extends StatefulWidget {
  const StoryPage({super.key});
  @override
  State<StoryPage> createState() => _StoryPageState();
}

class _StoryPageState extends State<StoryPage> {
  StoryState state = const StoryState();
  void choose(Scene scene) => setState(() => state = state.choose(scene));

  @override
  Widget build(BuildContext context) {
    final scene = scenes[state.scene]!;
    return Scaffold(
      body: Container(
        constraints: BoxConstraints(minHeight: MediaQuery.sizeOf(context).height),
        decoration: const BoxDecoration(
          gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xff111c1d), Color(0xff25332e), Color(0xff171d23)]),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 30),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 920),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Text('MAX-GAMES  /  INTERACTIVE STORY', style: TextStyle(color: Color(0xffbdd09d), fontSize: 12, letterSpacing: 2.2, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 14),
                  const Text('Selene & The Wanderer', style: TextStyle(fontSize: 38, height: 1.12, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 12),
                  const Text('Playable concept · Story and visual direction are drafts for review', style: TextStyle(color: Color(0xffd3d8ca), fontSize: 14)),
                  const SizedBox(height: 48),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(28),
                    decoration: BoxDecoration(color: const Color(0xff172321), border: Border.all(color: const Color(0xff62765c)), borderRadius: BorderRadius.circular(20)),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(scene.label, style: const TextStyle(color: Color(0xffbdd09d), letterSpacing: 2, fontSize: 12, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 18),
                      Text(scene.title, style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
                      const SizedBox(height: 18),
                      Text(scene.text, style: const TextStyle(fontSize: 18, height: 1.7, color: Color(0xffe0e5da))),
                      const SizedBox(height: 28),
                      Wrap(spacing: 12, runSpacing: 12, children: switch (state.scene) {
                        Scene.opening => [
                          FilledButton(onPressed: () => choose(Scene.light), child: const Text('Follow the light')),
                          OutlinedButton(onPressed: () => choose(Scene.silence), child: const Text('Listen to the quiet')),
                        ],
                        Scene.light || Scene.silence => [
                          FilledButton(onPressed: () => choose(Scene.ending), child: const Text('Continue together')),
                          OutlinedButton(onPressed: () => choose(Scene.opening), child: const Text('Return to the crossing')),
                        ],
                        Scene.ending => [FilledButton(onPressed: () => choose(Scene.opening), child: const Text('Start again'))],
                      }),
                    ]),
                  ),
                  const SizedBox(height: 22),
                  const Text('A local prototype. Choices reset when you leave this page.', style: TextStyle(color: Color(0xffc4ccbe), fontSize: 13)),
                ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
