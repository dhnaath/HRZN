const input = (label, name, value = '', extra = '', type = 'text') =>
  `<label>${h(label)}<input type="${type}" name="${name}" value="${h(value)}" ${extra}></label>`
const area = (label, name, value = '', extra = '') =>
  `<label>${h(label)}<textarea name="${name}" rows="4" ${extra}>${h(value)}</textarea></label>`
const select = (label, name, entries, value = '') =>
  `<label>${h(label)}<select name="${name}">${entries.map(([k, v]) => `<option value="${h(k)}" ${k === value ? 'selected' : ''}>${h(v)}</option>`).join('')}</select></label>`
const tick = (name, label, on = false, value = 'yes') =>
  `<label class="tick"><input type="checkbox" name="${name}" value="${h(value)}" ${on ? 'checked' : ''}>${h(label)}</label>`
function chooseMembers(selected = [], excluded = []) {
  return `<fieldset><legend>Anggota</legend>${input('Cari anggota', 'memberFilter', '', 'placeholder="Nama atau @pengguna" autocomplete="off"')}${team()
    .members.filter((k) => k !== ID && !excluded.includes(k))
    .map((k) => tick('members', person(k).name + ' · @' + person(k).handle, selected.includes(k), k))
    .join('')}</fieldset>`
}
const close = () => {
  $('#modal').close()
  formAction = null
}
function dialog(title, content, fn, label = 'Simpan', wide = false) {
  const box = $('#modal')
  formAction = fn
  box.className = wide ? 'wide' : ''
  box.innerHTML = `<form id="form"><div class="paneltitle" id="dlgtitle">${h(title)}${ib('close', 'X', 'Tutup')}</div><div class="fields">${content}<div role="alert" class="err"></div></div>${fn ? `<footer>${btn('close', '', 'Batal', '', 'outline')}<button class="primary" type="submit">${h(label)}</button></footer>` : ''}</form>`
  if (!box.open) box.showModal()
  $('#modal .fields').scrollTop = 0
  $('#modal input:not([type=checkbox]),#modal textarea')?.focus()
}
function confirmOp(title, text, fn, label = 'Lanjutkan') {
  dialog(title, '<p>' + h(text) + '</p>', fn, label)
}
const menu = (title, items) =>
  dialog(
    title,
    items
      .filter(Boolean)
      .map((t) => row(...t))
      .join('')
  )
const settings = () =>
  menu('Pengaturan', [
    ['@lDesign', 'Palette', 'Sesuaikan ruang kerja'],
    ['@lTools', 'Boxes', 'Alat dan data'],
    ['new', 'Plus', 'Buat baru'],
    ['profile', 'User', 'Profil dan tampilan'],
    ['@dPreferences', 'SlidersHorizontal', tr('Pengaturan agenda', 'Planner settings')],
    ['@dHealth', 'Smartphone', tr('Status aplikasi', 'App status')],
    ['sessions', 'Users', 'Ganti akun uji'],
    ['workspaces', 'Layers', 'Ruang kerja'],
    ['docker', 'Boxes', 'Konfigurasi Docker WPS'],
    ['help', 'Keyboard', 'Pintasan dan perintah'],
    ['logout', 'LogOut', 'Keluar']
  ])
