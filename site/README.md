# Folding Table Games website

The website for [Folding Table Games](https://github.com/foldingtablegames/cards),
and the one home for all of its documentation: game rules, the player guide,
the developer docs, and the project's license, credits and privacy policy. It lives in the `site/` folder of the organization's `.github`
repository. It links to the games themselves at
<https://foldingtable.cards/>.

## Build

Needs Node 20 or later.

```sh
cd site
npm ci
node build.mjs --cards ../../cards   # path to a checkout of foldingtablegames/cards
npx serve _site
```

Without `--cards`, the build downloads `LICENSE.md` and `CREDITS.md` from the
cards repository's `main` branch.

| Variable | Default | Meaning |
| --- | --- | --- |
| `PLAY_URL` | `https://foldingtable.cards/` | Where "Play now" goes |
| `SITE_URL` | unset | Public base URL, for canonical links, social cards and the 404 page |
| `SITE_PDFS` | unset | `1` links the PDF copies of the rules and player guide; then run `node pdf.mjs` to print them |

### PDFs

`node pdf.mjs`, run after a build, prints each game's rules, every game's
rules together (`games/all.html`) and the player guide (`guide/all.html`) to
PDF files in `_site/` with headless Chrome. It uses `$CHROME`, or Google
Chrome or Chromium from the `PATH`. The deploy workflow runs it on GitHub's
runners, which come with Chrome.

## Content

| Path | What it is |
| --- | --- |
| `src/content/games/*.md` | One rules page per game. Front matter: `title`, `family`, `players`, `rated`, `summary`, `order` |
| `src/content/guide/*.md` | Player guide, written for people who just want to play. Front matter: `title`, `summary`, `order` |
| `src/content/developers/*.md` | Developer docs: code, hosting and releases. Front matter adds `group` (`Build`, `Host` or `Project`), which sets the heading it is listed under |
| `src/assets/` | Stylesheet, brand fonts (Inter, Inter Tight; SIL OFL), icons and logos |
| `build.mjs` | Renders everything into `_site/` with [marked](https://github.com/markedjs/marked) (MIT) |
| `pdf.mjs` | Prints the PDF copies of the rules and the player guide |

The player guide and the developer docs share one sidebar, players first, so
they read as one set of docs. The license, credits and privacy pages are
rendered from the cards repository on every build, so they always match the
code.

docs.foldingtable.cards, which used to carry the self-hosting and CapRover
pages, now only redirects here (it is built from `docs/` in the cards
repository).

## Deploy

The public site at <https://foldingtable.games> is built and published to
GitHub Pages by `.github/workflows/deploy.yml` at the root of this
repository (**Deploy the Folding Table Games site**). It runs on every push
to `main` that touches `site/`, the workflow or `profile/`, once a day (the
license and credits pages are re-rendered from the cards repository, so they
can go stale), and by hand from the Actions tab. No tokens or secrets are
needed.

This folder used to be its own repository, foldingtablegames/website; its
history was merged in here, so `git log site/` shows it.

## Design

Follows the Folding Table brand (`assets/brand` in the cards repository):
Ink, Paper and Table Red on a 12-column grid, Inter Tight for display type set
large and flush left, in the spirit of mid-century Swiss posters.

## License

GPL-3.0-or-later, like the rest of Folding Table Games.
