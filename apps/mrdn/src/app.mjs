const statusLabels = { online: 'Aktif', away: 'Sedang pergi', dnd: 'Jangan ganggu', offline: 'Luring' }
const kindMap = {
  writer: ['FileText', 'Dokumen'],
  spreadsheet: ['Sheet', 'Lembar kerja'],
  presentation: ['Presentation', 'Presentasi']
}
const emojis = '👍 👎 🙌 👏 🔥 🚀 ❤️ ✅ 👋 💡 🎉 🙏 💪 ☕ 🥳 😀 😊 😂 🤩 😮 😅 🙃 🤔 👀 🕒 📌 💯 📝'.split(' ')
const state = {
  page: 'room',
  c: 'launch',
  tab: 'Pesan',
  topic: '',
  drawer: '',
  details: false,
  filter: '',
  panel: false,
  team: 'orbit',
  inbox: 'Belum dibaca'
}
let editDoc,
  editTimer,
  dirty = false,
  pendingFile = null,
  previous = [],
  next = [],
  slideNum = 0,
  cell = 'A1',
  formAction = null
const person = (id) => view?.users.find((u) => u.id === id)
const active = () => view.channels.find((x) => x.id === state.c)
const channel = (k) => view.channels.find((x) => x.id === k)
const docBy = (k) => view.docs.find((x) => x.id === k)
const msg = (k) => view.msgs.find((x) => x.id === k)
const bookBy = (k) => view.books.find((x) => x.id === k)
const nameC = (c) =>
  c?.dm
    ? c.members
        .filter((i) => i !== ID)
        .map((i) => person(i)?.name)
        .join(', ')
    : c?.name
const team = () => view.teams.find((t) => t.id === state.team) || view.teams[0]
const where = (c) => (c.dm ? '' : '#') + nameC(c)
const mentions = (m) => hasMention(m, person(ID))
const unread = (m) => {
  if (!teamMatch(m.c) || view.me.unsub?.includes(m.c)) return false
  if (view.me.classicRead && (m.root || m.time <= Number(view.me.lastRead?.[m.c] || 0))) return false
  const policy = view.me.policies[policyKey(m.c, m.topic)]
  return (
    m.u !== ID &&
    !view.me.read.includes(m.id) &&
    policy !== 'mute' &&
    (!view.me.muted.includes(m.c) || ['follow', 'unmute'].includes(policy))
  )
}
const roomMsgs = () => view.msgs.filter((x) => x.c === state.c).sort((a, b) => a.time - b.time)
const visibleDocs = () => view.docs.filter((x) => x.to.includes(state.c))
const roots = () => roomMsgs().filter((m) => !m.root && (!state.topic || eq(state.topic, m.topic)))
const roomBooks = () => view.books.filter((b) => b.c === state.c)
const searchMsgs = (q) => combinedSearch(view, q)
const time = (t) =>
  new Date(t)
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: !!view?.me.clock })
    .replace('.', ':')
const day = (t) =>
  new Date().toDateString() === new Date(t).toDateString()
    ? 'Hari ini'
    : new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const escAttr = h
const topicGroups = () => {
  const groups = new Map()
  for (const m of roomMsgs().slice().reverse()) {
    if (!m.topic) continue
    const key = m.topic.toLowerCase()
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(m)
  }
  return [...groups.values()]
}
const btn = (act, ic, label = '', value = '', cls = 'bare', title = label, size = 18) =>
  `<button type="button" class="${cls}" data-a="${act}" data-v="${h(value)}" title="${h(title)}" aria-label="${h(title)}">${ic ? icon(ic, size) : ''}${label ? h(label) : ''}</button>`
const ib = (a, i, t, v = '', s = 18, cls = 'iconbtn') => btn(a, i, '', v, cls, t, s)
const row = (act, ic, label, value = '', suffix = '', cls = '') =>
  `<button class="row ${cls}" data-a="${act}" data-v="${h(value)}">${typeof ic === 'string' && ic.startsWith('<') ? ic : icon(ic, 18)}<span class="ellipsis">${h(label)}</span>${suffix}</button>`
