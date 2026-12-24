const timeFlags = {
  stopOnDone: 'Hentikan waktu saat tugas selesai',
  sunday: 'Awali minggu pada hari Minggu',
  rememberTitle: 'Ingat aktivitas dan draf',
  suggest: 'Sarankan judul dari riwayat',
  tagInput: 'Tampilkan input tag',
  compactTimer: 'Penghitung ringkas',
  notify: 'Nada akhir sesi',
  showCSV: 'Tawarkan CSV',
  showJSON: 'Tawarkan JSON Valot',
  showICS: 'Tawarkan kalender ICS'
}
const phaseNames = [
  ['daily', 'Harian'],
  ['weekdays', 'Hari kerja'],
  ['weekly_3', '3 kali seminggu'],
  ['weekly_5', '5 kali seminggu']
]
const dye = (p = {}) =>
  input('Warna', 'color', cssColor(p.color), '', 'color') +
  input('Ikon atau emoji', 'icon', p.icon, 'maxlength=30')
const rateFields = (p = {}) =>
  line(
    input('Tarif per jam', 'rate', p.rate || 0, 'min=0 step=any', 'number'),
    input('Mata uang', 'currency', p.currency || prefs().currency, 'required pattern="[A-Z]{3}" maxlength=3')
  ) + tick('billable', 'Dapat ditagih', p.billable !== false)
const toneTag = (p) =>
  `<span style="border-left:4px solid ${cssColor(p?.color)};padding:2px 6px;${p?.iconColorMode === 'light' ? 'background:#262634;color:white' : p?.iconColorMode === 'dark' ? 'background:white;color:#222' : ''}">${h(p?.icon || '')}</span>`
