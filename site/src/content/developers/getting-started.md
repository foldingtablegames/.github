---
title: Development setup
summary: Clone, test, and run the engines, server and app locally.
order: 20
---
## Requirements
- [Flutter](https://docs.flutter.dev/get-started/install) (stable channel), which includes Dart.
- Git.

## Clone
```sh
git clone https://github.com/foldingtablegames/cards.git
cd cards
```

## Test the engines and server
```sh
(cd packages/cardhouse_core  && dart pub get && dart analyze --fatal-infos && dart test)
(cd packages/gin_rummy       && dart pub get && dart analyze --fatal-infos && dart test)
(cd packages/cardhouse_games && dart pub get && dart analyze --fatal-infos && dart test)
(cd server && dart pub get && dart analyze --fatal-infos && dart test)
(cd packages/cardhouse_ui && flutter pub get && flutter analyze && flutter test)
(cd app && flutter pub get && flutter analyze && flutter test)
```

`packages/cardhouse_games/test/playout_test.dart` plays every registered game to the end with computer players, so a new game is tested as soon as it's registered.

## Run the server
```sh
cd server && dart run bin/server.dart     # http://localhost:8080
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `8080` | Port to listen on |
| `DATA_DIR` | `data` | Where `cardhouse.json` (names, ratings, high scores) is kept |
| `WEB_ROOT` | unset | Folder of a built web app to serve alongside the API |

## Run the app
```sh
cd app && flutter run -d chrome
```

In development the app talks to `localhost:8080`. A release build reads the server address from `--dart-define=CARDHOUSE_SERVER=https://…`.

## One process for everything
The server can serve the built web app, so one process (or the `Dockerfile`) is a complete deployment:

```sh
cd app && flutter build web
cd ../server && WEB_ROOT=../app/build/web dart run bin/server.dart
```

## Checks CI runs
The GitHub Actions workflow runs `dart analyze --fatal-infos` and `dart test` for the shared packages and the server, and `flutter analyze` and `flutter test` for `cardhouse_ui`, `gin_rummy` and the app. Run the same before opening a pull request.
