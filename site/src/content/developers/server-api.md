---
title: Server API
summary: The JSON endpoints and WebSocket messages the room server speaks.
order: 40
---
The room server is a Dart [shelf](https://pub.dev/packages/shelf) app. All responses are JSON and allow requests from any origin, so a web app hosted elsewhere (such as GitHub Pages) can use it.

## HTTP
| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/api/health` | `{"ok": true, "rooms": n}` |
| `GET` | `/api/games` | Catalog: `id`, `name`, `min`, `max`, `status` |
| `GET` | `/api/names/<name>` | `{"name", "valid", "available"}` |
| `POST` | `/api/names` | Body `{"name"}`. Claims it: `{"name", "token"}`, or `400` (invalid) / `409` (taken) |
| `GET` | `/api/leaderboard/<game>?limit=50` | `[{"name", "rating", "games", "wins"}]` (limit 1 to 200) |
| `GET` | `/api/highscores/<game>` | `[{"name", "score", "at"}]` |
| `POST` | `/api/highscores/<game>` | Body `{"name", "token", "score"}`. Only for high-score games |
| `GET` | `/api/players/<name>` | `{"name", "since", "ratings": {game: {"rating", "games", "wins"}}}` |

The token returned when a name is claimed is the player's secret; the server stores only its hash.

## WebSocket
Connect to `/ws`. Every message is a JSON object with a type in `t`.

### Client to server
| `t` | Fields | Meaning |
| --- | --- | --- |
| `hello` | `clientId`, `name?`, `token?` | Identify. A matching `clientId` retakes a seat after a reload |
| `create` | `game`, `players?`, `rated?`, `botLevel?`, `options?` | Create a table and sit at it as host. `options` are house rules for games that have them (Gin Rummy: `GameRules.toJson()`); rated tables ignore them |
| `join` | `code` | Join a table by its 5-letter code (as a spectator once started) |
| `leave` | | Leave the current table |
| `start` | | Host only: start, filling open seats with bots |
| `move` | `id` | Play a move id from your current view |
| `queue` | `game`, `players?` | Join quick match |
| `unqueue` | | Leave quick match |

### Server to client
| `t` | Meaning |
| --- | --- |
| `welcome` | Your `clientId`, `name`, and whether the name is claimed (`named`) |
| `room` | The table: code, seats, host, whether started, and `options` (house rules) if the host set any |
| `view` | Your `TableView` as JSON, including your legal moves |
| `queued` / `unqueued` | Quick match status |
| `result` | Final placements and rating changes |
| `error` | `message` explaining what went wrong |

## Data
Names, ratings and high scores live in `$DATA_DIR/cardhouse.json`. Games in progress are kept in memory, so restarting the server ends open tables (ratings already earned are saved).
