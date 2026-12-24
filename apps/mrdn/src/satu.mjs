// APP14 · Satu 0.1.0. Domain adaptations of quickAddBilingual, rules,
// grouping, taskTime and tracking. Keep task and time ownership per profile.
import { Tick, Clock } from './sources.mjs'
export function bilingualTokens(input) {
  let normalized = String(input)
  for (const [pattern, replacement] of [
    [/(^|\s)minggu depan(?=\s|$)/gi, '$1next week'],
    [/(^|\s)hari ini(?=\s|$)/gi, '$1today'],
    [/(^|\s)besok(?=\s|$)/gi, '$1tomorrow'],
    [/(^|\s)!tinggi(?=\s|$)/gi, '$1!high'],
    [/(^|\s)!sedang(?=\s|$)/gi, '$1!med'],
    [/(^|\s)!rendah(?=\s|$)/gi, '$1!low']
  ])
    normalized = normalized.replace(pattern, replacement)
  return normalized
}
export function dueOrder(a, b) {
  return (
    (a.dueDate || 'z').localeCompare(b.dueDate || 'z') ||
    b.priority - a.priority ||
    (a.dueTime || 'z').localeCompare(b.dueTime || 'z')
  )
}
export function dayBuckets(items, day = Tick.getTodayISO()) {
  const groups = { overdue: [], today: [], tomorrow: [], later: [], nodate: [], done: [] }
  const tomorrow = Tick.addDaysISO(day, 1)
  for (const t of items) {
    const d = t.dueDate
    const group =
      t.status === 'done'
        ? 'done'
        : !d
          ? 'nodate'
          : d < day
            ? 'overdue'
            : d === day
              ? 'today'
              : d === tomorrow
                ? 'tomorrow'
                : 'later'
    groups[group].push(t)
  }
  return Object.entries(groups).filter(([, xs]) => xs.length)
}
export function withRunning(w, now = Date.now()) {
  const t = w.timer
  if (!t || !['stop', 'focus'].includes(t.mode)) return w.entries
  const seconds = Math.max(0, Math.min(t.limit, Math.floor((t.ms + (t.paused ? 0 : now - t.since)) / 1000)))
  return [{ ...t, seconds, end: t.start + seconds * 1000, active: true }, ...w.entries]
}
export function secondsForTask(w, id, now = Date.now()) {
  return withRunning(w, now)
    .filter((e) => e.taskId === id)
    .reduce((n, e) => n + e.seconds, 0)
}
export function smartTimeGroups(entries) {
  const map = new Map()
  for (const e of [...entries].sort((a, b) => Number(!!b.active) - Number(!!a.active) || b.start - a.start)) {
    const key = JSON.stringify([e.title.trim().toLowerCase(), e.projectId || '', e.client || '', e.currency])
    const g = map.get(key) || {
      key,
      title: e.title,
      project: e.project,
      client: e.client,
      currency: e.currency,
      entries: [],
      tags: [],
      totalSeconds: 0,
      totalEarnings: 0,
      active: false,
      latest: 0
    }
    g.entries.push(e)
    g.active ||= !!e.active
    g.latest = Math.max(g.latest, e.start)
    g.totalSeconds += e.seconds
    if (e.billable !== false) g.totalEarnings += (e.seconds * e.rate) / 3600
    for (const tag of e.tags) if (!g.tags.includes(tag)) g.tags.push(tag)
    map.set(key, g)
  }
  return [...map.values()].sort((a, b) => Number(b.active) - Number(a.active) || b.latest - a.latest)
}
export function weekSummary(w, now = Date.now()) {
  const day = new Date(now)
  const start = Clock.getStartOfWeek(day, w.prefs?.sunday ? 'sunday' : 'monday')
  const dates = Array.from({ length: 7 }, (_, i) => Tick.addDaysISO(Tick.toISODate(start), i))
  const daily = dates.map((date) => ({ date, seconds: 0, count: 0 }))
  for (const e of withRunning(w, now)) {
    const target = daily[dates.indexOf(Tick.toISODate(new Date(e.start)))]
    if (target) {
      target.seconds += e.seconds
      target.count++
    }
  }
  return {
    daily,
    totalSeconds: daily.reduce((s, x) => s + x.seconds, 0),
    taskCount: daily.reduce((s, x) => s + x.count, 0)
  }
}
export function detachReference(w, kind, key) {
  const catalog = ['lists', 'clients', 'tags', 'projects']
  if (!catalog.includes(kind)) throw Error('Kelompok tidak tersedia.')
  const id = (x) => (kind === 'projects' ? x.id : x)
  if (!w[kind].some((x) => id(x) === key) || (kind === 'lists' && key === 'Umum'))
    throw Error('Pilihan ini dilindungi atau tidak tersedia.')
  w[kind] = w[kind].filter((x) => id(x) !== key)
  if (w.decor) delete w.decor[kind + ':' + key]
  const refs = [...w.entries, w.timer, w.draft].filter(Boolean)
  if (kind === 'lists')
    for (const task of w.tasks) {
      if (task.list === key) task.list = 'Umum'
    }
  if (kind === 'tags')
    for (const t of [...refs, ...w.tasks]) {
      if (Array.isArray(t.tags)) t.tags = t.tags.filter((x) => x !== key)
    }
  if (kind === 'clients')
    for (const e of [...refs, ...w.projects]) {
      if (e.client === key) e.client = w.clients[0] || ''
    }
  if (kind === 'projects') {
    const fallback = w.projects.find((x) => !x.archived)
    for (const e of refs)
      if (e.projectId === key) {
        e.projectId = fallback?.id || ''
        e.project = fallback?.name || ''
      }
  }
}
export function isSatuBackup(raw) {
  return (
    raw?.app === 'satu' &&
    raw.version === 1 &&
    Array.isArray(raw.tasks?.tasks) &&
    Array.isArray(raw.tasks?.lists) &&
    ['entries', 'tags', 'projects', 'clients'].every((k) => Array.isArray(raw.time?.[k]))
  )
}
export function cleanPlanner(w, which) {
  if (w.timer) throw Error('Akhiri sesi aktif sebelum mengganti data.')
  if (!['time', 'both'].includes(which)) throw Error('Lingkup tidak tersedia.')
  if (which === 'both') {
    w.tasks = []
    w.lists = ['Umum']
    w.tags = []
    w.decor = {}
  } else {
    w.tags = w.tags.filter((tag) => w.tasks.some((t) => t.tags.includes(tag)))
    for (const k of Object.keys(w.decor || {}))
      if (k.startsWith('clients:') || (k.startsWith('tags:') && !w.tags.includes(k.slice(5)))) delete w.decor[k]
  }
  for (const key of ['projects', 'clients', 'entries', 'breaks']) w[key] = []
  w.draft = {}
  w.timer = null
  delete w.undoTask
}
