// Rooms share the workspace's channel, draft and message stores.
let chatListOpen = false,
  chatFilter = 'Semua',
  chatQuery = '',
  chatCapture
const chatQuotes = new Map()
function resetChat() {
  stopChatCapture()
  chatListOpen = false
  chatFilter = 'Semua'
  chatQuery = ''
  chatQuotes.clear()
  document.body.classList.remove('navopen')
}
const chatPaths = {
  Mic: '<rect x="8.3" y="2" width="7.4" height="12.8" rx="3.7"/><path d="M4.6 10.9a7.4 7.4 0 0 0 14.8 0M12 18.3V22"/>',
  Camera:
    '<path d="m8 6 1.5-2h5L16 6h3.4A2.6 2.6 0 0 1 22 8.6v9a2.6 2.6 0 0 1-2.6 2.6H4.6A2.6 2.6 0 0 1 2 17.6v-9A2.6 2.6 0 0 1 4.6 6z"/><circle cx="12" cy="13" r="3.8"/>',
  Gif: '<rect x="3" y="3" width="18" height="18" rx="5"/><path stroke-width="1.5" d="M10 10a2.35 2.35 0 1 0 0 4v-2H9m3.4-2.1v4.2m2.9 0V9.9h2.6M15.3 12h2"/>',
  Photos:
    '<g transform="rotate(-9 10 14)"><rect x="2.8" y="6.7" width="15" height="14.5" rx="3.4"/><path d="m3.3 16.1 4.4-3.5 9.3 6.8"/><circle cx="13.5" cy="11" r="1" fill="currentColor" stroke="none"/></g><path d="M9 3.2c.8-.8 1.6-1.1 3.5-.9l5.9 1A3.6 3.6 0 0 1 21.5 8l-1.1 6.1"/>',
  Down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  Add: '<path d="M4 12h16M12 4v16"/>',
  Stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'
}
function chatIcon(name, size = 23) {
  return chatPaths[name]
    ? `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${chatPaths[name]}</svg>`
    : icon(name, size)
}
function chatBtn(a, glyph, label, value = '', cls = '', size = 23, extra = '') {
  return `<button class="chatBtn ${cls}" type="button" title="${h(label)}" aria-label="${h(label)}" data-a="${a}" data-v="${h(value)}" ${extra}>${chatIcon(glyph, size)}</button>`
}
function chatNavigation() {
  return `<nav class="chatFoot" aria-label="Ruang kerja">
 <button type="button" data-a="profile" title="Profil" aria-label="Profil">${av(ID, 34)}</button>
 ${chatBtn('go', 'CalendarDays', 'Hari ini', 'today', '', 21)}
 ${chatBtn('go', 'LayoutGrid', 'Ruang kerja', 'tools', '', 21)}
 ${chatBtn('notifications', 'Bell', 'Notifikasi', '', 'chatBell' + (view.msgs.some(unread) ? ' hasNew' : ''), 21)}
 ${chatBtn('settings', 'Settings', 'Pengaturan', '', '', 21)}
 </nav>`
}
const chatPeer = (c) => (c.dm && c.members.length === 2 ? c.members.find((k) => k !== ID) : null)
const chatName = (c) => (chatPeer(c) ? memberLabel(person(chatPeer(c))) : nameC(c))
const chatLine = (m) =>
  (m?.text || docBy(m?.doc)?.title || asList(m)[0]?.name || (m?.book ? 'Playbook' : ''))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160)