function sessions() {
  const picker = seedUsers
    .map((k) =>
      row(
        'demo',
        av(k, 32),
        ['Ayu Lestari', 'Rio Pratama', 'Nara Putri', 'Dimas Arya', 'Salma Zahra', 'Bima Yoga', 'Lani Kirana'][
          seedUsers.indexOf(k)
        ],
        k,
        k === ID ? icon('Check') : ''
      )
    )
    .join('')
  return `<p>Profil contoh untuk pengujian lokal. Tidak ada pesan yang dikirim ke layanan luar.</p>${picker}${server ? row('login', 'LogIn', 'Masuk ke akun lokal') + row('register', 'UserPlus', 'Daftar akun lokal') : '<p>Registrasi dan sesi terpisah tersedia melalui server lokal di paket proyek.</p>'}`
}
function page() {
  const type = state.page
  if (type === 'tools') return launcherPage()
  if (type === 'today') return dailyPage()
  if (personalPages.includes(type)) return personalPage(type)
  if (type === 'editor') return editor()
  if (type === 'room') return room()
  const [title, actName, actTitle] = {
    inbox: ['Kotak masuk', 'allread', 'Tandai semua dibaca'],
    threads: ['Utas'],
    saved: ['Tersimpan'],
    docs: ['Dokumen', 'newDoc', 'Buat dokumen'],
    books: ['Playbook', 'addBook', 'Mulai playbook']
  }[type]
  let content = '',
    sub = ''
  if (type === 'docs') {
    const items = view.docs
      .filter(
        (d) =>
          (!view.me.singleTeam || !d.to.length || d.to.some(teamMatch)) &&
          (!xp.fav || work().favorites.includes(d.id)) &&
          (!state.filter || d.kind === state.filter)
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
    sub =
      officeTabs() +
      line(
        toolBtn('jTemplates', 'Layers', 'Templat'),
        toolBtn('jFile', 'Upload', 'Impor JSON'),
        btn('jFavOnly', 'Star', xp.fav ? 'Semua dokumen' : 'Favorit')
      ) +
      `<div class="docmenu">${Object.keys(kindMap)
        .map(
          (k) =>
            `<button data-a="createDoc" data-v="${k}">${fileIcon(k)}${kindMap[k][1]}${icon('Plus', 16)}</button>`
        )
        .join(
          ''
        )}</div><div class="line docactions">${btn('import', 'Upload', 'Impor', '', 'outline')}${btn('pdf', 'Eye', 'Buka PDF', '', 'outline')}${btn('docker', 'Boxes', 'Docker WPS', '', 'outline')}<span class="grow"></span>${select('', 'filter', [['', 'Semua jenis'], ...Object.entries(kindMap).map(([k, [, t]]) => [k, t])], state.filter)}</div>`
    content = items
      .map(
        (d) =>
          `<div class="docrow">${docLine(d, true)}${ib('jFavorite', 'Star', work().favorites.includes(d.id) ? 'Lepas favorit' : 'Favorit', d.id, 18, work().favorites.includes(d.id) ? 'iconbtn p3' : 'iconbtn')}<span>${d.to.length ? h(where(channel(d.to[0]))) : 'Pribadi'}</span>${ib('docMenu', 'Ellipsis', 'Pilihan dokumen', d.id)}</div>`
      )
      .join('')
  } else if (type === 'books') {
    content = view.books
      .filter((x) => teamMatch(x.c))
      .map(
        (b) =>
          `<section class="bookitem">${btn('room', 'Hash', nameC(channel(b.c)), b.c, 'textbtn')}${progress(b)}</section>`
      )
      .join('')
  } else {
    const filters =
      type === 'inbox'
        ? ['Belum dibaca', 'Terbaru', 'Sebutan', 'Pesan langsung', 'Semua']
        : type === 'threads'
          ? ['Semua', 'Diikuti', 'Belum dibaca', 'Saya ikut']
          : []
    sub = filters.length
      ? `<div class="tabs">${filters.map((t) => btn('filter', '', t, t, 'bare ' + (state.inbox === t ? 'current' : ''))).join('')}</div>`
      : ''
    let list =
      type === 'saved'
        ? view.msgs.filter((m) => view.me.saved.includes(m.id))
        : type === 'threads'
          ? []
          : view.msgs.filter((m) =>
              state.inbox === 'Belum dibaca'
                ? unread(m)
                : state.inbox === 'Sebutan'
                  ? mentions(m)
                  : state.inbox === 'Pesan langsung'
                    ? channel(m.c).dm
                    : view.me.policies[policyKey(m.c, m.topic)] !== 'mute'
            )
    list = list
      .filter((x) => teamMatch(x.c) && !view.me.unsub?.includes(x.c))
      .slice()
      .sort((a, b) => b.time - a.time)
    if (type === 'inbox' && state.inbox === 'Terbaru') {
      sub += recentBar()
      list = filterRecent(list, xp.recent, xp.recText || '', ID, unread, (k) => nameC(channel(k)))
    }
    if (type === 'inbox' && state.inbox === 'Belum dibaca') {
      const groups = new Map()
      for (const m of list) {
        if (!groups.has(m.c)) groups.set(m.c, [])
        groups.get(m.c).push(m)
      }
      content = [...groups]
        .map(
          ([c, items]) =>
            '<details open><summary>' +
            h(where(channel(c))) +
            ' · ' +
            items.length +
            '</summary>' +
            items.map((m) => message(m, false, true)).join('') +
            '</details>'
        )
        .join('')
    } else
      content = type === 'threads' ? threadList(state.inbox) : list.map((m) => message(m, false, true)).join('')
  }
  return `<div class="view scroll"><div class="inside"><div class="titleline"><h1>${title}</h1><span class="grow"></span>${actName ? btn(actName, type === 'inbox' ? 'CheckCheck' : 'Plus', actTitle, '', 'primary') : ''}</div>${sub}<div class="results">${content || empty('CircleCheck', 'Tidak ada item di sini.')}</div></div></div>`
}
// Rebuilding the view resets each tab strip to its first item. Move only
// the strip, never the document, sidebar or conversation scroll position.
function revealGlassTabs() {
  for (const button of $$(
    '#sidebar nav .selected, .inside > .tabs .current, .xpills .xactive, .officeTabs .xactive'
  )) {
    if (button.closest('#sidebar')) {
      button.setAttribute('aria-current', 'page')
      continue
    }
    button.setAttribute('aria-pressed', 'true')
    const strip = button.closest('.tabs, .xpills, .officeTabs')
    if (strip.scrollWidth <= strip.clientWidth) continue
    const bounds = strip.getBoundingClientRect()
    const rect = button.getBoundingClientRect()
    if (rect.right > bounds.right - 4 || rect.left < bounds.left + 4)
      strip.scrollLeft += rect.left - bounds.left - Math.max(5, (strip.clientWidth - rect.width) / 2)
  }
}
function render(bottom = false) {
  disposePip()
  dismissChatPop()
  document.body.dataset.module = view ? state.page : 'sign'
  document.body.classList.toggle('chatPage', !!view && state.page === 'room')
  if (previewAudio) music()
  const playing = $('#stage video')
  if (playing) playing.pause()
  const f = $('#feed'),
    t = $('#threadscroll'),
    scroll = $('.view'),
    index = document.activeElement?.id
  const old = [f?.scrollTop, t?.scrollTop, scroll?.scrollTop]
  // Keep the newest message in view when a task link or draft changes the space available.
  const atEnd = [f, t].map(
    (el) =>
      el &&
      el.clientHeight > 0 &&
      !el.classList.contains('listing') &&
      el.scrollHeight - el.scrollTop - el.clientHeight <= 3
  )
  if (!view) {
    $('#app').innerHTML =
      `<div class="sign"><div>${brand}<h1>MRDN · Meridian</h1><small>Sphere 360°</small>${sessions()}</div></div>`
    return
  }
  if (!active()) {
    state.topic = ''
    state.drawer = ''
    pendingFile = null
    state.tab = 'Pesan'
    state.c = view.channels.find((k) => k.team === state.team)?.id || view.channels[0]?.id
    state.team = active()?.team
  }
  if (state.drawer && !msg(state.drawer)) state.drawer = ''
  prepareDesktop()
  applyTheme()
  document.body.classList.toggle('compact', view.me.compact)
  document.body.classList.toggle('navhidden', stash.get('closed') === '1')
  $('#app').innerHTML = desktopBackdrop() + sidebar() + `<main>${topbar()}${page()}</main>` + desktopDock()
  ;[$('#feed'), $('#threadscroll'), $('.view')].forEach((k, i) => {
    if (k)
      k.scrollTop =
        (bottom || old[i] === undefined || atEnd[i]) && i !== 2 && state.tab === 'Pesan'
          ? k.scrollHeight
          : bottom
            ? 0
            : old[i] || 0
  })
  revealGlassTabs()
  if (state.page === 'room') mountChat()
  if (index === 'compose') $('#compose')?.focus()
  if (state.page === 'editor') initEditor()
  if (state.page === 'media') busy(mountMedia)
  for (const [k, stack] of [
    ['back', previous],
    ['next', next]
  ]) {
    const el = $('.history [data-a=' + k + ']')
    if (el) el.disabled = !stack.length
  }
}
async function navigate(patch, remember = true) {
  if (state.page === 'editor') await flushDoc()
  chatListOpen = false
  stopChatCapture()
  const pos = scrollNow()
  if (remember) {
    previous.push({ ...state, position: pos })
    next = []
  }
  close()
  pendingFile = null
  document.body.classList.remove('navopen')
  Object.assign(state, { drawer: '', topic: '', tab: 'Pesan', panel: false }, patch)
  syncDayRoute()
  if (state.page === 'editor') {
    rememberTab('office', state.doc)
    editDoc = structuredClone(need(docBy(state.doc), 'Akses berakhir.'))
    slideNum = Math.max(
      0,
      editDoc.presentation?.slides.findIndex((s) => s.id === editDoc.presentation.activeSlideId) || 0
    )
    cell = 'A1'
    dirty = false
  }
  if (state.page === 'room') {
    if (!active()) {
      state.c = view.channels.find((c) => c.team === state.team)?.id || view.channels[0].id
      state.topic = ''
      state.drawer = ''
    }
    state.team = active().team
    if (state.drawer && !msg(state.drawer)) state.drawer = ''
    if (state.drawer) await act({ op: 'threadRead', id: state.drawer }, false)
    if (
      !state.drawer &&
      roomMsgs().some(
        (m) =>
          (unread(m) || (!view.me.read.includes(m.id) && mentions(m))) &&
          (!state.topic || eq(state.topic, m.topic))
      )
    )
      await act({ op: 'read', c: state.c, topic: state.topic }, false)
  }
  render(true)
  if (!remember && patch.position) restoreScroll(patch.position)
}
async function jump(m, thread = false) {
  const root = m.root || m.id
  await navigate({ c: m.c, page: 'room', drawer: m.root || thread ? root : '' })
  const item = $('#m-' + root)
  item?.scrollIntoView({ block: 'center' })
  item?.classList.add('flash')
}
function find(q) {
  const result = $('#matches')
  if (!result) return
  const inc = (s) => s.toLowerCase().includes(q.toLowerCase())
  const matches = [
    ...desktopMatches(q),
    ...extraMatches(q),
    ...view.channels
      .filter((c) => inc(nameC(c)) || (!c.dm && inc('#' + channelAlias(c))))
      .map((c) =>
        row(
          'room',
          c.dm ? 'Users' : c.private ? 'Lock' : 'Hash',
          nameC(c),
          c.id,
          '<small>' + h(view.teams.find((t) => t.id === c.team)?.name) + '</small>'
        )
      ),
    ...view.users
      .filter((u) => u.id !== ID && (inc(u.name) || inc('@' + u.handle)))
      .map((u) => row('startDM', av(u.id, 25, true), u.name, u.id, '<small>@' + h(u.handle) + '</small>')),
    ...workMatches(q),
    ,
    ...view.docs.filter((d) => inc(d.title)).map((d) => row('editDoc', fileIcon(d.kind), d.title, d.id)),
    ...view.books.filter((b) => inc(b.title)).map((b) => row('book', 'ListChecks', b.title, b.id)),
    ...searchMsgs(q).map((m) =>
      row('locate', 'MessageSquare', m.text || m.topic, m.id, `<small>${h(where(channel(m.c)))}</small>`)
    )
  ]
  result.innerHTML = matches.filter(Boolean).slice(0, q.trim() ? matches.length : 16).join('') || empty('Search', 'Tidak ada hasil.')
}
function topicMenu(m) {
  const current = view.me.policies[policyKey(m.c, m.topic)]
  menu(m.topic, [
    ['resolve', 'CircleCheck', m.topic.startsWith('✔ ') ? 'Buka lagi' : 'Tandai selesai', m.id],
    ['moveAll', 'Folder', 'Pindah atau ganti nama topik', m.id],
    ['topicFollow', 'Bell', current === 'follow' ? 'Berhenti mengikuti' : 'Ikuti topik', m.id],
    ['topicMute', 'BellOff', current === 'mute' ? 'Aktifkan notifikasi' : 'Bisukan topik', m.id],
    ['topicRead', 'CheckCheck', 'Tandai dibaca', m.id]
  ])
}
function showBook(id) {
  const b = bookBy(id)
  dialog(
    b.title,
    `<p>${h(where(channel(b.c)))} · ${h(person(b.owner)?.name)}</p><p>${h(b.summary)}</p>${b.items.map((it, i) => row('step', it.done ? 'CheckSquare' : 'Square', it.title, id + ':' + i, '', it.done ? 'checked' : '')).join('')}<div class="line">${btn('xLink', 'ListTodo', 'Jadikan tugas', 'book:' + b.id, 'outline')}${btn('room', 'Hash', 'Kanal', b.c, 'outline')}${btn('finish', 'Check', b.done ? 'Buka kembali' : 'Selesaikan', b.id, 'primary')}</div>`
  )
}
async function postMessage(text, doc = '', c = state.c) {
  const here = c === state.c && state.page === 'room'
  const dest = draftKey()
  const r = await act(
    {
      op: 'send',
      text,
      doc,
      c,
      root: here ? state.drawer : '',
      quote: here && !doc ? chatQuoteId() : '',
      topic: here ? state.topic || (!doc && msg(chatQuoteId())?.topic) || '' : '',
      files: doc ? [] : pendingFile || []
    },
    false
  )
  if (!doc || (here && state.page === 'room' && $('#compose')?.value === text)) {
    stash.set(dest, '')
    chatQuotes.delete(dest)
    pendingFile = null
  }
  close()
  if (doc && !here) await navigate({ page: 'room', c })
  else {
    state.tab = 'Pesan'
    render(true)
    $('#compose')?.focus()
  }
  if (r.help) help()
  if (r.book) showBook(r.book)
}
function help() {
  dialog(
    'Pintasan dan perintah',
    `<p>Ctrl K atau / untuk mencari. Alt N untuk Catat cepat. Ctrl Shift L untuk membuka launcher. Shift I untuk kotak masuk. T untuk percakapan terbaru. C untuk menulis dan R untuk membalas. Esc untuk menutup dialog.</p><p>Ctrl Enter selalu mengirim pesan. Enter mengikuti pengaturan profil. Shift Enter membuat baris baru. Ctrl S menyimpan dokumen.</p><p>Gunakan perintah berikut di kotak pesan.</p><pre>/poll "Waktu rapat?" "Pagi" "Sore"
 /playbook Persetujuan desain
 /shrug pesan
 /me tindakan
 /echo pesan
 /header judul
 /purpose tujuan
 /status online
 /online /away /dnd /offline
 /help</pre>`
  )
}
function insert(s, left = '', right = '') {
  const t = $('#compose')
  if (!t) return
  const a = t.selectionStart,
    b = t.selectionEnd
  t.setRangeText(left + (t.value.slice(a, b) || s) + right, a, b, 'end')
  stash.set(draftKey(), t.value)
  syncChatField()
  t.focus()
}
