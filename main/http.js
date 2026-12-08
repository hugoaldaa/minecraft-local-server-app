// Capa HTTP reutilizable: peticiones con redirecciones, lectura de texto,
// hashing y descarga a fichero con progreso y cancelaci?n. Sin l?gica de
// proveedores ni de IPC, para poder testear/reeutilizar de forma aislada.
'use strict'

const { app } = require('electron')
const https = require('https')
const http = require('http')
const zlib = require('zlib')
const fs = require('fs')
const crypto = require('crypto')

const USER_AGENT = 'minecraft-local-server-app/' + (app && app.getVersion ? app.getVersion() : '1.7.1')
const MAX_REDIRECTS = 5
const MAX_MANIFEST_BYTES = 64 * 1024 * 1024
const MAX_DOWNLOAD_BYTES = 1024 * 1024 * 1024 // 1 GB
const PROGRESS_STEP = 262144
const CONNECT_TIMEOUT_MS = 15000
const READ_TIMEOUT_MS = 30000

function isPrivateHostname(hostname) {
  const h = String(hostname || '').toLowerCase()
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local')) return true
  if (h === '::1' || h === '0.0.0.0' || h === '::') return true
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!m) return false
  const n = m.slice(1).map(Number)
  if (n.some(v => v > 255)) return true
  const [a, b] = n
  if (a === 10 || a === 127 || a === 0) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  return false
}

function assertSafeUrl(url, options = {}) {
  let u
  try {
    u = new URL(String(url || ''))
  } catch {
    throw new Error('URL no v?lida')
  }
  if (u.protocol !== 'https:') throw new Error('Solo se permiten descargas HTTPS')
  if (u.username || u.password) throw new Error('URL no permitida')
  if (isPrivateHostname(u.hostname)) throw new Error('Host no permitido')
  const allowedHosts = Array.isArray(options.allowedHosts) ? options.allowedHosts : null
  if (allowedHosts && allowedHosts.length > 0) {
    const host = u.hostname.toLowerCase()
    const ok = allowedHosts.some(allowed => {
      const a = String(allowed || '').toLowerCase()
      return host === a || host.endsWith('.' + a)
    })
    if (!ok) throw new Error('Host no permitido')
  }
  return u
}

function getWithRedirects(url, redirects = 0, options = {}) {
  return new Promise((resolve, reject) => {
    let parsed
    try {
      parsed = assertSafeUrl(url, options)
    } catch (err) {
      return reject(err)
    }
    const mod = parsed.protocol === 'https:' ? https : http
    const req = mod.get(parsed, { headers: { 'User-Agent': USER_AGENT, 'Accept-Encoding': 'gzip, deflate' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume()
        if (redirects >= MAX_REDIRECTS) return reject(new Error('Demasiadas redirecciones'))
        try {
          const next = assertSafeUrl(new URL(res.headers.location, parsed).href, options)
          return resolve(getWithRedirects(next.href, redirects + 1, options))
        } catch (err) {
          return reject(err)
        }
      }
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume()
        return reject(new Error('HTTP ' + res.statusCode))
      }
      let stream = res
      if (res.headers['content-encoding'] === 'gzip') stream = res.pipe(zlib.createGunzip())
      else if (res.headers['content-encoding'] === 'deflate') stream = res.pipe(zlib.createInflate())
      resolve({ stream, status: res.statusCode, headers: res.headers, finalUrl: parsed.href })
    })
    req.setTimeout(CONNECT_TIMEOUT_MS, () => req.destroy(new Error('Tiempo de espera agotado')))
    req.on('error', reject)
  })
}

async function fetchText(url, maxBytes = MAX_MANIFEST_BYTES, options = {}) {
  const { stream } = await getWithRedirects(url, 0, options)
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    const timer = setTimeout(() => {
      try { stream.destroy(new Error('Tiempo de espera agotado')) } catch (_) {}
    }, READ_TIMEOUT_MS)
    stream.on('data', d => {
      size += d.length
      if (size > maxBytes) {
        clearTimeout(timer)
        try { stream.destroy() } catch (_) {}
        return reject(new Error('Respuesta demasiado grande'))
      }
      chunks.push(d)
    })
    stream.on('end', () => {
      clearTimeout(timer)
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    stream.on('error', err => {
      clearTimeout(timer)
      reject(err)
    })
  })
}

async function fetchJson(url, maxBytes = MAX_MANIFEST_BYTES, options = {}) {
  return JSON.parse(await fetchText(url, maxBytes, options))
}

function sha256File(filePath) {
  return hashFile(filePath, 'sha256')
}
function sha1File(filePath) {
  return hashFile(filePath, 'sha1')
}
function hashFile(filePath, algorithm) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash(algorithm)
    const stream = fs.createReadStream(filePath)
    stream.on('data', d => hash.update(d))
    stream.on('error', reject)
    stream.on('end', () => resolve(hash.digest('hex')))
  })
}

function downloadToFile(url, destPath, { signal, onProgress, allowedHosts, maxBytes = MAX_DOWNLOAD_BYTES } = {}) {
  return new Promise((resolve, reject) => {
    const tmpPath = destPath + '.part'
    let ws = null
    let received = 0
    let total = null
    let lastReport = 0
    let settled = false
    let readTimer = null

    const clearReadTimer = () => {
      if (readTimer) {
        clearTimeout(readTimer)
        readTimer = null
      }
    }
    const armReadTimer = stream => {
      clearReadTimer()
      readTimer = setTimeout(() => {
        try { stream.destroy(new Error('Tiempo de espera agotado')) } catch (_) {}
      }, READ_TIMEOUT_MS)
    }

    const fail = err => {
      if (settled) return
      settled = true
      clearReadTimer()
      if (ws) {
        try { ws.destroy() } catch (_) {}
      }
      fs.rm(tmpPath, { force: true }, () => {})
      reject(err)
    }

    const cancel = () => {
      const err = new Error('Descarga cancelada')
      err.code = 'ECANCELED'
      fail(err)
    }

    const report = () => {
      if (!onProgress || received - lastReport < PROGRESS_STEP) return
      lastReport = received
      onProgress({ received, total })
    }

    const start = () => {
      if (signal && signal.aborted) return cancel()
      getWithRedirects(url, 0, { allowedHosts })
        .then(({ stream, headers }) => {
          if (signal && signal.aborted) return cancel()
          total = Number(headers['content-length']) || null
          if (total && maxBytes && total > maxBytes) return fail(new Error('Descarga demasiado grande'))
          ws = fs.createWriteStream(tmpPath, { flags: 'w' })
          ws.on('error', fail)
          ws.on('finish', () => {
            if (settled) return
            settled = true
            clearReadTimer()
            fs.rename(tmpPath, destPath, err => (err ? fail(err) : resolve({ received, total })))
          })
          armReadTimer(stream)
          stream.on('data', d => {
            received += d.length
            if (maxBytes && received > maxBytes) {
              try { stream.destroy(new Error('Descarga demasiado grande')) } catch (_) {}
              return
            }
            armReadTimer(stream)
            report()
          })
          stream.pipe(ws)
          stream.on('error', fail)
          if (signal) signal.addEventListener('abort', cancel, { once: true })
        })
        .catch(fail)
    }

    start()
  })
}

module.exports = {
  USER_AGENT,
  getWithRedirects,
  fetchText,
  fetchJson,
  sha256File,
  sha1File,
  downloadToFile,
  assertSafeUrl,
  isPrivateHostname,
  MAX_DOWNLOAD_BYTES
}
