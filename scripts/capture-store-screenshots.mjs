// Captura capturas de pantalla reales de la app para la ficha de Microsoft Store.
//
// Requisitos: app parada (si hay otra instancia, Electron cierra esta por el
// single-instance lock). Arranca Electron en modo desarrollo con el protocolo
// DevTools y usa CDP para fijar la resolución y navegar por las pantallas.
//
// Uso:
//   node scripts/capture-store-screenshots.mjs
//
// Salida: store-assets/screenshots/{en,es}/*.png a 1920x1080.

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const OUT_ROOT = path.join(ROOT, 'store-assets', 'screenshots')
const PORT = 9333
const WIDTH = 1920
const HEIGHT = 1080
const LANGS = ['en', 'es']

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function log(...args) {
  console.log('[capture]', ...args)
}

async function waitForTarget(timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`)
      const targets = await res.json()
      const page = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl)
      if (page) return page
    } catch {
      // Electron todavía está arrancando.
    }
    await sleep(500)
  }
  throw new Error(`No apareció ningún target CDP en el puerto ${PORT}`)
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new globalThis.WebSocket(wsUrl)
    const pending = new Map()
    let nextId = 0

    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = ++nextId
            pending.set(id, { res, rej })
            ws.send(JSON.stringify({ id, method, params }))
          })
        },
        close() {
          try {
            ws.close()
          } catch {
            // ignorado
          }
        }
      })
    })

    ws.addEventListener('message', event => {
      let message
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }
      if (!message.id || !pending.has(message.id)) return
      const { res, rej } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) rej(new Error(`${message.error.message} (${message.error.code})`))
      else res(message.result)
    })

    ws.addEventListener('error', () => reject(new Error('Fallo la conexión WebSocket con CDP')))
  })
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true
  })
  if (result.exceptionDetails) {
    const text = result.exceptionDetails.exception?.description || result.exceptionDetails.text
    throw new Error(`Error evaluando JS: ${text}`)
  }
  return result.result?.value
}

async function waitFor(cdp, expression, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      if (await evaluate(cdp, expression)) return true
    } catch {
      // La página puede estar recargando.
    }
    await sleep(250)
  }
  throw new Error(`Timeout esperando: ${expression}`)
}

async function screenshot(cdp, filePath) {
  const result = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false
  })
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, Buffer.from(result.data, 'base64'))
  const { width, height } = await evaluate(cdp, '({ width: window.innerWidth, height: window.innerHeight })')
  log(`guardado ${path.relative(ROOT, filePath)} (${width}x${height})`)
}

async function click(cdp, selector) {
  const ok = await evaluate(
    cdp,
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true })()`
  )
  if (!ok) throw new Error(`No se encontró el elemento ${selector}`)
}

async function captureLanguage(cdp, lang) {
  const outDir = path.join(OUT_ROOT, lang)
  fs.mkdirSync(outDir, { recursive: true })

  log(`idioma: ${lang}`)
  await evaluate(cdp, `I18N.setLang(${JSON.stringify(lang)})`)

  // Cierra el consentimiento inicial si está visible.
  await evaluate(
    cdp,
    `(() => { const s = document.getElementById('screen-consent'); if (s && s.classList.contains('active')) document.getElementById('btn-consent-no')?.click(); return true })()`
  )

  // Vuelve a la lista de servidores desde cualquier pantalla.
  await evaluate(
    cdp,
    `(() => { const s = document.getElementById('screen-settings'); if (s && s.classList.contains('active')) document.getElementById('btn-settings-back')?.click(); const d = document.getElementById('screen-detail'); if (d && d.classList.contains('active')) document.getElementById('btn-back-servers')?.click(); return true })()`
  )
  await waitFor(cdp, `document.getElementById('screen-servers')?.classList.contains('active')`)
  await evaluate(cdp, 'refreshServersGrid()')
  await sleep(800)
  await screenshot(cdp, path.join(outDir, '01-servers.png'))

  const hasServers = await evaluate(cdp, `document.querySelectorAll('.server-card').length > 0`)
  if (!hasServers) {
    log('AVISO: no hay servidores en la base de datos; se omiten las capturas de detalle')
    return
  }

  await click(cdp, '.server-card')
  await waitFor(cdp, `document.getElementById('screen-detail')?.classList.contains('active')`)
  await sleep(1200)
  await screenshot(cdp, path.join(outDir, '02-console.png'))

  for (const [tab, file, delay] of [
    ['stats', '03-stats.png', 2000],
    ['backups', '04-backups.png', 900],
    ['config', '05-config.png', 900],
    ['players', '06-players.png', 900]
  ]) {
    await click(cdp, `.nav-item[data-tab="${tab}"]`)
    await sleep(delay)
    await screenshot(cdp, path.join(outDir, file))
  }

  await click(cdp, '#btn-back-servers')
  await waitFor(cdp, `document.getElementById('screen-servers')?.classList.contains('active')`)
  await click(cdp, '#btn-settings')
  await waitFor(cdp, `document.getElementById('screen-settings')?.classList.contains('active')`)
  await sleep(900)
  await screenshot(cdp, path.join(outDir, '07-settings.png'))
  await click(cdp, '#btn-settings-back')
}

async function main() {
  const electronBin = path.join(ROOT, 'node_modules', 'electron', 'dist', 'electron.exe')
  if (!fs.existsSync(electronBin)) {
    throw new Error(`No se encontró Electron en ${electronBin}. Ejecuta npm install.`)
  }
  fs.mkdirSync(OUT_ROOT, { recursive: true })

  const child = spawn(electronBin, [`--remote-debugging-port=${PORT}`, '--force-device-scale-factor=1', '.'], {
    cwd: ROOT,
    env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' },
    stdio: ['ignore', 'pipe', 'pipe']
  })
  child.stdout.on('data', () => {})
  child.stderr.on('data', () => {})

  let cdp
  try {
    const target = await waitForTarget()
    log(`CDP listo: ${target.url}`)
    cdp = await connect(target.webSocketDebuggerUrl)
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false
    })
    // Espera a que el renderer termine de bootear.
    await waitFor(cdp, `typeof window.I18N === 'object' && typeof refreshServersGrid === 'function'`)
    await sleep(1500)

    for (const lang of LANGS) {
      await captureLanguage(cdp, lang)
    }
    log('Listo.')
  } finally {
    try {
      cdp?.close()
    } catch {
      // ignorado
    }
    child.kill()
    await sleep(500)
    if (!child.killed) child.kill('SIGKILL')
  }
}

main().catch(err => {
  console.error('[capture] ERROR:', err.message)
  process.exitCode = 1
})
