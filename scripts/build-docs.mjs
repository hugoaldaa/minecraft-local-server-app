#!/usr/bin/env node
// Builds the static documentation site in web/docs from docs/guide/*.md.
// Both English and Spanish are rendered into the same page: the language switch
// only toggles which blocks are visible, so /docs keeps working as one URL.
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

const GROUPS = [
  { key: 'start', en: 'Get started', es: 'Primeros pasos' },
  { key: 'use', en: 'Using the app', es: 'Usar la app' },
  { key: 'ref', en: 'Reference', es: 'Referencia' }
]

const PAGES = [
  {
    slug: 'index',
    en: 'Home.md',
    es: 'es/Home.md',
    nav: { en: 'Home', es: 'Inicio' },
    group: 'start',
    description: {
      en: 'User guide for Minecraft Local Server Manager: install the app, create a server, back up worlds and fix common problems.',
      es: 'Guía de usuario de Minecraft Local Server Manager: instala la app, crea un servidor, haz copias de seguridad y resuelve problemas habituales.'
    }
  },
  {
    slug: 'installation',
    en: 'Installation.md',
    es: 'es/Installation.md',
    nav: { en: 'Installation', es: 'Instalación' },
    group: 'start',
    description: {
      en: 'Install Minecraft Local Server Manager on Windows and Linux, verify the download and find app data.',
      es: 'Instala Minecraft Local Server Manager en Windows y Linux, verifica la descarga y localiza los datos de la app.'
    }
  },
  {
    slug: 'quick-start',
    en: 'Quick-Start.md',
    es: 'es/Quick-Start.md',
    nav: { en: 'Quick start', es: 'Inicio rápido' },
    group: 'start',
    description: {
      en: 'Create your first local Minecraft server with Minecraft Local Server Manager in a few minutes.',
      es: 'Crea tu primer servidor local de Minecraft con Minecraft Local Server Manager en unos minutos.'
    }
  },
  {
    slug: 'server-management',
    en: 'Server-Management.md',
    es: 'es/Server-Management.md',
    nav: { en: 'Server management', es: 'Gestión del servidor' },
    group: 'use',
    description: {
      en: 'Console, players, lists, server.properties, scheduled restarts and dead hours.',
      es: 'Consola, jugadores, listas, server.properties, reinicios programados y horas muertas.'
    }
  },
  {
    slug: 'backups',
    en: 'Backups.md',
    es: 'es/Backups.md',
    nav: { en: 'Backups and restores', es: 'Copias de seguridad' },
    group: 'use',
    description: {
      en: 'Manual and automatic world backups, retention, compression and safe restores.',
      es: 'Copias de seguridad manuales y automáticas, retención, compresión y restauración segura.'
    }
  },
  {
    slug: 'statistics',
    en: 'Statistics.md',
    es: 'es/Statistics.md',
    nav: { en: 'Statistics', es: 'Estadísticas' },
    group: 'use',
    description: {
      en: 'Uptime, CPU and RAM peaks, players per day and time played, with CSV and JSON export.',
      es: 'Tiempo en línea, picos de CPU y RAM, jugadores por día y tiempo jugado, con exportación a CSV y JSON.'
    }
  },
  {
    slug: 'notifications',
    en: 'Notifications.md',
    es: 'es/Notifications.md',
    nav: { en: 'Notifications', es: 'Notificaciones' },
    group: 'use',
    description: {
      en: 'Desktop and email notifications for servers, players and backups.',
      es: 'Avisos de escritorio y por correo para servidores, jugadores y copias de seguridad.'
    }
  },
  {
    slug: 'settings',
    en: 'Settings.md',
    es: 'es/Settings.md',
    nav: { en: 'Settings', es: 'Ajustes' },
    group: 'ref',
    description: {
      en: 'General, appearance, backup, server and privacy preferences.',
      es: 'Preferencias generales, de apariencia, copias de seguridad, servidores y privacidad.'
    }
  },
  {
    slug: 'updates',
    en: 'Updates.md',
    es: 'es/Updates.md',
    nav: { en: 'Updates', es: 'Actualizaciones' },
    group: 'ref',
    description: {
      en: 'How update checks work and how to install a new version on Windows, AppImage and .deb.',
      es: 'Cómo funcionan las comprobaciones de actualizaciones y cómo instalar una versión nueva en Windows, AppImage y .deb.'
    }
  },
  {
    slug: 'privacy-and-data',
    en: 'Privacy-and-Data.md',
    es: 'es/Privacy-and-Data.md',
    nav: { en: 'Privacy and data', es: 'Privacidad y datos' },
    group: 'ref',
    description: {
      en: 'What is stored locally, what is sent and when, and how to export or import your data.',
      es: 'Qué se guarda en local, qué se envía y cuándo, y cómo exportar o importar tus datos.'
    }
  },
  {
    slug: 'troubleshooting',
    en: 'Troubleshooting.md',
    es: 'es/Troubleshooting.md',
    nav: { en: 'Troubleshooting', es: 'Solución de problemas' },
    group: 'ref',
    description: {
      en: 'Fix a server that does not start, connection problems, failed backups and email issues.',
      es: 'Soluciona un servidor que no arranca, problemas de conexión, copias fallidas y errores de correo.'
    }
  }
]

