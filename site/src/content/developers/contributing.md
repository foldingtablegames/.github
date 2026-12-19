---
title: Contributing
summary: Issues, pull requests, licensing and the brand.
order: 60
---
Folding Table Games is free software under the [GNU General Public License v3.0 or later](../license.html). Contributions are welcome.

## Reporting a bug
Open an issue on [foldingtablegames/cards](https://github.com/foldingtablegames/cards/issues) with the game, what you expected, what happened, and your browser.

## Sending a change
1. Fork the repository and create a branch from the open `staging/vX.Y.Z` branch.
2. Make your change, with tests where it makes sense. New games get playout tests for free.
3. Run the checks from [Development setup](getting-started.html).
4. Open a pull request **against that staging branch**, not `main`, describing what changed and why. [Branches and releases](releases.html) explains how changes reach `main`.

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

## This website
This site lives in the [`site/` folder of foldingtablegames/.github](https://github.com/foldingtablegames/.github/tree/main/site). Game rules and these developer pages are Markdown files in `site/src/content/`, and every merge to `main` there publishes the site; the license and credits pages are rebuilt from the cards repository on every deploy.