function roomFace(c, size = 46) {
  const id = chatPeer(c)
  return id
    ? av(id, size)
    : `<span class="roomHash" style="--face:${size}px;--hue:${[210, 167, 267, 22, 335, 189][[...c.id].reduce((a, b) => a + b.charCodeAt(0), 0) % 6]}">${icon(c.dm ? 'Users' : c.private ? 'Lock' : 'Hash', Math.round(size * 0.48))}</span>`
}
function chatRows() {
  const last = new Map()
  for (const m of view.msgs) if (!last.has(m.c) || last.get(m.c).time <= m.time) last.set(m.c, m)
  const stats = channelCounts(view)
  const search = chatQuery.toLocaleLowerCase().trim()
  const choices = view.channels.filter(
    (c) =>
      c.team === team().id &&
      !view.me.unsub?.includes(c.id) &&
      (chatFilter === 'Semua' || (chatFilter === 'Langsung' ? c.dm : !c.dm)) &&
      (chatName(c) + ' ' + chatLine(last.get(c.id))).toLocaleLowerCase().includes(search)
  )
  choices.sort(
    (a, b) =>
      Number(view.me.stars.includes(b.id)) - Number(view.me.stars.includes(a.id)) ||
      (last.get(b.id)?.time || 0) - (last.get(a.id)?.time || 0)
  )
  return (
    choices
      .map((c) => {
        const m = last.get(c.id),
          n = stats.get(c.id)?.unread_count || 0,
          chosen = c.id === state.c
        const stamp = m
          ? day(m.time) === 'Hari ini'
            ? time(m.time).replace(':', '.')
            : new Date(m.time).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
          : ''
        return `<button class="chatRow ${chosen ? 'picked' : ''} ${n ? 'unseen' : ''}" data-a="room" data-v="${h(c.id)}" ${chosen ? 'aria-current="true"' : ''}>
 ${roomFace(c)}
 <span class="chatSummary"><span><b class="ellipsis">${h(chatName(c))}</b>${view.me.stars.includes(c.id) ? icon('Star', 14) : ''}<time>${h(stamp)}</time></span>
 <span><span class="ellipsis">${h(m ? (m.u === ID ? 'Anda · ' : '') + chatLine(m) : c.about || 'Mulai percakapan')}</span>${view.me.muted.includes(c.id) ? icon('BellOff', 15) : n ? `<span class="unseenDot" aria-label="${n} belum dibaca"></span>` : ''}</span></span></button>`
      })
      .join('') || empty('Search', 'Percakapan tidak ditemukan')
  )
}
function chatSidebar() {
  return `<aside class="chatIndex" aria-label="Percakapan">
 <div class="chatIndexTitle"><button class="chatBrand" data-a="collapse" title="MRDN · Meridian | Sphere 360°" aria-label="Buka ruang kerja">${brand}${productLockup}${icon('ChevronDown', 16)}</button>${chatBtn('search', 'Command', 'Cari di ruang kerja', '', 'chatCommand', 18)}</div>
 <div class="chatListTitle"><h1>Percakapan</h1>${chatBtn('dm', 'SquarePen', 'Pesan baru', '', 'chatNew', 19)}</div>
 <label class="chatFind">${icon('Search', 18)}<input id="chatFind" aria-label="Cari percakapan" placeholder="Cari percakapan" type="search" value="${h(chatQuery)}" autocomplete="off"></label>
 <div class="chatFilters">${['Semua', 'Langsung', 'Kanal'].map((k) => `<button type="button" data-a="@gFilter" data-v="${k}" aria-pressed="${chatFilter === k}">${k}</button>`).join('')}</div>
 <div class="scroll" id="chatRows">${chatRows()}</div>${chatNavigation()}</aside>`
}
function chatWork() {
  const visible = new Set(roomMsgs().map((m) => 'msg:' + m.id))
  return work().tasks.filter((t) => !t.deleted && visible.has(t.source))
}
function chatTaskList() {
  const tasks = chatWork().sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done'))
  const count = tasks.filter((t) => t.status !== 'done').length
  dialog(
    'Tugas saya',
    `<div class="chatTaskCaption">${h(chatName(active()))} · ${count} belum selesai</div>
 ${tasks.map((t) => row('xOpen', t.status === 'done' ? 'CircleCheck' : 'Circle', t.title, t.id, t.dueDate ? `<small>${h(t.dueDate)}</small>` : '')).join('')}
 ${!tasks.length ? '<p>Pilih pesan untuk dijadikan tugas pribadi. Pesan aslinya tetap terhubung di agenda.</p>' : ''}
 ${btn('@gPick', 'Plus', 'Pilih pesan', '', 'primary')}`
  )
}
function chatTaskPick() {
  const entries = roomMsgs()
    .filter((m) => !m.system && chatLine(m))
    .reverse()
  dialog(
    'Pilih pesan',
    `<label class="chatFind">${icon('Search', 18)}<input type="search" id="taskFind" aria-label="Cari pesan" placeholder="Cari isi pesan"></label>
 <div id="taskPickRows">${entries.map((m) => row('@gTask', av(m.u, 28), chatLine(m), m.id, `<small>${h(time(m.time))}</small>`)).join('')}</div>
 <p id="taskNoMatch" ${entries.length ? 'hidden' : ''}>Tidak ada pesan yang sesuai.</p>`
  )
}
function chatTaskForm(mid) {
  const m = need(msg(mid), 'Pesan tidak tersedia.')
  need(m.c === state.c, 'Pesan berada di percakapan lain.')
  const source = 'msg:' + mid,
    existing = work().tasks.find((t) => t.source === source)
  if (existing && !existing.deleted) return plannerAction('xOpen', existing.id)
  if (existing)
    return confirmOp(
      'Pulihkan tugas?',
      'Tugas dari pesan ini ada di sampah. Pulihkan untuk melihatnya lagi.',
      () => commit('task', { source }),
      'Pulihkan'
    )
  const dest = state.c,
    owner = ID
  return dialog(
    'Jadikan tugas',
    `<p class="chatTaskCaption">${h(chatName(active()))} · Hanya untuk Anda</p>` +
      input('Judul', 'title', chatLine(m).slice(0, 140), 'required maxlength="140"') +
      input('Tenggat', 'dueDate', '', '', 'date'),
    async (data) => {
      need(dest === state.c && ID === owner && msg(mid)?.c === dest, 'Percakapan berubah.')
      await commit('task', { title: required(data.title, 140), dueDate: data.dueDate || '', source })
      hint('Tugas tersimpan dan terhubung ke pesan.')
    },
    'Simpan tugas'
  )
}
function headerRoom(c) {
  const peer = chatPeer(c)
  const todo = chatWork().filter((t) => t.status !== 'done').length
  const sub = c.call?.length
    ? 'Sesi lokal · ' + c.call.length + ' peserta'
    : peer
      ? statusLabels[person(peer)?.status]
      : c.members.length + ' anggota'
  const tabs =
    !peer || state.tab !== 'Pesan'
      ? `<div class="tabs">${[['Pesan', 'MessageSquare'], ...(!c.dm ? [['Topik', 'MessagesSquare']] : []), ['Berkas', 'Folder'], ['Sematan', 'Pin']].map(([name, ic]) => btn('tab', ic, name, name, 'bare ' + (name === state.tab ? 'current' : ''), name, 16)).join('')}</div>`
      : ''
  return `<div class="chatHead"><div class="chatHeadLine">
 ${chatBtn('@gList', 'ChevronLeft', 'Kembali ke daftar pesan', '', 'chatBack', 24)}
 <button class="chatContact" data-a="roommenu" type="button" title="Pilihan percakapan">${roomFace(c, 42)}<span><b class="ellipsis">${h(chatName(c))}</b><small class="ellipsis ${peer && person(peer)?.status === 'online' ? 'available' : ''}">${h(sub)}</small></span></button>
 <div class="chatCalls">
 <button type="button" class="roomTasks" data-a="@gTasks" aria-label="Tugas saya di percakapan ini" title="Tugas saya di percakapan ini">${icon('CircleCheckBig', 19)}<span>Tugas</span>${todo ? `<b>${todo}</b>` : ''}</button>
 ${chatBtn('@gCall', 'Phone', 'Panggilan lokal', '', '', 20)}
 ${chatBtn('roommenu', 'Ellipsis', 'Pilihan percakapan', '', 'chatMore', 22)}
 </div></div>
 ${c.header ? `<div class="subheading ellipsis">${h(c.header)}</div>` : ''}${tabs}</div>`
}
function chatFeed() {
  return roots()
    .map((m, i, all) => {
      const prev = all[i - 1]
      const sep = !prev || day(m.time) !== day(prev.time) || m.time - prev.time >= 1800000
      return (
        (sep
          ? `<div class="break"><span>${h(day(m.time))} ${h(time(m.time).replace(':', '.'))}</span></div>`
          : '') + chatBubble(m, prev)
      )
    })
    .join('')
}
function chatReference(q) {
  const label = q.u === ID ? 'Anda' : q.bot ? 'MRDN Bot' : memberLabel(person(q.u))
  return `<button type="button" class="chatQuote" data-a="@gFind" data-v="${h(q.id)}" aria-label="Lihat pesan asal dari ${h(label)}" title="Lihat pesan asal"><span>${icon('Reply', 14)}${h(label)}</span><span class="ellipsis">${h(chatLine(q))}</span></button>`
}
function chatBubble(m, prev, thread = false) {
  const mine = m.u === ID,
    c = channel(m.c),
    peer = chatPeer(c),
    u = person(m.u)
  const grouped =
    prev &&
    !prev.system &&
    !m.system &&
    m.u === prev.u &&
    prev.topic === m.topic &&
    prev.bot === m.bot &&
    m.time - prev.time < 300000 &&
    day(prev.time) === day(m.time) &&
    !m.quote &&
    !m.pin &&
    !m.edited
  const q = m.quote ? msg(m.quote) : null
  const sender = m.bot ? 'MRDN Bot' : memberLabel(u)
  const replies = thread ? [] : view.msgs.filter((k) => k.root === m.id)
  const linked = work().tasks.find((t) => t.source === 'msg:' + m.id && !t.deleted)
  const reactions = m.rx
    .map((r, i) =>
      btn(
        'reaction',
        '',
        r.e + ' ' + r.by.length,
        m.id + ':' + i,
        'react ' + (r.by.includes(ID) ? 'own' : ''),
        r.by.map((k) => person(k)?.name).join(', ')
      )
    )
    .join('')
  const meta =
    !grouped && (!peer || m.pin || m.edited || m.system)
      ? `<div class="chatMeta">${!mine && !peer ? btn('person', '', sender, m.u, 'chatUser') : ''}${m.system ? 'Aktivitas kanal' : ''}${m.pin ? icon('Pin', 13) : ''}${m.edited ? 'disunting' : ''}${m.topic && !state.topic && !thread ? btn('topic', '', m.topic, m.topic, 'topiclink') : ''}<time>${h(time(m.time))}</time></div>`
      : ''
  const actions =
    chatBtn('@gQuote', 'Reply', 'Balas pesan', m.id, '', 17) +
    chatBtn('emoji', 'SmilePlus', 'Beri reaksi', m.id, '', 17) +
    chatBtn('@gTask', 'CircleCheckBig', 'Jadikan tugas', m.id, '', 17) +
    chatBtn('options', 'Ellipsis', 'Pilihan pesan', m.id, '', 18)
  return `<article tabindex="0" class="chatItem ${mine ? 'outgoing' : 'incoming'} ${grouped ? 'together' : ''}" id="${thread ? 'th' : 'm'}-${h(m.id)}" data-chat="${h(m.id)}" aria-label="${h(sender)}, ${h(time(m.time))}">
 ${!mine && !peer ? `<button class="chatFace" data-a="person" data-v="${h(m.u)}" aria-label="Lihat profil ${h(sender)}">${m.bot ? icon('Bot', 30) : av(m.u, 32)}</button>` : ''}
 <div class="chatStack">${meta}
 ${
   m.text || m.quote
     ? `<div class="chatBody">${m.quote ? (q && q.c === m.c ? chatReference(q) : '<small>Pesan asal tidak tersedia</small>') : ''}
 ${m.text ? `<div class="copy chatText" title="${h(time(m.time))}">${markdown(m.text, c)}</div>` : ''}
 </div>`
     : ''
 }
 ${m.poll ? `<div class="poll">${m.poll.map((o, i) => btn('vote', o.by.includes(ID) ? 'CircleCheck' : 'Circle', o.label + ' · ' + o.by.length, m.id + ':' + i, 'outline ' + (o.by.includes(ID) ? 'focus' : ''))).join('')}</div>` : ''}
 ${m.doc ? attached(docBy(m.doc)) : ''}${m.book ? progress(bookBy(m.book)) : ''}${attachmentStrip(m)}
 ${linked ? `<button type="button" class="chatLinked" data-a="xOpen" data-v="${h(linked.id)}">${icon(linked.status === 'done' ? 'CircleCheck' : 'ListTodo', 16)}<span class="ellipsis">${linked.status === 'done' ? 'Selesai' : 'Tugas'} · ${h(linked.title)}</span></button>` : ''}
 ${reactions ? `<div class="reacts">${reactions}</div>` : ''}
 ${replies.length ? `<button class="reply" data-a="thread" data-v="${h(m.id)}">${pile([...new Set(replies.map((r) => r.u))], 3, 21)}${replies.length} balasan ${count(threadLeft(view.msgs, m.id, ID, view.me))}</button>` : ''}</div>
 <div class="chatHover">${actions}</div></article>`
}
function chatQuoteId() {
  const q = msg(chatQuotes.get(draftKey()))
  return q && q.c === state.c && (state.drawer ? q.id === state.drawer || q.root === state.drawer : !q.root)
    ? q.id
    : ''
}
function compose(thread = false) {
  const q = msg(chatQuoteId())
  return `<div class="chatCompose ${thread ? 'chatThreadCompose' : ''}">
 ${!thread ? chatBtn('@gDown', 'Down', 'Ke pesan terbaru', '', 'chatDown', 23, 'hidden') : ''}
 <div id="typing" role="status"></div><div id="suggestions"></div>
 ${q ? `<div class="chatDraftRef">${chatReference(q)}${chatBtn('@gCancel', 'X', 'Batal membalas', '', '', 18)}</div>` : ''}
 ${pendingFile ? `<div class="line pending">${icon('Paperclip', 16)}<span class="ellipsis">${h(pendingFile.map((f) => f.name).join(', '))}</span>${chatBtn('clearfile', 'X', 'Batal melampirkan', '', '', 18)}</div>` : ''}
 <div class="chatInput">
 ${chatBtn('attach', 'Add', 'Tambahkan ke pesan', '', 'addRound', 22, 'id="glassAdd" aria-controls="chatPopup" aria-expanded="false" aria-haspopup="dialog"')}
 <div class="chatPill">
 <textarea id="compose" maxlength="12000" placeholder="${thread ? 'Balas di utas' : 'Tulis pesan…'}" aria-label="Tulis pesan" rows="1">${h(draft())}</textarea>
 ${!thread && !active().dm ? chatBtn('chooseTopic', 'MessagesSquare', 'Pilih topik', '', 'chatTopic', 20) : ''}
 ${thread ? chatBtn('@gTools', 'Ellipsis', 'Alat pesan', '', '', 21) : chatBtn('smile', 'Smile', 'Emoji', '', 'chatSmile', 21)}
 ${chatBtn('@gVoice', 'Mic', 'Rekam pesan suara', '', 'chatMic', 20)}
 ${chatBtn('send', 'SendHorizontal', 'Kirim pesan', '', 'chatSend', 19)}</div>
 </div>
 <div id="chatPopup" aria-label="Tambahkan ke pesan" role="dialog" hidden>
 <div class="chatMedia">${[
   ['Photo', 'Photos', 'Foto'],
   ['Camera', 'Camera', 'Kamera'],
   ['File', 'Folder', 'Berkas'],
   ['Gif', 'Gif', 'GIF']
 ]
   .map(
     ([a, i, label]) => `<button type="button" data-a="@g${a}"><span>${chatIcon(i, 22)}</span>${label}</button>`
   )
   .join('')}</div>
 <div class="chatShortcuts">${[
   ['@gMeet', 'CalendarDays', 'Jadwalkan pertemuan'],
   ['share', 'FileText', 'Bagikan dokumen'],
   ['@gPick', 'CircleCheckBig', 'Buat tugas dari pesan']
 ]
   .map(([a, i, label]) => btn(a, i, label, '', 'chatShortcut'))
   .join('')}</div>
 </div></div>`
}

