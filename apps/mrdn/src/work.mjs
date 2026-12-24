import { bilingualTokens, detachReference, cleanPlanner, isSatuBackup } from './satu.mjs'
import { cssColor } from './extensions.mjs'
import { Tick, Clock, Ink, Sky } from './sources.mjs'
const need = (v, why = 'Data tidak valid.') => {
  if (!v) throw Error(why)
  return v
}
const str = (x, n = 140) =>
  String(x ?? '')
    .trim()
    .slice(0, n)
const titleOf = (x) => need(str(x), 'Judul atau nama wajib diisi.')
const today = () => Tick.getTodayISO(),
  wid = () => crypto.randomUUID()
const one = (xs, id) => xs.find((t) => t.id === id)
const tagsOf = (s) =>
  [
    ...new Set(
      String(s || '')
        .toLowerCase()
        .split(/[\s,#]+/)
        .filter(Boolean)
    )
  ].slice(0, 30)
const isoValid = (x) => /^\d{4}-\d\d-\d\d$/.test(x) && Tick.toISODate(Tick.fromISODate(x)) === x
const toggleVal = (xs, v) => (xs.includes(v) ? xs.filter((t) => t !== v) : [...xs, v])
export function blankWork(demo = false) {
  const w = {
    rev: 0,
    tasks: [],
    lists: ['Umum', 'Studio'],
    tags: [],
    clients: [],
    projects: [],
    entries: [],
    habits: [],
    notes: [],
    history: [],
    favorites: [],
    weather: [],
    focus: 25,
    rest: 5
  }
  if (demo) {
    w.notes = [
      {
        id: 'rapat',
        title: 'Ringkasan rapat produk',
        category: 'Studio',
        content:
          '## Peluncuran produk\nSusun tindak lanjut setelah rapat tim.\n\n- [x] Kumpulkan masukan\n- [ ] Periksa prototipe\n- [ ] Bagikan keputusan',
        favorite: true
      },
      {
        id: 'ritme',
        title: 'Ritme kerja tim',
        category: 'Panduan',
        content:
          '## Awal pekan\nPilih satu hasil untuk diperiksa bersama.\n\n## Jumat\nBandingkan hasil dengan rencana dan catat satu perbaikan.'
      }
    ]
    w.habits = [
      {
        id: 'jurnal',
        name: 'Jurnal harian',
        goal: '10 menit',
        frequency: 'Harian',
        dates: [Tick.getOffsetDateISO(-2), Tick.getOffsetDateISO(-1)]
      }
    ]
    w.tasks = ['Periksa desain halaman produk', 'Susun agenda evaluasi', 'Tinjau laporan mingguan'].map(
      (title, i) => ({
        ...quickTask(title + ' #studio', w),
        id: 'awal' + i,
        priority: [5, 3, 1][i],
        dueDate: Tick.getOffsetDateISO(i),
        status: ['in_progress', 'todo', 'todo'][i]
      })
    )
    const dates = Array.from({ length: 7 }, (_, i) => Tick.getOffsetDateISO(i)),
      times = dates.flatMap((d) =>
        Array.from({ length: 24 }, (_, i) => d + 'T' + String(i).padStart(2, '0') + ':00')
      )
    w.weather = [
      {
        ...recalcWeather(
          {
            timezone: 'Asia/Jakarta',
            current: {
              time: today() + 'T08:00',
              temperature_2m: 28,
              weather_code: 2,
              apparent_temperature: 30,
              wind_speed_10m: 9,
              relative_humidity_2m: 74,
              pressure_msl: 1010
            },
            hourly: {
              time: times,
              temperature_2m: times.map((_, i) => Math.round(28 - 4 * Math.cos(((i - 2) * Math.PI) / 12))),
              weather_code: times.map((_, i) => (i % 5 === 0 ? 61 : 2))
            },
            daily: {
              time: dates,
              temperature_2m_max: [32, 33, 31, 32, 30, 31, 33],
              temperature_2m_min: [25, 26, 25, 24, 24, 26, 26],
              weather_code: [2, 3, 61, 2, 61, 3, 2],
              precipitation_sum: [1, 2, 5, 1, 8, 3, 0],
              sunrise: dates.map((d) => d + 'T05:45'),
              sunset: dates.map((d) => d + 'T18:02')
            }
          },
          'Jakarta'
        ),
        demo: true,
        id: 'jkt'
      }
    ]
  }
  return w
}
export function quickTask(text, w) {
  const t = Tick.parseQuickAdd(
    bilingualTokens(text),
    w.lists.map((name) => ({ name, id: name }))
  )
  return {
    title: titleOf(t.title),
    tags: t.tags,
    dueDate: t.dueDate || '',
    priority: t.priority || 0,
    list: t.listId || 'Umum',
    status: 'todo',
    steps: [],
    repeat: 'none',
    description: '',
    quadrant: '',
    estimatedPomos: 1
  }
}
export function stepsFrom(s) {
  return [
    ...String(s)
      .replace(/\x60{3}[\s\S]*?(?:\x60{3}|$)/g, '')
      .matchAll(/^[ \t]*[-*+]\s+\[([xX ])\]\s*(.*)$/gm)
  ].map((m) => ({ title: str(m[2]) || 'Langkah', done: m[1] !== ' ' }))
}
export function elapsed(t, now = Date.now()) {
  return Math.max(0, Math.min(t.limit, Math.floor((t.ms + (t.paused ? 0 : now - t.since)) / 1000)))
}
export function reportWork(entries, by = 'project') {
  const groups = new Map()
  for (const e of entries) {
    const name =
        (by === 'day' ? Tick.toISODate(new Date(e.start)) : by === 'tags' ? e.tags.join(', ') : e[by]) ||
        'Tanpa kelompok',
      key = name + ' / ' + e.currency
    const g = groups.get(key) || { name, currency: e.currency, seconds: 0, total: 0 }
    g.seconds += e.seconds
    g.total += (e.rate * e.seconds) / 3600
    groups.set(key, g)
  }
  return [...groups.values()]
}
export function readerOptions(x = {}) {
  return {
    images: !!x.images,
    info: x.info !== false,
    lang: /^[a-z-]{2,12}$/.test(x.lang) ? x.lang : 'id',
    keep: x.keep !== false,
    fontSize: Math.min(24, Math.max(14, Number(x.fontSize) || 17)),
    lineHeight: Math.min(2, Math.max(1.4, Number(x.lineHeight) || 1.72)),
    theme: ['sepia', 'night'].includes(x.theme) ? x.theme : 'light',
    font: x.font === 'sans' ? 'sans' : 'serif',
    width: x.width === 'wide' ? 'wide' : 'normal'
  }
}
export function offlineArticle(data) {
  const a = need(data.parse),
    raw = need(a.text?.['*'] || a.text)
  need(typeof raw === 'string' && raw.length < 300000)
  const content = raw
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<h([1-6])[^>]*>/gi, (_, n) => '\n\n' + '#'.repeat(Number(n)) + ' ')
    .replace(/<\/(h\d|p|li)>|<br\s*\/?>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replaceAll('&amp;', '&')
    .trim()
  return {
    title: titleOf(a.title).replaceAll('_', ' '),
    content: need(content),
    lang: str(data.lang || 'id', 8),
    category: 'Bacaan'
  }
}
export function recalcWeather(data, name) {
  need(
    typeof data.current?.time === 'string' &&
      Number.isFinite(Date.parse(data.current.time)) &&
      Number.isFinite(data.current.temperature_2m),
    'Periksa waktu dan suhu saat ini.'
  )
  for (const [s, k] of [
    ['hourly', 'temperature_2m'],
    ['daily', 'temperature_2m_max'],
    ['daily', 'temperature_2m_min']
  ]) {
    const x = data[s]
    if (!x) continue
    need(
      Array.isArray(x.time) &&
        x.time.length <= 1000 &&
        x.time.every(
          (t, i) => typeof t === 'string' && Number.isFinite(Date.parse(t)) && Number.isFinite(x[k]?.[i])
        ),
      'Periksa deret waktu dan suhu.'
    )
  }
  const zone = String(data.timezone || 'UTC')
  new Intl.DateTimeFormat('id', { timeZone: zone })
  const n = titleOf(name || zone.split('/').at(-1)),
    id = 'sky-' + n
  return { ...Sky.normalize({ id }, data), name: n, id, raw: data }
}
export function changeWork(w, a, v, now = Date.now()) {
  need(a.rev === w.rev, 'Data pribadi berubah. Buka ulang sebelum menyimpan.')
  let id = a.id || wid(),
    t = one(w.tasks, id),
    n = one(w.notes, id),
    p = one(w.projects, id),
    e = one(w.entries, id),
    b = a.data || {},
    tm = w.timer,
    result = { id }
  const put = (key, item) => {
    w[key] = [item, ...w[key].filter((x) => x.id !== item.id)]
  }
  const dictionary = (k, x) => {
    if (x && !w[k].includes(x)) w[k].push(x)
  }
  const meta = (b, old) => {
    const pr = one(w.projects, b.projectId)
    need(!b.projectId || (pr && !pr.archived) || old?.projectId === b.projectId, 'Proyek tidak aktif.')
    const tags = tagsOf(b.tags)
    tags.forEach((x) => dictionary('tags', x))
    const client = str(
      old && b.client === undefined && old.projectId === b.projectId ? old.client : b.client || pr?.client
    )
    const rate =
      old && old.projectId === b.projectId && client === old.client
        ? old
        : pr && pr.client === client
          ? pr
          : badge(w, 'clients', client)
    const billable = b.billable === undefined ? rate?.billable !== false : !!b.billable
    const unitRate = Number(rate?.unitRate || rate?.rate || 0)
    need(Number.isFinite(unitRate) && unitRate >= 0)
    return {
      title: titleOf(b.title),
      projectId: b.projectId || '',
      project: pr?.name || '',
      client,
      currency: currencyCode(b.currency || rate?.currency || preferences(w.prefs).currency),
      billable,
      unitRate,
      rate: billable ? unitRate : 0,
      tags,
      taskId: b.taskId || ''
    }
  }
  const finishTimer = (reason, allowZero = false) => {
    need(tm && tm.id === w.timer?.id, 'Sesi tidak aktif.')
    const seconds = elapsed(tm, now)
    if (reason !== 'cancel') {
      if (['long', 'rest'].includes(tm.mode)) {
        w.breaks = [{ id: tm.id, mode: tm.mode, end: now, seconds }, ...(w.breaks || [])]
      } else if (seconds || !allowZero) {
        need(seconds, 'Durasi masih nol.')
        put('entries', { ...tm, seconds, end: tm.start + seconds * 1000, reason })
        const target = one(w.tasks, tm.taskId)
        if (target && tm.mode === 'focus' && seconds === tm.limit)
          target.completedPomos = (target.completedPomos || 0) + 1
      }
    }
    w.timer = null
    result.stopped = true
  }
  const finish = (o, status) => {
    need(['todo', 'in_progress', 'done'].includes(status))
    const before = o.status || 'todo'
    o.status = status
    if (status !== 'done') {
      o.completedAt = null
      return
    }
    if (before === 'done') return
    o.completedAt = now
    if (tm?.taskId === o.id && ['stop', 'focus'].includes(tm.mode) && w.prefs?.stopOnDone !== false)
      finishTimer('task-completed', true)
    let generated = ''
    if (!o.next && o.repeat !== 'none') {
      const dueDate = Tick.nextRepeatDate(o.dueDate, o.repeat)
      if (dueDate) {
        const next = {
          ...structuredClone(o),
          id: wid(),
          createdAt: now,
          completedAt: null,
          dueDate,
          status: 'todo',
          source: '',
          completedPomos: 0,
          next: null
        }
        next.steps.forEach((k) => {
          k.done = false
          k.id = wid()
        })
        w.tasks.unshift(next)
        o.next = generated = next.id
      }
    }
    w.undoTask = { id: o.id, before, generated, rev: w.rev + 1 }
    result.undo = 'complete'
    result.generated = generated
  }
  switch (a.action) {
    case 'undoTask': {
      const undo = need(w.undoTask, 'Tidak ada tindakan yang dapat diurungkan.')
      need(
        t && t.id === undo.id && w.rev === undo.rev && a.data?.rev === undo.rev,
        'Ada perubahan lain. Buka tugas untuk menyesuaikannya.'
      )
      if (undo.trash) t.deleted = undo.before
      else {
        if (undo.generated) {
          need(t.next === undo.generated)
          w.tasks = w.tasks.filter((task) => task.id !== undo.generated)
          t.next = null
        }
        t.completedAt = null
        t.status = undo.before
      }
      delete w.undoTask
      break
    }
    case 'detach':
      detachReference(w, b.kind, b.key)
      break
    case 'clearPlanner':
      cleanPlanner(w, 'both')
      break
    case 'renameTimer':
      need(tm && tm.id === id)
      tm.title = titleOf(b.title)
      break
    case 'trackTask': {
      need(t && !t.deleted && t.status !== 'done', 'Pilih tugas aktif.')
      if (tm?.taskId === id && ['stop', 'focus'].includes(tm.mode)) return { id, already: true }
      if (tm) {
        need(b.replace === tm.id, 'Konfirmasi pergantian sesi.')
        finishTimer('switch', true)
      }
      const pr = one(w.projects, w.draft?.projectId)
      const projectId = pr && !pr.archived ? pr.id : ''
      const client = w.draft?.client && w.clients.includes(w.draft.client) ? w.draft.client : ''
      const data = { title: t.title, tags: t.tags, taskId: id, projectId, client, mode: 'stop' }
      w.timer = {
        ...meta(data),
        id: wid(),
        mode: 'stop',
        limit: 86400,
        ms: 0,
        start: now,
        since: now,
        paused: false
      }
      break
    }
    case 'task': {
      const source = t?.source || str(b.source, 200)
      if (source && !t) {
        const [kind, key] = source.split(':')
        need(
          one({ msg: v.msgs, book: v.books, doc: v.docs, note: w.notes }[kind] || [], key),
          'Sumber tidak tersedia.'
        )
        const prior = w.tasks.find((k) => k.source === source)
        if (prior) {
          prior.deleted = false
          w.rev++
          return { id: prior.id, notice: 'Tugas sumber sudah ada.', existing: true }
        }
      }
      if (a.id) need(t)
      need(!b.dueDate || isoValid(b.dueDate), 'Tanggal tidak valid.')
      need(!b.dueTime || /^([01]\d|2[0-3]):[0-5]\d$/.test(b.dueTime), 'Waktu tidak valid.')
      const priority = Number(b.priority || 0)
      need([0, 1, 3, 5].includes(priority))
      const tags = tagsOf(b.tags),
        list = str(b.list) || 'Umum'
      dictionary('lists', list)
      tags.forEach((x) => dictionary('tags', x))
      const steps = (b.steps || [])
        .slice(0, 100)
        .map((k) => ({ id: wid(), title: titleOf(k.title), done: !!k.done }))
      const o = {
        ...t,
        id,
        createdAt: t?.createdAt || now,
        title: titleOf(b.title),
        description: str(b.description, 5000),
        dueDate: b.dueDate || '',
        dueTime: b.dueTime || '',
        list,
        priority,
        steps,
        tags,
        source,
        repeat: ['daily', 'weekdays', 'weekly', 'monthly'].includes(b.repeat) ? b.repeat : 'none',
        quadrant: ['q1', 'q2', 'q3', 'q4'].includes(b.quadrant) ? b.quadrant : '',
        estimatedPomos: Math.min(99, Math.max(1, Number(b.estimatedPomos) || 1))
      }
      put('tasks', o)
      finish(o, b.status || 'todo')
      break
    }
    case 'phase':
      finish(need(t), b.status)
      break
    case 'sub': {
      const s = need(t.steps[b.index])
      s.done = !s.done
      break
    }
    case 'copy':
      put('tasks', {
        ...structuredClone(need(t)),
        id: (result.id = wid()),
        source: '',
        title: t.title + (w.prefs?.locale === 'en' ? ' (copy)' : ' (salinan)'),
        createdAt: now,
        completedAt: null,
        steps: t.steps.map((s) => ({ ...s, id: wid() })),
        status: 'todo',
        next: null,
        deleted: false
      })
      break
    case 'trash':
      if (t) {
        if (!t.deleted && tm?.taskId === t.id) finishTimer('task-deleted', true)
        w.undoTask = { id: t.id, trash: true, before: !!t.deleted, rev: w.rev + 1 }
        result.undo = t.deleted ? 'restore' : 'trash'
      }
      need(t || n).deleted = !(t || n).deleted
      break
    case 'clear':
      need((t || n)?.deleted)
      w[t ? 'tasks' : 'notes'] = w[t ? 'tasks' : 'notes'].filter((x) => x.id !== id)
      break
    case 'clearTrash':
      w.tasks = w.tasks.filter((t) => !t.deleted)
      break
    case 'resetTime':
      w.timer = null
      w.entries = []
      w.projects = []
      w.clients = []
      w.breaks = []
      w.draft = {}
      w.tags = w.tags.filter((tag) => w.tasks.some((t) => t.tags.includes(tag)))
      for (const k of Object.keys(w.decor || {})) if (k.startsWith('clients:')) delete w.decor[k]
      break
    case 'bulk': {
      const chosen = new Set(b.ids)
      need(chosen.size && w.entries.filter((x) => chosen.has(x.id)).length === chosen.size)
      if (b.remove) w.entries = w.entries.filter((x) => !chosen.has(x.id))
      else
        w.entries = w.entries.map((x) => {
          if (!chosen.has(x.id)) return x
          const change = b.projectId !== '*',
            tags = b.tags === '*' ? x.tags : b.tags
          return {
            ...x,
            ...meta(
              {
                title: x.title,
                tags,
                taskId: x.taskId,
                projectId: change ? b.projectId : x.projectId,
                billable: b.billable === '*' ? x.billable : b.billable === 'yes'
              },
              change ? undefined : x
            )
          }
        })
      break
    }
    case 'dictionary': {
      const k = b.kind
      need(['lists', 'clients', 'tags'].includes(k))
      const val = titleOf(k === 'tags' ? tagsOf(b.name)[0] : b.name)
      dictionary(k, val)
      w.decor ??= {}
      w.decor[k + ':' + val] = makeBadge(b)
      if (b.old && b.old !== val) delete w.decor[k + ':' + b.old]
      if (b.old && b.old !== val && b.old !== 'Umum') {
        for (const entry of [...w.entries, w.timer, w.draft].filter(Boolean)) {
          if (k === 'tags' && Array.isArray(entry.tags))
            entry.tags = entry.tags.map((q) => (q === b.old ? val : q))
          if (k === 'clients' && entry.client === b.old) entry.client = val
        }
        w[k] = w[k].filter((x) => x !== b.old)
        for (const o of w.tasks) {
          if (k === 'lists' && o.list === b.old) o.list = val
          if (k === 'tags') o.tags = o.tags.map((q) => (q === b.old ? val : q))
        }
        if (k === 'clients')
          w.projects.forEach((o) => {
            if (o.client === b.old) o.client = val
          })
      }
      break
    }
    case 'habit':
      put('habits', {
        ...makeBadge(b),
        id,
        name: titleOf(b.name),
        goal: str(b.goal),
        frequency: str(b.frequency),
        dates: one(w.habits, id)?.dates || []
      })
      break
    case 'streak': {
      const o = need(one(w.habits, id))
      need(isoValid(b.date) && b.date <= today())
      o.dates = toggleVal(o.dates, b.date)
      break
    }
    case 'remove':
      need(['entries', 'habits', 'weather'].includes(b.kind))
      w[b.kind] = w[b.kind].filter((k) => k.id !== id)
      break
    case 'project': {
      const badgeData = makeBadge(b)
      const client = str(b.client)
      dictionary('clients', client)
      for (const entry of [...w.entries, w.timer].filter(Boolean))
        if (entry.projectId === id) entry.project = titleOf(b.name)
      put('projects', { id, name: titleOf(b.name), client, ...badgeData, archived: !!b.archived })
      break
    }
    case 'intervals':
      w.prefs = preferences({ ...w.prefs, ...b })
      for (const key of ['focus', 'rest']) {
        const x = Number(b[key])
        need(Number.isInteger(x) && x > 0 && x <= 180)
        w[key] = x
      }
      break
    case 'timer':
      need(!tm, 'Akhiri sesi yang aktif dulu.')
      need(!b.taskId || one(w.tasks, b.taskId))
      need(!b.mode || ['focus', 'rest', 'long', 'stop'].includes(b.mode))
      w.timer = {
        ...meta(b),
        id,
        mode: b.mode || 'stop',
        limit:
          b.mode === 'focus'
            ? w.focus * 60
            : b.mode === 'rest'
              ? w.rest * 60
              : b.mode === 'long'
                ? preferences(w.prefs).longRest * 60
                : 86400,
        ms: 0,
        start: now,
        since: now,
        paused: false
      }
      break
    case 'pause':
      need(tm)
      if (!tm.paused) tm.ms += now - tm.since
      tm.paused = !tm.paused
      tm.since = now
      break
    case 'end':
      if (b.timerId) need(tm?.id === b.timerId, 'Sesi sudah berganti.')
      if (b.auto) need(tm && elapsed(tm, now) >= tm.limit, 'Sesi masih berjalan.')
      finishTimer(b.cancel ? 'cancel' : b.auto ? 'pomodoro' : 'manual', !!b.allowZero)
      break
    case 'entry': {
      const start = Date.parse(b.start),
        end = Date.parse(b.end),
        seconds = Math.floor((end - start) / 1000)
      need(seconds > 0 && seconds <= 86400, 'Durasi harus 1 detik sampai 24 jam.')
      put('entries', { ...e, ...meta(b, e), start, end, seconds, id })
      break
    }
    case 'note': {
      if (a.id) need(n && !n.readOnly, 'Catatan dikunci.')
      need(typeof b.content === 'string' && b.content.length <= 300000)
      put('notes', {
        ...n,
        id,
        title: titleOf(b.title),
        content: b.content,
        category: str(b.category) || 'Umum',
        lang: str(b.lang || 'id', 10),
        wiki: b.wiki ? str(b.wiki, 200) : undefined,
        updatedAt: now,
        createdAt: n?.createdAt || now
      })
      break
    }
    case 'lock':
      need(n).readOnly = !n.readOnly
      break
    case 'mark':
      need(n && !n.readOnly, 'Catatan dikunci.')
      n.content = Ink.toggleCheckboxInMarkdown(n.content, b.index)
      break
    case 'batch':
      for (const k of b.ids) {
        const x = need(one(w.notes, k))
        if (b.category) x.category = titleOf(b.category)
        if (b.favorite !== undefined) x.favorite = !!b.favorite
        if (b.trash) x.deleted = true
      }
      break
    case 'settings':
      w.prefs = preferences({ ...w.prefs, ...b })
      break
    case 'shelf': {
      const name = titleOf(b.name),
        old = str(b.old)
      w.shelves = (w.shelves || []).filter((x) => x !== old)
      if (!b.remove) dictionary('shelves', name)
      if (old) for (const item of w.notes) if (item.bookmark === old) item.bookmark = b.remove ? '' : name
      break
    }
    case 'history':
      if (n && w.reader?.keep === false) break
      w.history = n ? [id, ...w.history.filter((x) => x !== id)].slice(0, 100) : []
      break
    case 'bookmark':
      need(n).bookmark = str(b.name)
      w.shelves ??= []
      dictionary('shelves', n.bookmark)
      break
    case 'reader':
      w.reader = readerOptions(b)
      break
    case 'favorite':
      need(one(v.docs, id))
      w.favorites = toggleVal(w.favorites, id)
      break
    case 'weather':
      put('weather', { ...recalcWeather(b.raw, b.name), online: !!b.online })
      break
    case 'merge':
      result = merge(w, b, v)
      break
    case 'replacePlanner':
      {
        const tmp = structuredClone(w)
        const isSatu = isSatuBackup(b)
        need(
          isSatu ||
            (Array.isArray(b.entries) && (b.version === '0.9.4' || (b.settings && Array.isArray(b.clients)))),
          'Gunakan cadangan Satu atau Valot.'
        )
        cleanPlanner(tmp, isSatu ? 'both' : 'time')
        result = merge(tmp, b, v)
        Object.assign(w, tmp)
        break
      }
      break
    default:
      throw Error('Tindakan tidak dikenal.')
  }
  w.rev++
  need(JSON.stringify(w).length < 6000000, 'Penyimpanan pribadi penuh.')
  return result
}
export function asBackup(w) {
  const { tasks, lists, tags, notes, projects, clients, habits, entries, weather, focus, rest } = w
  return {
    sphere: 2,
    decor: w.decor,
    breaks: w.breaks,
    prefs: w.prefs,
    shelves: w.shelves,
    reader: w.reader,
    tasks,
    lists,
    tags,
    notes,
    projects,
    clients,
    habits,
    entries,
    weather: weather.filter((o) => !o.demo),
    focus,
    rest
  }
}
export function merge(w, b, v) {
  need(b && typeof b === 'object')
  if (b.app === 'satu') return restoreSatu(w, b, v)
  const native = b.sphere === 2,
    valot = b.version === '0.9.4' || !!(b.settings && Array.isArray(b.entries) && Array.isArray(b.clients)),
    tick = !native && Array.isArray(b.tasks),
    iotasBackup = Array.isArray(b) ? b : b.notes || []
  need(native || valot || tick || Array.isArray(b) || Array.isArray(b.notes), 'Format tidak dikenal.')
  const tmp = structuredClone(w),
    key = (id) => {
      need(typeof id === 'string' && /^[a-zA-Z0-9_.-]{1,110}$/.test(id), 'ID asal wajib unik dan valid.')
      const prefix = native ? '' : valot ? 'val-' : tick ? 'tick-' : 'iotas-'
      return prefix && b.sphereOrigin === true ? id : prefix + id
    }
  let count = 0
  function insert(k, item) {
    if (!one(tmp[k], item.id)) {
      tmp[k].push(item)
      count++
    }
  }
  for (const x of iotasBackup) {
    need(typeof x.content === 'string' && x.content.length <= 300000)
    insert('notes', {
      id: key(x.id),
      title: titleOf(x.title || 'Tanpa judul'),
      category: str(x.category) || 'Umum',
      content: x.content,
      readOnly: !!x.readOnly,
      favorite: !!x.favorite,
      updatedAt: Number(x.updatedAt) || Date.now(),
      createdAt: Number(x.createdAt) || Date.now(),
      deleted: !!x.deleted,
      bookmark: str(x.bookmark),
      wiki: str(x.wiki, 200),
      lang: str(x.lang || 'id')
    })
  }
  if (native || tick) {
    for (const x of b.lists || [])
      if (!tmp.lists.includes(native ? x : x.name)) tmp.lists.push(titleOf(native ? x : x.name))
    for (const x of b.tasks) {
      const id = key(x.id)
      if (one(tmp.tasks, id)) continue
      const data = {
        ...x,
        list: native ? x.list : one(b.lists || [], x.listId)?.name || 'Umum',
        steps: native ? x.steps : (x.subtasks || []).map((s) => ({ title: s.title, done: s.completed })),
        source: ''
      }
      const { id: newId } = changeWork(
        tmp,
        { action: 'task', rev: tmp.rev, data: { ...data, status: 'todo' } },
        v
      )
      Object.assign(one(tmp.tasks, newId), {
        id,
        status: ['done', 'in_progress'].includes(x.status) ? x.status : 'todo',
        deleted: !!(x.deleted || x.deletedAt),
        createdAt: (native ? Number(x.createdAt) : Date.parse(x.createdAt)) || Date.now(),
        completedAt: (native ? Number(x.completedAt) : Date.parse(x.completedAt)) || null,
        completedPomos: Number(x.completedPomos) || 0,
        next: native || b.sphereOrigin === true ? str(x.next) : ''
      })
      count++
    }
    for (const x of b.habits || [])
      insert('habits', {
        ...makeBadge(x),
        id: key(x.id),
        name: titleOf(x.name),
        goal: str(x.goal),
        frequency: str(x.frequency),
        dates: (x.dates || x.completedDates || []).filter(isoValid)
      })
  }
  if (native || valot) {
    const strings = (k, values) =>
      (tmp[k] = [...new Set([...tmp[k], ...values.map((y) => titleOf(native ? y : y.name))])])
    strings('clients', b.clients || [])
    strings('tags', b.tags || [])
    for (const x of b.projects || []) {
      const c = native ? x : one(b.clients || [], x.clientId) || {}
      insert('projects', {
        ...makeBadge({ ...x, rate: c.rate, currency: c.currency, billable: c.billable }),
        id: key(x.id),
        name: titleOf(x.name),
        client: str(native ? x.client : c.name),
        rate: Math.max(0, Number(c.rate) || 0),
        currency: str(c.currency || 'IDR'),
        archived: !!x.archived
      })
    }
    for (const x of b.entries || []) {
      if (!native && !x.endTime) continue
      const start = native ? x.start : Date.parse(x.startTime),
        end = native ? x.end : Date.parse(x.endTime),
        seconds = Clock.getEntryDurationSeconds(start, end)
      need(Number.isFinite(start) && Number.isFinite(end) && seconds > 0 && seconds <= 86400)
      const projectId = x.projectId ? key(x.projectId) : '',
        pr = one(tmp.projects, projectId),
        c = one(b.clients || [], x.clientId)
      insert('entries', {
        mode: str(x.mode),
        limit: +x.limit || 0,
        taskId: str(x.taskId || x.taskRef),
        unitRate: Number(x.unitRate || c?.rate || pr?.rate || x.rate) || 0,
        billable: x.billable !== false,
        id: key(x.id),
        start,
        end,
        seconds,
        projectId,
        title: titleOf(native ? x.title : x.taskName || 'Aktivitas'),
        tags: tagsOf(native ? x.tags : (x.tagIds || []).map((i) => one(b.tags || [], i)?.name)),
        rate: native ? Number(x.rate) || 0 : x.billable ? Number(c?.rate || pr?.rate) || 0 : 0,
        currency: str((native ? x.currency : c?.currency || pr?.currency) || 'IDR'),
        client: str(native ? x.client : c?.name || pr?.client),
        project: str(native ? x.project : pr?.name)
      })
    }
  }
  tmp.decor ??= {}
  if (native) {
    for (const [k, y] of Object.entries(b.decor || {}))
      if (/^(clients|lists|tags):/.test(k)) tmp.decor[k] = makeBadge(y)
    tmp.breaks ??= []
    for (const y of b.breaks || [])
      insert('breaks', { id: key(y.id), mode: str(y.mode), end: +y.end, seconds: +y.seconds || 0 })
  }
  for (const k of tick ? ['lists'] : valot ? ['tags', 'clients'] : [])
    for (const y of b[k] || []) tmp.decor[k + ':' + titleOf(y.name)] = makeBadge(y)
  if (tick) {
    const p = b.pomoSettings
    if (p)
      changeWork(
        tmp,
        {
          action: 'intervals',
          rev: tmp.rev,
          data: {
            focus: p.focusMinutes,
            rest: p.shortBreakMinutes,
            longRest: p.longBreakMinutes,
            notify: p.soundEnabled
          }
        },
        v
      )
    for (const f of b.focusSessions || []) {
      const seconds = Math.round(f.durationMinutes * 60),
        end = Date.parse(f.completedAt)
      need(seconds > 0 && seconds <= 86400 && Number.isFinite(end))
      if (f.mode === 'focus')
        insert('entries', {
          id: key(f.id),
          title: str(f.taskTitle) || 'Fokus',
          start: end - seconds * 1000,
          end,
          seconds,
          mode: 'focus',
          limit: seconds,
          taskId: f.taskId ? key(f.taskId) : '',
          rate: 0,
          currency: 'IDR',
          project: '',
          projectId: '',
          client: '',
          tags: [],
          billable: false
        })
      else {
        tmp.breaks ??= []
        insert('breaks', { id: key(f.id), mode: f.mode === 'long_break' ? 'long' : 'rest', end, seconds })
      }
    }
  }
  if (valot) {
    const s = b.settings
    if (s) {
      tmp.prefs = preferences({
        ...tmp.prefs,
        currency: s.defaultCurrency,
        accent: s.useCustomAccent ? s.accentColor : '',
        sunday: s.firstDayOfWeek === 'sunday',
        showCSV: s.csvExportEnabled,
        showJSON: s.jsonExportEnabled,
        showICS: s.icsExportEnabled,
        suggest: s.taskNameSuggestions,
        rememberTitle: s.persistTaskName,
        tagInput: s.tagsEnabled,
        compactTimer: s.sidebarBehavior === 'closed'
      })
      tmp.focus = Math.max(1, Math.min(180, Math.round(+s.pomodoroMinutes || tmp.focus)))
      tmp.draft = {
        title: str(s.lastTaskName),
        client: one(b.clients || [], b.draftClientId)?.name || '',
        projectId: b.draftProjectId ? key(b.draftProjectId) : ''
      }
    }
    const active = b.activeTracking || b.entries?.find((y) => !y.endTime)
    if (active && !tmp.timer) {
      const id = key(active.entryId || active.id),
        start = Date.parse(active.startTime)
      need(Number.isFinite(start))
      const y = one(b.entries || [], active.entryId) || active
      if (!one(tmp.entries, id))
        changeWork(
          tmp,
          {
            action: 'timer',
            rev: tmp.rev,
            id,
            data: {
              mode: active.pomodoroMode ? 'focus' : 'stop',
              title: active.taskName || 'Aktivitas',
              taskId: str(active.taskRef || y.taskRef),
              billable: y.billable,
              projectId: active.projectId ? key(active.projectId) : '',
              client: one(b.clients || [], active.clientId)?.name,
              tags: (y.tagIds || []).map((i) => one(b.tags || [], i)?.name)
            }
          },
          v,
          start
        )
      if (tmp.timer && active.pomodoroMode && active.pomodoroDurationSec > 0)
        tmp.timer.limit = Math.min(86400, +active.pomodoroDurationSec)
    }
  }
  if (native) {
    if (b.prefs) tmp.prefs = preferences(b.prefs)
    if (b.reader) tmp.reader = readerOptions(b.reader)
    tmp.shelves = [...new Set([...(tmp.shelves || []), ...(b.shelves || []).map(titleOf)])]
    for (const x of b.weather || []) insert('weather', recalcWeather(x.raw, x.name))
    changeWork(tmp, { action: 'intervals', rev: tmp.rev, data: b }, v)
  }
  const revision = w.rev
  Object.assign(w, tmp, { rev: revision })
  return { count, notice: count + ' item ditambahkan. ID yang sudah ada dilewati.' }
}

export function preferences(raw = {}) {
  const result = {},
    flags = {
      mono: false,
      renderMono: false,
      spell: true,
      math: true,
      bar: true,
      group: true,
      header: true,
      preview: false,
      notify: true,
      showJSON: true,
      showCSV: true,
      showICS: true,
      tagInput: true,
      suggest: true,
      rememberTitle: true,
      compactTimer: false,
      sunday: false,
      autoRefresh: false,
      stopOnDone: true,
      showCompleted: true
    }
  for (const [k, d] of Object.entries(flags)) result[k] = raw[k] === undefined ? d : !!raw[k]
  for (const [k, [min, max, d]] of Object.entries({
    font: [12, 26, 15],
    width: [48, 120, 74],
    longRest: [1, 90, 15],
    cycle: [1, 12, 4]
  }))
    result[k] = Math.min(max, Math.max(min, Math.round(Number(raw[k]) || d)))
  result.locale = raw.locale === 'en' ? 'en' : 'id'
  result.accent = raw.accent ? cssColor(raw.accent) : ''
  result.currency = currencyCode(raw.currency || 'IDR')
  result.unit = raw.unit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
  return result
}
export const currencyCode = (code) =>
  need(/^[A-Z]{3}$/.test(String(code)) && String(code), 'Gunakan kode mata uang tiga huruf.')

export function makeBadge(b = {}) {
  const rate = Number(b.rate || 0)
  need(Number.isFinite(rate) && rate >= 0)
  return {
    color: cssColor(b.color),
    icon: str(b.icon, 30),
    category: str(b.category),
    rate,
    currency: currencyCode(b.currency || 'IDR'),
    billable: b.billable !== false,
    iconColorMode: ['dark', 'light'].includes(b.iconColorMode) ? b.iconColorMode : 'auto'
  }
}
export function badge(w, k, name) {
  return w.decor?.[k + ':' + name] || {}
}
export function valotData(w, entries = w.entries) {
  const createdAt = new Date().toISOString(),
    o = preferences(w.prefs),
    clients = [],
    tags = []
  const client = (name, rate = 0, currency = 'IDR', billable = true) => {
    if (!name && !rate) return null
    name = name || 'Mandiri'
    const found = clients.find(
      (x) => x.name === name && x.rate === rate && x.currency === currency && x.billable === billable
    )
    if (found) return found.id
    const id = 'c' + clients.length
    clients.push({ id, name, rate, currency, billable, createdAt })
    return id
  }
  for (const name of w.clients) {
    const d = badge(w, 'clients', name)
    client(name, d.rate, d.currency, d.billable)
  }
  const tag = (name) => {
    const found = tags.find((x) => x.name === name)
    if (found) return found.id
    const id = 't' + tags.length
    tags.push({ id, name, color: cssColor(badge(w, 'tags', name).color), createdAt })
    return id
  }
  w.tags.forEach(tag)
  const projects = w.projects.map((p) => ({
    id: p.id,
    name: p.name,
    color: cssColor(p.color),
    icon: p.icon || 'Folder',
    iconType: /[^\x00-\x7f]/.test(p.icon) ? 'emoji' : 'icon',
    iconColorMode: p.iconColorMode || 'auto',
    clientId: client(p.client, p.rate, p.currency, p.billable),
    archived: !!p.archived,
    createdAt
  }))
  return {
    app: 'Valot',
    version: '0.9.4',
    exportedAt: createdAt,
    clients,
    projects,
    tags,
    entries: entries.map((e) => ({
      id: e.id,
      taskName: e.title,
      taskRef: e.taskId || null,
      projectId: e.projectId || null,
      clientId: client(e.client, e.unitRate || e.rate, e.currency, e.billable),
      tagIds: e.tags.map(tag),
      billable: e.billable ?? !!e.rate,
      startTime: new Date(e.start).toISOString(),
      endTime: new Date(e.end).toISOString(),
      createdAt
    })),
    settings: {
      firstDayOfWeek: o.sunday ? 'sunday' : 'monday',
      defaultCurrency: o.currency,
      jsonExportEnabled: o.showJSON,
      csvExportEnabled: o.showCSV,
      icsExportEnabled: o.showICS,
      pomodoroMinutes: w.focus,
      tagsEnabled: o.tagInput,
      taskNameSuggestions: o.suggest,
      persistTaskName: o.rememberTitle,
      useCustomAccent: !!o.accent,
      accentColor: o.accent
    }
  }
}

// Satu v1 holds two stores. Stage both on a copy to prevent partial imports.
export function restoreSatu(w, b, v) {
  need(isSatuBackup(b), 'Struktur cadangan Satu tidak lengkap.')
  const stage = structuredClone(w),
    origin = b.sphereOrigin === true
  const ids = new Set(b.tasks.tasks.map((t) => t.id))
  const ref = (id) => (id && ids.has(id) ? (origin ? id : 'tick-' + id) : '')
  const taskData = { tasks: b.tasks.tasks, lists: b.tasks.lists, sphereOrigin: origin }
  const count = merge(stage, taskData, v).count
  const timeData = structuredClone(b.time)
  timeData.sphereOrigin = origin
  timeData.version = '0.9.4'
  for (const e of timeData.entries) e.taskRef = ref(e.taskRef)
  if (timeData.activeTracking) {
    const a = timeData.activeTracking
    const entry = need(
      timeData.entries.find((e) => e.id === a.entryId && !e.endTime),
      'Entri sesi aktif tidak ditemukan.'
    )
    a.taskRef = ref(a.taskRef) || entry.taskRef
    need(
      !w.timer || w.timer.id === (origin ? '' : 'val-') + a.entryId,
      'Akhiri sesi berjalan sebelum mengimpor sesi lain.'
    )
  }
  need(
    timeData.entries.filter((x) => !x.endTime).length === (timeData.activeTracking ? 1 : 0),
    'Sesi aktif tidak konsisten.'
  )
  const result = merge(stage, timeData, v)
  const target = timeData.activeTracking
  if (origin && target && stage.timer && target.entryId === stage.timer.id && !w.timer) {
    const timer = stage.timer
    if (
      Number.isFinite(target.sphereMs) &&
      target.sphereMs >= 0 &&
      target.sphereMs <= 86400000 &&
      Number.isFinite(target.sphereSince)
    ) {
      timer.ms = target.sphereMs
      timer.since = target.sphereSince
      timer.paused = !!target.spherePaused
    }
  }
  const settings = b.settings || {}
  stage.prefs = preferences({
    ...stage.prefs,
    locale: settings.locale ?? stage.prefs?.locale,
    stopOnDone: settings.stopTrackingOnTaskDone ?? stage.prefs?.stopOnDone
  })
  delete stage.undoTask
  Object.assign(w, stage)
  const total = count + result.count
  return { count: total, notice: total + ' item dari Satu ditambahkan. ID lama dipertahankan.' }
}
export function satuBackup(w, theme = 'iris', now = Date.now()) {
  const o = preferences(w.prefs)
  const t = w.timer
  need(!t || ['focus', 'stop'].includes(t.mode), 'Akhiri istirahat sebelum mengekspor ke Satu.')
  const iso = (x) => new Date(x || now).toISOString(),
    exportedAt = iso(now)
  const lists = w.lists
    .filter((x) => x !== 'Umum')
    .map((name, i) => ({
      name,
      id: 'list-' + i,
      color: cssColor(badge(w, 'lists', name).color),
      createdAt: exportedAt
    }))
  const tasks = w.tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description || '',
    listId: lists.find((l) => l.name === t.list)?.id || 'inbox',
    priority: t.priority,
    status: t.status,
    dueDate: t.dueDate || null,
    dueTime: t.dueTime || null,
    repeat: t.repeat,
    tags: t.tags,
    createdAt: iso(t.createdAt),
    deletedAt: t.deleted ? exportedAt : null,
    completedAt: t.status === 'done' ? iso(t.completedAt) : null,
    next: t.next || null,
    completedPomos: t.completedPomos || 0,
    estimatedPomos: t.estimatedPomos || 1,
    quadrant: t.quadrant || { 5: 'q1', 3: 'q2', 1: 'q3', 0: 'q4' }[t.priority],
    subtasks: t.steps.map((s, i) => ({ id: s.id || t.id + '-s' + i, title: s.title, completed: s.done }))
  }))
  const time = valotData(w, t ? [{ ...t, end: now }, ...w.entries] : w.entries)
  const mode = ['system', 'dark', 'onyx'].includes(theme) ? (theme === 'system' ? 'system' : 'dark') : 'light'
  Object.assign(time.settings, {
    theme: mode,
    sidebarBehavior: o.compactTimer ? 'closed' : 'opened',
    lastTaskName: w.draft?.title || '',
    accentColor: o.accent || '#6654e8'
  })
  time.draftProjectId = w.draft?.projectId || null
  time.draftClientId = time.clients.find((x) => x.name === w.draft?.client)?.id || null
  time.activeTracking = null
  if (t) {
    const e = time.entries[0]
    e.endTime = null
    time.activeTracking = {
      entryId: t.id,
      taskRef: t.taskId || null,
      taskName: t.title,
      projectId: e.projectId,
      clientId: e.clientId,
      startTime: e.startTime,
      pomodoroMode: t.mode === 'focus',
      pomodoroDurationSec: t.mode === 'focus' ? t.limit : 0,
      sphereMs: t.ms,
      sphereSince: t.since,
      spherePaused: t.paused
    }
  }
  return {
    app: 'satu',
    version: 1,
    sphereOrigin: true,
    exportedAt,
    settings: { locale: o.locale, theme: mode, stopTrackingOnTaskDone: o.stopOnDone },
    tasks: { tasks, lists },
    time
  }
}
