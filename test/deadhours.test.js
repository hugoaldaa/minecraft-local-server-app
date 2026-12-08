const { test } = require('node:test')
const assert = require('node:assert/strict')
const { normalizeDeadHours, windowAt, nextBoundary, dateKey, durationMinutes } = require('../main/deadhours-core')

function at(year, month, day, hour, minute) {
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime()
}

test('normalizeDeadHours descarta franjas inválidas y ordena por inicio', () => {
  const list = normalizeDeadHours([
    { start: '14:00', end: '16:00', enabled: true },
    { start: '02:00', end: '04:00', enabled: false, id: 'noche' },
    { start: '99:00', end: '04:00' },
    { start: '10:00', end: '10:00' },
    { start: '25:00', end: '26:00' },
    null
  ])
  assert.deepEqual(
    list.map(w => w.start),
    ['02:00', '14:00']
  )
  assert.equal(list[0].id, 'noche')
  assert.equal(list[0].enabled, false)
  assert.equal(list[1].enabled, true)
})

test('normalizeDeadHours limita a 8 franjas y genera ids estables', () => {
  const raw = Array.from({ length: 10 }, (_, i) => ({
    start: `${String(i).padStart(2, '0')}:00`,
    end: `${String(i).padStart(2, '0')}:30`
  }))
  const list = normalizeDeadHours(raw)
  assert.equal(list.length, 8)
  const again = normalizeDeadHours(raw)
  assert.deepEqual(
    list.map(w => w.id),
    again.map(w => w.id)
  )
  assert.equal(new Set(list.map(w => w.id)).size, list.length)
})

test('durationMinutes soporta franjas que cruzan medianoche', () => {
  assert.equal(durationMinutes({ start: '02:00', end: '04:00' }), 120)
  assert.equal(durationMinutes({ start: '23:00', end: '01:00' }), 120)
  assert.equal(durationMinutes({ start: '22:15', end: '06:45' }), 510)
})

test('windowAt detecta una franja normal y su fin', () => {
  const [win] = normalizeDeadHours([{ id: 'manana', start: '02:00', end: '04:00' }])
  assert.equal(windowAt([win], at(2026, 1, 15, 1, 59)), null)
  const active = windowAt([win], at(2026, 1, 15, 3, 0))
  assert.ok(active)
  assert.equal(active.id, 'manana')
  assert.equal(new Date(active.endAt).getHours(), 4)
  assert.equal(windowAt([win], at(2026, 1, 15, 4, 0)), null)
})

test('windowAt cruza medianoche y usa la fecha de inicio para el override', () => {
  const [win] = normalizeDeadHours([{ id: 'noche', start: '23:00', end: '01:00' }])
  const active = windowAt([win], at(2026, 1, 16, 0, 30))
  assert.ok(active)
  assert.equal(dateKey(active.startAt), '2026-01-15')
  assert.equal(dateKey(active.endAt), '2026-01-16')
})

test('nextBoundary devuelve el inicio futuro y el fin si ya estamos dentro', () => {
  const [win] = normalizeDeadHours([{ id: 'manana', start: '02:00', end: '04:00' }])

  const before = nextBoundary([win], at(2026, 1, 15, 12, 0))
  assert.equal(before.type, 'start')
  assert.equal(dateKey(before.at), '2026-01-16')
  assert.equal(new Date(before.at).getHours(), 2)

  const inside = nextBoundary([win], at(2026, 1, 15, 3, 0))
  assert.equal(inside.type, 'end')
  assert.equal(dateKey(inside.at), '2026-01-15')
  assert.equal(new Date(inside.at).getHours(), 4)
})

test('nextBoundary salta la ocurrencia cancelada por un arranque manual', () => {
  const [win] = normalizeDeadHours([{ id: 'manana', start: '02:00', end: '04:00' }])
  const now = at(2026, 1, 15, 12, 0)
  const cancelled = (w, startAt) => dateKey(startAt) === '2026-01-16'
  const next = nextBoundary([win], now, cancelled)
  assert.equal(next.type, 'start')
  assert.equal(dateKey(next.at), '2026-01-17')
})

test('nextBoundary elige la franja más cercana entre varias', () => {
  const windows = normalizeDeadHours([
    { id: 'a', start: '02:00', end: '04:00' },
    { id: 'b', start: '14:00', end: '16:00' }
  ])
  const next = nextBoundary(windows, at(2026, 1, 15, 12, 0))
  assert.equal(next.win.id, 'b')
  assert.equal(dateKey(next.at), '2026-01-15')
  assert.equal(new Date(next.at).getHours(), 14)
})
