// APP13. Keep navigation scoped to the team in which a message was written.
function workspaceRows() {
  const stats = channelCounts(view)
  return view.teams.map((t) => {
    const rooms = view.channels.filter((c) => c.team === t.id)
    const sum = (key) => rooms.reduce((n, c) => n + stats.get(c.id)[key], 0)
    return [
      'room',
      '<b class="teamcode">' + h(teamCode(t.name)) + '</b>',
      t.name,
      rooms.find((c) => !c.dm && !view.me.unsub?.includes(c.id))?.id || rooms[0]?.id,
      mentionChip(sum('mention_count')) + count(sum('unread_count')) + (t.id === team().id ? icon('Check') : '')
    ]
  })
}
const mentionChip = (n) => (n ? '<span class="mentions" title="Sebutan belum dibaca">@' + n + '</span>' : '')
const folded = (id) => view.me.folds?.[id] ?? stash.get('fold' + id) === '1'
function threadList(filter) {
  return activeThreads(view)
    .filter(
      ({ root: r, unread, participantIds }) =>
        teamMatch(r.c) &&
        !view.me.unsub?.includes(r.c) &&
        (filter === 'Diikuti'
          ? view.me.follow.includes(r.id)
          : filter === 'Belum dibaca'
            ? unread
            : filter === 'Saya ikut'
              ? participantIds.includes(ID)
              : true)
    )
    .map(
      ({ root: r, lastReply: last, participantIds }) => `<section class="threadgroup">${message(r, false, true)}
 <div class="threadbrief"><div>${last ? `<b>${h(memberLabel(person(last.u)))}</b> · ${h(day(last.time))} · ${participantIds.length} peserta<p class="ellipsis">${h(last.text || 'Lampiran')}</p>` : 'Belum ada balasan'}</div>
 ${btn('thread', 'Reply', 'Balas', r.id, 'outline', 'Buka dan balas utas', 16)}</div></section>`
    )
    .join('')
}
function chatToken(s, c) {
  const key = s.slice(1).toLowerCase()
  const tid = c?.team || team().id
  const target = s.startsWith('#')
    ? view.channels.find((y) => y.team === tid && !y.dm && channelAlias(y) === key)
    : view.users.find(
        (u) => u.handle.toLowerCase() === key && view.teams.some((t) => t.id === tid && t.members.includes(u.id))
      )
  if (!target) return null
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'chatlink'
  b.textContent = s
  b.dataset.a = s.startsWith('#') ? 'room' : target.id === ID ? 'person' : '@hDirect'
  b.dataset.v = target.id
  b.dataset.team = tid
  return b
}
async function workspaceAction(a, v, el) {
  const c = active()
  if (a === 'Direct') {
    const r = await act({ op: 'dm', team: el.dataset.team, members: [v] }, false)
    return navigate({ page: 'room', c: r.c })
  }
  if (a === 'Code') {
    const raw = el.closest('pre').querySelector('code').textContent
    try {
      await navigator.clipboard.writeText(raw)
      hint('Kode disalin.')
    } catch {
      dialog('Salin kode', area('Gunakan Ctrl C atau ⌘ C', 'raw', raw, 'readonly'))
      $('#modal textarea').select()
    }
    return
  }
  if (a === 'Archives') {
    const archived = view.me.archives
      .filter((x) => x.team === team().id)
      .sort((a, b) => b.archivedAt - a.archivedAt)
    return dialog(
      'Arsip kanal · ' + team().name,
      archived.map((x) => row('@hRestore', 'RotateCcw', x.name, x.id, '<small>Pulihkan</small>')).join('') ||
        empty('Archive', 'Tidak ada kanal milik Anda yang diarsipkan.')
    )
  }
  if (a === 'Restore') {
    const room = need(
      view.me.archives.find((x) => x.id === v),
      'Kanal tidak tersedia.'
    )
    return confirmOp(
      'Pulihkan ' + room.name + '?',
      'Anggota dapat kembali membuka kanal dan riwayat pesannya.',
      async () => {
        await act({ op: 'channelRestore', c: v }, false)
        await navigate({ page: 'room', c: v })
      },
      'Pulihkan'
    )
  }
  if (a === 'Archive') {
    return confirmOp(
      'Arsipkan ' + c.name + '?',
      'Kanal dan pesannya disembunyikan untuk semua anggota. Anda bisa memulihkannya lewat Ruang kerja → Arsip kanal.',
      async () => {
        await act({ op: 'channelArchive', c: c.id }, false)
        await navigate({ page: 'room', c: view.channels.find((k) => k.team === c.team && !k.dm)?.id })
        hint('Kanal diarsipkan.')
      },
      'Arsipkan'
    )
  }
  if (a === 'Invite') {
    if (!team().members.some((k) => !c.members.includes(k)))
      return dialog('Tambah anggota', empty('Users', 'Semua anggota tim sudah bergabung.'))
    return dialog(
      'Tambah anggota · ' + c.name,
      '<p>Anggota baru dapat membaca seluruh riwayat kanal privat ini.</p>' + chooseMembers([], c.members),
      async () => {
        const members = new FormData($('#form')).getAll('members')
        await act({ op: 'channelInvite', c: c.id, members }, false)
        close()
        render(true)
        hint('Anggota ditambahkan.')
      },
      'Tambahkan'
    )
  }
}
