// Registro de arranque independiente de la base de datos. Se escribe antes de
// abrir SQLite para poder diagnosticar fallos que dejan la ventana en negro.
// Las escrituras se diferizan con setImmediate para no bloquear el hilo principal.
const fs = require('fs')
const path = require('path')
const { app } = require('electron')

let logFile = null
let pending = []

function flush() {
  if (!logFile) return
  const entry = pending.shift()
  if (!entry) return
  try {
    fs.appendFileSync(logFile, entry)
  } catch (_) {}
  if (pending.length > 0) setImmediate(flush)
}

function startupLog(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`
  pending.push(line)
  if (!logFile) {
    try {
      logFile = path.join(app.getPath('userData'), 'startup.log')
      fs.mkdirSync(path.dirname(logFile), { recursive: true })
    } catch (_) {
      logFile = false
    }
  }
  if (pending.length === 1) setImmediate(flush)
  if (process.env.MCLSM_DEBUG_STARTUP || process.env.ELECTRON_ENABLE_LOGGING) {
    console.log(`[startup] ${message}`)
  }
}

module.exports = { startupLog }
