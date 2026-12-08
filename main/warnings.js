// Avisos por chat compartidos por el mantenimiento programado y otras funciones
// (p. ej. las horas muertas). Cada programador usa una clave propia para que
// cancelar sus avisos no afecte a los del otro.
'use strict'

const schedule = require('node-schedule')
const { activeServers, writeStdin } = require('./state')

const warnJobs = {}

function cancelWarnings(key) {
  const list = warnJobs[key]
  if (!Array.isArray(list)) return
  list.forEach(job => {
    try {
      job.cancel()
    } catch (_) {}
  })
  delete warnJobs[key]
}

function cancelAllWarnings() {
  Object.keys(warnJobs).forEach(cancelWarnings)
}

function chatSay(serverId, message) {
  const s = activeServers[serverId]
  if (!s) return false
  return writeStdin(s.process, `say ${message}\n`)
}

// Programa un aviso por chat en cada minuto configurado antes de `dueAt`.
// opts: { key, serverId, dueAt, minutes, message(min, isLast), onResult(min, sent) }
function scheduleChatWarnings(opts) {
  const { key, serverId, dueAt, minutes } = opts || {}
  cancelWarnings(key)
  if (!Array.isArray(minutes) || !minutes.length) return 0
  const now = Date.now()
  const list = []
  const last = minutes[minutes.length - 1]
  for (const min of minutes) {
    const at = dueAt - min * 60000
    if (at <= now) continue
    const job = schedule.scheduleJob(new Date(at), () => {
      const sent = chatSay(serverId, opts.message(min, min === last))
      if (typeof opts.onResult === 'function') opts.onResult(min, sent)
    })
    if (job) list.push(job)
  }
  if (list.length) warnJobs[key] = list
  return list.length
}

module.exports = { cancelWarnings, cancelAllWarnings, scheduleChatWarnings, chatSay }