const PROJECT_LINKS = [
  { href: `${REPO}/releases`, en: 'Releases', es: 'Versiones' },
  { href: `${REPO}/issues`, en: 'Report an issue', es: 'Reportar un problema' },
  { href: `${REPO}/blob/main/CONTRIBUTING.md`, en: 'Contributing', es: 'Contribuir' },
  { href: `${REPO}/blob/main/SECURITY.md`, en: 'Security policy', es: 'Política de seguridad' },
  { href: `${REPO}/blob/main/PRIVACY.md`, en: 'Privacy policy', es: 'Política de privacidad' }
]

const byBase = new Map(PAGES.map(page => [page.en.replace(/\.md$/, ''), page]))

const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const decodeHtml = value =>
  value
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")

function dual(en, es, tag = 'span') {
  return `<${tag} data-lang-block="en">${escapeHtml(en)}</${tag}><${tag} data-lang-block="es">${escapeHtml(es)}</${tag}>`
}

function slugify(text) {
  return decodeHtml(text)
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-')
}

function linkFor(page) {
  return page.slug === 'index' ? '/docs/' : `/docs/${page.slug}.html`
}

function fileFor(page) {
  return page.slug === 'index' ? 'index.html' : `${page.slug}.html`
}

function rewriteLinks(html, lang) {
  return html.replace(/href="([^"]+)"/g, (match, href) => {
    if (!href || /^(?:[a-z]+:|\/)/i.test(href)) return match
    if (href.startsWith('#')) return `href="#${lang}-${href.slice(1)}"`
    if (/\.(?:html|png|jpe?g|svg|gif|webp|zip|exe|deb|AppImage)$/i.test(href)) return match
    const [base, hash] = href.split('#')
    const page = byBase.get(base)
    if (!page) return match
    const target = linkFor(page)
    return `href="${hash ? `${target}#${lang}-${hash}` : target}"`
  })
}

function addHeadingIds(html, lang) {
  const seen = new Map()
  return html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (match, level, inner) => {
    const base = slugify(inner) || `section-${level}`
    const count = seen.get(base) || 0
    seen.set(base, count + 1)
    const suffix = count === 0 ? base : `${base}-${count}`
    const id = `${lang}-${suffix}`
    return `<h${level} id="${id}">${inner}<a class="anchor" href="#${id}" aria-hidden="true">#</a></h${level}>`
  })
}

function renderNav(activeSlug) {
  const parts = []
  for (const group of GROUPS) {
    const pages = PAGES.filter(page => page.group === group.key)
    if (!pages.length) continue
    parts.push(`<p class="navgroup">${dual(group.en, group.es)}</p>`)
    for (const page of pages) {
      const active = page.slug === activeSlug
      parts.push(`<a href="${linkFor(page)}"${active ? ' class="active" aria-current="page"' : ''}>${dual(page.nav.en, page.nav.es)}</a>`)
    }
  }
  parts.push(`<p class="navgroup">${dual('Project', 'Proyecto')}</p>`)
  for (const link of PROJECT_LINKS) {
    parts.push(`<a href="${link.href}">${dual(link.en, link.es)}</a>`)
  }
  return parts.join('\n        ')
}

function renderPager(index) {
  const prev = index > 0 ? PAGES[index - 1] : null
  const next = index < PAGES.length - 1 ? PAGES[index + 1] : null
  if (!prev && !next) return ''
  const item = (page, direction) => {
    if (!page) return '<span></span>'
    const label = direction === 'prev' ? dual('Previous', 'Anterior') : dual('Next', 'Siguiente')
    return `<a class="${direction}" href="${linkFor(page)}"><span class="lbl">${label}</span>${dual(page.nav.en, page.nav.es)}</a>`
  }
  return `<nav class="pager" aria-label="Documentation pages" data-aria-en="Documentation pages" data-aria-es="Páginas de documentación">
      ${item(prev, 'prev')}
      ${item(next, 'next')}
    </nav>`
}

function renderArticle(file, lang) {
  const markdown = readFileSync(join(SOURCE, file), 'utf8')
  const html = addHeadingIds(rewriteLinks(marked.parse(markdown, { gfm: true }), lang), lang)
  return `<article class="markdown" data-lang-block="${lang}" lang="${lang}">
${html}
        </article>`
}

