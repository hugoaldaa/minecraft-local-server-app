// Registro de arranque independiente de la base de datos. Se escribe antes de
// abrir SQLite para poder diagnosticar fallos que dejan la ventana en negro.
const fs = require('fs')
const path = require('path')
const { app } = require('electron')

let logFile = null

function startupLog(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`
  try {
    if (!logFile) logFile = path.join(app.getPath('userData'), 'startup.log')
    fs.mkdirSync(path.dirname(logFile), { recursive: true })
    fs.appendFileSync(logFile, line)
  } catch (_) {}
  if (process.env.MCLSM_DEBUG_STARTUP || process.env.ELECTRON_ENABLE_LOGGING) {
    console.log(`[startup] ${message}`)
  }
}

module.exports = { startupLog }
