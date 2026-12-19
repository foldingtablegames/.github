![img](./assets/brand/banners/readme-header-dark.png)

Classic card games in the browser, alone against the computer or online with
friends. No accounts, no downloads: open the site and deal a hand. Claim a
name only if you want to be on the leaderboards.

**[Play now](https://foldingtable.cards/)** — 18 games on the
table today, from Bridge to Go Fish.

## The app: Folding Table

- **Fair computer players.** Bots see exactly what a person in their seat
  would see. They can't peek.
- **A table that holds still.** Once the cards are dealt, nothing jumps
  around. The layout only changes when you rotate or resize.
- **Play with anyone.** Share a five-letter code and deal in up to nine
  people, or let quick match seat you against players of similar rating.
- **Honest ratings.** Quick-match games are rated with TrueSkill, for solo
  players and partnerships alike.
- **Free software.** Every rule, bot and server is open source under the
  GNU GPL.

## Where to go

| Link | What it is |
| --- | --- |
| [foldingtable.games](https://foldingtable.games) | The project home page |
| [foldingtable.cards](https://foldingtable.cards/) | Play Folding Table in your browser |
| [docs.foldingtable.cards](https://docs.foldingtable.cards/) | Documentation: self-hosting and CapRover deployment |
| [Player guide](https://foldingtable.games/guide/) | Getting started, playing online, names and ratings |
| [Games](https://foldingtable.games/games/) | How every game is dealt, played and scored |
| [Developer docs](https://foldingtable.games/developers/) | Architecture, the `CardGame` interface, the server API, self-hosting |

## Repositories

| Repo | What's in it |
| --- | --- |
| [cards](https://github.com/foldingtablegames/cards) | The Flutter app, the game engines and bots, and the room server |
| [.github](https://github.com/foldingtablegames/.github) | This profile, the brand assets, and the site in [`site/`](https://github.com/foldingtablegames/.github/tree/main/site): game rules, the player guide, developer docs, license and credits |

## Hosting it yourself

One Docker Compose file in [`cards/deploy`](https://github.com/foldingtablegames/cards/tree/main/deploy)
runs the room server and the web app on your own machine.

## License

Folding Table Games is free software, licensed GPL-3.0-or-later. See
[LICENSE.md](https://github.com/foldingtablegames/cards/blob/main/LICENSE.md)
and
[CREDITS.md](https://github.com/foldingtablegames/cards/blob/main/CREDITS.md)
for the projects it is built on
