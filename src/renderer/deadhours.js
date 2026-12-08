// ─── Horas muertas ───────────────────────────────────────────────────────────
// Editor de franjas diarias en las que el servidor se apaga solo y se vuelve a
// encender al terminar. La programación real vive en main/deadhours.js.
const DEAD_HOURS_MAX = 8
const DEAD_HOURS_DEFAULT = { start: '02:00', end: '04:00' }

function deadHoursNewId() {
  try {
    return window.crypto.randomUUID()
  } catch (_) {
    return `dh_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  }
}

function deadHoursFromSettings(settings) {
  const raw = settings && Array.isArray(settings.deadHours) ? settings.deadHours : []
  return raw.slice(0, DEAD_HOURS_MAX).map((win, index) => ({
    id: win && typeof win.id === 'string' ? win.id : `dh_${index}`,
    enabled: !win || win.enabled !== false,
    start: win && typeof win.start === 'string' ? win.start : DEAD_HOURS_DEFAULT.start,
    end: win && typeof win.end === 'string' ? win.end : DEAD_HOURS_DEFAULT.end
  }))
}

function deadHoursRow(win, index, draft, rerender) {
  const row = h(
    'div',
    { class: 'deadhours-row', 'data-id': win.id },
    h(
      'label',
      { class: 'toggle-wrap' },
      h('input', { type: 'checkbox', 'data-role': 'enabled', ...(win.enabled ? { checked: 'checked' } : {}) }),
      h('span', { text: T('deadhours.enabled') })
    ),
    h('label', { class: 'time-label', text: T('deadhours.start') }),
    h('input', { type: 'time', class: 'daily-time', 'data-role': 'start', value: win.start, required: 'required' }),
    h('label', { class: 'time-label', text: T('deadhours.end') }),
    h('input', { type: 'time', class: 'daily-time', 'data-role': 'end', value: win.end, required: 'required' }),
    h('button', { class: 'btn-icon danger', 'data-role': 'remove', title: T('deadhours.remove'), text: '🗑' })
  )
  row.querySelector('[data-role="remove"]').onclick = () => {
    draft.splice(index, 1)
    rerender()
  }
  return row
}

function renderDeadHoursRows(container, draft, rerender) {
  if (!draft.length) {
    fill(container, h('div', { class: 'empty-state', text: T('deadhours.empty') }))
    return
  }
  fill(container, ...draft.map((win, index) => deadHoursRow(win, index, draft, rerender)))
}

function readDeadHoursRows(container) {
  return [...container.querySelectorAll('.deadhours-row')].map(row => ({
    id: row.dataset.id,
    enabled: row.querySelector('[data-role="enabled"]').checked,
    start: row.querySelector('[data-role="start"]').value,
    end: row.querySelector('[data-role="end"]').value
  }))
}

function formatDeadHoursMoment(ms) {
  try {
    return new Date(ms).toLocaleString(I18N.locale(), {
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (_) {
    return new Date(ms).toLocaleString()
  }
}

async function refreshDeadHoursStatus(serverId) {
  const el = document.getElementById('deadhours-status')
  if (!el || !serverId) return
  const st = await run(T('run.settings'), () => window.api.getDeadHoursStatus(serverId), null)
  if (!st || st.ok === false) {
    el.textContent = T('deadhours.none')
    return
  }
  if (st.inside) {
    el.textContent = st.waiting
      ? T('deadhours.waiting', { at: formatDeadHoursMoment(st.inside.endAt) })
      : T('deadhours.active', { at: formatDeadHoursMoment(st.inside.endAt) })
  } else if (st.next) el.textContent = T('deadhours.next', { at: formatDeadHoursMoment(st.next.at) })
  else el.textContent = T('deadhours.none')
}

async function loadDeadHoursTab(server, settings) {
  const serverId = (server && server.id) || state.currentServerId
  const list = document.getElementById('deadhours-list')
  const addBtn = document.getElementById('btn-deadhours-add')
  const saveBtn = document.getElementById('btn-deadhours-save')
  if (!list || !addBtn || !saveBtn) return

  let currentSettings = settings || {}
  let draft = deadHoursFromSettings(currentSettings)

  const render = () => {
    renderDeadHoursRows(list, draft, render)
    addBtn.disabled = draft.length >= DEAD_HOURS_MAX
  }

  addBtn.onclick = () => {
    if (draft.length >= DEAD_HOURS_MAX) {
      appendLog(T('deadhours.max'), 'warn')
      return
    }
    draft.push({ id: deadHoursNewId(), enabled: true, ...DEAD_HOURS_DEFAULT })
    render()
  }

  saveBtn.onclick = async () => {
    const rows = readDeadHoursRows(list)
    for (const row of rows) {
      if (!row.start || !row.end || row.start === row.end) {
        appendLog(T('deadhours.invalid'), 'error')
        return
      }
    }
    // Se parte de los ajustes actuales para no pisar cambios de otras pestañas.
    const fresh = (await run(T('run.settings'), () => window.api.getSettings(serverId), currentSettings)) || currentSettings
    const res = await run(T('run.settings'), () => window.api.saveSettings(serverId, { ...fresh, deadHours: rows }))
    if (!res || res.ok === false) {
      appendLog(T('log.error', { msg: (res && res.error) || T('common.saveSettingsFailed') }), 'error')
      return
    }
    currentSettings = { ...fresh, deadHours: rows }
    draft = deadHoursFromSettings(currentSettings)
    render()
    appendLog(T('deadhours.saved'), 'success')
    refreshDeadHoursStatus(serverId)
  }

  render()
  refreshDeadHoursStatus(serverId)
}
