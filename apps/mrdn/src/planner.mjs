const work = () => view.me.work,
  personalPages = ['tools', 'tasks', 'habits', 'time', 'projects', 'notes', 'reader', 'weather', 'media']
const toolData = {
  tasks: ['ListTodo', 'Tugas', 'Daftar, papan, kalender dan prioritas'],
  habits: ['Activity', 'Kebiasaan', 'Centang rutinitas harian'],
  time: ['Timer', 'Waktu', 'Fokus, catat dan ekspor laporan'],
  projects: ['FolderOpen', 'Proyek', 'Klien, tarif dan kategori'],
  notes: ['NotebookPen', 'Catatan', 'Markdown dan daftar periksa'],
  reader: ['BookOpen', 'Bacaan', 'Baca dan tandai artikel lokal'],
  weather: ['CloudSun', 'Cuaca', 'Bandingkan prakiraan tersimpan'],
  media: ['Image', 'Berkas lokal', 'PDF, CBZ, gambar, video dan audio'],
  docs: ['FileText', 'Dokumen', 'Writer, lembar kerja dan presentasi'],
  books: ['ListChecks', 'Playbook', 'Pantau langkah kerja tim']
}
const goWork = (page) => navigate({ page }),
  wact = (action, data = {}, id = '', redraw = true) =>
    act({ op: 'work', action, data, id, rev: work().rev }, redraw)
const commit = async (action, data, id = '', page = '') => {
  const r = await wact(action, data, id, false)
  close()
  if (page && page !== state.page) await goWork(page)
  else render()
  if (r.undo) feedback(r)
  return r
}
const words = (xs) => xs.map((x) => [x, x]),
  toolBtn = (a, ic, t, v = '', primary = false) => btn(a, ic, t, v, primary ? 'primary' : 'outline')
const line = (...xs) => '<div class="xline">' + xs.join('') + '</div>',
  grow = '<span class="grow"></span>'
const xOptions = (name, options, value, label) =>
  `<select aria-label="${h(label)}" data-option="${name}">${options.map(([k, s]) => `<option value="${h(k)}" ${String(value) === String(k) ? 'selected' : ''}>${h(s)}</option>`).join('')}</select>`
const pills = (action, opts, current) =>
  '<div class="xpills">' +
  opts.map(([k, t]) => btn(action, '', t, k, k === current ? 'xactive' : 'bare')).join('') +
  '</div>'
const xStorage = (k, x) => {
  if (x) stash.set('personal2:' + ID + ':' + k, JSON.stringify(x))
  else
    try {
      return JSON.parse(stash.get('personal2:' + ID + ':' + k) || '[]')
    } catch {
      return []
    }
}
let xp = {}
function personalPage(type) {
  const taskTabs = ['tasks', 'habits', 'time', 'projects']
  const head = plannerTitle(type)
  return `<div class="view scroll personal"><div class="inside"><div class="titleline"><h1>${head}</h1>${grow}${btn('go', 'LayoutGrid', tr('Aplikasi', 'Apps'), 'tools', 'textbtn')}</div>${
    taskTabs.includes(type)
      ? pills('go', [['today', tr('Hari ini', 'Today')], ...taskTabs.map((k) => [k, plannerTitle(k)])], type)
      : ''
  }${{ tasks: taskView, time: timeView, habits: habitView, projects: projectView, notes: noteView, reader: readView, weather: weatherView, media: gallery }[type]()}</div></div>`
}
const phases = [
    ['todo', 'Belum mulai'],
    ['in_progress', 'Berjalan'],
    ['done', 'Selesai']
  ],
  quads = [
    ['q1', 'Penting dan mendesak'],
    ['q2', 'Penting'],
    ['q3', 'Mendesak'],
    ['q4', 'Lainnya']
  ]
