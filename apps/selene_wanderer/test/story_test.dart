import 'package:flutter_test/flutter_test.dart';
import 'package:selene_wanderer/story/story.dart';

void main() {
  test('both paths lead to the ending and allow a new beginning', () {
    for (final first in [Scene.light, Scene.silence]) {
      final opening = const StoryState();
      final branch = opening.choose(first);
      expect(branch.scene, first);
      expect(opening.scene, Scene.opening);
      expect(branch.choose(Scene.opening).scene, Scene.opening);
      expect(branch.choose(Scene.ending).choose(Scene.opening).scene, Scene.opening);
    }
  });
  test('rejects choices unavailable in the current scene', () {
    expect(() => const StoryState().choose(Scene.ending), throwsStateError);
    expect(() => const StoryState(scene: Scene.ending).choose(Scene.light), throwsStateError);
  });
}
