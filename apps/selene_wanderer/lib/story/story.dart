/// Draft scenario for reviewing interaction. It is not approved MAX canon.
enum Scene { opening, light, silence, ending }

class StoryState {
  const StoryState({this.scene = Scene.opening});
  final Scene scene;

  StoryState choose(Scene destination) {
    final allowed = switch (scene) {
      Scene.opening => [Scene.light, Scene.silence],
      Scene.light || Scene.silence => [Scene.opening, Scene.ending],
      Scene.ending => [Scene.opening],
    };
    if (!allowed.contains(destination)) {
      throw StateError('This choice is not available in the current scene.');
    }
    return StoryState(scene: destination);
  }
}

class StoryScene {
  const StoryScene({required this.label, required this.title, required this.text});
  final String label;
  final String title;
  final String text;
}

const scenes = <Scene, StoryScene>{
  Scene.opening: StoryScene(
    label: '01 / THE CROSSING',
    title: 'An uncharted beginning',
    text: 'Selene and the Wanderer arrive at a crossing. A light waits in the distance; the other path falls quiet. Where will they go?',
  ),
  Scene.light: StoryScene(
    label: '02 / THE LIGHT',
    title: 'Follow the light',
    text: 'The light holds steady as they approach. There is time to look back, or continue together.',
  ),
  Scene.silence: StoryScene(
    label: '02 / THE QUIET',
    title: 'Listen to the quiet',
    text: 'They pause and listen. The crossing remains behind them, and another path is still open.',
  ),
  Scene.ending: StoryScene(
    label: '03 / CONTINUED',
    title: 'The next chapter awaits',
    text: 'Their choice is only a beginning. This scene is a draft awaiting the owner’s story and direction.',
  ),
};
