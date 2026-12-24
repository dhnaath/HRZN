// A module points to real pages and actions. Layout is private to this device and profile.
const deskModules = {
  room: [
    'Pesan',
    'MessageCircleMore',
    'blue',
    'Komunikasi',
    'Chat dan kanal',
    [
      ['dm', 'SquarePen', 'Pesan baru'],
      ['go', 'Inbox', 'Kotak masuk', 'inbox'],
      ['go', 'MessagesSquare', 'Utas', 'threads'],
      ['go', 'Bookmark', 'Tersimpan', 'saved']
    ]
  ],
  tasks: [
    'Tugas',
    'ListChecks',
    'purple',
    'Produktivitas',
    'Daftar dan papan',
    [
      ['xEdit', 'Plus', 'Tugas baru'],
      ['@lView', 'Columns2', 'Papan tugas', 'board'],
      ['@lView', 'CalendarDays', 'Kalender bulanan', 'month'],
      ['@lView', 'Grid2x2', 'Matriks prioritas', 'matrix']
    ]
  ],
  docs: [
    'Dokumen',
    'FileText',
    'azure',
    'Pustaka',
    'Teks, tabel dan slide',
    [
      ['createDoc', 'FileText', 'Dokumen baru', 'writer'],
      ['createDoc', 'Table', 'Lembar kerja baru', 'spreadsheet'],
      ['createDoc', 'Presentation', 'Presentasi baru', 'presentation'],
      ['jTemplates', 'Layers', 'Templat']
    ]
  ],
  notes: [
    'Catatan',
    'NotebookPen',
    'amber',
    'Pustaka',
    'Catatan dan ide',
    [
      ['jNew', 'SquarePen', 'Catatan baru'],
      ['@lCapture', 'Plus', 'Catat cepat', 'note'],
      ['go', 'BookOpen', 'Bacaan', 'reader']
    ]
  ],
  today: [
    'Hari ini',
    'CalendarDays',
    'rose',
    'Produktivitas',
    'Agenda harian',
    [
      ['@lCapture', 'Plus', 'Tambah tugas hari ini', 'today'],
      ['@lView', 'Calendar', 'Kalender mingguan', 'week'],
      ['@dPreferences', 'Settings', 'Pengaturan agenda']
    ]
  ],
  time: [
    'Waktu',
    'Timer',
    'orange',
    'Produktivitas',
    'Fokus dan laporan',
    [
      ['xStart', 'Timer', 'Mulai sesi'],
      ['xManual', 'Clock', 'Entri manual'],
      ['xIntervals', 'SlidersHorizontal', 'Durasi fokus']
    ]
  ],
  projects: [
    'Proyek',
    'FolderKanban',
    'teal',
    'Produktivitas',
    'Proyek dan klien',
    [
      ['xProject', 'FolderPlus', 'Proyek baru'],
      ['xDict', 'Users', 'Tambah klien', 'clients:'],
      ['xDict', 'Tag', 'Tambah tag', 'tags:']
    ]
  ],
  habits: [
    'Kebiasaan',
    'Activity',
    'green',
    'Produktivitas',
    'Rutinitas harian',
    [
      ['xHabit', 'Plus', 'Kebiasaan baru'],
      ['go', 'CalendarDays', 'Agenda harian', 'today']
    ]
  ],
  books: [
    'Playbook',
    'ClipboardCheck',
    'indigo',
    'Komunikasi',
    'Alur kerja tim',
    [
      ['addBook', 'Plus', 'Mulai playbook'],
      ['go', 'MessageSquare', 'Percakapan', 'room']
    ]
  ],
  reader: [
    'Bacaan',
    'BookOpen',
    'pink',
    'Pustaka',
    'Artikel dan koleksi',
    [
      ['go', 'NotebookPen', 'Catatan saya', 'notes'],
      ['@dModule', 'Globe', 'Buka Wikipedia', 'wiki']
    ]
  ],
  media: [
    'Berkas',
    'Image',
    'cyan',
    'Pustaka',
    'Foto, PDF dan media',
    [
      ['zOpen', 'FolderOpen', 'Buka berkas'],
      ['@dModule', 'Image', 'Pilih foto', 'photos'],
      ['@dModule', 'Video', 'Pilih video', 'video']
    ]
  ],
  weather: [
    'Cuaca',
    'CloudSun',
    'sky',
    'Informasi',
    'Prakiraan tersimpan',
    [
      ['jWeather', 'Upload', 'Impor prakiraan'],
      ['@dModules', 'Info', 'Informasi cuaca', 'weather']
    ]
  ]
}
const deskKeys = Object.keys(deskModules)
const deskColors = {
  purple: ['Ungu', '#7053ee'],
  blue: ['Biru', '#1e71ec'],
  green: ['Emerald', '#10ad78'],
  rose: ['Mawar', '#e8456a'],
  amber: ['Amber', '#eca119'],
  teal: ['Teal', '#009b9f'],
  indigo: ['Indigo', '#4c53d7'],
  slate: ['Slate', '#54647d'],
  orange: ['Jingga', '#f36a34'],
  sky: ['Langit', '#259edc'],
  pink: ['Merah muda', '#d94a98'],
  cyan: ['Sian', '#119fb9'],
  azure: ['Biru laut', '#3e81f6']
}
const deskIcons = [
  ...new Set([
    ...deskKeys.map((k) => deskModules[k][1]),
    'Zap',
    'Star',
    'BookMarked',
    'Layers',
    'Folder',
    'Flag',
    'SquareCheck',
    'Globe'
  ])
]
const deskWidgets = { agenda: 'Agenda hari ini', focus: 'Sesi fokus', weather: 'Cuaca' }
const deskZones = {
  local: 'Perangkat',
  'Asia/Pontianak': 'Pontianak · WIB',
  'Asia/Jakarta': 'Jakarta · WIB',
  'Asia/Makassar': 'Makassar · WITA',
  'Asia/Jayapura': 'Jayapura · WIT',
  'Asia/Singapore': 'Singapura',
  UTC: 'UTC'
}
const deskDefault = () => ({
  mode: 'liquid',
  blur: 24,
  wall: 'aurora',
  view: 'cards',
  accent: '',
  zone: 'local',
  order: [...deskKeys],
  favorites: [],
  pins: ['today', 'room', 'tasks', 'docs', 'notes', 'time', 'media'],
  recent: [],
  widgets: Object.keys(deskWidgets),
  custom: {}
})
let desk = deskDefault(),
  deskUser = null,
  deskFilter = 'all',
  deskGroup = '',
  deskDrag = '',
  deskFlip = ''
