// Builds the Folding Table Games website into _site/.
//
//   node build.mjs [--cards <path to a checkout of foldingtablegames/cards>]
//
// Pages come from Markdown in src/content: game rules, the player guide and
// the developer docs. This site is the one home for all Folding Table
// documentation; the player guide and developer docs share one sidebar. The license and credits pages are rendered from
// LICENSE.md and CREDITS.md in the cards repository, so they always match the
// code. Every link is relative, so the site works at any base path
// (the Folding Table Games domain, served from the
// foldingtablegames/.github repository, or a custom domain).

import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, '_site');
const content = path.join(root, 'src', 'content');

const args = process.argv.slice(2);
const argValue = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const config = {
  playUrl: process.env.PLAY_URL || 'https://foldingtable.cards/',
  cardsRepo: 'https://github.com/foldingtablegames/cards',
  siteRepo: 'https://github.com/foldingtablegames/.github/tree/main/site',
  // Where each page's Markdown lives, for the "Source" links (cards#88).
  siteSource: 'https://github.com/foldingtablegames/.github/blob/main/site/src/content',
  siteEdit: 'https://github.com/foldingtablegames/.github/edit/main/site/src/content',
  siteUrl: (process.env.SITE_URL || '').replace(/\/$/, ''),
  cardsDir: argValue('--cards') || process.env.CARDS_DIR,
  year: new Date().getUTCFullYear(),
  // Link the PDF copies of the rules and the player guide. The deploy
  // workflow sets this and makes the PDFs with pdf.mjs after the build
  // (cards#86); a local build leaves the links out.
  pdfs: process.env.SITE_PDFS === '1',
};

// Games that are on the roadmap but not playable yet.
const comingSoon = [
  ['Golf (6-card)', 'Matching'],
  ['Cheat', 'Shedding'],
  ['Deuces', 'Shedding'],
  ['Deuces, European rules', 'Shedding'],
  ['Acey Deucey', 'Betting'],
  ['Five-Card Draw, Omaha, Seven-Card Stud', 'Poker'],
  ['Pyramid, Golf, Yukon solitaire', 'Solitaire'],
  ['Speed (Spit)', 'Real-time'],
];

// Families grouped into four even columns for listings.
const homeGroups = [
  ['Trick-taking', ['Trick-taking']],
  ['Rummy', ['Rummy']],
  ['Family classics', ['Shedding', 'Fishing', 'Matching', 'Cribbage']],
  ['Poker and patience', ['Poker', 'Banking', 'Solitaire']],
];

// ---------------------------------------------------------------- helpers

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const slugify = (s) =>
  s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function frontMatter(src) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(src);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) {
      const v = line.slice(i + 1).trim();
      const k = line.slice(0, i).trim();
      data[k] = k === 'order' ? Number(v) : v;
    }
  }
  return { data, body: src.slice(m[0].length) };
}

/** A Markdown renderer that ids headings and collects them for a contents list. */
function markdown({ rewriteLink = (h) => h } = {}) {
  const headings = [];
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const id = slugify(html);
        if (depth === 2) headings.push({ id, text: html.replace(/<[^>]+>/g, '') });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const target = rewriteLink(href);
        const external = /^https?:/.test(target);
        return `<a href="${esc(target)}"${title ? ` title="${esc(title)}"` : ''}${external ? ' rel="noopener"' : ''}>${text}</a>`;
      },
    },
  });
  return { render: (src) => marked.parse(src), headings };
}

// The mark: a Table Red tabletop over crossed legs (72 x 54 units).
// Legs default to the text colour, so the mark follows light and dark mode.
const mark = (legs = 'currentColor', top = '#A9554A', label = '') =>
  `<svg viewBox="0 0 72 54" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}><rect width="72" height="10" fill="${top}"/><polygon fill="${legs}" points="10,10 20,10 62,54 52,54"/><polygon fill="${legs}" points="52,10 62,10 20,54 10,54"/></svg>`;

