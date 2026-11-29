const test = require('node:test')
const assert = require('node:assert')
const { setupTestDb, teardownTestDb } = require('./helpers/db')
setupTestDb('estadisticas')
const logs = require('../main/logs')
const estadisticas = require('../main/estadisticas')
const { savePlayerEvents, saveRunTime } = require('../main/stores')

test.after(() => teardownTestDb())

// ─── parseLogLine ──────────────────────────────────────────────────────────
test('detecta join y leave con el timestamp del log', () => {
  const join = logs.parseLogLine('[10:15:30] [Server thread/INFO]: Steve joined the game')
  assert.ok(join)
  assert.equal(join.type, 'join')
  assert.equal(join.player, 'Steve')
  assert.ok(join.ts > 0)

  const leave = logs.parseLogLine('[10:16:05] [Server thread/INFO]: Alex left the game')
  assert.ok(leave)
  assert.equal(leave.type, 'leave')
  assert.equal(leave.player, 'Alex')
  assert.ok(leave.ts > 0)
})

test('ignora líneas que no son eventos de jugadores', () => {
  assert.equal(logs.parseLogLine('Done (5.0s)! For help, type "help"'), null)
  assert.equal(logs.parseLogLine(''), null)
})

// ─── computePlayerTotals ──────────────────────────────────────────────────
test('acumula el tiempo jugado entre join y leave', () => {
  const now = Date.now()
  const hace = minutos => now - minutos * 60000
  const events = [
    { ts: hace(60), type: 'join', player: 'Steve' },
    { ts: hace(50), type: 'join', player: 'Alex' },
    { ts: hace(40), type: 'leave', player: 'Steve' },
    { ts: hace(30), type: 'leave', player: 'Alex' }
  ]
  const totals = estadisticas.computePlayerTotals(events, hace(20))
  // Steve: de hace(40) a hace(20) = 20 minutos. Alex: de hace(50) a hace(30) = 20.
  assert.equal(totals['Steve'].totalMs, 20 * 60000)
  assert.equal(totals['Alex'].totalMs, 20 * 60000)
})

test('cierra las sesiones abiertas al parar el servidor', () => {
  const now = Date.now()
  const hace = minutos => now - minutos * 60000
  const events = [
    { ts: hace(50), type: 'join', player: 'Notch' },
    { ts: hace(10), type: 'join', player: 'Steve' },
    { ts: hace(5), type: 'leave', player: 'Steve' }
  ]
  const totals = estadisticas.computePlayerTotals(events, hace(15))
  // Notch sigue conectado al parar: se cierra en ese momento (35 minutos).
  assert.equal(totals['Notch'].totalMs, 35 * 60000)
  assert.equal(totals['Steve'].totalMs, 5 * 60000)
})

test('desglosa el tiempo por día (zona local)', () => {
  const ahora = new Date()
  const inicio = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), 23, 0, 0).getTime()
  const fin = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 1, 0, 0).getTime()
  const partes = estadisticas.splitByDay(inicio, fin)
  assert.equal(partes.length, 2)
  // Debe cruzar medianoche local: dos días distintos.
  assert.notEqual(partes[0].day, partes[1].day)
  assert.equal(partes[0].ms, 60 * 60000)
  assert.equal(partes[1].ms, 3600000)
})

test('ignora leaves sin sesión abierta', () => {
  const events = [{ ts: Date.now(), type: 'leave', player: 'Ghost' }]
  const totals = estadisticas.computePlayerTotals(events, Date.now())
  assert.equal(totals['Ghost'], undefined)
})

// ─── Fase 2: métricas por servidor ──────────────────────────────────────────

test('computeUptimeMs calcula las horas encendido', () => {
  const inicio = Date.now() - 60 * 60000
  const fin = inicio + 30 * 60000
  const run = { startedAt: inicio, stoppedAt: fin }
  assert.equal(estadisticas.computeUptimeMs(run), 30 * 60000)

  // Si sigue en marcha, se mide hasta ahora.
  const corriendo = { startedAt: Date.now() - 10 * 60000 }
  assert.ok(estadisticas.computeUptimeMs(corriendo) >= 10 * 60000)

  // Sin hora de inicio registrada no hay horas encendido.
  assert.equal(estadisticas.computeUptimeMs(null), 0)
})

