// Horas muertas por servidor: franjas diarias en las que el servidor se apaga
// al empezar y se vuelve a encender al terminar.
// - Varias franjas por servidor, con soporte de cruce de medianoche.
// - Si hay jugadores conectados al empezar la franja, avisa por chat y espera a
//   que se desconecte el último antes de apagar.
// - Un encendido manual durante una franja cancela esa franja solo por hoy.
'use strict'

const { ipcMain } = require('electron')
const schedule = require('node-schedule')
const { getAllServersMap, settingsStore } = require('./stores')
const { activeServers, sendToRenderer, serverMapEvents } = require('./state')
const { stopServer, startServer } = require('./servers')
const { insertNotificacion } = require('./db')
const { isStr } = require('./validate')
const { notify } = require('./notifications')
const { logCrash } = require('./crash')
const { chatSay } = require('./warnings')
const { isMaintenancePending } = require('./maintenance')
const { normalizeDeadHours, windowAt, activeWindows, nextBoundary, dateKey } = require('./deadhours-core')

const STOP_DEADLINE_MS = 12000

const jobs = {}
const deferredTimers = {}
const waitTimers = {} // reintentos de apagado mientras hay mantenimiento en curso
const pending = new Set()
const overrides = new Map() // serverId -> Set('winId@YYYY-MM-DD')
const waiting = new Set() // servidores esperando a que se vacíe el servidor

function line(serverId, text, type) {
  sendToRenderer('console-line', { serverId, text, type })
}

function waitUntilStopped(serverId) {
  const deadline = Date.now() + STOP_DEADLINE_MS
  return new Promise(resolve => {
    const check = () => {
      if (!activeServers[serverId]) return resolve()
      if (Date.now() >= deadline) return resolve()
      setTimeout(check, 200)
    }
    check()
  })
}

function settingsOf(serverId) {
  return settingsStore.get(`server_${serverId}`) || {}
}

function playerCountOf(serverId) {
  const running = activeServers[serverId]
  if (!running || !running.players) return 0
  return running.players.size
}

function enabledWindows(serverId) {
  return normalizeDeadHours(settingsOf(serverId).deadHours).filter(w => w.enabled)
}

function overrideKey(win, startDateKey) {
  return `${win.id}@${startDateKey}`
}

function isOverridden(serverId, win, startAt, startDateKey) {
  const set = overrides.get(serverId)
  if (!set) return false
  return set.has(overrideKey(win, startDateKey || dateKey(startAt)))
}

function pruneOverrides() {
  const today = dateKey(Date.now())
  for (const [serverId, set] of overrides) {
    for (const key of set) {
      const at = key.indexOf('@')
      const day = at >= 0 ? key.slice(at + 1) : ''
      if (!day || day < today) set.delete(key)
    }
    if (!set.size) overrides.delete(serverId)
  }
}

// Un arranque manual dentro de una franja activa la cancela solo por hoy.
// Los arranques internos (fin de hora muerta, reinicio programado, crash) no
// pasan por el handler IPC, así que no generan override.
function noteManualStart(serverId) {
  if (!isStr(serverId)) return false
  const windows = enabledWindows(serverId)
  if (!windows.length) return false
  const active = activeWindows(windows, Date.now())
  if (!active.length) return false
  const set = overrides.get(serverId) || new Set()
  for (const win of active) set.add(overrideKey(win, win.startDateKey))
  overrides.set(serverId, set)
  scheduleServerDeadHours(serverId)
  return true
}

function clearWaitTimer(serverId) {
  if (waitTimers[serverId]) {
    clearTimeout(waitTimers[serverId])
    delete waitTimers[serverId]
  }
}

function cancelServerDeadHours(serverId) {
  const job = jobs[serverId]
  if (job) {
    try {
      job.cancel()
    } catch (_) {}
    delete jobs[serverId]
  }
  if (deferredTimers[serverId]) {
    clearTimeout(deferredTimers[serverId])
    delete deferredTimers[serverId]
  }
}

function cancelAllDeadHours() {
  Object.keys(jobs).forEach(id => cancelServerDeadHours(id))
  Object.keys(deferredTimers).forEach(id => {
    clearTimeout(deferredTimers[id])
    delete deferredTimers[id]
  })
  Object.keys(waitTimers).forEach(clearWaitTimer)
  overrides.clear()
  waiting.clear()
}

function forgetServer(serverId) {
  cancelServerDeadHours(serverId)
  clearWaitTimer(serverId)
  overrides.delete(serverId)
  pending.delete(serverId)
  waiting.delete(serverId)
}