function workMatches(q) {
  const match = (x) =>
    !x.deleted && [x.title, x.content, x.description, x.tags].join(' ').toLowerCase().includes(q.toLowerCase())
  return [
    ...work()
      .tasks.filter(match)
      .map((t) => row('xOpen', 'ListTodo', t.title, t.id, '<small>Tugas</small>')),
    ...work()
      .notes.filter(match)
      .map((t) => row('jOpen', 'NotebookPen', t.title, t.id, '<small>Catatan</small>'))
  ]
}
function taskForm(t = {}) {
  const id = t.id || ''
  dialog(
    id ? 'Sunting tugas' : 'Tugas baru',
    input('Judul', 'title', t.title, 'required maxlength="140"') +
      area('Rincian', 'description', t.description) +
      line(
        input('Tanggal', 'dueDate', t.dueDate, '', 'date'),
        input('Jam', 'dueTime', t.dueTime, '', 'time'),
        select(
          'Prioritas',
          'priority',
          [
            [0, 'Biasa'],
            [1, 'Rendah'],
            [3, 'Sedang'],
            [5, 'Tinggi']
          ],
          t.priority
        )
      ) +
      line(
        select('Daftar', 'list', words(work().lists), t.list),
        input('Tag', 'tags', t.tags?.join(' ')),
        select('Status', 'status', phases, t.status)
      ) +
      line(
        select(
          'Ulangi',
          'repeat',
          [
            ['none', 'Tidak'],
            ['daily', 'Harian'],
            ['weekdays', 'Hari kerja'],
            ['weekly', 'Mingguan'],
            ['monthly', 'Bulanan']
          ],
          t.repeat
        ),
        select('Kuadran', 'quadrant', [['', 'Otomatis'], ...quads], t.quadrant),
        input('Target fokus', 'estimatedPomos', t.estimatedPomos || 1, 'min="1" max="99"', 'number')
      ) +
      area(
        'Langkah · satu per baris, awali [x] jika selesai',
        'steps',
        t.steps?.map((s) => (s.done ? '[x] ' : '') + s.title).join('\n')
      ),
    async (b) => {
      b.source = t.source
      b.steps = b.steps
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => ({ done: /^\[x\]/i.test(x), title: x.replace(/^\[[x ]\]\s*/i, '') }))
      xp.filter = ''
      xp.group = ''
      xp.mode = 'list'
      await commit('task', b, id, 'tasks')
    },
    'Simpan',
    true
  )
}
function taskCard(t) {
  const done = t.status === 'done',
    due =
      t.dueDate === today()
        ? tr('Hari ini', 'Today')
        : Tick.isTomorrow(t.dueDate)
          ? tr('Besok', 'Tomorrow')
          : t.dueDate
  return `<div class="xtask" draggable="true" data-task="${h(t.id)}">${toneTag(badge(work(), 'lists', t.list))}${ib('xDone', done ? 'CircleCheck' : 'Circle', done ? tr('Buka kembali', 'Reopen') : tr('Selesaikan', 'Complete'), t.id, 20, 'iconbtn p' + t.priority)}<button class="xinfo" data-a="xOpen" data-v="${h(t.id)}"><strong style="${done ? 'text-decoration:line-through' : ''}">${h(t.title)}</strong><small>${[due, t.dueTime, t.list, ...t.tags.map((s) => '#' + s), t.steps.length ? t.steps.filter((x) => x.done).length + '/' + t.steps.length : '', t.source ? 'Tertaut' : '', t.completedPomos ? t.completedPomos + '/' + t.estimatedPomos + ' sesi' : ''].filter(Boolean).map(h).join(' · ')}</small></button>${t.deleted ? ib('xTrash', 'Undo', 'Pulihkan', t.id) + ib('xClear', 'Trash2', 'Hapus permanen', t.id) : trackButton(t) + ib('xEdit', 'Pencil', 'Sunting tugas', t.id)}</div>`
}
function calendarBody(tasks, week) {
  const anchor = xp.anchor || today(),
    d = Tick.fromISODate(anchor),
    days = week ? Tick.getWeekDates(anchor) : Tick.getMonthGrid(d.getFullYear(), d.getMonth())
  return (
    line(
      ib('xDate', 'ChevronLeft', 'Sebelumnya', week ? '-7' : '-1'),
      btn('xDate', '', d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), '0'),
      ib('xDate', 'ChevronRight', 'Berikutnya', week ? '7' : '1')
    ) +
    '<div class="xcal">' +
    ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((s) => '<small>' + s + '</small>').join('') +
    days
      .map(
        ({ iso, date }) =>
          `<div data-date="${iso}" class="${iso === today() ? 'xactive' : ''}">${btn('xDue', '', String(date.getDate()), iso, 'bare', 'Tambah ' + iso)}${tasks
            .filter((t) => t.dueDate === iso)
            .map(
              (t) =>
                `<span draggable=true data-task="${h(t.id)}">${btn('xOpen', '', [t.dueTime, t.title].filter(Boolean).join(' · '), t.id, 'ellipsis')}</span>`
            )
            .join('')}</div>`
      )
      .join('') +
    '</div>' +
    (week ? hoursBoard(days, tasks) : '')
  )
}
function taskView() {
  const w = work(),
    mode = xp.mode || 'list',
    f = xp.filter || '',
    g = xp.group || ''
  const tasks = w.tasks.filter(
    (t) =>
      !!t.deleted === (f === 'trash') &&
      (!g || g === 'l' + t.list || (t.tags.includes(g.slice(1)) && g[0] === '#')) &&
      (!f ||
        f === 'trash' ||
        (f === 'done'
          ? t.status === 'done'
          : f === 'inbox'
            ? t.list === 'Umum'
            : f === 'open'
              ? t.status !== 'done'
              : f === 'week'
                ? Tick.isWithinNext7Days(t.dueDate)
                : f === 'today'
                  ? Tick.isToday(t.dueDate) || (t.status !== 'done' && Tick.isOverdue(t.dueDate))
                  : Tick.isTomorrow(t.dueDate)))
  )
  tasks.sort((a, b) =>
    xp.sort === 'created'
      ? (b.createdAt || 0) - (a.createdAt || 0)
      : xp.sort === 'priority'
        ? b.priority - a.priority
        : xp.sort === 'name'
          ? a.title.localeCompare(b.title)
          : dueOrder(a, b)
  )
  const tabs = [
    ['list', 'Daftar'],
    ['board', 'Papan'],
    ['week', 'Minggu'],
    ['month', 'Bulan'],
    ['matrix', 'Matriks']
  ]
  const first =
    (f === 'trash' ? btn('@pTrash', 'Trash2', 'Kosongkan sampah') : '') +
    line(
      `<input id="quick" class="grow" aria-label="Tambah cepat" placeholder="Tambah cepat…" title="Cek desain besok !tinggi #studio">`,
      ib('xQuick', 'Plus', 'Tambah cepat'),
      toolBtn('xEdit', 'ListTodo', tr('Tugas baru', 'New task'), '', true),
      ib('@dPreferences', 'SlidersHorizontal', tr('Pengaturan agenda', 'Planner settings'))
    ) +
    line(
      pills('xMode', tabs, mode),
      grow,
      xOptions(
        'filter',
        [
          ['', 'Semua tugas'],
          ['open', 'Aktif'],
          ['inbox', 'Masuk'],
          ['today', 'Hari ini'],
          ['tomorrow', 'Besok'],
          ['week', '7 hari'],
          ['done', 'Selesai'],
          ['trash', 'Sampah']
        ],
        f,
        'Filter'
      ),
      xOptions(
        'group',
        [['', 'Daftar dan tag'], ...w.lists.map((s) => ['l' + s, s]), ...w.tags.map((s) => ['#' + s, '#' + s])],
        g,
        'Kelompok'
      ),
      xOptions(
        'sort',
        [
          ['due', 'Tenggat'],
          ['priority', 'Prioritas'],
          ['created', 'Terbaru'],
          ['name', 'Judul']
        ],
        xp.sort,
        'Urutan'
      )
    )
  if (mode === 'week' || mode === 'month') return first + calendarBody(tasks, mode === 'week')
  if (mode === 'list') return first + (taskBuckets(tasks, f) || empty('ListTodo', 'Tidak ada tugas yang cocok.'))
  const matrix = mode === 'matrix'
  return (
    first +
    `<div class="xboard ${matrix ? 'matrix' : ''}">${(matrix ? quads : phases)
      .map(
        ([key, name]) =>
          `<div data-${matrix ? 'quadrant' : 'phase'}="${key}"><b>${name}</b>${ib('@pQuad', 'Plus', 'Tambah di ' + name, key)}${tasks
            .filter(
              (t) =>
                (matrix
                  ? t.quadrant ||
                    'q' + (1 + (t.priority >= 3 ? 0 : 2) + (t.dueDate && t.dueDate <= today() ? 0 : 1))
                  : t.status) === key
            )
            .map(taskCard)
            .join('')}</div>`
      )
      .join('')}</div>`
  )
}
function habitView() {
  const days = Tick.getLast7Days()
  return (
    line(toolBtn('xHabit', 'Plus', 'Kebiasaan baru', '', true)) +
    work()
      .habits.map((k) => {
        const { current, best } = Tick.computeStreak(k.dates)
        return `<section class="xbox">${line(toneTag(k), h(k.category), '<b>' + h(k.name) + '</b>', grow, ib('xHabit', 'Pencil', 'Sunting', k.id), ib('xRemove', 'Trash2', 'Hapus', 'habits:' + k.id))}<small>${h(k.goal)} · ${h({ daily: 'Harian', weekdays: 'Hari kerja', weekly_3: '3 kali seminggu', weekly_5: '5 kali seminggu' }[k.frequency] || k.frequency)} · ${current} hari beruntun · Rekor ${best}</small><div class="xweek">${days.map(({ iso, dayNum }) => btn('xStreak', k.dates.includes(iso) ? 'CircleCheck' : 'Circle', String(dayNum), k.id + ':' + iso, k.dates.includes(iso) ? 'xactive' : 'bare', iso)).join('')}</div></section>`
      })
      .join('')
  )
}
function projectView() {
  const w = work()
  return (
    line(toolBtn('xProject', 'Plus', 'Proyek baru', '', true)) +
    w.projects
      .map((p) =>
        line(
          toneTag(p),
          row(
            'xProject',
            'Folder',
            p.name + (p.archived ? ' · Arsip' : ''),
            p.id,
            '<small>' + h(p.client) + ' · ' + h(p.currency) + ' ' + p.rate + '/jam</small>'
          )
        )
      )
      .join('') +
    [
      ['lists', 'Daftar'],
      ['clients', 'Klien'],
      ['tags', 'Tag']
    ]
      .map(
        ([k, t]) =>
          '<h3>' +
          t +
          '</h3>' +
          line(
            ...w[k].map((s) => toneTag(badge(w, k, s)) + toolBtn('xDict', '', s, k + ':' + s)),
            ib('xDict', 'Plus', 'Tambah ' + t, k + ':')
          )
      )
      .join('')
  )
}
const localDate = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 19)
const timeForm = (...args) => draftTime(...args)
function timeEntries() {
  return work()
    .entries.filter(fitsTime)
    .sort((a, b) => b.start - a.start)
}
function ticking(t) {
  return Clock.formatDuration(t.mode === 'stop' ? elapsed(t) : Math.max(0, t.limit - elapsed(t)))
}
function timeView() {
  const w = work(),
    t = w.timer,
    entries = timeEntries(),
    groups = reportWork(entries, xp.by),
    sum = (es) => Clock.formatDuration(es.reduce((n, e) => n + e.seconds, 0))
  return (
    (t
      ? `<div class="xfocus ${prefs().compactTimer ? 'tinyTimer' : ''}"><b>${h(t.title)}${ib('@dRename', 'Pencil', tr('Ubah nama sesi', 'Rename session'), t.id)}</b><strong class="xclock">${ticking(t)}</strong>${line(toolBtn('xPause', t.paused ? 'Play' : 'Pause', t.paused ? 'Lanjutkan' : 'Jeda'), toolBtn('xEnd', 'Check', ['rest', 'long'].includes(t.mode) ? 'Akhiri istirahat' : 'Simpan waktu', '', true), ib('xSound', 'Headphones', 'Aktifkan atau matikan suara hujan'), btn('xCancel', '', 'Batalkan'))}</div>`
      : line(
          toolBtn('xStart', 'Play', 'Mulai sesi', '', true),
          toolBtn('xManual', 'Plus', 'Entri manual'),
          ib('xIntervals', 'Settings', 'Durasi fokus')
        )) +
    line('<h3>Laporan waktu</h3>', grow, toolBtn('xExport', 'Download', 'Ekspor')) +
    timeExtra(w, entries) +
    line(
      `<input class="grow" type="search" id="timeQuery" placeholder="${tr('Cari aktivitas, proyek, klien atau tag', 'Find activity, project, client or tag')}" aria-label="${tr('Cari waktu', 'Search time')}" value="${h(xp.timeQuery)}">`,
      toolBtn(
        '@dToggleGroup',
        'ListFilter',
        xp.smart ? tr('Per entri', 'Entries') : tr('Kelompok cerdas', 'Smart groups')
      ),
      xp.ref || xp.timeQuery ? btn('@dReset', 'X', tr('Hapus filter', 'Clear filters')) : ''
    ) +
    (xp.ref ? '<p>' + tr('Sesi tugas', 'Task sessions') + ' · ' + h(one(w.tasks, xp.ref)?.title) + '</p>' : '') +
    line(
      ...['from', 'to'].map(
        (k, i) =>
          `<input aria-label="${i ? 'Sampai' : 'Dari'}" type="date" data-option="${k}" value="${h(xp[k])}">`
      ),
      xOptions('project', [['', 'Semua proyek'], ...w.projects.map((p) => [p.id, p.name])], xp.project, 'Proyek'),
      xOptions(
        'by',
        [
          ['project', 'Per proyek'],
          ['day', 'Per hari'],
          ['client', 'Per klien'],
          ['tags', 'Per tag']
        ],
        xp.by,
        'Kelompokkan'
      )
    ) +
    `<section class="xbox">${line('<b>Total ' + sum(entries) + '</b>', grow, '<small>Pekan ini · ' + sum(entries.filter((e) => e.start >= +weekEdge(new Date()) && e.start <= +weekEdge(new Date(), true))) + '</small>')}${groups.map((g) => line(h(g.name), `<meter min=0 max="${Math.max(1, ...groups.map((x) => x.seconds))}" value="${g.seconds}"></meter>`, grow, '<span>' + Clock.formatDuration(g.seconds) + '</span>', '<span>' + h(g.currency) + ' ' + g.total.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</span>')).join('')}</section>` +
    (xp.smart
      ? timeGroupList(entries, w)
      : entries.map(entryRow).join('') ||
        empty('Timer', tr('Belum ada waktu yang tercatat.', 'No time recorded yet.')))
  )
}
function timeExport(format) {
  const es = timeEntries()
  need(es.length, 'Tidak ada sesi dalam rentang ini.')
  close()
  const date = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const rows = valotRows(es)
  const safe = (x) => (/^[=+@-]/.test(String(x)) ? "'" + x : String(x))
  if (format === 'sheet') {
    const d = newDoc('spreadsheet', 'Laporan waktu')
    need(rows.length <= 1000, 'Pilih rentang lebih pendek.')
    d.sheet.rows = Math.max(36, rows.length)
    rows.forEach((r, i) => r.forEach((s, j) => (d.sheet.cells[cellKey(j, i)] = safe(s))))
    return createDoc(d)
  }
  const text =
    format === 'json'
      ? JSON.stringify(valotData(work(), es), null, 2)
      : format === 'csv'
        ? rows.map((r) => r.map((x) => '"' + safe(x).replaceAll('"', '""') + '"').join(',')).join('\r\n')
        : [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//MRDN//ID',
            ...es.flatMap((e) => [
              'BEGIN:VEVENT',
              'UID:' + e.id + '@sphere.local',
              'DTSTAMP:' + date(Date.now()),
              'DTSTART:' + date(e.start),
              'DTEND:' + date(e.end),
              'SUMMARY:' + e.title.replace(/[,;\\]/g, '\\$&').replace(/\r?\n/g, '\\n'),
              'END:VEVENT'
            ]),
            'END:VCALENDAR'
          ].join('\r\n')
  downloadBlob(text, 'Laporan.' + format, 'text/plain')
}
function receiveFiles(accept, cb, multiple = false, capture = '') {
  const f = document.createElement('input'),
    owner = ID
  f.type = 'file'
  f.accept = accept
  if (capture) f.setAttribute('capture', capture)
  f.multiple = multiple
  f.onchange = () =>
    busy(async () => {
      need(owner === ID)
      if (f.files.length) await cb(multiple ? [...f.files] : f.files[0])
    })
  f.click()
}
function splitKey(s) {
  return [s.split(':')[0], s.slice(s.indexOf(':') + 1)]
}
async function plannerAction(a, v) {
  const w = work(),
    t = one(w.tasks, v),
    e = one(w.entries, v),
    p = one(w.projects, v),
    k = one(w.habits, v),
    [kind, id] = splitKey(v)
  switch (a) {
    case 'xBackup':
      return downloadBlob(JSON.stringify(asBackup(w)), 'MRDN-personal.json', 'application/json')
    case 'xImport':
      return receiveFiles('.json', async (f) => {
        need(f.size < 6500000)
        const b = JSON.parse(await f.text())
        loadPlannerBackup(b)
      })
    case 'xMode':
      xp.mode = v
      return render()
    case 'xDate': {
      const d = Tick.fromISODate(xp.anchor || today())
      if (Math.abs(+v) === 1) {
        d.setDate(1)
        d.setMonth(d.getMonth() + Number(v))
      } else d.setDate(d.getDate() + Number(v))
      xp.anchor = +v ? Tick.toISODate(d) : today()
      return render()
    }
    case 'xQuick':
      xp.filter = ''
      xp.group = ''
      xp.mode = 'list'
      const quick = quickTask($('#quick').value, w)
      if (state.page === 'today' && !quick.dueDate) quick.dueDate = today()
      await commit('task', quick)
      if (state.page === 'today') $('#quick')?.focus()
      return
    case 'xDue':
      return taskForm({ dueDate: v })
    case 'xEdit':
      return taskForm(t)
    case 'xOpen':
      return dialog(
        t.title,
        taskTimeStrip(t) +
          '<p>' +
          h(t.description) +
          '</p>' +
          t.steps.map((s, i) => row('xSub', s.done ? 'SquareCheck' : 'Square', s.title, v + ':' + i)).join('') +
          line(
            toolBtn('xEdit', 'Pencil', 'Sunting', v),
            toolBtn('xStart', 'Timer', tr('Fokus', 'Focus'), v),
            trackButton(t),
            btn(
              'xDone',
              'CircleCheck',
              t.status === 'done' ? tr('Buka kembali', 'Reopen') : tr('Selesaikan', 'Complete'),
              v,
              'outline'
            ),
            t.source ? btn('xSource', 'ArrowUpRight', 'Buka sumber', t.source) : '',
            ib('xCopy', 'Copy', 'Duplikat', v),
            ib('xTrash', 'Trash2', 'Pindah ke sampah', v)
          )
      )
    case 'xSource':
      if (kind === 'msg') return jump(need(msg(id)))
      if (kind === 'book') return showBook(need(bookBy(id)).id)
      if (kind === 'doc') return navigate({ page: 'editor', doc: need(docBy(id)).id })
      return showNote(need(one(w.notes, id)))
    case 'xLink': {
      const o = need({ msg: msg(id), book: bookBy(id), doc: docBy(id), note: one(w.notes, id) }[kind])
      return taskForm({
        source: v,
        title: o.title || o.text || o.topic,
        steps: o.items || stepsFrom(o.content || '')
      })
    }
    case 'xSub':
      await wact('sub', { index: +id }, kind)
      return plannerAction('xOpen', kind)
    case 'xDone':
      return commit('phase', { status: t.status === 'done' ? 'todo' : 'done' }, v)
    case 'xCopy':
    case 'xTrash':
      return commit(a === 'xTrash' ? 'trash' : 'copy', {}, v)
    case 'xClear':
      return confirmOp('Hapus permanen?', 'Item tidak dapat dipulihkan.', () => commit('clear', {}, v))
    case 'xRemove':
      return confirmOp('Hapus item?', 'Data ini akan dihapus dari profil.', () => commit('remove', { kind }, id))
    case 'xHabit':
      return dialog(
        'Kebiasaan',
        input('Nama', 'name', k?.name, 'required') +
          input('Target', 'goal', k?.goal) +
          dye(k) +
          input('Kategori', 'category', k?.category) +
          select('Frekuensi', 'frequency', phaseNames, k?.frequency),
        (b) => commit('habit', b, v)
      )
    case 'xStreak':
      return commit('streak', { date: id }, kind)
    case 'xProject':
      return projectForm(p, v)
    case 'xDict': {
      const d = badge(w, kind, id)
      return dialog(
        'Kelola nama',
        input('Nama', 'name', id, 'required') +
          dye(d) +
          (kind === 'clients' ? rateFields(d) : '') +
          (id && !(kind === 'lists' && id === 'Umum')
            ? btn('@dDetach', 'Trash2', tr('Hapus', 'Delete'), v, 'textbtn')
            : ''),
        (b) => commit('dictionary', { ...b, old: id, kind, billable: !!b.billable })
      )
    }
    case 'xStart':
    case 'xReplay':
      if (w.timer) {
        await goWork('time')
        return hint('Akhiri sesi aktif dulu.')
      }
      return timeForm(t, e)
    case 'xManual':
      return timeForm({}, e, true, v)
    case 'xPause':
      ambientAudio.stop()
      return commit('pause')
    case 'xSound':
      return ambientAudio.isRunning ? ambientAudio.stop() : ambientAudio.start('rain', 'focus', 0.23, false)
    case 'xEnd':
      ambientAudio.stop()
      return commit('end')
    case 'xCancel':
      return confirmOp('Batalkan sesi?', 'Waktu ini tidak akan dicatat.', () => {
        ambientAudio.stop()
        return commit('end', { cancel: true })
      })
    case 'xIntervals':
      return dialog(
        'Durasi sesi',
        input('Fokus (menit)', 'focus', w.focus, 'min=1 max=180', 'number') +
          input('Istirahat (menit)', 'rest', w.rest, 'min=1 max=180', 'number') +
          input('Istirahat panjang', 'longRest', prefs().longRest, 'min=1 max=90', 'number') +
          input('Sesi per siklus', 'cycle', prefs().cycle, 'min=1 max=12', 'number') +
          tick('notify', 'Nada akhir sesi', prefs().notify),
        (b) => commit('intervals', { ...b, notify: !!b.notify })
      )
    case 'xExport':
      return menu('Ekspor', [
        ['xOut', 'Sheet', 'Jadikan lembar kerja', 'sheet'],
        ...['csv', 'json', 'ics']
          .filter((f) => prefs()['show' + f.toUpperCase()])
          .map((f) => ['xOut', 'Download', f.toUpperCase(), f])
      ])
    case 'xOut':
      return timeExport(v)
  }
}
setInterval(() => {
  const t = view?.me.work.timer
  if (t) {
    if ($('.liveCounter')) $('.liveCounter').textContent = deskDuration(t)
    for (const c of $$('.xclock')) c.textContent = ticking(t)
    if ($('#weekTotal')) $('#weekTotal').textContent = timeText(weekSummary(work()).totalSeconds)
    for (const el of $$('[data-seconds-for]'))
      el.textContent = timeText(secondsForTask(work(), el.dataset.secondsFor))
  }
}, 500)
function filterTimeInput(ev) {
  const q = ev.target
  if (q.id !== 'timeQuery' || ev.isComposing || q.value === xp.timeQuery) return
  xp.timeQuery = q.value
  const scroll = q.closest('.scroll')?.scrollTop
  const { selectionStart, selectionEnd } = q
  render()
  const next = $('#timeQuery')
  if (next) {
    if (scroll && next.closest('.scroll')) next.closest('.scroll').scrollTop = scroll
    next.focus({ preventScroll: true })
    next.setSelectionRange(selectionStart, selectionEnd)
  }
}
document.addEventListener('input', filterTimeInput)
document.addEventListener('compositionend', filterTimeInput)
document.addEventListener('change', (ev) => {
  const k = ev.target.dataset.option
  if (k) {
    if (k === 'unit') return busy(() => commit('settings', { unit: ev.target.value }))
    xp[k] = ev.target.value
    render()
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'quick') busy(() => plannerAction('xQuick', ''))
})
document.addEventListener('dragstart', (e) => {
  const id = e.target.dataset.task
  if (id) e.dataTransfer.setData('text/task', id)
})
document.addEventListener('dragover', (e) => {
  if (e.target.closest('.personal')) e.preventDefault()
})
document.addEventListener('drop', (e) => {
  if (!e.target.closest('.personal')) return
  e.preventDefault()
  if (e.dataTransfer.files.length) return busy(() => openMedia([...e.dataTransfer.files]))
  const o = e.target.closest('[data-date],[data-phase],[data-quadrant]')?.dataset,
    t = one(work().tasks, e.dataTransfer.getData('text/task'))
  if (t && o)
    busy(() =>
      commit(
        'task',
        {
          ...t,
          dueTime: o.hour || t.dueTime,
          dueDate: o.date || t.dueDate,
          status: o.phase || t.status,
          quadrant: o.quadrant || t.quadrant
        },
        t.id
      )
    )
})