function projectForm(p = {}, id) {
  const w = work()
  dialog(
    'Proyek',
    input('Nama', 'name', p.name, 'required') +
      line(
        ...[
          dye(p),
          select(
            'Kontras ikon',
            'iconColorMode',
            [
              ['auto', 'Otomatis'],
              ['light', 'Terang'],
              ['dark', 'Gelap']
            ],
            p.iconColorMode
          )
        ]
      ) +
      input('Klien', 'client', p.client, 'list=clients') +
      '<datalist id=clients>' +
      w.clients.map((s) => '<option>' + h(s) + '</option>').join('') +
      '</datalist>' +
      rateFields(p) +
      tick('archived', 'Arsipkan', p.archived) +
      (id ? btn('@dDetach', 'Trash2', tr('Hapus proyek', 'Delete project'), 'projects:' + id, 'textbtn') : ''),
    (b) => commit('project', { ...b, billable: !!b.billable }, id)
  )
  const f = $('#form').elements
  f.client.onchange = () => {
    const c = badge(w, 'clients', f.client.value)
    if (c.currency) {
      f.rate.value = c.rate
      f.currency.value = c.currency
      f.billable.checked = c.billable !== false
    }
  }
}
function weekEdge(date, end = false) {
  return Clock[end ? 'getEndOfWeek' : 'getStartOfWeek'](date, prefs().sunday ? 'sunday' : 'monday')
}
function timeExtra(w, entries) {
  const times = w.entries.filter((x) => x.mode === 'focus' && x.limit === x.seconds),
    o = prefs()
  return (
    line(
      ...[
        ['day', 'Hari ini'],
        ['week', 'Pekan ini'],
        ['month', 'Bulan ini'],
        ['', 'Semua']
      ].map(([k, label]) => btn('@pDate', '', label, k)),
      grow,
      ib('@pSettings', 'Settings', 'Preferensi waktu')
    ) +
    line(
      xOptions(
        'who',
        [['', 'Semua klien'], ...words([...new Set(w.entries.map((e) => e.client).filter(Boolean))])],
        xp.who,
        'Klien'
      ),
      xOptions(
        'tag',
        [['', 'Semua tag'], ...words([...new Set(w.entries.flatMap((e) => e.tags))])],
        xp.tag,
        'Tag'
      ),
      xOptions(
        'pay',
        [
          ['', 'Seluruh tarif'],
          ['yes', 'Ditagih'],
          ['no', 'Tanpa tagihan']
        ],
        xp.pay,
        'Tagihan'
      ),
      grow,
      btn('@pAll', 'Check', 'Pilih semua'),
      btn('@pBulk', 'Pencil', 'Ubah pilihan')
    ) +
    '<details><summary>' +
    times.length +
    ' sesi fokus selesai · ' +
    (w.breaks?.length || 0) +
    ' istirahat</summary>' +
    times
      .slice(0, 50)
      .map((x) => line(h(x.title), grow, h(day(x.end)), timeText(x.seconds)))
      .join('') +
    (w.breaks || [])
      .map((x) => line(h(day(x.end)), x.mode === 'long' ? 'Panjang' : 'Singkat', Clock.formatDuration(x.seconds)))
      .join('') +
    '</details>'
  )
}
function timeMatches(e) {
  return (
    (!xp.who || e.client === xp.who) &&
    (!xp.tag || e.tags.includes(xp.tag)) &&
    (!xp.pay || (xp.pay === 'yes') === (e.billable ?? !!e.rate))
  )
}
function draftTime(t = {}, e = {}, manual = false, id = '') {
  const w = work(),
    o = prefs(),
    saved = xStorage('timeDraft'),
    d = !manual && !t.id && !e.id && o.rememberTitle ? (saved.title ? saved : w.draft || {}) : {},
    end = e.end || Date.now(),
    start = e.start || end - 3600000
  const count = w.entries.filter((x) => x.mode === 'focus' && x.seconds === x.limit).length
  const projects = [
    ['', 'Tanpa proyek'],
    ...w.projects.filter((p) => !p.archived || p.id === e.projectId).map((p) => [p.id, p.name])
  ]
  const fields =
    input('Aktivitas', 'title', t.title || e.title || d.title || 'Sesi mandiri', 'required list=ideas') +
    '<datalist id=ideas>' +
    (o.suggest
      ? [...new Set(w.entries.map((x) => x.title))].map((s) => '<option>' + h(s) + '</option>').join('')
      : '') +
    '</datalist>' +
    line(
      select('Proyek', 'projectId', projects, e.projectId || d.projectId),
      select(
        'Klien',
        'client',
        [['', 'Ikuti proyek'], ...words([...new Set([...w.clients, e.client].filter(Boolean))])],
        e.client || d.client
      )
    ) +
    (o.tagInput
      ? input('Tag', 'tags', (t.tags || e.tags || []).join(' ') || d.tags, 'list=taglist') +
        '<datalist id=taglist>' +
        w.tags.map((s) => '<option>' + h(s) + '</option>').join('') +
        '</datalist>'
      : '') +
    tick('billable', 'Dapat ditagih', e.billable !== false) +
    (manual
      ? input('Mulai', 'start', localDate(start), 'required step="1"', 'datetime-local') +
        input('Akhir', 'end', localDate(end), 'required step="1"', 'datetime-local')
      : select(
          'Mode',
          'mode',
          [
            ['focus', 'Fokus · ' + w.focus + ' menit'],
            ['stop', 'Stopwatch'],
            ['rest', 'Istirahat · ' + w.rest + ' menit'],
            ['long', 'Istirahat panjang · ' + o.longRest + ' menit']
          ],
          d.mode
        ) +
        (count && count % o.cycle === 0 ? '<small>Satu siklus selesai. Saatnya istirahat panjang.</small>' : ''))
  dialog(
    manual ? 'Entri waktu' : 'Catat waktu',
    fields,
    (b) => {
      if (!manual) enableBell()
      return commit(
        manual ? 'entry' : 'timer',
        { ...b, tags: b.tags ?? e.tags ?? t.tags, billable: !!b.billable, taskId: t.id || e.taskId },
        id,
        'time'
      )
    },
    manual ? 'Simpan' : 'Mulai'
  )
  const form = $('#form'),
    f = form.elements
  f.projectId.onchange = () => {
    f.client.value = ''
    f.billable.checked = one(w.projects, f.projectId.value)?.billable !== false
  }
  f.client.onchange = () => {
    f.billable.checked = badge(w, 'clients', f.client.value).billable !== false
  }
  if (!manual && o.rememberTitle)
    form.oninput = () => xStorage('timeDraft', Object.fromEntries(new FormData(form)))
}
let bell,
  heard = ''