function syncChatField() {
  const t = $('#compose')
  if (t) t.closest('.chatPill')?.classList.toggle('ready', !!(t.value.trim() || pendingFile?.length))
}
function dismissChatPop() {
  const p = $('#chatPopup')
  if (p) p.hidden = true
  $('#glassAdd')?.setAttribute('aria-expanded', 'false')
}
function updateChatDown() {
  const f = $('#feed'),
    button = $('.chatDown')
  if (f && button) button.hidden = f.scrollHeight - f.clientHeight - f.scrollTop < 70
}
function mountChat() {
  syncChatField()
  const input = $('#compose')
  if (input?.value) input.style.height = Math.min(input.scrollHeight, 132) + 'px'
  const f = $('#feed')
  f?.addEventListener('scroll', updateChatDown, { passive: true })
  updateChatDown()
  if ($('#chatRows .picked')) {
    const r = $('#chatRows'),
      sel = $('.picked', r)
    if (sel.offsetTop + sel.offsetHeight > r.clientHeight)
      r.scrollTop = Math.max(0, sel.offsetTop - r.clientHeight / 2)
  }
  if (chatListOpen) document.body.classList.remove('navopen')
}
function chatQuotePress(id) {
  const q = msg(id)
  if (state.drawer && q && !q.root && q.c === state.c && q.id !== state.drawer) {
    if (pendingFile?.length) return hint('Selesaikan lampiran utas terlebih dahulu.')
    state.drawer = ''
    state.panel = false
  }
  if (!q || q.c !== state.c || (state.drawer ? q.id !== state.drawer && q.root !== state.drawer : !!q.root))
    return hint('Pesan asal tidak tersedia di sini.')
  chatQuotes.set(draftKey(), id)
  close()
  render()
  $('#compose')?.focus()
}
function chatMeeting() {
  const dest = draftKey()
  const now = new Date(Date.now() + 3600000)
  const local = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  return dialog(
    'Bertemu',
    input('Judul', 'title', '', 'required maxlength="100" placeholder="Nama pertemuan"') +
      input('Waktu setempat', 'start', local, 'required', 'datetime-local') +
      input('Tempat atau tautan', 'place', '', 'maxlength="220"') +
      '<p>Undangan kalender akan dilampirkan ke draf pesan.</p>',
    async (data) => {
      need(dest === draftKey(), 'Percakapan telah berubah.')
      const title = required(data.title, 100),
        start = new Date(data.start),
        place = data.place?.trim() || ''
      need(Number.isFinite(+start), 'Pilih waktu pertemuan.')
      const stamp = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
      const escapeField = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MRDN//Chat//ID',
        'BEGIN:VEVENT',
        'UID:' + uid() + '@sphere.local',
        'DTSTAMP:' + stamp(new Date()),
        'DTSTART:' + stamp(start),
        'DTEND:' + stamp(new Date(+start + 3600000)),
        'SUMMARY:' + escapeField(title),
        'LOCATION:' + escapeField(place),
        'END:VEVENT',
        'END:VCALENDAR',
        ''
      ].join('\r\n')
      const dataUrl =
        'data:text/calendar;base64,' +
        window.btoa(
          encodeURIComponent(ics).replace(/%([A-Fa-f0-9]{2})/g, (_, n) => String.fromCharCode(parseInt(n, 16)))
        )
      pendingFile = validatedFiles([...(pendingFile || []), { name: 'Undangan.ics', data: dataUrl }])
      stash.set(
        dest,
        [draft(), title, start.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }), place]
          .filter(Boolean)
          .join('\n')
      )
      close()
      render()
      $('#compose')?.focus()
    },
    'Tambahkan ke pesan'
  )
}
function stopChatCapture() {
  const c = chatCapture
  if (!c) return
  chatCapture = null
  clearTimeout(c.timer)
  if (c.rec?.state === 'recording') c.rec.stop()
  c.stream?.getTracks().forEach((t) => t.stop())
}
async function recordChat() {
  const dest = draftKey()
  if (!window.MediaRecorder || !window.navigator.mediaDevices?.getUserMedia)
    return menu('Mikrofon tidak tersedia', [['@gAudio', 'File', 'Pilih berkas audio']])
  stopChatCapture()
  const c = (chatCapture = { dest })
  dialog(
    'Pesan suara',
    '<p id="voiceInfo">Menunggu izin mikrofon…</p>' + btn('close', 'X', 'Batal', '', 'outline')
  )
  const box = $('#modal')
  box.addEventListener(
    'close',
    () => {
      if (chatCapture === c) stopChatCapture()
    },
    { once: true }
  )
  try {
    const stream = await window.navigator.mediaDevices.getUserMedia({ audio: true })
    if (chatCapture !== c || !box.open || !$('#voiceInfo') || dest !== draftKey()) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    c.stream = stream
    const rec = (c.rec = new window.MediaRecorder(stream))
    const chunks = []
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      if (!c.save || !chunks.length || dest !== draftKey()) return
      const mime = rec.mimeType.split(';')[0] || 'audio/webm'
      const fr = new window.FileReader()
      fr.onload = () =>
        busy(() => {
          if (dest !== draftKey()) return
          pendingFile = validatedFiles([
            ...(pendingFile || []),
            {
              name: 'Suara.' + (mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm'),
              data: fr.result
            }
          ])
          render()
          $('#compose')?.focus()
        })
      fr.onerror = () => hint('Rekaman tidak dapat dibaca.')
      fr.readAsDataURL(new window.Blob(chunks, { type: mime }))
    }
    rec.onerror = () => {
      if (chatCapture === c) {
        stopChatCapture()
        close()
        hint('Rekaman tidak dapat diproses.')
      }
    }
    rec.start()
    $('#voiceInfo').innerHTML =
      'Merekam hingga 60 detik. ' +
      chatBtn('@gStop', 'Stop', 'Selesai merekam') +
      btn('@gStop', '', 'Gunakan rekaman', '', 'primary')
    c.timer = setTimeout(() => {
      if (chatCapture === c) busy(() => chatAction('Stop'))
    }, 60000)
  } catch {
    if (chatCapture !== c) return
    stopChatCapture()
    menu('Mikrofon tidak dapat diakses', [['@gAudio', 'File', 'Pilih berkas audio']])
  }
}
async function chatAction(a, v) {
  if (a === 'Add') {
    const p = $('#chatPopup')
    p.hidden = !p.hidden
    $('#glassAdd').setAttribute('aria-expanded', String(!p.hidden))
    if (!p.hidden) {
      const container = p.parentElement.getBoundingClientRect()
      if (container.top > 0) p.style.maxHeight = Math.max(75, container.top - 12) + 'px'
      $('button', p)?.focus({ preventScroll: true })
    }
    return
  }
  dismissChatPop()
  switch (a) {
    case 'Call':
      return menu('Panggilan lokal', [
        ['call', 'Phone', 'Suara simulasi'],
        ['call', 'Video', 'Video simulasi', 'video']
      ])
    case 'Tasks':
      return chatTaskList()
    case 'Pick':
      return chatTaskPick()
    case 'Task':
      return chatTaskForm(v)
    case 'Filter':
      chatFilter = v
      $$('.chatFilters button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)))
      $('#chatRows').innerHTML = chatRows()
      return
    case 'List':
      if (!matchMedia('(max-width:760px)').matches) {
        $('#chatFind')?.focus()
        return
      }
      chatListOpen = !chatListOpen
      $('.glassRoom').classList.toggle('listOpen', chatListOpen)
      if (!chatListOpen) {
        const f = $('#feed')
        if (f) f.scrollTop = f.scrollHeight
        updateChatDown()
      }
      return
    case 'Find': {
      const item = document.getElementById((state.drawer ? 'th-' : 'm-') + v)
      if (!item) {
        const original = msg(v)
        if (original && original.c === state.c) return jump(original)
        return hint('Pesan asal tidak tersedia.')
      }
      item.scrollIntoView({
        block: 'center',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      })
      item.classList.add('chatFlash')
      setTimeout(() => item.classList.remove('chatFlash'), 1550)
      return
    }
    case 'Quote':
      return chatQuotePress(v)
    case 'Cancel':
      chatQuotes.delete(draftKey())
      render()
      $('#compose')?.focus()
      return
    case 'Down':
      $('#feed').scrollTop = $('#feed').scrollHeight
      updateChatDown()
      return
    case 'Meet':
      return chatMeeting()
    case 'File':
      return selectAttachments()
    case 'Gif':
      return selectAttachments('image/gif')
    case 'Camera':
      return selectAttachments('image/*', 'environment')
    case 'Photo':
      return selectAttachments('image/*')
    case 'Audio':
      return selectAttachments('audio/*')
    case 'Voice':
      return recordChat()
    case 'Stop':
      if (chatCapture) {
        chatCapture.save = true
        stopChatCapture()
        close()
      }
      return
    case 'Tools':
      return menu('Alat pesan', [
        ['smile', 'Smile', 'Emoji'],
        ['mention', 'AtSign', 'Sebut anggota'],
        ['format', 'ALargeSmall', 'Format teks'],
        !state.drawer && ['slash', 'CodeXml', 'Perintah'],
        ['share', 'FileText', 'Bagikan dokumen'],
        ['addBook', 'ListChecks', 'Playbook']
      ])
  }
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'taskFind') {
    const q = e.target.value.toLocaleLowerCase().trim()
    const items = $$('#taskPickRows button')
    for (const item of items) item.hidden = !item.textContent.toLocaleLowerCase().includes(q)
    $('#taskNoMatch').hidden = items.some((item) => !item.hidden)
    return
  }
  if (e.target.id !== 'chatFind') return
  chatQuery = e.target.value
  $('#chatRows').innerHTML = chatRows()
})
document.addEventListener(
  'click',
  (e) => {
    const node = e.target
    if (!node.closest('#glassAdd,#chatPopup')) dismissChatPop()
    const item = node.closest('.chatItem')
    if (
      item &&
      !node.closest('button,a,audio,video,pre,code') &&
      matchMedia('(pointer:coarse), (max-width:760px)').matches &&
      !window.getSelection()?.toString()
    )
      busy(() => action('options', item.dataset.chat))
  },
  true
)
document.addEventListener(
  'keydown',
  (e) => {
    const el = $('#chatPopup')
    if (!el || el.hidden) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopImmediatePropagation()
      dismissChatPop()
      $('#glassAdd')?.focus()
    }
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      e.stopImmediatePropagation()
      const buttons = $$('button', el),
        i = buttons.indexOf(document.activeElement)
      buttons[
        (i + (['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : -1) + buttons.length) % buttons.length
      ]?.focus()
    }
  },
  true
)
document.addEventListener('focusin', (e) => {
  if (e.target.closest && !e.target.closest('#glassAdd,#chatPopup')) dismissChatPop()
})
let chatSwipe
document.addEventListener(
  'touchstart',
  (e) => {
    const item = e.target.closest('.chatItem')
    chatSwipe =
      item && e.touches.length === 1
        ? { id: item.dataset.chat, x: e.touches[0].clientX, y: e.touches[0].clientY }
        : null
  },
  { passive: true }
)
document.addEventListener(
  'touchcancel',
  () => {
    chatSwipe = null
  },
  { passive: true }
)
document.addEventListener(
  'touchend',
  (e) => {
    const s = chatSwipe
    chatSwipe = null
    if (!s || !e.changedTouches.length) return
    const finger = e.changedTouches[0]
    if (Math.abs(s.y - finger.clientY) < 28 && finger.clientX - s.x > 64) chatQuotePress(s.id)
  },
  { passive: true }
)
window.addEventListener('resize', updateChatDown)
window.addEventListener('pagehide', stopChatCapture)
