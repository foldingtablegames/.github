# Folding Table Games website

The website for [Folding Table Games](https://github.com/foldingtablegames/cards):
game rules, the player guide, developer docs, and the project's license and
credits. It links to the games themselves at
<https://foldingtablegames.github.io/cards/>.

## Build

Needs Node 20 or later.

```sh
npm ci
node build.mjs --cards ../cards   # path to a checkout of foldingtablegames/cards
npx serve _site
```

Without `--cards`, the build downloads `LICENSE.md` and `CREDITS.md` from the
cards repository's `main` branch.

| Variable | Default | Meaning |
| --- | --- | --- |
| `PLAY_URL` | `https://foldingtablegames.github.io/cards/` | Where "Play now" goes |
| `SITE_URL` | unset | Public base URL, for canonical links, social cards and the 404 page |

## Content

| Path | What it is |
| --- | --- |
| `src/content/games/*.md` | One rules page per game. Front matter: `title`, `family`, `players`, `rated`, `summary`, `order` |
| `src/content/guide/*.md` | Player guide |
| `src/content/developers/*.md` | Developer docs |
| `src/assets/` | Stylesheet, brand fonts (Inter, Inter Tight; SIL OFL), icons and logos |
| `build.mjs` | Renders everything into `_site/` with [marked](https://github.com/markedjs/marked) (MIT) |

The license and credits pages are rendered from the cards repository on every
build, so they always match the code.

## Deploy

`.github/workflows/pages.yml` builds and publishes to GitHub Pages on every
push to `main`, weekly, on manual runs, and on a `cards-updated`
`repository_dispatch` event. In **Settings → Pages**, set **Source** to
**GitHub Actions**.

## Design

Follows the Folding Table brand (`assets/brand` in the cards repository):
Ink, Paper and Table Red on a 12-column grid, Inter Tight for display type set
large and flush left, in the spirit of mid-century Swiss posters.

## License

GPL-3.0-or-later, like the rest of Folding Table Games.