const count = (n) => (n ? `<span class="badge">${n}</span>` : '')
const empty = (i, t) => `<div class="empty">${icon(i, 31)}<span>${h(t)}</span></div>`
const dt = (n, d = '') => (n === 1 ? '1 ' + d : n + ' ' + d)
const fileIcon = (k) => `<span class="fileIcon ${k}">${icon(kindMap[k]?.[0] || 'File', 21)}</span>`
const draftKey = () => [ID, state.c, state.topic, state.drawer].join(':')
const draft = () => stash.get(draftKey()) || ''
function sidebar() {
  const primary = [
    ['tools', 'LayoutGrid', tr('Ruang kerja', 'Workspace')],
    ['today', 'Sun', tr('Hari ini', 'Today')],
    ['room', 'MessageCircle', tr('Pesan', 'Messages')],
    ['inbox', 'Inbox', 'Kotak masuk', view.msgs.filter(unread).length],
    ['threads', 'MessagesSquare', 'Utas'],
    ['saved', 'Bookmark', 'Tersimpan'],
    ['docs', 'FolderClosed', 'Dokumen'],
    ['books', 'ListChecks', 'Playbook'],
    ['tasks', 'ListTodo', tr('Tugas & waktu', 'Tasks & time')],
    ['notes', 'NotebookPen', 'Catatan']
  ]
  const chans = view.channels.filter((c) => c.team === team().id && !view.me.unsub?.includes(c.id))
  const selectC = (c) => (state.page === 'room' && state.c === c.id ? 'selected' : '')
  const stats = channelCounts(view)
  const n = (c) => mentionChip(stats.get(c.id).mention_count) + count(stats.get(c.id).unread_count)
  const favorites = chans.filter((c) => view.me.stars.includes(c.id))
  const part = (id, title, a, items) =>
    `<div class="navpart"><div class="navhead">${btn('fold', folded(id) ? 'ChevronRight' : 'ChevronDown', title, id, 'bare', title, 14)}${a ? ib(a, 'Plus', 'Tambah ' + title.toLowerCase(), '', 17) : icon('Star', 14)}</div>${folded(id) ? '' : items}</div>`
  return `<aside id="sidebar">
 <div class="logo">${brand}${productLockup}${ib('collapse', 'PanelLeft', 'Tutup navigasi', '', 19)}</div>
 <button class="workspace" data-a="workspaces"><span class="sbox">${icon('Layers', 21)}</span><span class="ellipsis">${h(team().name)}</span>${icon('ChevronsUpDown', 16)}</button>
 <nav>${primary.map(([k, i, t, num]) => row('go', i, t, k, count(num), state.page === k || (k === 'tools' && ['reader', 'weather', 'media'].includes(state.page)) || (k === 'tasks' && ['habits', 'time', 'projects'].includes(state.page)) || (state.page === 'editor' && k === 'docs') ? 'selected' : '')).join('')}
 ${row('@lTools', 'Boxes', 'Alat dan data')}
 ${favorites.length ? part('favorites', 'Favorit', '', favorites.map((c) => row('room', c.dm ? 'MessageSquare' : colorIcon(c), nameC(c), c.id, (view.me.muted.includes(c.id) ? icon('BellOff', 14) : '') + n(c), selectC(c))).join('')) : ''}
 ${part(
   'rooms',
   'Kanal',
   'addchan',
   chans
     .filter((c) => !c.dm && !favorites.includes(c))
     .map((c) =>
       row(
         'room',
         colorIcon(c),
         c.name,
         c.id,
         (view.me.muted.includes(c.id)
           ? icon('BellOff', 14)
           : view.me.stars.includes(c.id)
             ? icon('Star', 14)
             : '') + n(c),
         selectC(c)
       )
     )
     .join('')
 )}
 ${part(
   'private',
   'Pesan langsung',
   'dm',
   chans
     .filter((c) => c.dm && !favorites.includes(c))
     .map((c) =>
       row(
         'room',
         c.members.length > 2
           ? 'Users'
           : av(
               c.members.find((i) => i !== ID),
               25,
               true
             ),
         nameC(c),
         c.id,
         n(c),
         selectC(c)
       )
     )
     .join('')
 )}</nav>
 <div class="profile"><button data-a="profile">${av(ID, 36, true)}<span class="ellipsis">${h(person(ID).name)}<small>${statusLabels[person(ID).status]}</small></span></button>${ib('settings', 'Settings', 'Pengaturan', '', 19)}</div></aside><button class="veil" aria-label="Tutup navigasi" data-a="collapse"></button>`
}
function topbar() {
  return workspaceBar()
}
function markdown(s, c = active()) {
  return richText(s, true, '', c)
}
function docLine(d, small = false) {
  const desc =
    d.kind === 'presentation'
      ? d.presentation.slides.length + ' slide'
      : day(d.updatedAt) + ' · ' + time(d.updatedAt)
  return `<button class="fileline" data-a="editDoc" data-v="${d.id}">${fileIcon(d.kind)}<span class="ellipsis"><strong class="ellipsis">${h(d.title)}</strong><small>${kindMap[d.kind][1]} · ${desc}</small></span>${small ? '' : icon('ChevronRight', 16)}</button>`
}
function attached(d) {
  if (!d) return ''
  return `<div class="posted">${d.kind === 'presentation' ? `<button class="thumb" aria-label="Buka presentasi" data-a="editDoc" data-v="${d.id}">${pageSlide(d.presentation.slides[0], d.presentation.theme, true)}</button>` : ''}<div class="line">${docLine(d, true)}${ib('downloadDoc', 'Download', 'Unduh dokumen', d.id)}</div></div>`
}
function message(m, thread = false, heading = false, prev = null) {
  const grouped =
    prev &&
    !m.system &&
    !prev.system &&
    prev.u === m.u &&
    prev.topic === m.topic &&
    prev.bot === m.bot &&
    m.time - prev.time < 300000 &&
    day(prev.time) === day(m.time)
  const u = person(m.u),
    replies = view.msgs.filter((k) => k.root === m.id)
  const reacts = m.rx
    .map((r, i) =>
      btn(
        'reaction',
        '',
        r.e + ' ' + r.by.length,
        m.id + ':' + i,
        'react ' + (r.by.includes(ID) ? 'own' : ''),
        r.by.map((x) => person(x)?.name).join(', ')
      )
    )
    .join('')
  const acts =
    ib('emoji', 'SmilePlus', 'Beri reaksi', m.id, 16) +
    (!thread ? ib('thread', 'MessageSquare', 'Balas di utas', m.id, 16) : '') +
    ib('save', 'Bookmark', 'Simpan pesan', m.id, 16, view.me.saved.includes(m.id) ? 'iconbtn focus' : 'iconbtn') +
    ib('options', 'Ellipsis', 'Pilihan pesan', m.id)
  const poll = m.poll
    ? `<div class="poll">${m.poll.map((o, i) => btn('vote', o.by.includes(ID) ? 'CircleCheck' : 'Circle', o.label + ' · ' + o.by.length, m.id + ':' + i, 'outline ' + (o.by.includes(ID) ? 'focus' : ''))).join('')}</div>`
    : ''
  return `<article tabindex="0" class="message${grouped ? ' grouped' : ''}" id="${thread ? 'th' : 'm'}-${m.id}">${heading ? `<button class="context" data-a="locate" data-v="${m.id}">${h(where(channel(m.c)))}${m.topic ? ' / ' + h(m.topic) : ''}</button>` : ''}
 <div class="msgrow"><button class="avatarbtn" aria-label="Lihat profil ${h(u?.name)}" data-a="person" data-v="${m.u}">${m.bot ? icon('Bot', 30) : av(m.u, thread ? 32 : 39)}</button>
 <div class="msgbody"><div class="by"><b>${h(m.bot ? 'MRDN Bot' : memberLabel(u))}</b><time>${time(m.time)}</time>${m.system ? '<small>Aktivitas kanal</small>' : ''}${m.edited ? '<small>disunting</small>' : ''}${m.pin ? icon('Pin', 13) : ''}${m.topic && !state.topic && !thread && !heading ? btn('topic', '', m.topic, m.topic, 'topiclink') : ''}</div>
 ${m.text ? `<div class="copy">${markdown(m.text, channel(m.c))}</div>` : ''}
 ${poll}${m.doc ? attached(docBy(m.doc)) : ''}${m.book ? progress(bookBy(m.book)) : ''}
 ${attachmentStrip(m)}
 ${reacts ? `<div class="reacts">${reacts}${ib('emoji', 'SmilePlus', 'Beri reaksi', m.id, 16, 'iconbtn moreemoji')}</div>` : ''}
 ${!thread && replies.length ? `<button class="reply" data-a="thread" data-v="${m.id}">${pile([...new Set(replies.map((r) => r.u))], 3, 21)}${replies.length} balasan ${count(threadLeft(view.msgs, m.id, ID, view.me))} <small>Terakhir ${time(replies.at(-1).time)}</small></button>` : ''}</div>
 <div class="actions">${acts}</div></div></article>`
}
function progress(b) {
  if (!b) return ''
  const n = b.items.filter((k) => k.done).length
  return `<button class="progress" data-a="book" data-v="${b.id}"><strong>${h(b.title)}</strong><div><span>${b.done ? 'Selesai' : n + ' dari ' + b.items.length + ' selesai'}</span><b>${Math.round((n * 100) / b.items.length)}%</b></div><progress max="${b.items.length}" value="${n}"></progress></button>`
}
function details() {
  const c = active(),
    root = msg(state.drawer)
  if (root)
    return `<aside class="details thread"><div class="paneltitle">Utas${ib('follow', 'Bell', 'Ikuti atau berhenti mengikuti utas', root.id, 18, view.me.follow.includes(root.id) ? 'iconbtn focus' : 'iconbtn')}${ib('closepanel', 'X', 'Tutup utas')}</div><div class="scroll" id="threadscroll">${chatBubble(root, null, true)}<div class="break">Balasan</div>${view.msgs
      .filter((m) => m.root === root.id)
      .map((m, i, all) => chatBubble(m, all[i - 1], true))
      .join('')}</div>${compose(true)}</aside>`
  const groups = topicGroups().filter((g) => !g[0].topic.startsWith('✔ ')),
    docs = visibleDocs()
  return `<aside class="details"><div class="paneltitle">Detail ${c.dm ? 'percakapan' : 'kanal'}${ib('closepanel', 'X', 'Tutup detail', '', 19)}</div>
 <div class="scroll info">
 <section><h3>Tentang ${c.owner === ID && !c.dm ? ib('editChannel', 'Pencil', 'Sunting kanal', '', 15) : ''}</h3><p>${h(c.dm ? nameC(c) : c.about || 'Belum ada deskripsi.')}</p></section>
 ${
   c.dm
     ? ''
     : `<section><h3>Topik aktif${btn('tab', '', 'Lihat semua', 'Topik', 'textbtn')}</h3>${
         groups
           .slice(0, 3)
           .map((g, i) =>
             row(
               'topic',
               `<i class="bubble b${i}">${icon('MessageSquare', 15)}</i>`,
               g[0].topic,
               g[0].topic,
               `<small>${g.length}</small>`
             )
           )
           .join('') || '<p>Belum ada topik.</p>'
       }</section>`
 }
 <section><h3>Dokumen terkait${ib('share', 'Plus', 'Bagikan dokumen')}</h3>${
   docs
     .slice(0, 3)
     .map((d) => docLine(d, true))
     .join('') || '<p>Belum ada dokumen.</p>'
 }${docs.length > 3 ? btn('tab', '', 'Semua berkas', 'Berkas', 'textbtn') : ''}</section>
 <section><h3>Playbook${ib('addBook', 'Plus', 'Mulai playbook')}</h3>${roomBooks().map(progress).join('') || '<p>Belum ada playbook.</p>'}</section>
 </div></aside>`
}
function room() {
  const c = active()
  const groups = topicGroups()
  const feed = state.tab === 'Pesan' ? chatFeed() : ''
  const topics = groups
    .map(
      (g) =>
        `<div class="topicrow">${row('topic', g[0].topic.startsWith('✔ ') ? 'CircleCheck' : 'MessageSquare', g[0].topic, g[0].topic, `<small>${g.length} pesan</small>`)}${ib('topicOpts', 'Ellipsis', 'Kelola topik', g[0].id)}</div>`
    )
    .join('')
  const files =
    visibleDocs()
      .map((d) => docLine(d))
      .join('') +
    roomMsgs()
      .filter((m) => asList(m).length)
      .map(attachmentStrip)
      .join('')
  const special =
    state.tab === 'Topik'
      ? topics
      : state.tab === 'Berkas'
        ? files
        : roomMsgs()
            .filter((m) => m.pin)
            .map((m) => message(m, false, true))
            .join('')
  return `<div class="room glassRoom ${chatListOpen ? 'listOpen' : ''} ${state.panel || state.drawer ? 'overlay' : ''}">${chatSidebar()}<div class="conversation">${headerRoom(c)}
 ${state.topic ? `<div class="topicbar">${icon('MessagesSquare', 16)}${h(state.topic)}${ib('topicOpts', 'Ellipsis', 'Kelola topik', roots()[0]?.id)}${ib('tab', 'X', 'Tutup topik', 'Pesan')}</div>` : ''}
 <div id="feed" class="scroll ${state.tab !== 'Pesan' ? 'listing' : ''}">${state.tab === 'Pesan' ? feed || empty('MessageSquare', 'Belum ada pesan. Mulai percakapan.') : special || empty('Inbox', 'Belum ada ' + state.tab.toLowerCase() + '.')}</div>
 ${state.tab === 'Pesan' && !state.drawer ? compose() : state.tab === 'Topik' ? btn('chooseTopic', 'Plus', 'Mulai topik', '', 'outline lower') : state.tab === 'Berkas' ? btn('share', 'Plus', 'Bagikan dokumen', '', 'outline lower') : ''}
 </div>${state.details || state.drawer ? details() : ''}</div>`
}