function rescheduleLater(serverId, ms) {
  if (deferredTimers[serverId]) clearTimeout(deferredTimers[serverId])
  deferredTimers[serverId] = setTimeout(() => {
    delete deferredTimers[serverId]
    scheduleServerDeadHours(serverId)
  }, ms)
}

// Avisa de que ha empezado una hora muerta con jugadores dentro: el apagado no
// se hará hasta que se desconecte el último.
function announceWaiting(serverId, players) {
  const count = players === 1 ? '1 jugador conectado' : `${players} jugadores conectados`
  chatSay(serverId, '§e[Horas muertas] Ha comenzado una hora muerta. El servidor se apagará cuando se desconecte el último jugador.')
  line(serverId, `Hora muerta iniciada: ${count}. El servidor se apagará al desconectarse el último jugador.`, 'info')
  insertNotificacion(serverId, 'deadhours', 'Hora muerta iniciada: el servidor se apagará al desconectarse el último jugador')
}

// Entra en hora muerta con el servidor encendido: si hay jugadores espera, si no
// apaga de inmediato.
async function beginDeadHours(serverId) {
  const players = playerCountOf(serverId)
  if (players > 0) {
    if (!waiting.has(serverId)) {
      waiting.add(serverId)
      announceWaiting(serverId, players)
    }
    return
  }
  clearWaitTimer(serverId)
  await stopForDeadHours(serverId)
}

// Se llama al desconectarse un jugador. Si estábamos esperando a que el servidor
// se quedara vacío y ya no queda nadie, apaga.
function handlePlayerLeave(serverId) {
  if (!waiting.has(serverId)) return false
  if (!activeServers[serverId]) {
    waiting.delete(serverId)
    return false
  }
  if (playerCountOf(serverId) > 0) return false

  const windows = enabledWindows(serverId)
  const now = Date.now()
  const inside = windowAt(windows, now, (win, at, key) => isOverridden(serverId, win, at, key))
  if (!inside) {
    waiting.delete(serverId)
    clearWaitTimer(serverId)
    return false
  }
  if (isMaintenancePending(serverId)) {
    // Reintenta cuando el mantenimiento termine; el servidor sigue vacío.
    if (!waitTimers[serverId]) {
      waitTimers[serverId] = setTimeout(() => {
        delete waitTimers[serverId]
        handlePlayerLeave(serverId)
      }, 60000)
    }
    return false
  }

  waiting.delete(serverId)
  clearWaitTimer(serverId)
  stopForDeadHours(serverId).catch(err => logCrash('deadhours_stop_error', err))
  return true
}

// El proceso terminó (parada normal, crash o cierre de la app): deja de esperar.
function handleServerStopped(serverId) {
  waiting.delete(serverId)
  clearWaitTimer(serverId)
}

async function stopForDeadHours(serverId) {
  const s = activeServers[serverId]
  if (!s || s.stopping) return
  if (isMaintenancePending(serverId)) return
  line(serverId, 'Hora muerta: deteniendo el servidor...', 'warn')
  const res = await stopServer(serverId, { origin: 'deadhours' })
  if (res && res.ok === false) {
    line(serverId, `No se pudo detener el servidor: ${res.error}`, 'error')
    return
  }
  await waitUntilStopped(serverId)
}

