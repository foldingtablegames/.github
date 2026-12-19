# Folding Table Games website

The website for [Folding Table Games](https://github.com/foldingtablegames/cards):
game rules, the player guide, developer docs, and the project's license and
credits. It links to the games themselves at
<https://foldingtable.cards/>.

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
| `PLAY_URL` | `https://foldingtable.cards/` | Where "Play now" goes |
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

The public site at <https://foldingtable.games> is built and published by
the **Deploy the Folding Table Games site** workflow in
[`foldingtablegames/.github`](https://github.com/foldingtablegames/.github),
which pulls this repository in as its `site` submodule. It runs daily, by
hand, and on every push to `main` here:
`.github/workflows/deploy-site.yml` starts it and passes the merged commit.

That needs one repository secret, `FTG_DEPLOY_TOKEN`: a fine-grained
personal access token with

- **Resource owner:** `foldingtablegames`
- **Repository access:** only `foldingtablegames/.github`
- **Repository permissions:** Actions, Read and write (Metadata, Read-only,
  is added automatically)

Add it under **Settings → Secrets and variables → Actions → New repository
secret**. When the token expires, replace the secret with a new one.

`.github/workflows/pages.yml` only publishes a redirect from this
repository's retired Pages address to the new site.

## Design

Follows the Folding Table brand (`assets/brand` in the cards repository):
Ink, Paper and Table Red on a 12-column grid, Inter Tight for display type set
large and flush left, in the spirit of mid-century Swiss posters.

## License

GPL-3.0-or-later, like the rest of Folding Table Games.