function enableBell() {
  try {
    if (prefs().notify && window.AudioContext) {
      bell ??= new AudioContext()
      bell.resume().catch(() => {})
    }
  } catch {}
}
setInterval(() => {
  const t = view?.me?.work?.timer
  if (!t || t.mode === 'stop' || t.paused || elapsed(t) < t.limit || heard === t.id) return
  heard = t.id
  ambientAudio.stop()
  hint('Sesi selesai · ' + t.title)
  busy(async () => {
    try {
      const owner = ID
      await wact('end', { timerId: t.id, auto: true }, '', false)
      if (ID === owner && state.page !== 'editor' && !$('#modal').open) render()
    } catch (e) {
      heard = ''
      await refresh()
      throw e
    }
  })
  if (prefs().notify && bell) {
    const osc = bell.createOscillator(),
      g = bell.createGain()
    osc.connect(g).connect(bell.destination)
    g.gain.value = 0.13
    g.gain.exponentialRampToValueAtTime(0.001, bell.currentTime + 0.9)
    osc.frequency.value = 720
    osc.start()
    osc.stop(bell.currentTime + 1)
  }
}, 800)
function productAction(a, v) {
  const w = work(),
    o = prefs()
  if (a === 'Settings')
    return dialog(
      'Preferensi waktu',
      checks(timeFlags, o) +
        input('Mata uang standar', 'currency', o.currency, 'pattern="[A-Z]{3}"') +
        tick('custom', 'Warna aksen khusus', !!o.accent) +
        input('Warna', 'accent', cssColor(o.accent), '', 'color') +
        line(btn('xBackup', 'Download', 'Cadangkan'), btn('@pReset', 'Trash2', 'Atur ulang waktu')),
      (b) => {
        if (!b.rememberTitle) xStorage('timeDraft', [])
        return commit('settings', {
          ...checkedFlags(timeFlags, b),
          currency: b.currency,
          accent: b.custom ? b.accent : ''
        })
      }
    )
  if (a === 'Reset')
    return confirmOp(
      'Hapus data waktu?',
      'Timer, sesi, klien, proyek serta tag yang tidak dipakai tugas akan dihapus. Tugas dan catatan tetap ada.',
      () => {
        xStorage('timeDraft', [])
        xp = {}
        ambientAudio.stop()
        return commit('resetTime')
      },
      'Hapus'
    )
  if (a === 'Trash')
    return confirmOp('Kosongkan sampah tugas?', 'Semua tugas di sampah akan dihapus permanen.', () =>
      commit('clearTrash')
    )
  if (a === 'Quad') return taskForm(v.startsWith('q') ? { quadrant: v } : { status: v })
  if (a === 'Hour') return taskForm({ dueDate: v.slice(0, 10), dueTime: v.slice(11) })
  if (a === 'Date') {
    const d = new Date()
    xp.from = v
      ? Tick.toISODate(
          v === 'month' ? new Date(d.getFullYear(), d.getMonth(), 1) : v === 'week' ? weekEdge(d) : d
        )
      : ''
    xp.to = v
      ? Tick.toISODate(
          v === 'month' ? new Date(d.getFullYear(), d.getMonth() + 1, 0) : v === 'week' ? weekEdge(d, true) : d
        )
      : ''
    if (!v) timeFilterReset()
    return render()
  }
  const all = $$('input[name=pickTime]')
  if (a === 'All') {
    const choose = all.some((el) => !el.checked)
    all.forEach((el) => (el.checked = choose))
    return
  }
  if (a === 'Bulk') {
    const ids = all.filter((el) => el.checked).map((el) => el.value)
    need(ids.length, 'Centang entri lebih dahulu.')
    return dialog(
      'Ubah ' + ids.length + ' entri',
      select('Proyek', 'projectId', [
        ['*', 'Pertahankan'],
        ['', 'Lepas proyek'],
        ...w.projects.filter((p) => !p.archived).map((p) => [p.id, p.name])
      ]) +
        input('Tag · * untuk mempertahankan', 'tags', '*') +
        select('Tagihan', 'billable', [
          ['*', 'Pertahankan'],
          ['yes', 'Ya'],
          ['no', 'Tidak']
        ]) +
        tick('remove', 'Hapus pilihan secara permanen'),
      (b) =>
        b.remove
          ? confirmOp('Hapus ' + ids.length + ' entri?', 'Perubahan tidak dapat dibatalkan.', () =>
              commit('bulk', { ids, remove: true })
            )
          : commit('bulk', { ...b, ids })
    )
  }
}
function hoursBoard(days, tasks) {
  return (
    '<details><summary>Jadwal per jam</summary><div class="hoursBoard">' +
    Array.from({ length: 24 }, (_, i) => {
      const hr = String(i).padStart(2, '0')
      return (
        '<b>' +
        hr +
        ':00</b>' +
        days
          .map(
            ({ iso }) =>
              `<div data-date="${iso}" data-hour="${hr}:00">${btn('@pHour', '', iso.slice(-2) + ' · ' + hr, iso + 'T' + hr + ':00', 'bare')}${tasks
                .filter((t) => t.dueDate === iso && t.dueTime?.startsWith(hr))
                .map(taskCard)
                .join('')}</div>`
          )
          .join('')
      )
    }).join('') +
    '</div></details>'
  )
}
function valotRows(es) {
  return [
    [
      'Task Name',
      'Project',
      'Client',
      'Start Date',
      'Start Time',
      'End Date',
      'End Time',
      'Duration (HH:MM:SS)',
      'Duration (Seconds)',
      'Billable',
      'Rate',
      'Currency',
      'Earnings'
    ],
    ...es.map((e) => [
      e.title,
      e.project,
      e.client,
      localDate(e.start).slice(0, 10),
      localDate(e.start).slice(11),
      localDate(e.end).slice(0, 10),
      localDate(e.end).slice(11),
      Clock.formatDuration(e.seconds),
      e.seconds,
      (e.billable ?? !!e.rate) ? 'Yes' : 'No',
      e.rate,
      e.currency,
      (e.rate * e.seconds) / 3600
    ])
  ]
}