test('computeCurrentSessionMs devuelve solo la sesión actual', () => {
  const start = Date.now() - 5 * 60000
  const run = { totalMs: 60 * 60000, currentSessionStart: start }
  const sessionMs = estadisticas.computeCurrentSessionMs(run)
  assert.ok(sessionMs >= 5 * 60000)
  assert.ok(sessionMs < 6 * 60000)

  assert.equal(estadisticas.computeCurrentSessionMs({ totalMs: 60 * 60000, currentSessionStart: null }), 0)
  assert.equal(estadisticas.computeCurrentSessionMs(null), 0)
})

test('computeResourcePeaks devuelve el máximo y el momento', () => {
  const samples = [
    { ts: 1000, cpu: 10, ramUsed: 100 },
    { ts: 2000, cpu: 40, ramUsed: 200 },
    { ts: 3000, cpu: 30, ramUsed: 500 }
  ]
  const peaks = estadisticas.computeResourcePeaks(samples)
  assert.equal(peaks.cpuPeak, 40)
  assert.equal(peaks.cpuAt, 2000)
  assert.equal(peaks.ramPeak, 500)
  assert.equal(peaks.ramAt, 3000)
})

test('computeDailyPlayerActivity agrupa por día', () => {
  const events = [
    { ts: Date.UTC(2026, 9, 16, 10, 0, 0), type: 'join', player: 'Steve' },
    { ts: Date.UTC(2026, 9, 16, 11, 0, 0), type: 'join', player: 'Alex' },
    { ts: Date.UTC(2026, 9, 17, 9, 0, 0), type: 'join', player: 'Steve' }
  ]
  const daily = estadisticas.computeDailyPlayerActivity(events)
  const dia16 = daily['2026-10-16']
  assert.ok(dia16)
  assert.equal(dia16.joins, 2)
  assert.deepEqual(Object.keys(dia16.players).sort(), ['Alex', 'Steve'])
  const dia17 = daily['2026-10-17']
  assert.ok(dia17)
  assert.equal(dia17.joins, 1)
  assert.deepEqual(Object.keys(dia17.players), ['Steve'])
})

test('computeConcurrentMoments devuelve los momentos con más jugadores', () => {
  const events = [
    { ts: 1000, type: 'join', player: 'A' },
    { ts: 2000, type: 'join', player: 'B' },
    { ts: 3000, type: 'join', player: 'C' },
    { ts: 4000, type: 'leave', player: 'A' },
    { ts: 5000, type: 'join', player: 'D' }
  ]
  const moments = estadisticas.computeConcurrentMoments(events, 3)
  assert.equal(moments.length, 3)
  assert.equal(moments[0].online, 3)
  assert.equal(moments[0].ts, 3000)
  assert.equal(moments[1].online, 3)
  assert.equal(moments[1].ts, 5000)
  assert.equal(moments[2].online, 2)
})

// ─── Fase 4: filtros, retención y exportación ───────────────────────────────

test('filterPlayerEvents recorta por el rango [desde, hasta]', () => {
  const events = [
    { ts: 1000, type: 'join', player: 'A' },
    { ts: 5000, type: 'join', player: 'B' },
    { ts: 9000, type: 'leave', player: 'B' }
  ]
  const kept = estadisticas.filterPlayerEvents(events, { desde: 3000 })
  assert.equal(kept.length, 2)
  assert.equal(kept[0].player, 'B')

  const ventana = estadisticas.filterPlayerEvents(events, { desde: 2000, hasta: 6000 })
  assert.equal(ventana.length, 1)
  assert.equal(ventana[0].player, 'B')

  const todo = estadisticas.filterPlayerEvents(events, null)
  assert.equal(todo.length, 3)
})