function layout(page, index, content) {
  const canonical = page.slug === 'index' ? `${SITE}/docs/` : `${SITE}/docs/${page.slug}.html`
  const titleEn = `${page.nav.en} · Minecraft Local Server Manager Docs`
  const titleEs = `${page.nav.es} · Documentación de Minecraft Local Server Manager`
  const editEn = `${REPO}/blob/main/docs/guide/${page.en}`
  const editEs = `${REPO}/blob/main/docs/guide/${page.es}`

  return `<!doctype html>
<html lang="en" data-lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title data-en="${escapeHtml(titleEn)}" data-es="${escapeHtml(titleEs)}">${escapeHtml(titleEn)}</title>
    <meta
      name="description"
      content="${escapeHtml(page.description.en)}"
      data-en="${escapeHtml(page.description.en)}"
      data-es="${escapeHtml(page.description.es)}"
    />
    <link rel="canonical" href="${canonical}" />
    <link rel="icon" href="/favicon.ico" sizes="16x16 24x24 32x32 48x48 64x64 128x128 256x256" />
    <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="theme-color" content="#efe8d2" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#141815" media="(prefers-color-scheme: dark)" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(titleEn)}" />
    <meta property="og:description" content="${escapeHtml(page.description.en)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${SITE}/icon-512.png" />
    <meta name="twitter:card" content="summary" />
    <link rel="stylesheet" href="/docs/docs.css" />
    <script>
      ;(function () {
        var lang
        try {
          var theme = localStorage.getItem('site-theme')
          if (theme === 'light' || theme === 'dark') {
            document.documentElement.setAttribute('data-theme', theme)
          }
          lang = localStorage.getItem('lang')
        } catch (error) {}
        if (lang !== 'en' && lang !== 'es') {
          lang = (navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en'
        }
        var root = document.documentElement
        root.lang = lang
        root.dataset.lang = lang
        var title = document.querySelector('title')
        if (title && title.dataset[lang]) title.textContent = title.dataset[lang]
        var meta = document.querySelector('meta[name="description"]')
        if (meta && meta.dataset[lang]) meta.content = meta.dataset[lang]
      })()
    </script>
  </head>
  <body>
    <header class="top">
      <div class="wrap">
        <a class="logo" href="/"><i></i>Server Manager</a>
        <nav aria-label="Main navigation" data-aria-en="Main navigation" data-aria-es="Navegación principal">
          <a href="/#funciones">${dual('Features', 'Funciones')}</a>
          <a href="/#compatibilidad">${dual('Compatibility', 'Compatibilidad')}</a>
          <a class="keep active" href="/docs/" aria-current="page">${dual('Docs', 'Guía')}</a>
          <a class="keep github" href="${REPO}">GitHub</a>
          <button id="theme" class="navbtn" type="button" aria-label="Toggle light/dark mode">◐</button>
          <button id="lang" class="navbtn" type="button" aria-label="Cambiar a español">ES</button>
        </nav>
      </div>
    </header>

    <div class="wrap docs-layout">
      <aside class="side">
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="docnav">${dual(
          'Documentation menu',
          'Menú de documentación'
        )}</button>
        <nav id="docnav" class="docnav" aria-label="Documentation" data-aria-en="Documentation" data-aria-es="Documentación">
        ${renderNav(page.slug)}
        </nav>
      </aside>

      <main class="doc">
        <p class="kicker">${dual('Documentation', 'Documentación')}</p>
        ${content}
        <p class="edit">
          <a href="${editEn}" data-lang-block="en">Edit this page on GitHub</a>
          <a href="${editEs}" data-lang-block="es">Editar esta página en GitHub</a>
        </p>
        ${renderPager(index)}
      </main>
    </div>

    <footer>
      <div class="wrap">
        <span>${dual('Minecraft Local Server Manager · by hugoaldaa', 'Minecraft Local Server Manager · por hugoaldaa')}</span
        ><span>${dual(
          'Independent project, not affiliated with Mojang or Microsoft.',
          'Proyecto independiente, no afiliado a Mojang ni a Microsoft.'
        )}</span>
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
    const content = `${renderArticle(page.en, 'en')}
        ${renderArticle(page.es, 'es')}`
    writeFileSync(join(OUT, fileFor(page)), layout(page, index, content), 'utf8')
  })

  console.log(`Generated ${PAGES.length} bilingual documentation pages in web/docs`)
}

export { PAGES, SOURCE, OUT, fileFor, linkFor }

if (process.argv[1] === fileURLToPath(import.meta.url)) build()
