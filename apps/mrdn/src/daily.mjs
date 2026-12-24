// Daily planning, catalogue and linked time across the existing MRDN workspace.
const tr = (id, en) => (view?.me?.work?.prefs?.locale === 'en' ? en : id)
const localDay = (date, opts) => new Date(date).toLocaleDateString(tr('id-ID', 'en-GB'), opts)
const timeText = (n) => Clock.formatDuration(Math.max(0, n))
const openTask = (t) => !t.deleted && t.status !== 'done'
function dailyPage() {
  const w = work(),
    now = Date.now(),
    date = today()
  const due = w.tasks.filter((x) => openTask(x) && x.dueDate && x.dueDate <= date).sort(dueOrder)
  const later = w.tasks.filter((x) => openTask(x) && (!x.dueDate || x.dueDate > date)).sort(dueOrder)
  const completed = w.tasks.filter(
    (t) =>
      !t.deleted &&
      t.status === 'done' &&
      (t.dueDate === date || (t.completedAt && Tick.toISODate(new Date(t.completedAt)) === date))
  )
  const total = due.length + completed.length
  const pct = total ? Math.round((100 * completed.length) / total) : 0
  const weekly = weekSummary(w, now)
  const recent = w.entries
    .slice()
    .sort((a, b) => b.start - a.start)
    .slice(0, 4)
  const t = w.timer,
    high = Math.max(60, ...weekly.daily.map((d) => d.seconds))
  const weekday = localDay(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const header = (title, page, label) =>
    `<div class="dayHeading"><h2>${title}</h2>${btn('go', '', label, page, 'textbtn')}</div>`
  const latest = recent
    .map((e) => row('xManual', 'History', e.title, e.id, '<small>' + timeText(e.seconds) + '</small>'))
    .join('')
  const agenda = due.length
    ? due.map(taskCard).join('')
    : `<div class="dayClear">${icon('CircleCheck', 23)}${tr('Tidak ada tenggat tersisa hari ini.', 'Nothing else due today.')}</div>`
  return `<div class="view scroll daily"><div class="dayBody"><header class="dayTitle"><div><p>${h(weekday)}</p><h1>${tr('Hari ini', 'Today')}</h1></div>
 <div class="dayTools">${btn('go', 'LayoutGrid', tr('Semua alat', 'All tools'), 'tools', 'outline')}${ib('@dPreferences', 'SlidersHorizontal', tr('Pengaturan agenda', 'Planner settings'))}</div></header>
 <div class="dayGrid">
 <div class="dayLeft">
 <div class="dayHero">
 <svg class="dayOrbit" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" viewBox="0 0 360 180" fill="none"><defs><linearGradient id="orb" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="#ffefba"/><stop offset=".64" stop-color="#ffb883"/><stop offset="1" stop-color="#ff8f90"/></linearGradient></defs>
 <g stroke="#c7c8fe" stroke-opacity=".28"><circle cx="254" cy="101" r="66"/><circle cx="254" cy="101" r="90"/><circle cx="254" cy="101" r="116"/><circle cx="254" cy="101" r="145"/></g>
 <circle fill="url(#orb)" cx="254" cy="101" r="50"/><path fill="#8580ef" d="M40 180Q111 141 164 132T247 124T360 74V180Z"/><path fill="#6559d5" d="M60 180Q98 125 191 140T360 111V180Z"/><path fill="#453ba1" d="M74 180Q192 172 232 149T360 132V180Z"/><path fill="#302c7c" d="M156 180Q192 147 260 162T360 137V180Z"/>
 <g fill="#fff7d3"><circle cx="164" cy="55" r="2.4"/><circle cx="223" cy="24" r="1.5"/><circle cx="319" cy="34" r="2"/><path d="m190 69 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></g></svg>
 <div class="dayProgress"><div>${tr('Progres hari ini', 'Today’s progress')}</div><strong>${pct}%</strong>
 <progress value="${pct}" max="100" aria-label="${tr('Progres', 'Progress')}"></progress>
 <span>${completed.length} ${tr('dari', 'of')} ${total} ${tr('tugas selesai', 'tasks completed')}</span></div></div>
 <div class="dayAdd">${icon('Plus', 21)}<input id="quick" aria-label="${tr('Tambah cepat', 'Quick add')}" placeholder="${tr('Tambah tugas…', 'Add a task…')}" title="${tr('Contoh: Susun laporan #kerja !tinggi', 'Example: Prepare report #work !high')}" maxlength="260">${btn('xQuick', '', tr('Tambah', 'Add'), '', 'primary')}</div>
 <div class="dayBlock">${header(tr('Agenda hari ini', 'Due today'), 'tasks', tr('Semua tugas', 'All tasks'))}${agenda}
 ${later.length ? `<h3>${tr('Berikutnya', 'Up next')}</h3>${later.slice(0, 3).map(taskCard).join('')}` : ''}
 ${completed.length ? `<details><summary>${tr('Selesai', 'Completed')} · ${completed.length}</summary>${completed.map(taskCard).join('')}</details>` : ''}</div></div>
 <div class="dayRight">
 <div class="dayBlock">${header(tr('Waktu pekan ini', 'Time this week'), 'time', tr('Laporan', 'Report'))}
 <div class="dayHours"><b id="weekTotal">${timeText(weekly.totalSeconds)}</b><span>${weekly.taskCount} ${tr('sesi', 'sessions')}</span></div>
 <div class="dayChart">${weekly.daily.map((d) => `<button class="${d.date === date ? 'now' : ''}" title="${d.date} · ${timeText(d.seconds)}" data-a="@dDay" data-v="${d.date}"><span><i style="height:${Math.round((d.seconds / high) * 100)}%"></i></span>${localDay(Tick.fromISODate(d.date), { weekday: 'short' }).slice(0, 3)}</button>`).join('')}</div>
 ${
   t
     ? `<div class="dayRun"><button data-a="go" data-v="time" class="ellipsis">${h(t.title)}</button><b class="xclock">${ticking(t)}</b>${ib('xPause', t.paused ? 'Play' : 'Pause', t.paused ? tr('Lanjut', 'Resume') : tr('Jeda', 'Pause'))}${ib('@dStop', 'Square', tr('Hentikan', 'Stop'), t.id)}</div>`
     : btn('xStart', 'Play', tr('Mulai sesi', 'Start session'), '', 'outline dayStart')
 }</div>
 <div class="dayBlock">${header(tr('Aktivitas terakhir', 'Recent activity'), 'time', tr('Lihat semua', 'View all'))}
 ${latest || `<p class="dayEmpty">${tr('Sesi yang disimpan akan muncul di sini.', 'Saved sessions will appear here.')}</p>`}</div>
 <div class="dayBlock dayLinks"><h2>${tr('Akses cepat', 'Shortcuts')}</h2>
 ${row('@dCalendar', 'CalendarDays', tr('Kalender tugas', 'Task calendar'), 'tasks', icon('ChevronRight', 16), 'todayCalendar')}
 ${row('go', 'NotebookPen', tr('Catatan', 'Notes'), 'notes', icon('ChevronRight', 16))}
 ${row('go', 'Activity', tr('Kebiasaan', 'Habits'), 'habits', icon('ChevronRight', 16))}
 ${row('@dModules', 'LayoutGrid', tr('Jelajahi modul', 'Explore modules'), '', icon('ChevronRight', 16))}
 </div></div></div></div></div>`
}
function taskTimeStrip(t) {
  const recent = work()
    .entries.filter((e) => e.taskId === t.id)
    .sort((a, b) => b.start - a.start)
  return `<section class="taskStrip"><div class="dayHeading"><b>${tr('Waktu tercatat', 'Time tracked')}</b><strong data-seconds-for="${h(t.id)}">${timeText(secondsForTask(work(), t.id))}</strong></div>${recent
    .slice(0, 3)
    .map((e) =>
      row(
        'xManual',
        'Clock',
        day(e.start) + ' · ' + time(e.start),
        e.id,
        '<small>' + timeText(e.seconds) + '</small>'
      )
    )
    .join(
      ''
    )}${recent.length ? btn('@dForTask', '', tr('Lihat semua sesi', 'View task sessions'), t.id, 'textbtn') : ''}</section>`
}
function trackButton(t) {
  if (t.deleted || t.status === 'done') return ''
  const tm = work().timer,
    active = tm?.taskId === t.id && ['stop', 'focus'].includes(tm.mode)
  return active
    ? ib('@dStop', 'Square', tr('Hentikan waktu', 'Stop tracking'), tm.id, 16, 'iconbtn liveTime')
    : ib('@dTrack', 'Play', tr('Catat waktu', 'Track time'), t.id, 17)
}
function taskBuckets(tasks, filter) {
  if (['trash', 'done'].includes(filter)) return tasks.map(taskCard).join('')
  const labels = {
    overdue: tr('Terlambat', 'Overdue'),
    today: tr('Hari ini', 'Today'),
    tomorrow: tr('Besok', 'Tomorrow'),
    later: tr('Mendatang', 'Later'),
    nodate: tr('Tanpa tanggal', 'No date'),
    done: tr('Selesai', 'Completed')
  }
  return dayBuckets(tasks)
    .filter(([k]) => k !== 'done' || prefs().showCompleted)
    .map(
      ([k, xs]) =>
        `<section class="bucket ${k}"><h3>${labels[k]} <small>${xs.length}</small></h3>${xs.map(taskCard).join('')}</section>`
    )
    .join('')
}
function timeGroupList(entries, w) {
  const live = withRunning(w)[0]
  const items = live?.active && fitsTime(live) ? [live, ...entries] : entries
  const groups = smartTimeGroups(items)
  return (
    groups
      .map(
        (
          g
        ) => `<details class="timeGroup"><summary>${h(g.title)} · ${g.entries.length} <span>${timeText(g.totalSeconds)}</span>
 <small>${h([g.active ? tr('Berjalan', 'Running') : '', g.project, g.client, g.tags.map((x) => '#' + x).join(' '), g.currency + ' ' + g.totalEarnings.toLocaleString('id-ID', { maximumFractionDigits: 2 })].filter(Boolean).join(' · '))}</small></summary>
 ${g.entries.map((x) => (x.active ? row('@dRename', 'Clock', x.title, x.id, '<b class="xclock">' + ticking(x) + '</b>') : entryRow(x))).join('')}</details>`
      )
      .join('') || empty('Timer', tr('Tidak ada sesi yang cocok.', 'No sessions match.'))
  )
}
function entryRow(e) {
  const task = one(work().tasks, e.taskId)
  return `<div class="xtask"><input type=checkbox name=pickTime value="${h(e.id)}" aria-label="${tr('Pilih', 'Select')} ${h(e.title)}"><button class="xinfo" data-a="xManual" data-v="${h(e.id)}">${h(e.title)}<small>${e.tags.map((s) => toneTag(badge(work(), 'tags', s)) + h(s)).join(' ')} ${day(e.start)} · ${time(e.start)}${e.project ? ' · ' + h(e.project) : ''}</small></button>${task && !task.deleted ? ib('xOpen', 'ListTodo', tr('Buka tugas', 'Open task'), task.id) : ''}${timeText(e.seconds)}${ib('xReplay', 'Play', tr('Ulangi', 'Repeat'), e.id)}${ib('xRemove', 'Trash2', tr('Hapus', 'Delete'), 'entries:' + e.id)}</div>`
}
function fitsTime(e) {
  const d = Tick.toISODate(new Date(e.start))
  return (
    timeMatches(e) &&
    (!xp.from || d >= xp.from) &&
    (!xp.to || d <= xp.to) &&
    (!xp.project || xp.project === e.projectId) &&
    (!xp.ref || e.taskId === xp.ref) &&
    (!xp.timeQuery ||
      [e.title, e.project, e.client, ...e.tags]
        .join(' ')
        .toLowerCase()
        .includes(xp.timeQuery.trim().toLowerCase()))
  )
}
function feedback(result) {
  if (!result.undo) return
  const target = one(work().tasks, result.id)
  const notes = [
    result.undo === 'complete'
      ? tr('Tugas selesai', 'Task completed')
      : result.undo === 'trash'
        ? tr('Tugas dipindahkan ke sampah', 'Task moved to trash')
        : tr('Tugas dipulihkan', 'Task restored')
  ]
  if (result.generated) notes.push(tr('jadwal berikutnya dibuat', 'next occurrence created'))
  if (result.stopped) {
    notes.push(tr('waktu dihentikan', 'timer stopped'))
    ambientAudio.stop()
  }
  hint(notes.join(' · '))
  const box = $('#notice')
  box.insertAdjacentHTML('beforeend', btn('@dUndo', 'Undo', tr('Urungkan', 'Undo'), target.id, 'undoTime'))
  box.querySelector('button').dataset.rev = String(work().rev)
  clearTimeout(hint.timer)
  hint.timer = setTimeout(() => (box.hidden = true), 9000)
}
function timeFilterReset() {
  xp.from = xp.to = xp.project = xp.who = xp.tag = xp.pay = xp.ref = xp.timeQuery = ''
}

const moduleCatalogue = [
  [
    'tasks',
    'ListTodo',
    'Tugas',
    'Tasks',
    'TickTick',
    'Daftar, kalender, kuadran dan kebiasaan',
    'Lists, calendar, quadrants and habits',
    'tasks'
  ],
  [
    'time',
    'Timer',
    'Waktu',
    'Time',
    'Valot',
    'Stopwatch, fokus, klien dan laporan',
    'Tracking, focus, clients and reports',
    'time'
  ],
  [
    'docs',
    'FileText',
    'Dokumen',
    'Documents',
    'WPS Office Web',
    'Teks, lembar kerja dan presentasi',
    'Text, spreadsheets and slides',
    'docs'
  ],
  [
    'notes',
    'NotebookPen',
    'Catatan',
    'Notes',
    'Iotas',
    'Markdown, rumus dan daftar periksa',
    'Markdown, math and checklists',
    'notes'
  ],
  [
    'wiki',
    'Globe',
    'Wikipedia',
    'Wikipedia',
    'Wike',
    'Artikel tersimpan dan pencarian daring',
    'Saved articles and online search',
    'reader'
  ],
  [
    'reader',
    'BookOpen',
    'Pembaca',
    'Reader',
    'Papers',
    'Buka PDF atau CBZ dari perangkat',
    'Open a PDF or CBZ from this device',
    'media',
    '.pdf,.cbz'
  ],
  [
    'photos',
    'Image',
    'Foto',
    'Photos',
    'Loupe',
    'Buka dan sunting gambar',
    'Open and edit an image',
    'media',
    'image/*'
  ],
  [
    'video',
    'Video',
    'Video',
    'Video',
    'Showtime',
    'Putar video dan muat subtitel',
    'Play video and load subtitles',
    'media',
    'video/*'
  ],
  [
    'weather',
    'CloudSun',
    'Cuaca',
    'Weather',
    'Weather',
    'Prakiraan tersimpan dan pencarian kota',
    'Saved forecasts and city search',
    'weather'
  ]
]
function dayCatalogue(focus = '') {
  const cards = moduleCatalogue.map(
    ([id, ic, ind, en, src, desc, info]) =>
      `<details class="moduleItem" id="mod-${id}" ${id === focus ? 'open' : ''}><summary>${icon(ic)} ${tr(ind, en)} <small>${['wiki', 'weather'].includes(id) ? tr('Lokal dan daring', 'Local and online') : tr('Lokal', 'Local')}</small></summary><p>${tr(desc, info)} · ${h(src)}</p>${btn('@dModule', 'ArrowUpRight', tr('Buka', 'Open'), id, 'outline')}</details>`
  )
  dialog(tr('Jelajahi modul', 'Explore modules'), cards.join(''))
  if (moduleCatalogue.some((m) => m[0] === focus)) $('#mod-' + focus)?.scrollIntoView({ block: 'center' })
}
function extraMatches(q) {
  const needle = q.trim().toLowerCase(),
    match = (s) => s.toLowerCase().includes(needle)
  const actions = [
    ['go', 'Sun', tr('Hari ini', 'Today'), 'today'],
    ['go', 'ListTodo', tr('Tugas', 'Tasks'), 'tasks'],
    ['go', 'Timer', tr('Waktu', 'Time'), 'time'],
    ['@dModules', 'LayoutGrid', tr('Jelajahi modul', 'Explore modules')],
    ['@dPreferences', 'Settings', tr('Pengaturan agenda', 'Planner settings')],
    ['xEdit', 'Plus', tr('Tugas baru', 'New task')],
    ['xStart', 'Play', tr('Mulai sesi', 'Start session')],
    ['@dTheme', 'Moon', tr('Ganti tema', 'Toggle theme')],
    ['@dLanguage', 'Globe', tr('Ganti bahasa agenda', 'Switch planner language')]
  ]
  const found = actions.filter((x) => match(x[2])).map((x) => row(...x))
  if (!needle) return found
  const seen = new Set()
  for (const e of work().entries) {
    const key = e.title.trim().toLowerCase()
    if (seen.size >= 10) break
    if (!match(key) || seen.has(key)) continue
    seen.add(key)
    found.push(row('@dSearchTime', 'Clock', e.title, e.title, '<small>' + tr('Waktu', 'Time') + '</small>'))
  }
  for (const [k, ic, i, en, src] of moduleCatalogue)
    if (match([i, en, src].join(' ')))
      found.push(row('@dModule', ic, tr(i, en), k, '<small>' + h(src) + '</small>'))
  return found
}
let installEvent
window.addEventListener('beforeinstallprompt', (ev) => {
  ev.preventDefault()
  installEvent = ev
  void inspectApp()
})
window.addEventListener('appinstalled', (ev) => {
  if (!ev.isTrusted || !isPwaPage()) return
  void rememberInstall()
  installedHere = true
  installEvent = null
  void inspectApp()
  hint(tr('MRDN terpasang.', 'MRDN installed.'))
})
function plannerPreferences() {
  const p = prefs()
  dialog(
    tr('Pengaturan agenda', 'Planner settings'),
    select(
      tr('Bahasa agenda', 'Planner language'),
      'locale',
      [
        ['id', 'Bahasa Indonesia'],
        ['en', 'English']
      ],
      p.locale
    ) +
      select(
        tr('Tema', 'Theme'),
        'theme',
        [
          ['', '— ' + tr('Pertahankan', 'Keep current') + ' —'],
          ['iris', tr('Terang', 'Light')],
          ['dark', tr('Gelap', 'Dark')],
          ['schedule', tr('Otomatis sesuai jam', 'By time')],
          ['system', tr('Ikuti perangkat', 'System')]
        ],
        ''
      ) +
      tick(
        'stopOnDone',
        tr('Hentikan waktu saat tugas selesai', 'Stop tracking when a task is completed'),
        p.stopOnDone
      ) +
      tick(
        'showCompleted',
        tr('Tampilkan tugas selesai dalam daftar', 'Show completed tasks in lists'),
        p.showCompleted
      ) +
      '<h3>' +
      tr('Tugas dan waktu', 'Tasks and time') +
      '</h3>' +
      line(
        btn('@dBackup', 'Download', tr('Cadangan Satu', 'Satu backup'), '', 'outline'),
        btn('xImport', 'Upload', tr('Impor JSON', 'Import JSON'), '', 'outline')
      ) +
      line(
        btn('@dClear', 'Trash2', tr('Atur ulang tugas dan waktu', 'Reset tasks and time'), '', 'textbtn'),
        btn('@dSample', 'Clock', tr('Tambah contoh sesi 15 menit', 'Add a 15-minute sample'), '', 'textbtn'),
        btn('@dInstall', 'Smartphone', tr('Pasang aplikasi', 'Install app'), '', 'textbtn')
      ),
    async (b) => {
      await wact(
        'settings',
        { locale: b.locale, stopOnDone: !!b.stopOnDone, showCompleted: !!b.showCompleted },
        '',
        false
      )
      if (b.theme) await act({ op: 'profile', theme: b.theme }, false)
      close()
      render()
    },
    tr('Simpan', 'Save')
  )
}
function loadPlannerBackup(b) {
  const satu = b.app === 'satu'
  if (satu) need(isSatuBackup(b), 'Struktur cadangan Satu tidak lengkap.')
  const valot =
    !satu &&
    Array.isArray(b.entries) &&
    (b.version === '0.9.4' || (!b.sphere && b.settings && Array.isArray(b.clients)))
  const label = satu ? 'Satu' : valot ? 'Valot' : 'JSON'
  const summary = satu
    ? b.tasks.tasks.length +
      ' ' +
      tr('tugas', 'tasks') +
      ' · ' +
      b.time.entries.length +
      ' ' +
      tr('sesi', 'sessions')
    : label
  const message = tr(
    'ID yang sudah ada akan dilewati. Pengaturan dalam berkas dapat diterapkan.',
    'Existing IDs are skipped. File preferences may be applied.'
  )
  const replace =
    satu || valot
      ? btn(
          '@dReplace',
          'RotateCcw',
          satu
            ? tr('Ganti tugas dan waktu', 'Replace tasks and time')
            : tr('Ganti data waktu', 'Replace time data'),
          '',
          'outline'
        )
      : ''
  dialog(
    tr('Impor ', 'Import ') + label,
    '<b>' + h(summary) + '</b><p>' + message + '</p>' + replace,
    () => commit('merge', b),
    tr('Gabungkan', 'Merge')
  )
  const choice = $('#modal [data-a="@dReplace"]')
  if (choice)
    choice.onclick = (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      confirmOp(
        tr('Ganti data lama?', 'Replace existing data?'),
        tr(
          'Penggantian menghapus ' +
            (satu ? 'tugas dan ' : '') +
            'catatan waktu, proyek, klien dan tag terkait dalam profil ini. Simpan cadangan sebelum melanjutkan. Catatan pribadi dan obrolan tetap ada.',
          'This replaces ' +
            (satu ? 'tasks and ' : '') +
            'time records, projects, clients and associated tags. Back up first. Personal notes and conversations are preserved.'
        ),
        async () => {
          await commit('replacePlanner', b)
          xStorage('timeDraft', [])
          timeFilterReset()
          render()
        },
        tr('Ganti data', 'Replace data')
      )
    }
}
async function dailyAction(a, v, el) {
  const w = work()
  switch (a) {
    case 'Track': {
      const start = async () => {
        await commit('trackTask', { replace: w.timer?.id }, v)
        hint(tr('Waktu mulai dicatat.', 'Tracking started.'))
      }
      if (w.timer && w.timer.taskId !== v)
        return confirmOp(
          tr('Ganti sesi?', 'Switch sessions?'),
          tr('Simpan waktu sesi aktif lalu mulai tugas ini.', 'Save the active session and start this task.'),
          start,
          tr('Simpan dan mulai', 'Save and start')
        )
      return start()
    }
    case 'Stop':
      ambientAudio.stop()
      return commit('end', { timerId: v, allowZero: true })
    case 'Rename':
      return dialog(
        tr('Nama sesi', 'Session name'),
        input(tr('Aktivitas', 'Activity'), 'title', w.timer.title, 'required maxlength=140'),
        () => commit('renameTimer', { title: $('#form [name=title]').value }, v)
      )
    case 'Undo':
      await commit('undoTask', { rev: Number(el.dataset.rev) }, v)
      return hint(tr('Perubahan diurungkan.', 'Change undone.'))
    case 'Preferences':
      return plannerPreferences()
    case 'Backup':
      return downloadBlob(
        JSON.stringify(satuBackup(w, view.me.theme), null, 2),
        'MRDN-Satu.json',
        'application/json'
      )
    case 'Sample': {
      const title = '[Demo] Perencanaan mingguan'
      if (!w.entries.some((e) => e.title === title)) {
        const now = Date.now()
        await commit('entry', {
          title,
          start: new Date(now - 900000).toISOString(),
          end: new Date(now).toISOString(),
          billable: false
        })
      } else close()
      timeFilterReset()
      xp.timeQuery = title
      return goWork('time')
    }
    case 'Clear':
      return confirmOp(
        tr('Atur ulang tugas dan waktu?', 'Reset tasks and time?'),
        tr(
          'Semua tugas, daftar, tag, proyek, klien dan sesi profil ini akan dihapus. Simpan cadangan dahulu. Catatan dan obrolan tetap ada.',
          'All tasks, lists, tags, projects, clients and sessions in this profile will be removed. Back up first. Notes and chats will be kept.'
        ),
        async () => {
          await commit('clearPlanner')
          xp = {}
          xStorage('timeDraft', [])
          render()
        },
        tr('Atur ulang', 'Reset')
      )
    case 'Detach': {
      const [kind, key] = splitKey(v)
      const fallback =
        kind === 'lists'
          ? 'Umum'
          : kind === 'projects'
            ? w.projects.find((p) => p.id !== key && !p.archived)?.name
            : kind === 'clients'
              ? w.clients.find((x) => x !== key)
              : ''
      const target = kind === 'projects' ? one(w.projects, key)?.name : key
      return confirmOp(
        tr('Hapus ', 'Delete ') + target + '?',
        (fallback
          ? tr('Rujukan dipindahkan ke ', 'References will move to ') + fallback + '. '
          : tr('Rujukan terkait dilepas. ', 'Linked references will be removed. ')) +
          tr('Durasi dan nilai tercatat dipertahankan.', 'Recorded hours and amounts remain.'),
        async () => {
          await commit('detach', { kind, key })
          timeFilterReset()
          xp.group = ''
          xStorage('timeDraft', [])
          render()
        },
        tr('Hapus', 'Delete')
      )
    }
    case 'Modules':
      return dayCatalogue(v)
    case 'Module': {
      const item = need(moduleCatalogue.find((x) => x[0] === v))
      if (item[8]) {
        close()
        return receiveFiles(item[8], (files) => openMedia(files), true)
      }
      return goWork(item[7])
    }
    case 'Theme':
      await act({ op: 'profile', theme: document.body.dataset.theme === 'dark' ? 'iris' : 'dark' }, false)
      close()
      return render()
    case 'Language':
      return commit('settings', { locale: tr('en', 'id') })
    case 'Day':
    case 'ForTask':
    case 'SearchTime':
    case 'Reset':
      timeFilterReset()
      if (a === 'Day') xp.from = xp.to = v
      if (a === 'ForTask') xp.ref = v
      if (a === 'SearchTime') xp.timeQuery = v
      return goWork('time')
    case 'Calendar':
      xp.mode = 'month'
      xp.filter = xp.group = ''
      return goWork('tasks')
    case 'ToggleGroup':
      xp.smart = !xp.smart
      return render()
    case 'PipTest':
      return mediaAction('Film', '0', true)
    case 'Install':
      return runInstall()
    case 'Health':
      return statusDialog()
    case 'Review':
      return inspectApp()
  }
}

function plannerTitle(k) {
  return tr(
    toolData[k][1],
    {
      tasks: 'Tasks',
      habits: 'Habits',
      projects: 'Projects',
      time: 'Time',
      notes: 'Notes',
      media: 'Local files',
      reader: 'Reading',
      weather: 'Weather',
      books: 'Playbooks',
      docs: 'Documents'
    }[k] || toolData[k][1]
  )
}
const dayRoutes = {
  '/': 'today',
  '/pesan': 'room',
  '/tugas': 'tasks',
  '/waktu': 'time',
  '/ruang': 'tools',
  '/modul': 'tools',
  '/pengaturan': 'today',
  '/kebiasaan': 'habits',
  '/proyek': 'projects',
  '/catatan': 'notes',
  '/dokumen': 'docs',
  '/bacaan': 'reader',
  '/berkas': 'media'
}
async function openDayRoute(initial = false) {
  const [p, query] = (window.location.hash.slice(1) || '/').split('?')
  if (!Object.hasOwn(dayRoutes, p) || !view) return
  const page = dayRoutes[p],
    params = new URLSearchParams(query || '')
  if (page === 'tasks') {
    const filter = params.get('f')
    xp.filter =
      filter === 'completed'
        ? 'done'
        : ['today', 'tomorrow', 'week', 'trash', 'inbox', 'open'].includes(filter)
          ? filter
          : ''
    xp.group = ''
  }
  if (page === 'time') {
    timeFilterReset()
    xp.timeQuery = params.get('q') || ''
  }
  if (initial) {
    state.page = page
    render(true)
  } else await navigate({ page })
  if (p === '/modul') dayCatalogue(params.get('m') || '')
  else if (p === '/pengaturan') plannerPreferences()
  else if (page === 'tasks' && params.has('new')) taskForm()
  else if (page === 'tasks' && one(work().tasks, params.get('task')))
    await plannerAction('xOpen', params.get('task'))
  else if (page === 'time' && params.has('focus') && !work().timer) draftTime()
}
window.addEventListener('hashchange', () => busy(() => openDayRoute()))
function syncDayRoute() {
  if (!window.location?.hash.startsWith('#/')) return
  const key = Object.keys(dayRoutes).find((x) => dayRoutes[x] === state.page)
  window.history.replaceState(
    null,
    '',
    window.location.pathname + window.location.search + (key ? '#' + key : '')
  )
}