async function runBoundary(serverId, boundary) {
  if (pending.has(serverId)) {
    rescheduleLater(serverId, 60000)
    return
  }
  pending.add(serverId)
  let retryMs = 0
  try {
    if (isMaintenancePending(serverId)) {
      retryMs = 60000
      return
    }
    const windows = enabledWindows(serverId)
    const win = windows.find(w => w.id === boundary.win.id)
    if (!win) return
    if (isOverridden(serverId, win, boundary.startAt, boundary.startDateKey)) return

    const server = getAllServersMap()[serverId]
    if (!server || !isStr(server.jarPath)) return
    const now = Date.now()

    if (boundary.type === 'start') {
      // Margen por si el planificador dispara unos segundos antes.
      if (now < boundary.startAt - 60000) return
      if (!activeServers[serverId]) {
        line(serverId, 'Hora muerta: el servidor ya estaba apagado.', 'info')
        return
      }
      await beginDeadHours(serverId)
      return
    }

    // Fin de franja: ya no hay que esperar a que se vacíe.
    waiting.delete(serverId)

    // Si otra franja solapada sigue activa, esperar a que acabe.
    const stillActive = activeWindows(windows, now, (w, at, key) => isOverridden(serverId, w, at, key))
    const other = stillActive.find(w => w.id !== win.id || w.startAt !== boundary.startAt)
    if (other) {
      retryMs = 1000
      return
    }

    if (activeServers[serverId]) {
      line(serverId, 'Hora muerta terminada: el servidor ya estaba encendido.', 'info')
      return
    }

    line(serverId, 'Hora muerta terminada: arrancando el servidor...', 'info')
    const res = await startServer(serverId, false, false, { origin: 'deadhours' })
    if (res && res.ok === false) {
      line(serverId, `No se pudo arrancar al terminar la hora muerta: ${res.error}`, 'error')
      notify('server_crash', { name: server.name, detail: res.error })
      insertNotificacion(serverId, 'deadhours', `No se pudo arrancar al terminar la hora muerta: ${res.error}`)
    }
  } catch (err) {
    line(serverId, `Error en horas muertas: ${err.message}`, 'error')
    logCrash('deadhours_error', err)
  } finally {
    pending.delete(serverId)
    if (retryMs) rescheduleLater(serverId, retryMs)
    else scheduleServerDeadHours(serverId)
  }
}

function scheduleServerDeadHours(serverId) {
  cancelServerDeadHours(serverId)
  if (!isStr(serverId)) return
  const server = getAllServersMap()[serverId]
  if (!server || !isStr(server.jarPath)) {
    waiting.delete(serverId)
    clearWaitTimer(serverId)
    return
  }

  const settings = settingsOf(serverId)
  const windows = normalizeDeadHours(settings.deadHours).filter(w => w.enabled)
  if (!windows.length) {
    waiting.delete(serverId)
    clearWaitTimer(serverId)
    return
  }

  const now = Date.now()
  pruneOverrides()
  const isOv = (win, at, key) => isOverridden(serverId, win, at, key)
  const inside = windowAt(windows, now, isOv)

  // Si la app arranca o se guardan ajustes dentro de una franja, aplica la hora
  // muerta ahora: con jugadores espera, sin jugadores apaga.
  if (inside && activeServers[serverId] && !isMaintenancePending(serverId)) {
    beginDeadHours(serverId).catch(err => logCrash('deadhours_stop_error', err))
  }
  if (waiting.has(serverId) && (!inside || !activeServers[serverId])) {
    waiting.delete(serverId)
    clearWaitTimer(serverId)
  }

  const next = nextBoundary(windows, now, isOv)
  if (!next) return
  jobs[serverId] = schedule.scheduleJob(new Date(next.at), () =>
    runBoundary(serverId, next).catch(err => logCrash('deadhours_boundary_error', err))
  )
}

function getDeadHoursStatus(serverId) {
  if (!isStr(serverId)) return { ok: false, error: 'Server id inválido' }
  const settings = settingsOf(serverId)
  const windows = normalizeDeadHours(settings.deadHours)
  const enabled = windows.filter(w => w.enabled)
  const now = Date.now()
  pruneOverrides()
  const isOv = (win, at, key) => isOverridden(serverId, win, at, key)
  const inside = windowAt(enabled, now, isOv)
  const next = nextBoundary(enabled, now, isOv)
  return {
    ok: true,
    enabled: enabled.length > 0,
    windows,
    waiting: waiting.has(serverId),
    inside: inside ? { id: inside.id, start: inside.start, end: inside.end, startAt: inside.startAt, endAt: inside.endAt } : null,
    next: next ? { type: next.type, at: next.at, start: next.win.start, end: next.win.end } : null
  }
}

function initDeadHours() {
  serverMapEvents.on('changed', (serverId, action) => {
    if (action === 'delete') forgetServer(serverId)
    else scheduleServerDeadHours(serverId)
  })
  Object.keys(getAllServersMap()).forEach(id => scheduleServerDeadHours(id))
}

function registerDeadHoursIpc() {
  ipcMain.handle('deadhours:status', (_, serverId) => getDeadHoursStatus(serverId))
}

// Útil para pruebas y diagnóstico.
function runDeadHoursBoundary(serverId, boundary) {
  return runBoundary(serverId, boundary)
}

module.exports = {
  registerDeadHoursIpc,
  initDeadHours,
  scheduleServerDeadHours,
  cancelServerDeadHours,
  cancelAllDeadHours,
  getDeadHoursStatus,
  noteManualStart,
  handlePlayerLeave,
  handleServerStopped,
  runDeadHoursBoundary
}
