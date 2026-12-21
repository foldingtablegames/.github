---
title: Server API
summary: The JSON endpoints and WebSocket messages the room server speaks.
order: 40
group: Build
---
The room server is a Dart [shelf](https://pub.dev/packages/shelf) app. All responses are JSON and allow requests from any origin, so a web app hosted elsewhere can use it.

## HTTP
| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/api/health` | `{"ok": true, "rooms": n}` |
| `GET` | `/api/games` | Catalog: `id`, `name`, `min`, `max`, `status` |
| `GET` | `/api/names/<name>` | `{"name", "valid", "available"}` |
| `POST` | `/api/names` | Body `{"name", "label?"}`. Claims it: `{"name", "token"}`, or `400` (invalid) / `409` (taken). `label` names the device, e.g. "Firefox on Windows" |
| `GET` | `/api/leaderboard/<game>?limit=50` | `[{"name", "rating", "games", "wins"}]` (limit 1 to 200) |
| `GET` | `/api/highscores/<game>` | `[{"name", "score", "at"}]` |
| `POST` | `/api/highscores/<game>` | Body `{"name", "token", "score"}`. Only for high-score games |
| `GET` | `/api/players/<name>` | Public profile: `{"name", "private": false, "since", "ratings", "history"}` for accounts that switched it on, otherwise `{"name", "private": true}` |

The token returned when a name is claimed is the player's secret for that device; the server stores only its hash. Every signed-in device gets its own token.

## Optional accounts
Passkeys, recovery codes, device linking, an optional recovery email, profiles, friends, data export and deletion have their own endpoints, all JSON `POST`s that take `name` and `token` when they need a signed-in player. The full table, with the passkey (WebAuthn) details and server settings, is in [plans/accounts.md](https://github.com/foldingtablegames/cards/blob/main/plans/accounts.md) in the cards repository. What they store is set out in the [privacy policy](../privacy.html).

| Path | What it does |
| --- | --- |
| `/api/account` | Your name, devices, passkeys, friends, history |
| `/api/account/passkey/options`, `/api/account/passkey` | Add a passkey (the first one makes the account and returns a recovery code) |
| `/api/signin/options`, `/api/signin/passkey` | Sign in with a passkey |
| `/api/signin/recovery`, `/api/account/recovery` | Use, or replace, a recovery code |
| `/api/account/email`, `/api/signin/email`, `/api/signin/ticket` | Optional recovery email and emailed sign-in links |
| `/api/link/start`, `status`, `approve`, `redeem`, `claim` | Link a new device with a QR or short code, approved on a signed-in device |
| `/api/account/device/remove`, `/api/account/passkey/remove` | Sign out a device, remove a passkey |
| `/api/account/profile`, `/api/friends/add`, `/api/friends/remove` | Public-profile switch and friends |
| `/api/account/export`, `/api/account/delete` | Download or delete everything |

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
| `invite` | `to` | Account holders: send a friend who added you back this table's code |

### Server to client
| `t` | Meaning |
| --- | --- |
| `welcome` | Your `clientId`, `name`, and whether the name is claimed (`named`) |
| `room` | The table: code, seats, host, whether started, and `options` (house rules) if the host set any |
| `view` | Your `TableView` as JSON, including your legal moves |
| `queued` / `unqueued` | Quick match status |
| `result` | Final placements and rating changes |
| `invite` | A friend's table invite: `from`, `code`, `game` |
| `invited` | Your invite was delivered (`to`) |
| `error` | `message` explaining what went wrong |

## Data
Names, accounts, ratings and high scores live in `$DATA_DIR/ftg.json`, and the key for recovery-email hashes in `$DATA_DIR/secret.key`. Games in progress are kept in memory, so restarting the server ends open tables (ratings already earned are saved).
