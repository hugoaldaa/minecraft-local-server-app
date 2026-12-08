// Lógica pura de las horas muertas: normalización de franjas, cálculo de
// ocurrencias y del próximo límite (inicio o fin). Sin Electron ni timers para
// poder probarla con fechas fijas.
'use strict'

const MAX_DEAD_HOURS = 8
const DAY_MINUTES = 1440

function isHhMm(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function durationMinutes(win) {
  const diff = (toMinutes(win.end) - toMinutes(win.start) + DAY_MINUTES) % DAY_MINUTES
  return diff === 0 ? DAY_MINUTES : diff
}

function dateKey(ms) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Valida y ordena las franjas. Los ids ausentes/duplicados se generan de forma
// estable a partir de la propia franja para que los overrides sobrevivan a la
// recarga de ajustes.
function normalizeDeadHours(raw) {
  if (!Array.isArray(raw)) return []
  const out = []
  const usedIds = new Set()
  for (const item of raw) {
    if (out.length >= MAX_DEAD_HOURS) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const start = isHhMm(item.start) ? item.start : null
    const end = isHhMm(item.end) ? item.end : null
    if (!start || !end || start === end) continue
    const base =
      typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(item.id)
        ? item.id
        : `dh_${start.replace(':', '')}-${end.replace(':', '')}`
    let id = base
    let n = 2
    while (usedIds.has(id)) id = `${base}-${n++}`
    usedIds.add(id)
    out.push({ id, enabled: item.enabled !== false, start, end })
  }
  out.sort((a, b) => toMinutes(a.start) - toMinutes(b.start) || toMinutes(a.end) - toMinutes(b.end))
  return out
}

// Ocurrencia concreta de una franja para el día `dayOffset` respecto a `now`.
function windowOccurrence(win, dayOffset, now) {
  const base = new Date(now)
  base.setDate(base.getDate() + dayOffset)
  const startMinutes = toMinutes(win.start)
  base.setHours(Math.floor(startMinutes / 60), startMinutes % 60, 0, 0)
  const startAt = base.getTime()
  return {
    startAt,
    endAt: startAt + durationMinutes(win) * 60000,
    startDateKey: dateKey(startAt)
  }
}

function isOverriddenAt(isOverridden, win, occurrence) {
  return typeof isOverridden === 'function' && isOverridden(win, occurrence.startAt, occurrence.startDateKey)
}

// Todas las franjas activas en `now` (puede haber solapes).
function activeWindows(windows, now, isOverridden) {
  const t = Number(now)
  const out = []
  for (const win of windows || []) {
    for (const offset of [-1, 0]) {
      const occurrence = windowOccurrence(win, offset, t)
      if (occurrence.startAt <= t && t < occurrence.endAt && !isOverriddenAt(isOverridden, win, occurrence)) {
        out.push({ ...win, ...occurrence })
        break
      }
    }
  }
  return out
}

function windowAt(windows, now, isOverridden) {
  return activeWindows(windows, now, isOverridden)[0] || null
}

// Próximo límite entre todas las franjas: inicio si aún no ha empezado, fin si
// ya estamos dentro. Devuelve null si no hay franjas.
function nextBoundary(windows, now, isOverridden) {
  const t = Number(now)
  let best = null
  for (const win of windows || []) {
    for (const offset of [-1, 0, 1, 2]) {
      const occurrence = windowOccurrence(win, offset, t)
      if (occurrence.endAt <= t) continue
      if (isOverriddenAt(isOverridden, win, occurrence)) continue
      const type = occurrence.startAt <= t ? 'end' : 'start'
      const at = type === 'end' ? occurrence.endAt : occurrence.startAt
      if (!best || at < best.at) best = { type, at, win, ...occurrence }
    }
  }
  return best
}

module.exports = {
  MAX_DEAD_HOURS,
  isHhMm,
  toMinutes,
  durationMinutes,
  dateKey,
  normalizeDeadHours,
  windowOccurrence,
  activeWindows,
  windowAt,
  nextBoundary
}