const deskKey = () => 'meridian:layout:1:' + ID
const deskUnique = (list, items) => [
  ...new Set((Array.isArray(list) ? list : []).filter((k) => items.includes(k)))
]
function deskRead(raw) {
  const d = deskDefault()
  if (!raw || typeof raw !== 'object') return d
  for (const [prop, allowed] of Object.entries({
    mode: ['liquid', 'frosted', 'solid', 'off'],
    wall: ['aurora', 'lagoon', 'mist'],
    view: ['cards', 'icons'],
    accent: Object.keys(deskColors),
    zone: Object.keys(deskZones)
  }))
    if (allowed.includes(raw[prop])) d[prop] = raw[prop]
  if (Number.isInteger(raw.blur)) d.blur = Math.max(0, Math.min(40, raw.blur))
  for (const list of ['order', 'pins', 'favorites', 'recent'])
    if (Array.isArray(raw[list])) d[list] = deskUnique(raw[list], deskKeys)
  d.order = [...new Set([...d.order, ...deskKeys])]
  d.pins = d.pins.slice(0, 8)
  if (Array.isArray(raw.widgets)) d.widgets = deskUnique(raw.widgets, Object.keys(deskWidgets))
  for (const k of deskKeys) {
    const a = raw.custom?.[k]
    if (a && deskIcons.includes(a.icon) && Object.hasOwn(deskColors, a.color))
      d.custom[k] = { icon: a.icon, color: a.color }
  }
  return d
}
function saveDesk(silent = false) {
  const val = JSON.stringify(desk)
  stash.set(deskKey(), val)
  if (!silent && stash.get(deskKey()) !== val) {
    hint('Perubahan hanya berlaku selama sesi ini.')
    return false
  }
  return true
}
function prepareDesktop() {
  if (deskUser !== ID) {
    deskUser = ID
    try {
      desk = deskRead(JSON.parse(stash.get(deskKey()) || 'null'))
    } catch {
      desk = deskDefault()
    }
    deskFilter = 'all'
    deskGroup = ''
    deskFlip = ''
  }
  if (state.page !== 'tools') deskFlip = ''
  const key =
    state.page === 'editor' ? 'docs' : ['saved', 'inbox', 'threads'].includes(state.page) ? 'room' : state.page
  if (deskKeys.includes(key) && desk.recent[0] !== key) {
    desk.recent = [key, ...desk.recent.filter((k) => k !== key)]
    saveDesk(true)
  }
  const body = document.body
  body.dataset.glass = desk.mode
  body.dataset.wall = desk.wall
  body.style.setProperty('--deskBlur', desk.blur + 'px')
}
const desktopAccent = () => (deskUser === ID ? deskColors[desk.accent]?.[1] : '')
function deskDate(now = new Date()) {
  const zone = desk.zone === 'local' ? {} : { timeZone: desk.zone }
  const time = now
    .toLocaleTimeString('id-ID', { ...zone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' })
    .replace('.', ':')
  const date = now.toLocaleDateString('id-ID', {
    ...zone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const hour = parseInt(time, 10)
  return {
    date,
    time,
    hour,
    period: hour < 4 ? 'malam' : hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 18 ? 'sore' : 'malam'
  }
}
const scheduledTheme = (date = new Date()) => {
  const { hour } = deskDate(date)
  return hour >= 18 || hour < 6 ? 'dark' : 'iris'
}
const welcomeName = () => person(ID).name.trim().split(/\s+/)[0]
setInterval(() => {
  if (!view || deskUser !== ID) return
  if (view.me.theme === 'schedule' && document.body.dataset.theme !== scheduledTheme()) applyTheme()
  if (!$('#deskTime')) return
  const { date, time, period } = deskDate()
  $('#deskTime').textContent = date + ' · ' + time
  $('#welcome').textContent = 'Selamat ' + period + ', ' + welcomeName()
}, 15000)

function desktopBackdrop() {
  return `<div class="desktopArt" aria-hidden="true">
 <svg viewBox="0 0 1600 1000" preserveAspectRatio="none" width="100%" height="100%" focusable="false">
 <defs>
 <filter id="mrdnRefraction" x="-10%" y="-25%" width="120%" height="150%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".013 .034" numOctaves="1" seed="8" result="lens"/>
 <feDisplacementMap in="SourceGraphic" in2="lens" scale="18" xChannelSelector="R" yChannelSelector="G"/>
 </filter>
 <linearGradient id="skyline" x2=".95" y2=".55"><stop stop-color="#9abffa"/><stop offset=".28" stop-color="#c8dafc"/><stop offset=".66" stop-color="#dfdeff"/><stop offset="1" stop-color="#f1dbfa"/></linearGradient>
 <linearGradient id="blueIce" x2=".3" y2="1"><stop stop-color="#ecfaff"/><stop offset=".28" stop-color="#acccff"/><stop offset=".74" stop-color="#86a4fe"/><stop offset="1" stop-color="#7483ed"/></linearGradient>
 <linearGradient id="silk" x1="1" x2=".1" y2=".57"><stop stop-color="#f9ebff"/><stop offset=".2" stop-color="#beb6ff"/><stop offset=".56" stop-color="#858df6"/><stop offset="1" stop-color="#a3dafe"/></linearGradient>
 <linearGradient id="marine" x1="0" y1=".44" x2="1" y2=".8"><stop stop-color="#577ee4"/><stop offset=".23" stop-color="#80bbff"/><stop offset=".6" stop-color="#8e89f7"/><stop offset=".9" stop-color="#7271eb"/><stop offset="1" stop-color="#5463ce"/></linearGradient>
 <linearGradient id="haze" x1="0" x2=".93" y2=".14"><stop stop-color="#b0f4ff"/><stop offset=".28" stop-color="#b7ccff"/><stop offset=".68" stop-color="#d8bdff"/><stop offset="1" stop-color="#fcdbf7"/></linearGradient>
 <radialGradient id="airglow"><stop stop-color="#f3fbff"/><stop offset="1" stop-color="#e1f6ff" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="1600" height="1000" fill="url(#skyline)"/>
 <ellipse cx="435" cy="207" rx="745" ry="480" fill="url(#airglow)" opacity=".75"/>
 <path d="M-90 104C230 222 336 574 760 636S1388 461 1690 202V1020H-90Z" fill="url(#blueIce)" stroke="#ffffff77" stroke-width="1.4"/>
 <path d="M-60 744C136 945 498 810 694 663S1189 59 1650 103V1020H-60Z" fill="url(#silk)" stroke="#ffffff85" stroke-width="1.4"/>
 <path d="M-40 334C221 709 609 958 1037 726S1399 228 1730 264V1020H-40Z" fill="url(#haze)" opacity=".65"/>
 <path d="M-10 892C498 527 829 1343 1610 386V1040H-10Z" fill="url(#marine)" stroke="#fff7" stroke-width="2"/>
 <path d="M-70 527C185 577 191 995 862 876S1397 582 1684 713V1040H-70Z" fill="url(#silk)" opacity=".76"/>
 <path d="M-10 688C108 734 295 1067 778 905S1445 574 1650 665" stroke="#e4e4ff" fill="none" opacity=".46" stroke-width="1.6"/>
 <path d="M-10 1030C519 710 1122 1214 1610 624V1030Z" fill="url(#marine)" opacity=".82"/>
 </svg></div>`
}
function deskBadge(key, small = false) {
  const [label, glyph, tone] = deskModules[key] || ['MRDN', 'LayoutGrid', 'purple']
  const { icon: shape = glyph, color = tone } = desk.custom[key] || {}
  return `<span class="appGlyph" aria-hidden="true" style="--pigment:${deskColors[color][1]}">${icon(shape, small ? 23 : 26)}</span>`
}
function workspaceBar() {
  const mentionsCount = view.msgs.filter(unread).length
  return `<header class="top deskBar material">
 <div class="barLeft">${ib('collapse', 'PanelLeft', 'Navigasi', '', 20, 'deskBtn navTrigger')}<button class="deskBrand" data-a="go" data-v="tools" aria-label="Beranda MRDN">${brand}<b>MRDN</b></button>
 ${state.page === 'tools' ? '' : `<div class="history">${ib('back', 'ChevronLeft', 'Kembali')}${ib('next', 'ChevronRight', 'Maju')}</div>`}
 <span class="barSplit"></span><button class="teamSwitch" data-a="workspaces"><span class="ellipsis">${h(team().name)}</span>${icon('ChevronDown', 15)}</button>
 </div><button class="deskFind" data-a="search" aria-label="Cari aplikasi dan perintah">${icon('Search', 19)}<span>Cari aplikasi atau perintah</span><kbd>Ctrl K</kbd></button>
 <div class="barRight">${work().timer && state.page !== 'tools' ? btn('go', 'Timer', ticking(work().timer), 'time', 'xclock', 'Sesi aktif') : ''}
 ${btn('@lCapture', 'Plus', 'Catat cepat', '', 'deskQuick', 'Catat cepat', 19)}
 ${ib('notifications', 'Bell', 'Notifikasi', '', 20, 'deskBtn bell' + (mentionsCount ? ' has' : ''))}
 ${ib('settings', 'Settings', 'Pengaturan', '', 20, 'deskBtn barGear')}
 <button class="userBubble" data-a="@lAccount" aria-label="Menu profil">${av(ID, 37, true)}</button></div>
 </header>`
}
function desktopDock() {
  const p = state.page === 'editor' ? 'docs' : state.page
  const dockItem = (k) => {
    const title = deskModules[k]?.[0] || 'Ruang kerja'
    const badge = k === 'room' ? view.msgs.filter(unread).length : 0
    return `<button class="dockItem" title="${title}" aria-label="${title}" ${p === k ? 'aria-current="page"' : ''} data-a="go" data-v="${k}">${deskBadge(k, true)}${badge ? `<small>${badge}</small>` : ''}<span class="dockTip" aria-hidden="true">${title}</span></button>`
  }
  const recent = desk.recent.filter((k) => !desk.pins.includes(k)).slice(0, 2)
  const mobile = (k, ic, label, a = 'go') =>
    `<button data-a="${a}" data-v="${k}" ${p === k ? 'aria-current="page"' : ''}>${icon(ic, 21)}${label}</button>`
  return `<div class="bottomMist" aria-hidden="true"></div><nav class="desktopDock material" aria-label="Dock aplikasi">${dockItem('tools')}${desk.pins.length ? '<i></i>' : ''}${desk.pins.map(dockItem).join('')}${recent.length ? '<i></i>' + recent.map(dockItem).join('') : ''}<i></i>${ib('@lDesign', 'SlidersHorizontal', 'Sesuaikan ruang kerja', '', 22, 'deskBtn dockGear')}</nav>
 <nav class="mobileDock material" aria-label="Navigasi bawah">${mobile('tools', 'LayoutGrid', 'Aplikasi')}${mobile('today', 'CalendarDays', 'Hari ini')}${ib('@lCapture', 'Plus', 'Catat cepat', '', 25, 'mobAdd')}${mobile('room', 'MessageCircle', 'Pesan')}${mobile('tasks', 'ListChecks', 'Tugas')}</nav>`
}

function deskSummary() {
  const w = work(),
    dt = today()
  const due = w.tasks.filter(
    (t) => !t.deleted && t.dueDate && t.dueDate <= dt && (t.status !== 'done' || t.dueDate === dt)
  )
  const todo = due.filter(openTask).sort(dueOrder),
    done = due.length - todo.length
  const session = w.timer,
    city = one(w.weather, xp.city) || w.weather[0],
    raw = city?.raw?.current || {}
  const task = todo[0]
  const widgets = {
    agenda: `<article class="miniPanel todayPanel">
 <div class="miniHead">${btn('go', 'CalendarDays', 'Agenda hari ini', 'today', 'widgetName')}${ib('xEdit', 'Plus', 'Tugas baru', '', 19, 'deskBtn')}</div>
 <div class="todayData"><button class="todayRing" style="--angle:${(done / Math.max(1, due.length)) * 360}deg" data-a="go" data-v="today" aria-label="${done} dari ${due.length} tugas selesai"><b>${done}<span>/${due.length}</span></b></button>
 <div><b>${todo.length ? todo.length + ' tugas tersisa' : done ? 'Semua selesai' : 'Agenda kosong'}</b>${task ? `<button class="nextTodo" data-a="xOpen" data-v="${h(task.id)}">${h(task.title)}</button>` : btn('xEdit', '', 'Buat tugas', '', 'textbtn')}</div></div></article>`,
    focus: `<article class="miniPanel focusPanel"><div class="miniHead">${btn('go', 'Timer', 'Sesi fokus', 'time', 'widgetName')}${session ? ib('@lEnd', 'Square', 'Akhiri sesi', '', 16, 'deskBtn') : ib('xIntervals', 'SlidersHorizontal', 'Atur durasi fokus', '', 17, 'deskBtn')}</div>
 <div class="focusData"><div><button data-a="go" data-v="time" class="countTime">${session ? `<span class="liveCounter">${deskDuration(session)}</span>` : String(w.focus).padStart(2, '0') + ':00'}</button><span class="ellipsis">${session ? h((session.paused ? 'Dijeda · ' : '') + session.title) : 'Pomodoro'}</span></div>${ib(session ? 'xPause' : '@lFocus', session && !session.paused ? 'Pause' : 'Play', session ? (session.paused ? 'Lanjutkan sesi' : 'Jeda sesi') : 'Mulai fokus', '', 21, 'startFocus')}</div></article>`,
    weather: `<button class="miniPanel weatherPanel" data-a="go" data-v="weather" aria-label="Buka cuaca${city ? ' ' + h(city.name) : ''}">${weatherScene()}<span class="weatherLine">${icon('CloudSun', 20)}<b class="ellipsis">${h(city?.name.split(',')[0] || 'Cuaca')}</b></span><strong>${city ? h(Sky.formatTemp(city.current.temperatureC, prefs().unit, true)) : '—'}</strong><span class="condition">${city ? h((raw.weather_code == null ? 'Tersimpan' : skyLabel(raw.weather_code)) + (city.demo ? ' · Demo' : ' · Tersimpan')) : 'Pilih lokasi'}</span></button>`
  }
  return desk.widgets.length
    ? `<section class="widgets" aria-label="Ringkasan">${desk.widgets.map((k) => widgets[k]).join('')}</section>`
    : ''
}
const deskDuration = (t) => (t.mode === 'stop' ? ticking(t) : ticking(t).replace(/^00:/, ''))
function weatherScene() {
  return `<svg class="weatherArt" aria-hidden="true" viewBox="0 0 380 160" preserveAspectRatio="xMaxYMid slice">
 <defs>
 <linearGradient id="sunrise" x1="0" x2=".1" y2="1"><stop stop-color="#82bffa"/><stop offset=".55" stop-color="#c6e7ff"/><stop offset="1" stop-color="#ffe5cc"/></linearGradient>
 <radialGradient id="sunlight"><stop offset=".35" stop-color="#ffe9a4"/><stop offset="1" stop-color="#ffe7bf" stop-opacity="0"/></radialGradient>
 <linearGradient id="weatherOrb" x2=".25" y2="1"><stop stop-color="#fff2ab"/><stop offset=".8" stop-color="#ffb652"/></linearGradient>
 <linearGradient id="cloud" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#ecedff" stop-opacity=".65"/></linearGradient>
 <linearGradient id="hill" x2="1" y2=".8"><stop stop-color="#9398e7"/><stop offset=".72" stop-color="#6479d4"/><stop offset="1" stop-color="#4158ad"/></linearGradient>
 <linearGradient id="skyFade"><stop stop-color="#dbedff"/><stop offset=".57" stop-color="#e6f0ff" stop-opacity=".7"/><stop offset=".86" stop-color="#e6f0ff" stop-opacity="0"/></linearGradient>
 </defs>
 <rect width="380" height="160" fill="url(#sunrise)"/>
 <circle cx="295" cy="60" r="68" fill="url(#sunlight)"/><circle cx="295" cy="60" r="32" fill="url(#weatherOrb)"/>
 <path fill="url(#cloud)" d="M309 59Q310 40 331 41C333 10 386 6 391 50V62H311Z"/>
 <path fill="url(#cloud)" d="M163 87Q167 78 183 78C191 57 208 60 219 64C231 30 278 40 281 74Q304 73 308 88Z"/>
 <path d="M139 144L221 105L234 108L274 89L293 99L333 79L362 98L384 89V166H139Z" fill="#9cb9ee"/>
 <path d="M152 164L232 120L262 123L322 101L354 108L380 94V166H152Z" fill="#798ede"/>
 <path d="M162 169Q216 127 253 132T330 125Q358 112 380 115V164Z" fill="url(#hill)"/>
 <path d="M250 166Q285 145 305 145T384 130V166Z" fill="#4359aa"/>
 <path d="M185 33q5-2 9 3q1-5 6-6m-27 11q4 0 6 3q1-4 5-5" stroke="#5368a1" stroke-linecap="round" fill="none" stroke-width="1.4"/>
 <rect width="380" height="160" fill="url(#skyFade)"/></svg>`
}
function appRows() {
  const ids = (deskFilter === 'recent' ? desk.recent : desk.order).filter(
    (k) =>
      (deskFilter !== 'favorite' || desk.favorites.includes(k)) && (!deskGroup || deskModules[k][3] === deskGroup)
  )
  if (!ids.length)
    return `<section class="emptyLaunch">${icon(deskFilter === 'favorite' ? 'Star' : 'History', 26)}<strong>${deskGroup ? 'Tidak ada aplikasi di kategori ini' : deskFilter === 'favorite' ? 'Belum ada aplikasi favorit' : 'Belum ada aplikasi yang dibuka'}</strong>${btn('@lFilter', '', 'Tampilkan semua', 'all', 'outline')}</section>`
  return ids
    .map((k) => {
      const [title, , , category, sub] = deskModules[k],
        fav = desk.favorites.includes(k),
        pin = desk.pins.includes(k)
      const flipped = k === deskFlip,
        badge = k === 'room' ? view.msgs.filter(unread).length : 0
      return `<article data-tile="${k}" class="appTile${flipped ? ' isFlipped' : ''}" draggable="${!flipped && deskFilter !== 'recent'}">
 <div class="tileSheet"><div class="tileFront" ${flipped ? 'inert' : ''}>
 <button class="tileOpen" data-a="go" data-v="${k}" aria-label="Buka ${title}">${deskBadge(k)}
 <span class="tileLabel"><strong>${title}${badge ? `<span class="tileCount">${badge}</span>` : ''}</strong><span>${sub}</span></span></button>
 <button class="tileMore" data-a="@lFlip" data-v="${k}" aria-label="Opsi ${title}" title="Opsi ${title}">${icon('Ellipsis', 18)}</button>
 ${fav ? `<span class="tileStar">${icon('Star', 14)}</span>` : ''}</div>
 <div class="tileBack" ${flipped ? '' : 'inert'}><div class="flipTitle"><b>${title}</b>${ib('@lFlip', 'X', 'Tutup opsi ' + title, k, 17, 'deskBtn')}</div><div class="flipControls">
 ${ib('@lFavorite', 'Star', fav ? 'Hapus dari favorit' : 'Jadikan favorit', k, 18, 'deskBtn' + (fav ? ' marked' : ''))}
 ${ib('@lPin', pin ? 'PinOff' : 'Pin', pin ? 'Lepas dari dock' : 'Sematkan ke dock', k, 18, 'deskBtn' + (pin ? ' marked' : ''))}
 ${ib('@lEdit', 'Palette', 'Ubah kartu', k, 18, 'deskBtn')}
 ${btn('@lDetails', '', 'Rincian', k, 'miniDetails', 'Rincian ' + title)}</div></div></div></article>`
    })
    .join('')
}
// Extensions use the same MRDN product identity but a separately served React runtime.
function sphereSuitePanel() {
  return `<section class="appCatalog sphereSuite" aria-label="Life and learning"><div class="launchLine"><h2>Life &amp; Learning</h2><a class="outline sphereExternal" href="${h(sphereSuite.origin + "/home")}" target="_blank" rel="noopener noreferrer">Beranda MRDN</a><a class="outline sphereExternal" href="${h(sphereSuite.hrzn)}" target="_blank" rel="noopener noreferrer">HRZN ↗</a></div>
  <div class="sphereSuiteGrid">${sphereSuite.links.map((item) => `<a class="sphereSuiteCard" href="${h(sphereSuite.origin + item.path)}" target="_blank" rel="noopener noreferrer"><span class="appGlyph" style="--pigment:#7053ee">${icon(item.icon, 24)}</span><span><strong>${h(item.title)}</strong><small>${h(item.desc)}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div>
  <p class="sphereSuiteNote">Modul kehidupan, keluarga, dan pendidikan di dalam MRDN.</p></section>`
}
function launcherPage() {
  const { date, time, period } = deskDate()
  const switches = [
    ['all', 'Semua'],
    ['favorite', 'Favorit'],
    ['recent', 'Terakhir']
  ]
  return `<div class="scroll view launcher"><div class="launchBody">
 <section class="welcome"><div><h1 id="welcome">Selamat ${period}, ${h(welcomeName())}</h1><p id="deskTime">${date} · ${time}</p></div>${btn('@lDesign', 'SlidersHorizontal', 'Sesuaikan', '', 'designBtn material', 'Sesuaikan ruang kerja')}</section>
 ${deskSummary()}
 <section class="appCatalog" aria-label="Daftar aplikasi"><div class="launchLine"><h2>Aplikasi</h2>
 <div class="launchSwitch material">${switches.map(([k, t]) => `<button aria-pressed="${deskFilter === k}" data-a="@lFilter" data-v="${k}">${t}</button>`).join('')}</div>
 <div class="launchGroup"><label class="categorySelect material">${icon('ListFilter', 17)}<select id="categoryFilter" aria-label="Kategori aplikasi">${['', ...new Set(deskKeys.map((k) => deskModules[k][3]))].map((g) => `<option value="${g}" ${g === deskGroup ? 'selected' : ''}>${g || 'Semua kategori'}</option>`).join('')}</select>${icon('ChevronDown', 15)}</label>
 <div class="launchSwitch layoutSwitch material">${['cards', 'icons'].map((v, i) => `<button title="${i ? 'Mode ikon' : 'Mode kartu'}" aria-label="${i ? 'Mode ikon' : 'Mode kartu'}" aria-pressed="${v === desk.view}" data-a="@lLayout" data-v="${v}">${icon(i ? 'LayoutGrid' : 'LayoutList', 18)}</button>`).join('')}</div></div>
 </div><div class="launchGrid ${desk.view}" id="appGrid">${appRows()}</div></section>${sphereSuitePanel()}</div></div>`
}
function desktopMatches(q) {
  const options = [
    ['go', 'LayoutGrid', 'Ruang kerja', 'tools'],
    ['@lTools', 'Boxes', 'Alat dan data'],
    ['@lCapture', 'Plus', 'Catat cepat'],
    ['@lDesign', 'SlidersHorizontal', 'Sesuaikan ruang kerja'],
    ['new', 'CirclePlus', 'Buat baru'],
    ['settings', 'Settings', 'Pengaturan'],
    ['help', 'Keyboard', 'Pintasan dan perintah'],
    ['go', 'Inbox', 'Kotak masuk', 'inbox'],
    ['go', 'MessagesSquare', 'Utas', 'threads'],
    ['go', 'Bookmark', 'Tersimpan', 'saved']
  ]
  const query = q.trim().toLowerCase()
  const result = options.filter((r) => r[2].toLowerCase().includes(query)).map((x) => row(...x))
  for (const key of query ? deskKeys : desk.recent.slice(0, 4)) {
    const [title, glyph, , category, desc] = deskModules[key]
    if (!query || [title, desc, category, key].join(' ').toLowerCase().includes(query))
      result.push(row('go', glyph, title, key, '<small>' + (query ? category : 'Terakhir') + '</small>'))
  }
  return result
}
function openCommands() {
  dialog(
    'Cari di ruang kerja',
    `<label class="commandField">${icon('Search', 20)}<input name="query" aria-label="Cari perintah, orang, pesan, tugas atau waktu" placeholder="Cari aplikasi, perintah, orang, atau isi pesan" autocomplete="off"></label><div id="matches"></div><p>Gunakan ↑ ↓ dan Enter. Filter pesan dengan from:, in:, topic: atau is:unread.</p>`
  )
  $('#modal').classList.add('commandBox')
  find('')
}

function captureBox(where) {
  const isNote = where === 'note'
  dialog(
    'Catat cepat',
    `<div class="captureSwitch">${[
      ['task', 'Tugas', 'SquareCheck'],
      ['note', 'Catatan', 'NotebookPen']
    ]
      .map(
        ([k, t, i]) =>
          `<label><input type="radio" name="type" value="${k}" ${(k === 'note') === isNote ? 'checked' : ''}>${icon(i)}${t}</label>`
      )
      .join('')}</div>` +
      input(
        'Judul',
        'title',
        '',
        'required maxlength="140" autocomplete="off" placeholder="Apa yang ingin Anda catat?"'
      ) +
      `<div id="captureDate">${input('Tenggat', 'dueDate', where === 'today' ? today() : '', '', 'date')}<small>Gunakan #tag dan !tinggi untuk menandai tugas.</small></div>` +
      area('Rincian', 'body', '', 'placeholder="Opsional" maxlength="5000"'),
    async (data) => {
      const title = data.title.trim()
      need(title, 'Masukkan judul.')
      const note = data.type === 'note'
      const item = note ? { title, content: data.body || '' } : quickTask(title, work())
      if (!note) {
        if (data.dueDate) item.dueDate = data.dueDate
        item.description = data.body || ''
      }
      await wact(note ? 'note' : 'task', item, '', false)
      close()
      if (['tools', 'tasks', 'today', 'notes'].includes(state.page)) render()
      hint(note ? 'Catatan tersimpan di Catatan.' : 'Tugas tersimpan di Tugas.')
    }
  )
  $('#modal').classList.add('captureBox')
  $('#modal input[name=title]').focus()
}
function colorRadios(name, color, defaultChoice) {
  const colors = Object.keys(deskColors).slice(0, defaultChoice ? 8 : undefined)
  return `<div class="toneOptions">${(defaultChoice ? ['', ...colors] : colors).map((k) => `<label class="toneSwatch" title="${deskColors[k]?.[0] || 'Bawaan profil'}" style="--swatch:${deskColors[k]?.[1] || 'var(--paper)'}"><input type="radio" name="${name}" aria-label="${deskColors[k]?.[0] || 'Bawaan profil'}" value="${k}" ${k === color ? 'checked' : ''}>${icon(k ? 'Check' : 'RotateCcw', 16)}</label>`).join('')}</div>`
}
function deskOptions() {
  const themes = [
    ['iris', 'Terang'],
    ['dark', 'Gelap'],
    ['schedule', 'Otomatis sesuai jam'],
    ['system', 'Ikuti perangkat']
  ]
  if (!themes.some(([k]) => k === view.me.theme)) themes.unshift([view.me.theme, 'Tema profil saat ini'])
  const modes = [
    ['liquid', 'Liquid'],
    ['frosted', 'Frosted'],
    ['solid', 'Solid'],
    ['off', 'Off']
  ]
  dialog(
    'Sesuaikan ruang kerja',
    `<fieldset class="wallSelect"><legend>Latar desktop</legend>${[
      ['aurora', 'Aurora'],
      ['lagoon', 'Laguna'],
      ['mist', 'Kabut']
    ]
      .map(
        ([v, t]) =>
          `<label><input type="radio" name="wall" value="${v}" ${v === desk.wall ? 'checked' : ''}><span class="wallIcon ${v}"></span>${t}</label>`
      )
      .join('')}</fieldset>` +
      select('Tema', 'theme', themes, view.me.theme) +
      `<div class="zoneChoice">${select('Zona waktu', 'zone', Object.entries(deskZones), desk.zone)}<small>Tema otomatis terang pukul 06.00–17.59 dan gelap mulai pukul 18.00.</small></div>
 <fieldset><legend>Warna aksen</legend>${colorRadios('accent', desk.accent, true)}</fieldset>
 <fieldset><legend>Efek navigasi</legend><div class="glassOptions">${modes.map(([k, t]) => `<label><input type="radio" name="mode" value="${k}" ${k === desk.mode ? 'checked' : ''}>${t}</label>`).join('')}</div></fieldset>
 <label class="blurControl">Intensitas blur <output>${desk.blur} px</output><input name="blur" type="range" min="0" max="40" value="${desk.blur}"></label>
 ${select(
   'Tampilan aplikasi',
   'layout',
   [
     ['cards', 'Kartu'],
     ['icons', 'Ikon']
   ],
   desk.view
 )}
 <fieldset><legend>Ringkasan yang ditampilkan</legend>${Object.entries(deskWidgets)
   .map(([k, t]) => tick('w' + k, t, desk.widgets.includes(k)))
   .join('')}</fieldset>
 <p>Balik kartu dengan tombol tiga titik untuk mengatur warna, ikon, urutan, favorit, atau sematan.</p>
 ${btn('@lReset', 'RotateCcw', 'Pulihkan tata letak', '', 'textbtn')}`,
    async (data) => {
      if (data.theme !== view.me.theme) await act({ op: 'profile', theme: data.theme }, false)
      desk = deskRead({
        ...desk,
        ...data,
        view: data.layout,
        blur: Number(data.blur),
        widgets: Object.keys(deskWidgets).filter((k) => data['w' + k])
      })
      const ok = saveDesk()
      close()
      refreshDesktop()
      if (ok) hint('Tampilan ruang kerja tersimpan.')
    },
    'Terapkan'
  )
  $('#modal').classList.add('sideDialog', 'designDialog')
  $('#modal .fields').scrollTop = 0
}
function refreshDesktop() {
  if (['editor', 'media', 'room'].includes(state.page)) {
    prepareDesktop()
    applyTheme()
    // Refresh the shortcuts without interrupting media, writing or conversation state.
    const template = document.createElement('template')
    template.innerHTML = desktopDock()
    $('.desktopDock')?.replaceWith(template.content.querySelector('.desktopDock'))
    return
  }
  render()
}
function editAppTile(k) {
  const [title, base, defaultColor] = deskModules[k]
  const { icon: chosen = base, color = defaultColor } = desk.custom[k] || {}
  const index = desk.order.indexOf(k)
  dialog(
    'Sesuaikan ' + title,
    `<fieldset><legend>Ikon aplikasi</legend><div class="chooseIcon">${deskIcons.map((ic, i) => `<label><input type="radio" name="icon" value="${ic}" aria-label="${h(deskModules[deskKeys[i]]?.[0] || { Zap: 'Petir', Star: 'Bintang', BookMarked: 'Buku', Layers: 'Lapisan', Folder: 'Folder', Flag: 'Bendera', SquareCheck: 'Centang', Globe: 'Dunia' }[ic] || ic)}" ${chosen === ic ? 'checked' : ''}>${icon(ic, 22)}</label>`).join('')}</div></fieldset><fieldset><legend>Warna ikon</legend>${colorRadios('color', color, false)}</fieldset>${select(
      'Posisi dalam Semua',
      'pos',
      desk.order.map((x, i) => [String(i), String(i + 1) + ' · ' + deskModules[x][0]]),
      String(index)
    )}
 ${tick('favorite', 'Favorit', desk.favorites.includes(k))}${tick('pin', 'Sematkan ke dock', desk.pins.includes(k))}
 <small>Anda juga bisa menyeret kartu untuk menyusun ulang aplikasi.</small>`,
    async (data) => {
      if (data.pin && !desk.pins.includes(k))
        need(desk.pins.length < 8, 'Dock memuat hingga 8 sematan. Lepas satu aplikasi dahulu.')
      desk.custom[k] = {
        icon: deskIcons.includes(data.icon) ? data.icon : base,
        color: Object.hasOwn(deskColors, data.color) ? data.color : defaultColor
      }
      for (const [prop, field] of [
        ['favorites', 'favorite'],
        ['pins', 'pin']
      ])
        if (Boolean(data[field]) !== desk[prop].includes(k)) toggleDesk(prop, k)
      desk.order.splice(desk.order.indexOf(k), 1)
      desk.order.splice(Math.max(0, Math.min(Number(data.pos), desk.order.length)), 0, k)
      close()
      deskFlip = ''
      const ok = saveDesk()
      render()
      if (ok) hint('Kartu ' + title + ' diperbarui.')
    }
  )
  $('#modal').classList.add('tileDialog')
}
function appDetails(k) {
  const [title, , , cat, desc, links] = deskModules[k]
  dialog(
    'Rincian aplikasi',
    `<div class="detailPreview">${deskBadge(k)}<div><small>${cat}</small><h2>${title}</h2><p>${desc}</p></div></div>
 ${btn('go', '', 'Buka ' + title, k, 'primary')}<h3>Akses langsung</h3>${links.map((r) => row(...r)).join('')}<h3>Personalisasi</h3>${row('@lEdit', 'Palette', 'Ikon, warna dan posisi', k)}${row('@lFavorite', 'Star', desk.favorites.includes(k) ? 'Hapus dari favorit' : 'Jadikan favorit', k)}${row('@lPin', 'Pin', desk.pins.includes(k) ? 'Lepas dari dock' : 'Sematkan ke dock', k)}`
  )
  $('#modal').classList.add('sideDialog', 'appDetail')
}
function openToolsMenu() {
  menu('Alat dan data', [
    ['@dModules', 'Layers', 'Jelajahi komponen'],
    ['@dPreferences', 'Settings', 'Pengaturan agenda'],
    ['@dInstall', 'Smartphone', 'Pasang aplikasi'],
    ['@dHealth', 'Monitor', 'Status aplikasi'],
    ['xBackup', 'Download', 'Unduh cadangan'],
    ['xImport', 'Upload', 'Gabungkan JSON'],
    ['profile', 'User', 'Profil dan tampilan'],
    ['help', 'Keyboard', 'Pintasan dan perintah']
  ])
  const info = document.createElement('p')
  info.textContent =
    'Cadangan mencakup tugas, kebiasaan, catatan, proyek, sesi selesai dan prakiraan impor. Pesan dan dokumen tim tersimpan terpisah. Impor menerima MRDN, cadangan lama Sphere, Satu, TickTick, Valot dan Iotas.'
  $('#modal .fields').append(info)
}
function toggleDesk(list, key) {
  const ids = desk[list]
  if (ids.includes(key)) ids.splice(ids.indexOf(key), 1)
  else ids.push(key)
}
function unflipTile() {
  deskFlip = ''
  const node = $('.isFlipped')
  if (!node) return
  node.classList.remove('isFlipped')
  $('.tileFront', node).removeAttribute('inert')
  $('.tileBack', node).setAttribute('inert', '')
  $('.tileMore', node).focus({ preventScroll: true })
}
function flipDesk(key) {
  const previous = deskFlip
  if (previous) unflipTile()
  if (previous === key) return
  const tile = $('[data-tile="' + key + '"]')
  if (!tile) return
  deskFlip = key
  tile.classList.add('isFlipped')
  $('.tileFront', tile).setAttribute('inert', '')
  $('.tileBack', tile).removeAttribute('inert')
  $('.tileBack button', tile).focus({ preventScroll: true })
}
async function desktopAction(a, v) {
  if (['Flip', 'Details', 'Edit', 'Favorite', 'Pin'].includes(a) && !deskKeys.includes(v)) return
  switch (a) {
    case 'Capture':
      return captureBox(v)
    case 'Focus':
      return commit('timer', { title: 'Sesi fokus', mode: 'focus', billable: false })
    case 'End': {
      const session = work().timer
      if (!session) return render()
      return action(elapsed(session) ? 'xEnd' : 'xCancel', '')
    }
    case 'Design':
      return deskOptions()
    case 'Account':
      return menu(person(ID).name, [
        ['profile', 'User', 'Profil dan tampilan'],
        [
          'sessions',
          volatile ? 'CloudOff' : 'Laptop',
          volatile ? 'Sesi sementara' : seedUsers.includes(ID) ? 'Demo lokal' : 'Akun lokal'
        ],
        ['workspaces', 'Layers', 'Ruang kerja'],
        ['@lDesign', 'Palette', 'Sesuaikan ruang kerja'],
        ['@lTools', 'Boxes', 'Alat dan data'],
        ['new', 'Plus', 'Buat baru'],
        ['settings', 'Settings', 'Pengaturan'],
        ['logout', 'LogOut', 'Keluar']
      ])
    case 'Tools':
      return openToolsMenu()
    case 'View':
      xp.mode = v
      xp.group = ''
      xp.filter = ''
      return navigate({ page: 'tasks' })
    case 'Layout':
      desk.view = v
      deskFlip = ''
      saveDesk()
      render()
      return
    case 'Filter':
      deskFilter = v
      deskFlip = ''
      if (v === 'all') deskGroup = ''
      render()
      return
    case 'Flip':
      return flipDesk(v)
    case 'Edit':
      return editAppTile(v)
    case 'Details':
      return appDetails(v)
    case 'Favorite':
    case 'Pin': {
      const prop = a === 'Favorite' ? 'favorites' : 'pins',
        adding = !desk[prop].includes(v)
      if (prop === 'pins' && adding && desk.pins.length >= 8) {
        const drop = desk.pins.map((k) => [k, deskModules[k][0]])
        return dialog(
          'Dock penuh',
          select('Gantikan sematan', 'old', drop, drop[0][0]),
          async (data) => {
            const idx = desk.pins.indexOf(data.old)
            need(idx >= 0)
            desk.pins[idx] = v
            close()
            deskFlip = ''
            saveDesk()
            render()
          },
          'Ganti'
        )
      }
      toggleDesk(prop, v)
      close()
      deskFlip = ''
      const ok = saveDesk()
      render()
      if (ok)
        hint(
          deskModules[v][0] +
            (adding ? ' ditambahkan ke ' : ' dihapus dari ') +
            (prop === 'pins' ? 'dock.' : 'favorit.')
        )
      return
    }
    case 'Reset':
      return confirmOp(
        'Pulihkan tata letak?',
        'Warna, ikon, kartu, favorit, sematan dan pengaturan tampilan di perangkat ini akan kembali ke awal. Isi pekerjaan tetap tersimpan.',
        async () => {
          desk = { ...deskDefault(), recent: desk.recent }
          deskFlip = ''
          deskGroup = ''
          deskFilter = 'all'
          saveDesk()
          close()
          refreshDesktop()
        },
        'Pulihkan'
      )
  }
}
document.addEventListener('change', (e) => {
  if (e.target.id === 'categoryFilter') {
    deskGroup = e.target.value
    deskFlip = ''
    $('#appGrid').innerHTML = appRows()
  }
})
document.addEventListener('input', (e) => {
  if (e.target.matches('.blurControl input')) $('.blurControl output').textContent = e.target.value + ' px'
})
document.addEventListener('pointerdown', (e) => {
  if (deskFlip && !e.target.closest('.isFlipped, #modal')) unflipTile()
})
document.addEventListener('dragstart', (e) => {
  const card = e.target.closest('[data-tile]')
  if (!card || deskFilter === 'recent' || deskFlip) return
  deskDrag = card.dataset.tile
  e.dataTransfer?.setData('application/x-mrdn-app', deskDrag)
  card.classList.add('moving')
})
document.addEventListener('dragover', (e) => {
  if (!deskDrag) return
  const target = e.target.closest('[data-tile]')
  if (!target) return
  e.preventDefault()
  $$('.dropCard').forEach((x) => x.classList.remove('dropCard'))
  target.classList.add('dropCard')
})
document.addEventListener('dragend', () => {
  deskDrag = ''
  $$('.moving,.dropCard').forEach((x) => x.classList.remove('moving', 'dropCard'))
})
document.addEventListener('drop', (e) => {
  const target = e.target.closest('[data-tile]')?.dataset.tile
  if (!deskDrag || !target || !deskKeys.includes(deskDrag)) return
  e.preventDefault()
  const idx = desk.order.indexOf(target)
  desk.order.splice(desk.order.indexOf(deskDrag), 1)
  desk.order.splice(idx, 0, deskDrag)
  deskDrag = ''
  saveDesk()
  render()
})
