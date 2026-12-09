#!/usr/bin/env node
// Builds the static documentation site in web/docs from docs/guide/*.md.
// The output is committed, so Vercel keeps deploying a plain static bundle.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = join(ROOT, 'docs', 'guide')
const OUT = join(ROOT, 'web', 'docs')
const FONTS = join(ROOT, 'assets', 'fonts')
const WEB_FONTS = join(ROOT, 'web', 'assets', 'fonts')

const SITE = 'https://minecraft-local-server-app.vercel.app'
const REPO = 'https://github.com/hugoaldaa/minecraft-local-server-app'

const PAGES = [
  {
    file: 'Home.md',
    slug: 'index',
    nav: 'Home',
    group: 'Get started',
    description: 'User guide for Minecraft Local Server Manager: install the app, create a server, back up worlds and fix common problems.'
  },
  {
    file: 'Installation.md',
    slug: 'installation',
    nav: 'Installation',
    group: 'Get started',
    description: 'Install Minecraft Local Server Manager on Windows and Linux, verify the download and find app data.'
  },
  {
    file: 'Quick-Start.md',
    slug: 'quick-start',
    nav: 'Quick start',
    group: 'Get started',
    description: 'Create your first local Minecraft server with Minecraft Local Server Manager in a few minutes.'
  },
  {
    file: 'Server-Management.md',
    slug: 'server-management',
    nav: 'Server management',
    group: 'Using the app',
    description: 'Console, players, lists, server.properties, scheduled restarts and dead hours.'
  },
  {
    file: 'Backups.md',
    slug: 'backups',
    nav: 'Backups and restores',
    group: 'Using the app',
    description: 'Manual and automatic world backups, retention, compression and safe restores.'
  },
  {
    file: 'Statistics.md',
    slug: 'statistics',
    nav: 'Statistics',
    group: 'Using the app',
    description: 'Uptime, CPU and RAM peaks, players per day and time played, with CSV and JSON export.'
  },
  {
    file: 'Notifications.md',
    slug: 'notifications',
    nav: 'Notifications',
    group: 'Using the app',
    description: 'Desktop and email notifications for servers, players and backups.'
  },
  {
    file: 'Settings.md',
    slug: 'settings',
    nav: 'Settings',
    group: 'Reference',
    description: 'General, appearance, backup, server and privacy preferences.'
  },
  {
    file: 'Updates.md',
    slug: 'updates',
    nav: 'Updates',
    group: 'Reference',
    description: 'How update checks work and how to install a new version on Windows, AppImage and .deb.'
  },
  {
    file: 'Privacy-and-Data.md',
    slug: 'privacy-and-data',
    nav: 'Privacy and data',
    group: 'Reference',
    description: 'What is stored locally, what is sent and when, and how to export or import your data.'
  },
  {
    file: 'Troubleshooting.md',
    slug: 'troubleshooting',
    nav: 'Troubleshooting',
    group: 'Reference',
    description: 'Fix a server that does not start, connection problems, failed backups and email issues.'
  }
]

const GROUPS = ['Get started', 'Using the app', 'Reference']

const PROJECT_LINKS = [
  ['Releases', `${REPO}/releases`],
  ['Report an issue', `${REPO}/issues`],
  ['Contributing', `${REPO}/blob/main/CONTRIBUTING.md`],
  ['Security policy', `${REPO}/blob/main/SECURITY.md`],
  ['Privacy policy', `${REPO}/blob/main/PRIVACY.md`]
]

const byBase = new Map(PAGES.map(page => [page.file.replace(/\.md$/, ''), page]))

const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const decodeHtml = value =>
  value
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")

function slugify(text) {
  return decodeHtml(text)
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-')
}

function linkFor(page) {
  return page.slug === 'index' ? 'index.html' : `${page.slug}.html`
}

function rewriteLinks(html) {
  return html.replace(/href="([^"]+)"/g, (match, href) => {
    if (!href || /^(?:[a-z]+:|\/|#)/i.test(href)) return match
    if (/\.(?:html|png|jpe?g|svg|gif|webp|zip|exe|deb|AppImage)$/i.test(href)) return match
    const [base, hash] = href.split('#')
    const page = byBase.get(base)
    if (!page) return match
    const target = linkFor(page)
    return `href="${hash ? `${target}#${hash}` : target}"`
  })
}

function addHeadingIds(html) {
  const seen = new Map()
  return html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (match, level, inner) => {
    const base = slugify(inner) || `section-${level}`
    const count = seen.get(base) || 0
    seen.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count}`
    return `<h${level} id="${id}">${inner}<a class="anchor" href="#${id}" aria-hidden="true">#</a></h${level}>`
  })
}