// The header's theme button: a moon to switch to dark, a sun to switch to
// light (cards#85). Feather icons (MIT), drawn in the text colour.
const themeIcons = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g></svg>';

// Drawn rather than typed: the → glyph sits on the x-height, below the
// optical centre of the button label.
const arrow = '<span class="arrow" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M0 6h14.5M9.5 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.75"/></svg></span>';

// The small chevron after a menu entry that opens a sub-menu.
const caret = '<span class="caret" aria-hidden="true"><svg viewBox="0 0 9 6"><path d="M.75 .9 4.5 4.6 8.25 .9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>';

// ---------------------------------------------------------------- layout

// Main menu. An entry with a list instead of a link opens a sub-menu; it reads
// as the current section when any page under it is.
const nav = [
  ['Games', 'games/index.html', 'games'],
  ['Guide', 'guide/index.html', 'guide'],
  ['About', [
    ['Developers', 'developers/index.html', 'developers'],
    ['License', 'license.html', 'license'],
    ['Credits', 'credits.html', 'credits'],
  ]],
  ['Privacy', 'privacy.html', 'privacy'],
];

function layout({ file, title, description, section, body, noindex = false }) {
  const depth = file.split('/').length - 1;
  const r = (p) => '../'.repeat(depth) + p;
  const fullTitle = title ? `${title} · Folding Table Games` : 'Folding Table Games · Classic card games in your browser';
  const desc = description || 'Classic card games in your browser, alone or with friends. Free, open source, and no account needed.';
  const canonical = config.siteUrl ? `${config.siteUrl}/${file.replace(/index\.html$/, '')}` : '';
  const image = config.siteUrl ? `${config.siteUrl}/assets/img/social-card-1200x630.png` : r('assets/img/social-card-1200x630.png');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#F1EEE7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#1A1917" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<script>try{var t=localStorage.getItem('ftg.site.theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="Folding Table Games">
<meta property="og:title" content="${esc(title || 'Folding Table Games')}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r('assets/icons/favicon.ico')}" sizes="any">
<link rel="icon" href="${r('assets/icons/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r('assets/icons/apple-touch-icon.png')}">
<link rel="preload" href="${r('assets/fonts/inter-tight-latin-600-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r('assets/site.css')}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap grid">
    <a class="brand" href="${r('index.html')}">${mark()}<span>Folding Table Games</span></a>
    <div class="head-links">
    <nav class="nav" aria-label="Main">
      ${nav.map(([label, target, key]) => {
        if (!Array.isArray(target)) {
          const cls = ['top', key === 'privacy' && 'privacy', section === key && 'active'].filter(Boolean).join(' ');
          return `<a class="${cls}" href="${r(target)}"${section === key ? ' aria-current="page"' : ''}>${label}</a>`;
        }
        const id = `menu-${label.toLowerCase()}`;
        const here = target.some(([, , k]) => k === section);
        return `<div class="menu${here ? ' active' : ''}"><button class="top menu-toggle" type="button" aria-expanded="false" aria-controls="${id}">${label}${caret}</button><ul class="submenu" id="${id}">${target
          .map(([l, h, k]) => `<li><a href="${r(h)}"${section === k ? ' aria-current="page"' : ''}>${l}</a></li>`)
          .join('')}</ul></div>`;
      }).join('\n      ')}
    </nav>
    <button class="theme-toggle" type="button" aria-label="Switch to dark mode" title="Switch to dark mode" hidden>${themeIcons}</button>
    <a class="play" href="${esc(config.playUrl)}">Play now</a>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap grid">
    <div class="f-brand">${mark('#F1EEE7', '#A9554A')}<p>Classic card games for the folding table. Free software, no account needed, and your details are never shared or sold.</p></div>
    <div class="f-col"><h2>Play</h2><ul><li><a href="${esc(config.playUrl)}">Open Folding Table</a></li><li><a href="${r('games/index.html')}">All games</a></li><li><a href="${r('guide/index.html')}">Player guide</a></li><li><a href="${r('guide/faq.html')}">Questions and answers</a></li></ul></div>
    <div class="f-col"><h2>Build</h2><ul><li><a href="${r('developers/index.html')}">Developer docs</a></li><li><a href="${r('developers/self-hosting.html')}">Self-hosting</a></li><li><a href="${r('developers/roadmap.html')}">Roadmap</a></li></ul></div>
    <div class="f-col"><h2>Source</h2><ul><li><a href="${config.cardsRepo}">Games repository</a></li><li><a href="${config.cardsRepo}/issues">Report a bug</a></li><li><a href="${config.siteRepo}">This website</a></li></ul></div>
    <div class="f-col"><h2>Legal</h2><ul><li><a href="${r('license.html')}">License (GPL-3.0)</a></li><li><a href="${r('credits.html')}">Credits</a></li><li><a href="${r('privacy.html')}">Privacy policy</a></li></ul></div>
    <div class="f-legal"><span>Folding Table Games is free software, licensed under the GNU GPL v3.0 or later.</span><span>Set in Inter and Inter Tight.</span></div>
  </div>
</footer>
<script src="${r('assets/nav.js')}" defer></script>
<script src="${r('assets/theme.js')}" defer></script>
</body>
</html>
`;
}

function pageHead({ crumbs, title, summary, facts }) {
  return `<section class="page-head"><div class="wrap grid">
  <div class="crumbs">${crumbs}</div>
  <div class="titles"><h1>${title}</h1>${summary ? `<p class="summary">${summary}</p>` : ''}</div>
  ${facts ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
</div></section>`;
}

function docPage({ sidebar, html, headings, extra = '' }) {
  const toc = headings.length > 2
    ? `<aside class="toc"><nav aria-label="On this page"><h2>On this page</h2><ul>${headings.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ul></nav></aside>`
    : '';
  return `<div class="doc"><div class="wrap grid">
  <aside class="sidebar">${sidebar}</aside>
  <article class="prose">${html}${extra}</article>
  ${toc}
</div></div>`;
}

// Links from a page to its own Markdown and, for a game, to the rules engine
// in the cards repository, so readers can check or improve either
// (cards#88).
function sourceLinks(file, code = []) {
  const links = [
    [`${config.siteSource}/${file}`, 'Page source'],
    [`${config.siteEdit}/${file}`, 'Suggest an edit'],
    ...code,
  ];
  return `<p class="source-links"><small>${links.map(([href, label]) => `<a href="${esc(href)}" rel="noopener">${esc(label)}</a>`).join(' · ')}</small></p>`;
}

// A game's rules engine in the cards repository. Most games live in a file
// named after the page; a page can name another with `source:` in its front
// matter (the Rummy family shares meld.dart).
const engineLink = (g) => {
  const file = g.source || `${g.slug.replace(/-/g, '_')}.dart`;
  return [`${config.cardsRepo}/blob/main/packages/ftg_games/lib/src/${file}`, 'Rules engine'];
};

// ---------------------------------------------------------------- content

async function loadSection(dir) {
  const files = (await readdir(path.join(content, dir))).filter((f) => f.endsWith('.md'));
  const pages = [];
  for (const f of files) {
    const { data, body } = frontMatter(await readFile(path.join(content, dir, f), 'utf8'));
    pages.push({ slug: f.replace(/\.md$/, ''), ...data, body });
  }
  return pages.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title));
}

async function cardsFile(name) {
  if (config.cardsDir) {
    const p = path.join(config.cardsDir, name);
    if (existsSync(p)) return readFile(p, 'utf8');
  }
  const url = `https://raw.githubusercontent.com/foldingtablegames/cards/main/${name}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not read ${name}: pass --cards <checkout> (fetch ${url} gave ${res.status})`);
  return res.text();
}

// Links inside LICENSE.md / CREDITS.md are relative to the cards repository.
const cardsLink = (href) => {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  if (/^LICENSE(\.md)?$/i.test(href)) return 'license.html';
  if (/^CREDITS(\.md)?$/i.test(href)) return 'credits.html';
  if (/^PRIVACY(\.md)?$/i.test(href)) return 'privacy.html';
  return `${config.cardsRepo}/blob/main/${href.replace(/^\.\//, '')}`;
};

// ---------------------------------------------------------------- pages

const pages = [];
const emit = (file, html) => pages.push([file, html]);

function buildHome(games) {
  const families = new Map(homeGroups.map(([name, fs]) => [name, games.filter((g) => fs.includes(g.family))]));
  const fams = homeGroups.map(([name]) => name);

  // Names for the rotating headline, Hearts first (also the no-JavaScript text).
  const rotation = ['Hearts', ...games.map((g) => g.title).filter((t) => t !== 'Hearts')].map((t) => t.replace(/'/g, '’'));

  const body = `
<section class="hero">
  <div class="hero-mark" aria-hidden="true">${mark()}</div>
  <div class="wrap grid">
    <h1 class="hero-title" aria-label="Let’s play a round of cards.">
      <span aria-hidden="true">Let’s play a round&nbsp;of</span>
      <span class="flip" aria-hidden="true" data-games="${esc(JSON.stringify(rotation))}"><span class="flip-face">${esc(rotation[0])}<span class="flip-dot">.</span></span></span>
    </h1>
    <div class="hero-meta">
      <div class="col"><strong>Alone or with friends</strong><p>Play the computer, or share a five-letter code and deal in up to nine friends.</p></div>
      <div class="col"><strong>No account needed, no downloads</strong><p>It runs in your browser, and your details are <a href="privacy.html">never shared or sold</a>.</p></div>
      <div class="col"><strong>Free software</strong><p>Every rule, bot and server is open source under the GNU GPL.</p></div>
      <div class="cta"><a class="btn" href="${esc(config.playUrl)}">Play now ${arrow}</a></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap grid">
    <div class="count"><div class="big">${games.length}</div><div class="words">games on the table today, from Bridge to Go Fish.</div></div>
    <div class="game-index">
      ${fams.map((f) => `<div class="family"><h3>${esc(f)}</h3><ul>${families.get(f).map((g) => `<li><a href="games/${g.slug}.html">${esc(g.title)}</a><small>${esc(g.players.replace(/ \(.*\)/, ''))}</small></li>`).join('')}</ul></div>`).join('\n      ')}
      <div class="family soon"><h3>Coming next</h3><ul>${comingSoon.map(([n]) => `<li>${esc(n)}</li>`).join('')}</ul></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap grid">
    <div class="blocks">
      <a class="block dark" href="${esc(config.playUrl)}"><span class="n">01</span><span class="corner">${mark('#F1EEE7')}</span><h3>Play</h3><p>Open Folding Table in your browser and deal a hand.</p></a>
      <a class="block" href="games/index.html"><span class="n">02</span><h3>Learn the rules</h3><p>How every game is dealt, played and scored, exactly as Folding Table plays it.</p></a>
      <a class="block" href="developers/index.html"><span class="n">03</span><h3>Build with us</h3><p>Architecture, the CardGame interface, the server API and self-hosting.</p></a>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap grid">
    <div class="principles">
      <div class="principle"><h3>Fair computer players</h3><p>Bots see exactly what a person in their seat would see. They can't peek.</p></div>
      <div class="principle"><h3>A table that holds still</h3><p>Once the cards are dealt, nothing jumps around. The layout only changes when you rotate or resize.</p></div>
      <div class="principle"><h3>Honest ratings</h3><p>Quick-match games are rated with TrueSkill, for solo players and partnerships alike.</p></div>
      <div class="principle"><h3>Host it yourself</h3><p>One Docker Compose file runs the room server and the web app on your own machine.</p></div>
    </div>
  </div>
</section>
<script src="assets/flip.js" defer></script>`;
  emit('index.html', layout({ file: 'index.html', body }));
}

function sectionSidebar(groups, current, prefix = '') {
  return `<nav aria-label="Section">${groups
    .map(([heading, items]) => `<h2>${esc(heading)}</h2><ul>${items
      .map(([label, href]) => `<li><a href="${prefix}${href}"${href === current ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`)
      .join('')}</ul>`)
    .join('')}</nav>`;
}

function pager(list, i, base = '') {
  const prev = list[i - 1], next = list[i + 1];
  if (!prev && !next) return '';
  return `<nav class="pager" aria-label="Pages">${prev ? `<a class="prev" href="${base}${prev.slug}.html"><span>Previous</span><strong>${esc(prev.title)}</strong></a>` : ''}${next ? `<a class="next" href="${base}${next.slug}.html"><span>Next</span><strong>${esc(next.title)}</strong></a>` : ''}</nav>`;
}

function buildGames(games) {
  const byFamily = homeGroups.map(([name, fs]) => [name, games.filter((g) => fs.includes(g.family))]).filter(([, l]) => l.length);
  const sidebarGroups = byFamily.map(([f, l]) => [f, l.map((g) => [g.title, `${g.slug}.html`])]);
  const ordered = byFamily.flatMap(([, l]) => l);

  // Index
  const offline = `<p class="offline">To print the rules or keep them offline, ${config.pdfs
    ? 'download <a href="folding-table-rules.pdf" download>every game\'s rules as one PDF</a>, or open a game for its own PDF.'
    : 'open <a href="all.html">every game\'s rules on one page</a> and print it.'}</p>`;
  const indexBody = offline + byFamily
    .map(([f, l]) => `<h2 id="${slugify(f)}">${esc(f)}</h2><ul class="card-list">${l
      .map((g) => `<li><a href="${g.slug}.html"><strong>${esc(g.title)}</strong><span>${esc(g.summary)}</span><small>${esc(g.players)}</small></a></li>`)
      .join('')}</ul>`)
    .join('\n') +
    `<h2 id="coming-next">Coming next</h2><ul class="card-list">${comingSoon.map(([n, f]) => `<li><a href="../developers/roadmap.html"><strong>${esc(n)}</strong><span>${esc(f)}</span><small>On the roadmap</small></a></li>`).join('')}</ul>`;
  // Every game's rules on one page, for printing and for the all-rules PDF
  // (cards#86). Not linked from the menus; search engines skip it.
  const allRules = ordered.map((g) => {
    const md = markdown();
    return `<section class="print-game"><h1>${esc(g.title)}</h1><p class="summary">${esc(g.summary)}</p><p class="print-facts">${esc(g.players)} · ${esc(g.family)}</p>${md.render(g.body)}</section>`;
  }).join('\n');
  emit('games/all.html', layout({
    file: 'games/all.html', title: 'All rules', section: 'games', noindex: true,
    description: 'Every game\'s rules in Folding Table, on one page for printing.',
    body: `<div class="wrap"><article class="prose print-book"><section class="print-cover"><h1>Folding Table rules</h1><p class="summary">How every game is dealt, played and scored, exactly as Folding Table plays it. From ${esc(config.siteUrl || 'foldingtable.games')}.</p></section>${allRules}</article></div>`,
  }));

  emit('games/index.html', layout({
    file: 'games/index.html', title: 'Games', section: 'games',
    description: 'Rules for every game in Folding Table: trick-taking, rummy, poker, cribbage, solitaire and more.',
    body: pageHead({ crumbs: '<a href="../index.html">Home</a>', title: 'Games', summary: 'How every game is dealt, played and scored, exactly as Folding Table plays it.' }) +
      docPage({ sidebar: sectionSidebar(sidebarGroups, ''), html: indexBody, headings: byFamily.map(([f]) => ({ id: slugify(f), text: f })) }),
  }));

  // One page per game
  ordered.forEach((g, i) => {
    const md = markdown();
    const html = md.render(g.body);
    const extra = `<div class="play-line"><a class="btn" href="${esc(config.playUrl)}">Play ${esc(g.title)} ${arrow}</a><a class="btn ghost" href="../guide/index.html">Player guide</a>${config.pdfs ? `<a class="btn ghost" href="${g.slug}.pdf" download>Download PDF</a>` : ''}</div>` +
      sourceLinks(`games/${g.slug}.md`, [engineLink(g)]) + pager(ordered, i);
    emit(`games/${g.slug}.html`, layout({
      file: `games/${g.slug}.html`, title: `${g.title} rules`, section: 'games', description: `${g.title}: ${g.summary} How to play ${g.title} in Folding Table.`,
      body: pageHead({
        crumbs: `<a href="../index.html">Home</a> / <a href="index.html">Games</a>`,
        title: esc(g.title), summary: esc(g.summary),
        facts: [['Players', g.players], ['Family', g.family], ['Rated', g.rated]],
      }) + docPage({ sidebar: sectionSidebar(sidebarGroups, `${g.slug}.html`), html, headings: md.headings, extra }),
    }));
  });
}

// The player guide and the developer docs share one sidebar, players first,
// so the documentation reads as one set. Every page using it sits one folder
// deep (guide/ or developers/), so links go up a level.
const devGroups = [
  ['Build', 'Build and extend'],
  ['Host', 'Host your own'],
  ['Project', 'Project and releases'],
];

function docsSidebar(guide, devs, current) {
  const groups = [
    ['Player guide', [['Overview', 'guide/index.html'], ...guide.map((p) => [p.title, `guide/${p.slug}.html`]), ['Game rules', 'games/index.html']]],
    ['Developers', [['Overview', 'developers/index.html'], ...devs.map((p) => [p.title, `developers/${p.slug}.html`])]],
  ];
  return sectionSidebar(groups, current, '../');
}

function buildDocSection({ dir, title, summary, list, intro, outro = '', key, sidebar, grouped }) {
  const cards = (items) => `<ul class="card-list">${items.map((p) => `<li><a href="${p.slug}.html"><strong>${esc(p.title)}</strong><span>${esc(p.summary)}</span></a></li>`).join('')}</ul>`;
  const indexHeadings = [];
  const listHtml = grouped
    ? grouped.map(([g, label]) => {
      const items = list.filter((p) => p.group === g);
      if (!items.length) return '';
      const id = slugify(label);
      indexHeadings.push({ id, text: label });
      return `<h2 id="${id}">${esc(label)}</h2>${cards(items)}`;
    }).join('\n')
    : cards(list);
  const offline = key !== 'guide' ? '' : `<p class="offline">To print the guide or keep it offline, ${config.pdfs
    ? '<a href="player-guide.pdf" download>download it as a PDF</a>'
    : 'open <a href="all.html">the whole guide on one page</a> and print it'}.</p>`;
  const indexHtml = `${intro}${offline}${listHtml}${outro}`;
  emit(`${dir}/index.html`, layout({
    file: `${dir}/index.html`, title, section: key, description: summary,
    body: pageHead({ crumbs: '<a href="../index.html">Home</a>', title: esc(title), summary: esc(summary) }) +
      docPage({ sidebar: sidebar(`${dir}/index.html`), html: indexHtml, headings: indexHeadings }),
  }));

  // The player guide on one page, for printing and its PDF (cards#86).
  if (key === 'guide') {
    const all = list.map((p) => `<section class="print-game"><h1>${esc(p.title)}</h1><p class="summary">${esc(p.summary)}</p>${markdown().render(p.body)}</section>`).join('\n');
    emit(`${dir}/all.html`, layout({
      file: `${dir}/all.html`, title: `${title}, all pages`, section: key, noindex: true, description: summary,
      body: `<div class="wrap"><article class="prose print-book"><section class="print-cover"><h1>Folding Table ${esc(title.toLowerCase())}</h1><p class="summary">${esc(summary)}</p></section>${all}</article></div>`,
    }));
  }

  list.forEach((p, i) => {
    const md = markdown();
    const html = md.render(p.body);
    emit(`${dir}/${p.slug}.html`, layout({
      file: `${dir}/${p.slug}.html`, title: p.title, section: key, description: p.summary,
      body: pageHead({ crumbs: `<a href="../index.html">Home</a> / <a href="index.html">${esc(title)}</a>`, title: esc(p.title), summary: esc(p.summary) }) +
        docPage({ sidebar: sidebar(`${dir}/${p.slug}.html`), html, headings: md.headings, extra: sourceLinks(`${dir}/${p.slug}.md`) + pager(list, i) }),
    }));
  });
}

async function buildLegal() {
  const license = await cardsFile('LICENSE.md');
  const credits = await cardsFile('CREDITS.md');
  const legalSidebar = sectionSidebar([['Legal', [['License', 'license.html'], ['Credits', 'credits.html'], ['Privacy', 'privacy.html']]]], '');

  // LICENSE.md is the plain-text GPL; show it verbatim, after a short summary.
  const isPlainGpl = /GNU GENERAL PUBLIC LICENSE/.test(license) && !/^#\s/m.test(license);
  const licenseBody = `<div class="callout">
<h2>In short</h2>
<p>Folding Table Games is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.</p>
<ul>
<li>You may use, study, share and change the games, the server and the app.</li>
<li>If you share a changed version, you must share its source code under the same license.</li>
<li>It comes with no warranty.</li>
</ul>
<p>This summary is not a substitute for the license. The full text follows, exactly as in <a href="${config.cardsRepo}/blob/main/LICENSE.md">LICENSE.md</a>.</p>
</div>` + (isPlainGpl ? `<pre class="license-text">${esc(license.replace(/^\n+/, ''))}</pre>` : markdown({ rewriteLink: cardsLink }).render(license));
  emit('license.html', layout({
    file: 'license.html', title: 'License', section: 'license', description: 'Folding Table Games is free software under the GNU General Public License v3.0 or later.',
    body: pageHead({ crumbs: '<a href="index.html">Home</a>', title: 'License', summary: 'GNU General Public License, version 3 or later.' }) +
      docPage({ sidebar: legalSidebar.replace('href="license.html"', 'href="license.html" aria-current="page"'), html: licenseBody, headings: [] }),
  }));

  // CREDITS.md: drop its own H1 (the page head has one) and render the rest.
  const md = markdown({ rewriteLink: cardsLink });
  const creditsHtml = md.render(credits.replace(/^#\s+.*\n+/, '')) +
    `<p class="source-note"><small>Rendered from <a href="${config.cardsRepo}/blob/main/CREDITS.md">CREDITS.md</a> in the games repository.</small></p>`;
  emit('credits.html', layout({
    file: 'credits.html', title: 'Credits', section: 'credits', description: 'The free and open-source projects Folding Table Games is built with, and their licenses.',
    body: pageHead({ crumbs: '<a href="index.html">Home</a>', title: 'Credits', summary: 'The free and open-source software Folding Table Games stands on.' }) +
      docPage({ sidebar: legalSidebar.replace('href="credits.html"', 'href="credits.html" aria-current="page"'), html: creditsHtml, headings: md.headings }),
  }));

  await buildPrivacy(legalSidebar);
}

async function buildPrivacy(legalSidebar) {
  // PRIVACY.md lives in the games repository, next to the code it describes.
  // Until it reaches the cards main branch, fall back to the copy here.
  let privacy;
  try {
    privacy = await cardsFile('PRIVACY.md');
  } catch {
    privacy = await readFile(path.join(root, 'src', 'legal', 'PRIVACY.md'), 'utf8');
  }
  const md = markdown({ rewriteLink: cardsLink });
  const html = md.render(privacy.replace(/^#\s+.*\n+/, '')) +
    `<p class="source-note"><small>Rendered from <a href="${config.cardsRepo}/blob/main/PRIVACY.md">PRIVACY.md</a> in the games repository.</small></p>`;
  emit('privacy.html', layout({
    file: 'privacy.html', title: 'Privacy policy', section: 'privacy',
    description: 'No account or personal details are needed to play Folding Table, and account details are never shared with or sold to anyone.',
    body: pageHead({ crumbs: '<a href="index.html">Home</a>', title: 'Privacy policy', summary: 'No account needed to play. Account details are never shared or sold.' }) +
      docPage({ sidebar: legalSidebar.replace('href="privacy.html"', 'href="privacy.html" aria-current="page"'), html, headings: md.headings }),
  }));
}

function build404() {
  // 404.html is served from any path, so it can't use relative links.
  const base = config.siteUrl ? config.siteUrl + '/' : '/';
  const html = layout({
    file: '404.html', title: 'Not found',
    body: pageHead({ crumbs: `<a href="${base}">Home</a>`, title: 'Misdealt.', summary: 'That page isn\'t on the table.' }) +
      `<div class="doc"><div class="wrap grid"><div class="prose"><p><a class="btn" href="${base}">Back to the start ${arrow}</a></p></div></div></div>`,
  });
  emit('404.html', html.replace(/(href|src)="assets\//g, `$1="${base}assets/`).replace(/href="((?:games|guide|developers)\/[^"]*|license\.html|credits\.html|privacy\.html|index\.html)"/g, `href="${base}$1"`));
}

// ---------------------------------------------------------------- main

async function main() {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  const games = await loadSection('games');
  const guide = await loadSection('guide');
  const devRank = (p) => { const i = devGroups.findIndex(([g]) => g === p.group); return i < 0 ? devGroups.length : i; };
  const devs = (await loadSection('developers')).sort((a, b) => devRank(a) - devRank(b));
  const sidebar = (current) => docsSidebar(guide, devs, current);

  buildHome(games);
  buildGames(games);
  buildDocSection({
    dir: 'guide', key: 'guide', title: 'Player guide', list: guide, sidebar,
    summary: 'Everything you need to play: getting started, playing online, names, accounts and your cards and table.',
    intro: `<p>Folding Table runs in your browser with nothing to install. These pages cover everything outside the rules of each game. For those, see <a href="../games/index.html">Games</a>.</p><p><a class="btn small" href="${esc(config.playUrl)}">Open Folding Table ${arrow}</a></p>`,
    outro: `<div class="callout docs-handoff"><h2>Building, hosting or contributing?</h2><p>How Folding Table is built, how to run your own server, the server API and how releases work are in the <a href="../developers/index.html">developer docs</a>.</p></div>`,
  });
  buildDocSection({
    dir: 'developers', key: 'developers', title: 'Developer docs', list: devs, sidebar, grouped: devGroups,
    summary: 'How Folding Table is built, how to run and host it, and how changes are released.',
    intro: `<p>Folding Table is a Dart and Flutter monorepo at <a href="${config.cardsRepo}">foldingtablegames/cards</a>: rules engines, computer players, a room server and the app. It's free software under the GPL v3 or later, and contributions are welcome.</p><p>Looking for how to play? The <a href="../guide/index.html">player guide</a> covers that.</p>`,
  });
  await buildLegal();
  build404();

  for (const [file, html] of pages) {
    const dest = path.join(out, file);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, html);
  }
  await cp(path.join(root, 'src', 'assets'), path.join(out, 'assets'), { recursive: true });
  await writeFile(path.join(out, '.nojekyll'), '');
  console.log(`Built ${pages.length} pages into ${path.relative(root, out)}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
