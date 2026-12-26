---
title: Architecture
summary: How the engines, server and app fit together.
order: 10
group: Build
---
Folding Table is a Dart and Flutter monorepo, [foldingtablegames/cards](https://github.com/foldingtablegames/cards).

```
packages/ftg_core/   Shared deck, CardGame interface, TableView, bots
packages/ftg_games/  Rules engines + computer players for each game
packages/ftg_ui/     Theme system (decks, tables, avatars) + card widgets
packages/gin_rummy/        Gin Rummy's rules engine and computer players (used by ftg_games)
server/                    Room server: tables, quick match, names, ratings
app/                       Flutter app (web first): lobby and shared table
deploy/                    Docker Compose + Caddy for self-hosting
```

Package names, environment variables and Docker service names use `ftg`. Until v0.3.0 the server still reads the old `CARDHOUSE_*` variables and `cardhouse.json`, and the app moves players' saved `cardhouse.*` settings to `ftg.*`, so servers and players carry over from the project's working title.

## One interface for every game
Each game implements `CardGame` (`packages/ftg_core/lib/src/game.dart`):

- who is to act (`awaiting`),
- the legal moves as **string ids** (`moves(seat)`),
- `play(seat, moveId)`,
- and a `TableView` of what one seat may see (`view(seat)`).

Because of that, the same engine runs on your device against computer players and on the server for online tables, and one table screen draws every game. Computer players only ever see a `TableView`, so they can't peek at hidden cards.

## Shared assets
Every game uses the same 52-card deck (`Card`, with ids and codes compatible with Gin Rummy's engine) and the same card widgets (`packages/ftg_ui/lib/cards.dart`), drawn in the player's chosen [theme](themes.html).

## Families of games
Games that share mechanics share a base class:

| Base | File | Games |
| --- | --- | --- |
| `TrickGame` (+ `Partnerships`, `TrickBot`) | `trick.dart` | Spades, Bridge, Euchre, Oh Hell, Whist, Pinochle, Hearts |
| `RummyGame` (tap-to-select melds) | `meld.dart` | Rummy, Rummy 500 |
| `SolitaireGame` | `solitaire.dart` | Klondike, FreeCell, Spider |

Hearts uses `TrickGame` with the pass in place of an auction, and keeps its own computer player, since it plays to avoid points rather than to win or duck tricks. Canasta, Kings Corner, Cribbage and the shedding games stand alone.

## Open-source engines where the rules are deep
Texas Hold'em uses [`card_table_engine`](https://pub.dev/packages/card_table_engine) (MIT) for betting, side pots, showdowns, the hand evaluator and its Monte Carlo hand strength estimate. Ratings use TrueSkill from [`matchmaker`](https://pub.dev/packages/matchmaker) (MIT), which handles one-on-one, free-for-all and partnership games alike.

## Computer play styles in poker
How computer players bet comes from our own `PokerBrain` (`packages/ftg_games/lib/src/poker_brain.dart`), steered by a `PlayStyle` per seat (`play_style.dart`): nine attributes from 0 to 1 in six categories, read from a `.conf` file the server keeps in `DATA_DIR/play-styles.conf` (see [Self-hosting](self-hosting.html#computer-play-styles-in-poker)). A new poker variant only has to work out its hand strength and fill in a `PokerSpot` to get the same styles. Development and release-candidate copies of the app show a **Computer play styles** editor on the game's setup screen for trying styles out.

## Online play
The server keeps the real game state and sends each player only their own view. Tables are identified by a 5-letter code. Games in progress live in memory; names, ratings and high scores are saved to one JSON file. How this looks to players is in [Playing online](../guide/online-play.html), and the endpoints and messages are in the [Server API](server-api.html).
