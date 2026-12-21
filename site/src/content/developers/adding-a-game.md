---
title: Adding a game
summary: Write a CardGame and a Bot, register it, and you're done.
order: 30
group: Build
---
## 1. Write the rules
Create `packages/ftg_games/lib/src/<game>.dart` with a class that extends `CardGame`:

```dart
class MyGame extends CardGame {
  MyGame(super.names, {super.random});

  @override
  String get gameId => 'my-game';

  @override
  List<int> get awaiting => [/* seats that must act now */];

  @override
  List<MoveOption> moves(int seat) => [/* legal moves for seat */];

  @override
  void play(int seat, String moveId) {
    final move = requireMove(seat, moveId); // throws IllegalMove
    // ...apply it...
  }

  @override
  TableView view(int seat) => TableView(/* only what seat may see */);

  @override
  bool get isOver => /* ... */ false;

  @override
  List<int> get placements => [/* 0 is first, ties share */];
}
```

If your game is trick-taking, extend `TrickGame` instead and implement the auction and scoring hooks; for draw-and-discard games, extend `RummyGame`; for patience games, `SolitaireGame`.

## 2. Expose moves the UI can draw
Each `MoveOption` has a string `id` and a `label`, and is tied to the table by one of:

- `card`: tap that card in your hand,
- `pile` (and optionally `index`): tap that pile, or a card in it,
- neither: shown as a button.

When several moves share a card, the player picks between them by label. Use a `group` to keep related buttons together.

## 3. Keep the layout stable
Once a game starts, the table must not shift as the state changes. Give piles a fixed `capacity`, return the same list of piles all game, and set `TableView.seatPileCards` so seat boxes reserve their space. `app/test/layout_test.dart` guards this.

## 4. Add a computer player
Extend `Bot`. A bot receives only a `TableView`, the same thing a person in that seat would see, and returns a move id. `RandomBot` is a fine starting point; `BotLevel` (`easy`, `normal`, `hard`) lets you scale strength.

## 5. Register it
Add a `GameDefinition` to `gameRegistry` in `registry.dart`, and set the game's catalog entry (`packages/ftg_core/lib/src/catalog.dart`) to `GameStatus.playable`, with its player counts and `RatingMode` (`individual`, `teams` or `highScore`).

The playout tests pick it up automatically, and the server can host it online straight away.

Games with house rules (Gin Rummy) also set `configure`, which builds a game from a JSON `options` map, and `describeOptions`, which names the rules that differ from standard. The app sends the host's options when it creates a table, the server keeps them on the room, and rated tables always play standard rules.

## Special layouts
Most games need no UI code. Games with special layouts get their own widget, picked by a flag in `view.extra`: Solitaire games are drawn by `app/lib/ui/solitaire_board.dart` (`extra['solitaire']`), and Cribbage's pegging board by `app/lib/ui/peg_board.dart` (`extra['pegBoard']`).

## Credits
If you add a dependency, add it to `CREDITS.md` with its name, license and link.