function renderNav(activeSlug) {
  const parts = []
  for (const group of GROUPS) {
    const pages = PAGES.filter(page => page.group === group)
    if (!pages.length) continue
    parts.push(`<p class="navgroup">${escapeHtml(group)}</p>`)
    for (const page of pages) {
      const active = page.slug === activeSlug
      parts.push(`<a href="${linkFor(page)}"${active ? ' class="active" aria-current="page"' : ''}>${escapeHtml(page.nav)}</a>`)
    }
  }
  parts.push('<p class="navgroup">Project</p>')
  for (const [label, href] of PROJECT_LINKS) {
    parts.push(`<a href="${href}">${escapeHtml(label)}</a>`)
  }
  return parts.join('\n        ')
}

function renderPager(index) {
  const prev = index > 0 ? PAGES[index - 1] : null
  const next = index < PAGES.length - 1 ? PAGES[index + 1] : null
  if (!prev && !next) return ''
  const item = (page, direction) => {
    if (!page) return '<span></span>'
    const label = direction === 'prev' ? 'Previous' : 'Next'
    return `<a class="${direction}" href="${linkFor(page)}"><span class="lbl">${label}</span>${escapeHtml(page.nav)}</a>`
  }
  return `<nav class="pager" aria-label="Documentation pages">
      ${item(prev, 'prev')}
      ${item(next, 'next')}
    </nav>`
}

function layout(page, index, content) {
  const canonical = page.slug === 'index' ? `${SITE}/docs/` : `${SITE}/docs/${page.slug}.html`
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${escapeHtml(page.nav)} · Minecraft Local Server Manager Docs</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <link rel="canonical" href="${canonical}" />
    <link rel="icon" href="/favicon.ico" sizes="16x16 24x24 32x32 48x48 64x64 128x128 256x256" />
    <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="theme-color" content="#efe8d2" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#141815" media="(prefers-color-scheme: dark)" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(page.nav)} · Minecraft Local Server Manager Docs" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${SITE}/icon-512.png" />
    <meta name="twitter:card" content="summary" />
    <link rel="stylesheet" href="/docs/docs.css" />
  </head>
  <body>
    <header class="top">
      <div class="wrap">
        <a class="logo" href="/"><i></i>Server Manager</a>
        <nav aria-label="Main">
          <a href="/">Home</a>
          <a class="active" href="/docs/" aria-current="page">Docs</a>
          <a class="keep" href="${REPO}">GitHub</a>
          <button id="theme" class="iconbtn" type="button" aria-label="Toggle dark mode" title="Toggle dark mode">
            ◐
          </button>
        </nav>
      </div>
    </header>

    <div class="wrap docs-layout">
      <aside class="side">
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="docnav">Documentation menu</button>
        <nav id="docnav" class="docnav" aria-label="Documentation">
        ${renderNav(page.slug)}
        </nav>
      </aside>

      <main class="doc">
        <p class="kicker">Documentation</p>
        <article class="markdown">
${content}
        </article>
        <p class="edit">
          <a href="${REPO}/blob/main/docs/guide/${page.file}">Edit this page on GitHub</a>
        </p>
        ${renderPager(index)}
      </main>
    </div>

    <footer>
      <div class="wrap">
        <span>Minecraft Local Server Manager · by hugoaldaa</span><span>Independent project, not affiliated with Mojang or Microsoft.</span>
      </div>
    </footer>

    <script src="/docs/docs.js"></script>
  </body>
</html>
`
}

function copyFonts() {
  if (!existsSync(FONTS)) return
  mkdirSync(WEB_FONTS, { recursive: true })
  for (const file of readdirSync(FONTS)) {
    if (file.endsWith('.woff2')) copyFileSync(join(FONTS, file), join(WEB_FONTS, file))
  }
}

export function build() {
  mkdirSync(OUT, { recursive: true })
  copyFonts()

  PAGES.forEach((page, index) => {
    const markdown = readFileSync(join(SOURCE, page.file), 'utf8')
    const html = addHeadingIds(rewriteLinks(marked.parse(markdown, { gfm: true })))
    writeFileSync(join(OUT, linkFor(page)), layout(page, index, html), 'utf8')
  })

  console.log(`Generated ${PAGES.length} documentation pages in web/docs`)
}

export { PAGES, SOURCE, OUT }

if (process.argv[1] === fileURLToPath(import.meta.url)) build()