test('prunePlayerTotals descarta los días antiguos y recalcula el total', () => {
  const hoy = new Date().toISOString().slice(0, 10)
  const totals = {
    Steve: { totalMs: 1000, days: { '2000-01-01': 1000, [hoy]: 500 } }
  }
  estadisticas.prunePlayerTotals(totals)
  assert.deepEqual(Object.keys(totals['Steve'].days), [hoy])
  assert.equal(totals['Steve'].totalMs, 500)
})

test('buildServerJson devuelve el export en formato JSON', () => {
  const json = estadisticas.buildServerJson('srv1')
  assert.equal(json.servidor, 'srv1')
  assert.equal(typeof json.horasEncendidoMs, 'number')
  assert.equal(typeof json.horasSesionActualMs, 'number')
  assert.ok(Array.isArray(json.jugadores))
  assert.equal(json.jugadores.length, 0)
})

test('buildServerJson aplica filtros distintos a la gráfica y a los jugadores', () => {
  const serverId = `srv-export-filters-${Date.now()}`
  const antiguo = new Date(2026, 0, 1, 12, 0, 0).getTime()
  const reciente = new Date(2026, 0, 10, 12, 0, 0).getTime()
  savePlayerEvents(serverId, [
    { ts: antiguo, type: 'join', player: 'Old' },
    { ts: antiguo + 60000, type: 'leave', player: 'Old' },
    { ts: reciente, type: 'join', player: 'Recent' },
    { ts: reciente + 60000, type: 'leave', player: 'Recent' }
  ])

  const json = estadisticas.buildServerJson(serverId, {
    chartFilters: { desde: new Date(2026, 0, 5).getTime() },
    playersFilters: { desde: reciente - 1000 }
  })
  assert.deepEqual(Object.keys(json.jugadoresPorDia), ['2026-01-10'])
  assert.deepEqual(
    json.jugadores.map(p => p.jugador),
    ['Recent']
  )

  // El filtro único de versiones anteriores sigue aplicándose a ambas partes.
  const legacy = estadisticas.buildServerJson(serverId, { desde: new Date(2026, 0, 5).getTime() })
  assert.deepEqual(Object.keys(legacy.jugadoresPorDia), ['2026-01-10'])
  assert.deepEqual(
    legacy.jugadores.map(p => p.jugador),
    ['Recent']
  )
})

test('pruneEvents respeta los días de retención configurados', () => {
  const hace = dias => Date.now() - dias * 24 * 60 * 60 * 1000
  const events = [
    { ts: 1000, type: 'join', player: 'A' },
    { ts: hace(40), type: 'join', player: 'B' },
    { ts: hace(5), type: 'join', player: 'C' },
    { ts: Date.now(), type: 'join', player: 'D' }
  ]
  const kept = logs.pruneEvents(events, 10)
  assert.equal(kept.length, 2)
  assert.ok(kept.some(e => e.player === 'C'))
  assert.ok(kept.some(e => e.player === 'D'))
  assert.equal(
    kept.some(e => e.player === 'A'),
    false
  )
  assert.equal(
    kept.some(e => e.player === 'B'),
    false
  )
})

// ─── computePlayerSessions / lastSeen ──────────────────────────────────────

test('computePlayerSessions cierra sesiones abiertas en serverEndTs y actualiza lastSeen', () => {
  const ahora = Date.now()
  const hace = minutos => ahora - minutos * 60000
  const events = [
    { ts: hace(60), type: 'join', player: 'Steve' },
    { ts: hace(50), type: 'leave', player: 'Steve' },
    { ts: hace(30), type: 'join', player: 'Alex' } // sigue conectado al cierre
  ]
  const { totals, lastSeen } = estadisticas.computePlayerSessions(events, hace(10))
  assert.equal(totals['Steve'].totalMs, 10 * 60000)
  assert.equal(lastSeen['Steve'], hace(50))
  assert.equal(totals['Alex'].totalMs, 20 * 60000)
  assert.equal(lastSeen['Alex'], hace(10))
})

