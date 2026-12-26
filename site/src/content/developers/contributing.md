---
title: Contributing
summary: Issues, pull requests, licensing and the brand.
order: 60
group: Project
---
Folding Table Games is free software under the [GNU General Public License v3.0 or later](../license.html). Contributions are welcome.

## Reporting a bug
Open an issue on [foldingtablegames/cards](https://github.com/foldingtablegames/cards/issues) with the game, what you expected, what happened, and your browser.

## Sending a change
1. Find the issue's target version in its [milestone](https://github.com/foldingtablegames/cards/milestones), for example `v0.5.0`.
2. Fork the repository and create a branch from that version's `develop/vX.Y.Z` branch, named `develop/vX.Y.Z-<feature>`.
3. Make your change, with tests where it makes sense. New games get playout tests for free.
4. Run the checks from [Development setup](getting-started.html).
5. Open a pull request **against `develop/vX.Y.Z`**, not `staging/…` or `main`, describing what changed and why and linking the issue. [Branches and releases](releases.html) explains how changes reach `main`.

By contributing you agree your work is released under the GPL-3.0-or-later.

## Dependencies
Every dependency must be GPL-compatible. Add any new one to `CREDITS.md` with its name, license and link.

## Brand
The brand lives in `assets/brand`: the mark (a Table Red tabletop over crossed Ink legs), logos, platform icons and colour tokens.

| Name | Hex | Use |
| --- | --- | --- |
| Ink | `#1F1E1C` | Text, mark, primary UI |
| Paper | `#F1EEE7` | Main background |
| Chalk | `#FAF8F4` | Cards, raised surfaces |
| Stone | `#D9D4CA` | Rules, borders, dividers |
| Graphite | `#6E6B65` | Secondary text |
| Table Red | `#A9554A` | Accent (the tabletop) |
| Felt | `#5A6B5F` | Play surface, quiet fills |

Type is Inter Tight Semibold for display (−2% tracking, sentence case, flush left) and Inter for text, both under the SIL Open Font License.

## These docs
Every page of documentation, for players and developers alike, lives on this site. Its source is the [`site/` folder of foldingtablegames/.github](https://github.com/foldingtablegames/.github/tree/main/site): game rules, the player guide and these developer pages are Markdown files in `site/src/content/` (`games/`, `guide/` and `developers/`), and every merge to `main` there publishes the site. The license, credits and privacy pages are rebuilt from the cards repository on every deploy.

Player pages go in `guide/`, written for someone who just wants to play. Anything about code, hosting or releases goes in `developers/`. Internal plans and design notes stay in the cards repository's [`plans/`](https://github.com/foldingtablegames/cards/tree/main/plans) folder and are not published.
