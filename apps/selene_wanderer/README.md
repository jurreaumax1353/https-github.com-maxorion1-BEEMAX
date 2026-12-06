<!-- coderabbit-ai-generated:v1 -->

# Selene & The Wanderer: draft client

This is a local, text-led interactive prototype for reviewing a possible opening. Its scenario and presentation are drafts, not approved canon or a release candidate. It does not run through the ICV executor, connect to Portal state or use BEEMAX. Player choices are held only in memory and reset when the app closes.

## Run locally

Use Flutter 3.50.2 (Dart 3.14.2). From this directory:

```sh
flutter pub get
flutter analyze
flutter test
flutter run -d chrome
flutter build web --release
```

The Android and iOS directories are generated platform foundations. The development application identifier is a placeholder; choose real identifiers and signing only after the owner approves release. Android release signing is not configured. Building and testing a web app does not establish Android or iOS readiness. iOS builds require a macOS/Xcode host. Store assets, privacy review, licensing, production monitoring and approval remain outstanding.

This prototype uses no network, paid services, R2 or external artwork. To complete the [MAX-GAMES pipeline](../../docs/architecture/max-games-production-pipeline.md), review the story, requirements and experience and connect real build, QA and publication executors.