test('computePlayerSessions lastSeen usa el leave más reciente', () => {
  const ahora = Date.now()
  const hace = minutos => ahora - minutos * 60000
  const events = [
    { ts: hace(60), type: 'join', player: 'Steve' },
    { ts: hace(55), type: 'leave', player: 'Steve' },
    { ts: hace(50), type: 'join', player: 'Steve' },
    { ts: hace(45), type: 'leave', player: 'Steve' }
  ]
  const { lastSeen } = estadisticas.computePlayerSessions(events, ahora)
  assert.equal(lastSeen['Steve'], hace(45))
})

test('computePlayerSessions ignora joins duplicados sin leave intermedio', () => {
  const ahora = Date.now()
  const hace = minutos => ahora - minutos * 60000
  const events = [
    { ts: hace(60), type: 'join', player: 'Steve' },
    { ts: hace(55), type: 'join', player: 'Steve' } // duplicado: se ignora
  ]
  const { totals } = estadisticas.computePlayerSessions(events, hace(50))
  assert.equal(totals['Steve'].totalMs, 10 * 60000)
})

test('getPlayerList lastSeen absoluto no cambia con filtro de período', () => {
  const ahora = Date.now()
  const hace = minutos => ahora - minutos * 60000
  const serverId = `srv-lastseen-${ahora}`
  savePlayerEvents(serverId, [
    { ts: hace(120), type: 'join', player: 'Old' },
    { ts: hace(10), type: 'join', player: 'Old' },
    { ts: hace(5), type: 'leave', player: 'Old' }
  ])
  saveRunTime(serverId, { startedAt: hace(200), stoppedAt: hace(1) })

  const all = estadisticas.getPlayerList(serverId, null)
  assert.equal(all[0].player, 'Old')
  assert.equal(all[0].lastSeen, hace(5))

  const filtered = estadisticas.getPlayerList(serverId, { desde: hace(60) })
  assert.equal(filtered[0].lastSeen, hace(5))
})

test('getPlayerList lastSeen de sesión abierta al parar usa el cierre del servidor', () => {
  const ahora = Date.now()
  const hace = minutos => ahora - minutos * 60000
  const serverId = `srv-open-${ahora}`
  savePlayerEvents(serverId, [{ ts: hace(60), type: 'join', player: 'OpenPlayer' }])
  saveRunTime(serverId, { startedAt: hace(200), stoppedAt: hace(10) })

  const list = estadisticas.getPlayerList(serverId, null)
  assert.equal(list[0].player, 'OpenPlayer')
  // lastSeen = stopTime (hace(10)), no el join (hace(60)).
  assert.ok(Math.abs(list[0].lastSeen - hace(10)) < 5000)
  assert.equal(list[0].totalMs, 50 * 60000)
})

// ─── parseLogLine con baseDate y milisegundos ──────────────────────────────

test('parseLogLine infiere la fecha desde baseDate en vez de hoy', () => {
  const ayer = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const ev = logs.parseLogLine('[23:59:00] [Server thread/INFO]: Steve joined the game', { baseDate: ayer })
  assert.ok(ev)
  const expected = new Date(ayer.getFullYear(), ayer.getMonth(), ayer.getDate(), 23, 59, 0).getTime()
  assert.equal(ev.ts, expected)
})

test('parseLogLine acepta milisegundos', () => {
  const hoy = new Date()
  const ev = logs.parseLogLine('[10:15:30.123] [Server thread/INFO]: Steve joined the game', { baseDate: hoy })
  assert.ok(ev)
  const expected = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 10, 15, 30, 123).getTime()
  assert.equal(ev.ts, expected)
})

test('parseLogLine devuelve approximate:true cuando no hay timestamp y se permite', () => {
  const ev = logs.parseLogLine('Steve joined the game', { allowApproximate: true })
  assert.ok(ev)
  assert.equal(ev.approximate, true)
  assert.ok(ev.ts > 0)
})

test('parseLogLine descarta línea sin timestamp si no se permite aproximado', () => {
  assert.equal(logs.parseLogLine('Steve joined the game'), null)
})
