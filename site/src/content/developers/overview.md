---
title: Architecture
summary: How the engines, server and app fit together.
order: 10
---
Folding Table is a Dart and Flutter monorepo, [foldingtablegames/cards](https://github.com/foldingtablegames/cards).

```
packages/cardhouse_core/   Shared deck, CardGame interface, TableView, bots
packages/cardhouse_games/  Rules engines + computer players for each game
packages/cardhouse_ui/     Theme system (decks, tables, avatars) + card widgets
packages/gin_rummy/        Gin Rummy's rules engine and computer players (used by cardhouse_games)
server/                    Room server: tables, quick match, names, ratings
app/                       Flutter app (web first): lobby and shared table
deploy/                    Docker Compose + Caddy for self-hosting
```

Package names, environment variables and Docker service names still say `cardhouse`, the project's working title, so existing servers and builds keep working.

## One interface for every game
Each game implements `CardGame` (`packages/cardhouse_core/lib/src/game.dart`):

- who is to act (`awaiting`),
- the legal moves as **string ids** (`moves(seat)`),
- `play(seat, moveId)`,
- and a `TableView` of what one seat may see (`view(seat)`).

Because of that, the same engine runs on your device against computer players and on the server for online tables, and one table screen draws every game. Computer players only ever see a `TableView`, so they can't peek at hidden cards.

## Shared assets
Every game uses the same 52-card deck (`Card`, with ids and codes compatible with Gin Rummy's engine) and the same card widgets (`packages/cardhouse_ui/lib/cards.dart`), drawn in the player's chosen [theme](themes.html).

## Families of games
Games that share mechanics share a base class:

| Base | File | Games |
| --- | --- | --- |
| `TrickGame` (+ `Partnerships`, `TrickBot`) | `trick.dart` | Spades, Bridge, Euchre, Oh Hell, Whist, Pinochle |
| `RummyGame` (tap-to-select melds) | `meld.dart` | Rummy, Rummy 500 |
| `SolitaireGame` | `solitaire.dart` | Klondike, FreeCell, Spider |

Hearts predates `TrickGame` and keeps its own trick logic. Canasta, Kings Corner, Cribbage and the shedding games stand alone.

## Open-source engines where the rules are deep
Texas Hold'em uses [`card_table_engine`](https://pub.dev/packages/card_table_engine) (MIT) for betting, side pots, showdowns, the hand evaluator and its Monte Carlo bots. Ratings use TrueSkill from [`matchmaker`](https://pub.dev/packages/matchmaker) (MIT).

## Online play
The server keeps the real game state and sends each player only their own view. Tables are identified by a 5-letter code. Games in progress live in memory; names, ratings and high scores are saved to one JSON file.
