// The user guide is generated from docs/guide into web/docs. These checks keep the
// committed output in sync with its sources and catch broken internal links or
// missing font files before they reach Vercel.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const root = path.join(__dirname, '..')
const docsDir = path.join(root, 'web', 'docs')
const guideDir = path.join(root, 'docs', 'guide')
const buildScript = pathToFileURL(path.join(root, 'scripts', 'build-docs.mjs')).href

test('cada página de docs/guide tiene su HTML generado en los dos idiomas', async () => {
  const { PAGES } = await import(buildScript)
  assert.ok(PAGES.length >= 10, 'la guía debería tener al menos 10 páginas')
  for (const page of PAGES) {
    for (const source of [page.en, page.es]) {
      assert.ok(fs.existsSync(path.join(guideDir, source)), `falta docs/guide/${source}`)
    }
    const file = page.slug === 'index' ? 'index.html' : `${page.slug}.html`
    const target = path.join(docsDir, file)
    assert.ok(fs.existsSync(target), `falta web/docs/${file}: ejecuta npm run docs:build`)
    const html = fs.readFileSync(target, 'utf8')
    assert.match(html, /<article class="markdown" data-lang-block="en"/, `${file} no tiene el contenido en inglés`)
    assert.match(html, /<article class="markdown" data-lang-block="es"/, `${file} no tiene el contenido en español`)
    assert.ok(html.includes(page.nav.en), `${file} no incluye el título "${page.nav.en}"`)
    assert.ok(html.includes(page.nav.es), `${file} no incluye el título "${page.nav.es}"`)
    assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+\/docs\//, `${file} no tiene canonical`)
  }
})

test('los enlaces internos de la guía apuntan a páginas existentes', async () => {
  const { PAGES } = await import(buildScript)
  const slugs = new Set(PAGES.map(page => (page.slug === 'index' ? 'index.html' : `${page.slug}.html`)))
  for (const page of PAGES) {
    const file = page.slug === 'index' ? 'index.html' : `${page.slug}.html`
    const html = fs.readFileSync(path.join(docsDir, file), 'utf8')
    for (const match of html.matchAll(/href="([^"#:]+\.html)(?:#[^"]*)?"/g)) {
      const target = match[1].replace(/^\/docs\//, '')
      assert.ok(slugs.has(target), `${file} enlaza a ${match[1]}, que no existe`)
    }
    // Los enlaces deben ser absolutos: /docs sirve index.html sin redirigir a
    // /docs/ y los enlaces relativos se resolverían contra la raíz del sitio.
    for (const match of html.matchAll(/href="([^"]+\.html)(?:#[^"]*)?"/g)) {
      const href = match[1]
      if (/^(?:https?:)?\/\//.test(href)) continue
      assert.ok(href.startsWith('/docs/'), `${file} usa un enlace relativo ${href}`)
    }
  }
  assert.ok(slugs.has('index.html'))
})

test('las fuentes y los estilos de la guía existen en el sitio desplegado', () => {
  const css = fs.readFileSync(path.join(docsDir, 'docs.css'), 'utf8')
  const fonts = [...css.matchAll(/url\('\.\.\/assets\/fonts\/([^']+)'\)/g)].map(match => match[1])
  assert.ok(fonts.length > 0, 'docs.css debería declarar las fuentes locales')
  for (const font of fonts) {
    assert.ok(fs.existsSync(path.join(root, 'web', 'assets', 'fonts', font)), `falta web/assets/fonts/${font}`)
  }
  assert.ok(fs.existsSync(path.join(docsDir, 'docs.js')), 'falta web/docs/docs.js')
})

test('la landing enlaza la guía y los enlaces no usan el usuario antiguo', () => {
  const html = fs.readFileSync(path.join(root, 'web', 'index.html'), 'utf8')
  assert.ok(html.includes('href="/docs/"'), 'la landing no enlaza /docs/')
  assert.equal(html.includes('hugoaldaHD'), false, 'quedan enlaces con el usuario antiguo de GitHub')
})

test('la navbar de la guía comparte enlaces, tema e idioma con la landing', async () => {
  const { PAGES } = await import(buildScript)
  const landing = fs.readFileSync(path.join(root, 'web', 'index.html'), 'utf8')
  const html = fs.readFileSync(path.join(docsDir, 'index.html'), 'utf8')
  assert.ok(html.includes('id="theme"'), 'la navbar de la guía no tiene el botón de tema')
  assert.ok(html.includes('id="lang"'), 'la navbar de la guía no tiene el botón de idioma')
  assert.ok(html.includes('href="/docs/"'), 'la navbar de la guía no enlaza /docs/')
  for (const section of ['funciones', 'compatibilidad']) {
    assert.ok(landing.includes(`href="#${section}"`), `la landing no enlaza #${section}`)
    assert.ok(html.includes(`href="/#${section}"`), `la navbar de la guía no enlaza /#${section}`)
  }
  assert.ok(
    PAGES.every(page => page.en && page.es),
    'todas las páginas necesitan fuente en y es'
  )
})
