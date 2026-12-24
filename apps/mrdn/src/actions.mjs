async function action(a, v, el) {
  if (a[0] === '@')
    return {
      l: desktopAction,
      g: chatAction,
      d: dailyAction,
      h: workspaceAction,
      c: communityAction,
      p: productAction,
      n: noteAction,
      o: studioAction,
      m: mediaAction,
      w: webAction
    }[a[1]](a.slice(2), v, el)
  if (a === 'pdf') return viewerAction('zOpen', v)
  if (a.startsWith('x') && a !== 'x') return plannerAction(a, v)
  if (a.startsWith('j') && a !== 'jump') return journalAction(a, v)
  if (a.startsWith('z')) return viewerAction(a, v)
  const c = activeSafe(),
    m = view ? msg(v) : null,
    u = view ? person(ID) : null
  const run = async (obj) => {
    await act(obj, false)
    close()
    render()
  }
  const form = (title, fields, fn, label) =>
    dialog(
      title,
      fields,
      async (data) => {
        await fn(data)
        if (formAction === null || !$('#modal[open]')) return
        close()
      },
      label
    )
  const ids = () => new FormData($('#form')).getAll('members')
  switch (a) {
    case 'collapse':
      if (['room', 'tools'].includes(state.page)) return document.body.classList.toggle('navopen')
      if (matchMedia('(max-width:760px)').matches) document.body.classList.toggle('navopen')
      else {
        stash.set('closed', stash.get('closed') === '1' ? '0' : '1')
        document.body.classList.toggle('navhidden')
      }
      return
    case 'close':
      close()
      return
    case 'fold':
      return act({ op: 'fold', section: v, closed: !folded(v) })
    case 'next':
    case 'back': {
      const src = a === 'back' ? previous : next
      if (!src.length) {
        hint('Tidak ada halaman lain.')
        return
      }
      const last = src.pop()
      ;(a === 'back' ? next : previous).push({ ...state, position: scrollNow() })
      if (last.page === 'editor' && !docBy(last.doc)) last.page = 'docs'
      return navigate(last, false)
    }
    case 'new':
      return menu('Buat baru', [
        ['xEdit', 'ListTodo', 'Tugas'],
        ['jNew', 'NotebookPen', 'Catatan'],
        ['addchan', 'Hash', 'Kanal'],
        ['dm', 'MessageSquare', 'Pesan langsung'],
        ['addBook', 'ListChecks', 'Playbook'],
        ...Object.keys(kindMap).map((k) => ['createDoc', fileIcon(k), kindMap[k][1], k])
      ])
    case 'go':
      return navigate({ page: v, inbox: v === 'threads' ? 'Semua' : 'Belum dibaca' })
    case 'room':
      chatListOpen = false
      return navigate({ c: v, page: 'room' })
    case 'locate':
      return jump(m)
    case 'tab':
      return navigate({ page: 'room', tab: v })
    case 'topic':
      return navigate({ page: 'room', topic: v })
    case 'filter':
      state.inbox = v
      render(true)
      return
    case 'thread':
      return jump(m, true)
    case 'details': {
      close()
      if (state.drawer) pendingFile = null
      const narrow = matchMedia('(max-width:1090px)').matches
      if (narrow) {
        state.panel = !state.panel
        state.details = true
      } else state.details = !!state.drawer || !state.details
      state.drawer = ''
      render()
      return
    }
    case 'closepanel':
      if (state.drawer) pendingFile = null
      if (!state.drawer) state.details = false
      state.drawer = ''
      state.panel = false
      render()
      return
    case 'sessions':
      return dialog('Akun lokal', sessions())
    case 'demo':
    case 'logout': {
      if (state.page === 'editor') await flushDoc()
      await session(a === 'demo' ? { mode: 'demo', id: v } : { mode: 'logout' })
      resetScreen()
      return
    }
    case 'login':
    case 'register': {
      const reg = a === 'register'
      return form(
        reg ? 'Daftar akun uji' : 'Masuk',
        `<p>Gunakan identitas dan kata sandi khusus pengujian lokal.</p>${input(reg ? 'Nama pengguna' : 'Nama pengguna atau email', 'login', '', 'required')}${reg ? input('Email contoh', 'email', '', 'required', 'email') : ''}${input('Kata sandi uji', 'password', '', 'required minlength="5"', 'password')}`,
        async (d) => {
          await session({ ...d, mode: a })
          resetScreen()
        },
        reg ? 'Daftar' : 'Masuk'
      )
    }
    case 'settings':
      return settings()
    case 'profile':
      return fullProfile(u)
    case 'person': {
      const other = person(v)
      return dialog(
        other.name,
        av(v, 66, true) +
          `<p>@${h(other.handle)} · ${h(other.job)} · ${statusLabels[other.status]}</p><p>${h([other.emoji, other.bio, other.nick].filter(Boolean).join(' · '))}</p>` +
          (v === ID
            ? btn('profile', 'Pencil', 'Sunting profil', '', 'outline')
            : btn('startDM', 'MessageSquare', 'Kirim pesan', v, 'primary'))
      )
    }
    case 'workspaces':
      return menu('Ruang kerja', [
        ['@cChannels', 'Hash', 'Langganan kanal'],
        ['@cTeam', 'Users', 'Tentang tim aktif'],
        ['@hArchives', 'Archive', 'Arsip kanal'],
        ...workspaceRows(),
        ['addteam', 'Plus', 'Buat ruang kerja']
      ])
    case 'addteam':
    case 'addchan':
    case 'dm':
    case 'editChannel': {
      const editing = a === 'editChannel',
        chan = a === 'addchan' || editing
      const title = {
        addteam: 'Buat ruang kerja',
        addchan: 'Buat kanal',
        dm: 'Pesan langsung',
        editChannel: 'Sunting kanal'
      }[a]
      const fields =
        (a === 'addteam' ? input('Deskripsi', 'about') : '') +
        (a === 'dm' ? '' : input('Nama', 'name', editing ? c.name : '', 'required maxlength="64"')) +
        (chan
          ? input('Deskripsi', 'about', editing ? c.about : '') +
            input('Judul tambahan', 'header', editing ? c.header : '', 'maxlength="130"') +
            (editing
              ? '<p>Alamat tetap #' + h(channelAlias(c)) + '</p>'
              : input(
                  'Alamat kanal (opsional)',
                  'slug',
                  '',
                  'maxlength="64" placeholder="Otomatis dari nama kanal"'
                ) + tick('private', 'Kanal privat'))
          : '') +
        (!editing || c.private
          ? (a === 'addchan'
              ? '<p>Kanal umum mencakup semua anggota. Untuk kanal privat, pilih anggota di bawah.</p>'
              : '') + chooseMembers(editing ? c.members : [])
          : '')
      return form(
        title,
        fields,
        async (d) => {
          const r = await act(
            {
              ...d,
              team: team().id,
              c: c.id,
              members: ids(),
              op: { addteam: 'team', addchan: 'channel', dm: 'dm', editChannel: 'channelEdit' }[a]
            },
            false
          )
          await navigate({ page: 'room', c: r.c || c.id })
        },
        editing ? 'Simpan' : a === 'dm' ? 'Buka percakapan' : 'Buat'
      )
    }
    case 'startDM': {
      const t = team().members.includes(v) ? team() : view.teams.find((t) => t.members.includes(v))
      const r = await act({ op: 'dm', team: t.id, members: [v] }, false)
      return navigate({ page: 'room', c: r.c })
    }
    case 'members':
      return menu('Anggota · ' + c.members.length, [
        c.private && c.owner === ID && ['@hInvite', 'UserPlus', 'Tambah anggota'],
        ...c.members.map((k) => ['person', av(k, 32, true), person(k).name, k])
      ])
    case 'roommenu':
      return menu(where(c), [
        ['@gTools', 'ALargeSmall', 'Alat pesan'],
        ['star', 'Star', view.me.stars.includes(c.id) ? 'Hapus favorit' : 'Tambah favorit'],
        ['details', 'PanelRight', 'Detail percakapan'],
        ['tab', 'MessageSquare', 'Pesan', 'Pesan'],
        !c.dm && ['tab', 'MessagesSquare', 'Topik', 'Topik'],
        ['tab', 'Folder', 'Berkas', 'Berkas'],
        ['tab', 'Pin', 'Sematan', 'Sematan'],
        !c.dm && ['@cChannels', 'Hash', 'Warna dan langganan'],
        ['call', 'Phone', 'Sesi panggilan lokal'],
        !c.dm && c.owner === ID && ['editChannel', 'Pencil', 'Sunting kanal'],
        ['members', 'Users', 'Lihat anggota'],
        c.private && c.owner === ID && ['@hInvite', 'UserPlus', 'Tambah anggota'],
        canArchive(c, view.channels, ID) && ['@hArchive', 'Archive', 'Arsipkan kanal'],
        ['muted', 'BellOff', view.me.muted.includes(c.id) ? 'Aktifkan notifikasi' : 'Bisukan kanal'],
        ['roomread', 'CheckCheck', 'Tandai kanal dibaca'],
        ['addBook', 'ListChecks', 'Mulai playbook']
      ])
    case 'star':
    case 'muted':
      return run({ op: 'policy', c: c.id, field: a === 'star' ? 'stars' : 'muted' })
    case 'call':
      return confirmOp(
        v === 'video' ? 'Panggilan video simulasi' : 'Panggilan suara simulasi',
        (c.call?.length || 0) +
          ' peserta. Fitur ini hanya mencatat peserta di ruang lokal. Tidak ada audio atau video.',
        () => run({ op: 'call', c: c.id }),
        c.call?.includes(ID) ? 'Keluar' : c.call?.length ? 'Bergabung' : 'Mulai simulasi'
      )
    case 'topicOpts':
      return topicMenu(m?.root ? msg(m.root) : m)
    case 'topicFollow':
    case 'topicMute': {
      const policy = view.me.policies[policyKey(m.c, m.topic)]
      const value = a === 'topicMute' ? 'mute' : 'follow'
      await run({
        op: 'policy',
        topic: m.topic,
        c: m.c,
        value: policy === value ? (value === 'mute' ? 'unmute' : 'none') : value
      })
      hint('Pengaturan topik disimpan.')
      return
    }
    case 'topicRead':
    case 'roomread':
    case 'allread':
    case 'unread':
      return run({
        op: 'read',
        topic: a === 'topicRead' ? m.topic : null,
        c: a === 'allread' ? null : c.id,
        msg: a === 'unread' ? m.id : null,
        off: a === 'unread'
      })
    case 'resolve': {
      const r = await act({ op: 'resolve', id: m.id }, false)
      return navigate({ page: 'room', c: r.c, topic: r.topic })
    }
    case 'move':
    case 'moveAll': {
      const current = channel(m.c)
      return form(
        'Pindahkan percakapan',
        select(
          'Kanal tujuan',
          'to',
          view.channels
            .filter((x) => !x.dm && x.team === current.team && (x.id === m.c || (!x.private && !current.private)))
            .map((x) => [x.id, x.name]),
          m.c
        ) +
          input('Topik', 'topic', m.topic, 'required') +
          tick('all', 'Pindahkan semua pesan dalam topik ini', a === 'moveAll'),
        async (d) => {
          const r = await act({ op: 'move', id: m.id, ...d }, false)
          await navigate({ page: 'room', topic: r.topic, c: r.c })
        }
      )
    }
    case 'chooseTopic':
      return dialog(
        'Pilih topik',
        topicGroups()
          .map((g) => row('topic', 'MessageSquare', g[0].topic, g[0].topic))
          .join('') + input('Atau mulai topik baru', 'topic', '', 'required maxlength="100"'),
        async (d) => {
          await navigate({ page: 'room', topic: required(d.topic) })
          $('#compose')?.focus()
        },
        'Tulis pesan'
      )
    case 'options':
      return menu('Pilihan pesan', [
        state.page === 'room' &&
          m.c === state.c &&
          state.tab === 'Pesan' && ['@gQuote', 'Reply', 'Balas pesan', v],
        state.page === 'room' && m.c === state.c
          ? ['@gTask', 'CircleCheckBig', 'Jadikan tugas', v]
          : ['xLink', 'ListTodo', 'Jadikan tugas', 'msg:' + v],
        ['emoji', 'SmilePlus', 'Beri reaksi', v],
        ['thread', 'MessageSquare', 'Buka utas', v],
        ['pin', 'Pin', m.pin ? 'Lepas sematan' : 'Sematkan', v],
        ['save', 'Bookmark', view.me.saved.includes(v) ? 'Hapus dari tersimpan' : 'Simpan', v],
        ['follow', 'Bell', view.me.follow.includes(m.root || m.id) ? 'Berhenti mengikuti utas' : 'Ikuti utas', v],
        ['unread', 'Mail', 'Tandai belum dibaca', v],
        ['@cRange', 'Inbox', 'Belum dibaca mulai di sini', v],
        m.topic && !m.root && ['move', 'Folder', 'Pindahkan pesan', v],
        m.topic && !m.root && ['topicOpts', 'MessagesSquare', 'Kelola topik', v],
        ['copy', 'Copy', 'Salin teks', v],
        (m.u === ID || view.me.admin) && ['edit', 'Pencil', 'Sunting', v],
        (m.u === ID || view.me.admin) && ['delete', 'Trash2', 'Hapus pesan', v]
      ])
    case 'edit':
      return form('Sunting pesan', area('Isi pesan', 'text', m.text, 'required'), (d) =>
        run({ ...d, id: v, op: 'edit' })
      )
    case 'delete':
      return confirmOp(
        'Hapus pesan?',
        'Semua balasan dalam utas ini juga akan dihapus. Akses dokumen diatur terpisah.',
        () => run({ op: 'delete', id: v }),
        'Hapus'
      )
    case 'save':
    case 'follow':
    case 'pin':
      await run({ op: a, id: v })
      hint(
        a === 'follow'
          ? view.me.follow.includes(m.root || m.id)
            ? 'Utas diikuti.'
            : 'Berhenti mengikuti utas.'
          : a === 'save'
            ? view.me.saved.includes(v)
              ? 'Pesan disimpan.'
              : 'Pesan dikeluarkan dari Tersimpan.'
            : 'Sematan diperbarui.'
      )
      return
    case 'copy':
      await navigator.clipboard.writeText(m.text)
      close()
      hint('Teks disalin.')
      return
    case 'notification':
    case 'notifications':
      return dialog(
        'Notifikasi',
        view.msgs
          .filter(
            (k) =>
              unread(k) ||
              mentions(k) ||
              (k.root && view.me.follow.includes(k.root)) ||
              view.me.policies[policyKey(k.c, k.topic)] === 'follow'
          )
          .reverse()
          .map((k) => row('locate', 'MessageSquare', k.text, k.id, unread(k) ? count(1) : ''))
          .join('') || empty('Bell', 'Belum ada notifikasi.')
      )
    case 'search':
      return openCommands()
    case 'send': {
      if (el.disabled) return
      el.disabled = true
      try {
        await postMessage($('#compose').value)
      } finally {
        el.disabled = false
      }
      return
    }
    case 'format':
      return menu('Format teks', [
        ['insert', 'ListChecks', 'Daftar', '\n- '],
        ['insert', 'Type', 'Kutipan', '\n> '],
        [
          'insert',
          'Code',
          'Blok kode',
          '\n' + String.fromCharCode(96).repeat(3) + '\nKode\n' + String.fromCharCode(96).repeat(3)
        ],
        ['previewMsg', 'Eye', 'Pratinjau pesan'],
        ['wrap', 'Bold', 'Tebal', '**'],
        ['wrap', 'Italic', 'Miring', '*'],
        ['wrap', 'Strikethrough', 'Coret', '~~'],
        ['wrap', 'Code', 'Kode', String.fromCharCode(96)],
        ['wrap', 'Link', 'Tautan', '[']
      ])
    case 'previewMsg':
      return dialog(
        'Pratinjau pesan',
        '<div class="copy">' +
          markdown(draft()) +
          '</div>' +
          btn('close', 'Pencil', 'Lanjutkan menulis', '', 'outline')
      )
    case 'wrap':
      close()
      return insert('teks', v, v === '[' ? '](https://)' : v)
    case 'slash':
      return menu('Perintah', [
        ['insert', 'ChartBar', 'Jajak pendapat', '/poll "Pertanyaan" "Ya" "Tidak"'],
        ['insert', 'ListChecks', 'Mulai playbook', '/playbook '],
        ['insert', 'User', 'Ubah status', '/status '],
        ...(!c.dm && c.owner === ID
          ? [
              ['insert', 'Type', 'Ubah judul kanal', '/header '],
              ['insert', 'Pencil', 'Ubah tujuan kanal', '/purpose ']
            ]
          : []),
        ['insert', 'MessageSquare', 'Tindakan', '/me '],
        ['insert', 'Reply', 'Ulangi pesan', '/echo '],
        ['insert', 'Smile', 'Angkat bahu', '/shrug '],
        ['help', 'CircleHelp', 'Semua perintah']
      ])
    case 'mention':
      return menu(
        'Sebut anggota',
        c.members.map((k) => ['insert', av(k, 26), person(k).name, '@' + person(k).handle + ' '])
      )
    case 'insert':
      close()
      return insert(v)
    case 'emoji':
    case 'smile':
      return dialog(
        'Pilih emoji',
        '<div class="emoji">' + emojis.map((e, i) => btn('emote', '', e, v + ':' + i)).join('') + '</div>'
      )
    case 'emote':
    case 'reaction':
    case 'vote':
    case 'step': {
      const [id, i] = v.split(':')
      if (!id) {
        close()
        insert(emojis[i])
        return
      }
      if (a === 'step') {
        await act({ op: 'check', id, i }, false)
        render()
        return showBook(id)
      }
      return run(
        a === 'vote' ? { op: 'vote', id, i } : { op: 'react', e: a === 'emote' ? emojis[i] : msg(id).rx[i].e, id }
      )
    }
    case 'attach':
      if ($('#glassAdd')) return chatAction('Add')
      return menu('Tambahkan ke pesan', [
        ['upload', 'Paperclip', 'Berkas dari perangkat'],
        ['share', 'FileText', 'Dokumen ruang kerja'],
        ['addBook', 'ListChecks', 'Playbook']
      ])
    case 'clearfile':
      pendingFile = null
      render()
      return
    case 'upload':
      return selectAttachments()
    case 'import':
      close()
      $('#' + a).click()
      return
    case 'file': {
      const link = document.createElement('a')
      link.href = m.file.data
      link.download = m.file.name
      link.click()
      return
    }
    case 'addBook': {
      const chans = view.channels.filter((k) => k.team === team().id).map((k) => [k.id, where(k)])
      return form(
        'Mulai playbook',
        input('Nama playbook', 'title', '', 'required maxlength="100"') +
          select(
            'Kanal',
            'c',
            [...chans, ['', 'Buat kanal baru dengan nama yang sama']],
            state.page === 'room' ? c.id : ''
          ) +
          area(
            'Daftar periksa, satu langkah per baris',
            'items',
            'Tentukan ruang lingkup\nBeri kabar kepada tim\nPeriksa hasil\nCatat tindak lanjut',
            'required'
          ) +
          input('Ringkasan', 'summary'),
        async (d) => {
          const r = await act({ op: 'book', ...d, items: d.items.split('\n'), team: team().id }, false)
          await navigate({ page: 'room', c: r.c })
          showBook(r.book)
        },
        'Mulai'
      )
    }
    case 'book':
      return showBook(v)
    case 'finish': {
      const b = bookBy(v)
      return dialog(
        b.done ? 'Buka kembali' : 'Selesaikan playbook',
        area('Ringkasan', 'summary', b.summary),
        async (d) => {
          await act({ op: 'finish', id: v, ...d })
          showBook(v)
        },
        'Simpan'
      )
    }
    case 'help':
      return help()
    default:
      return officeAction(a, v, el)
  }
}
function activeSafe() {
  return view ? active() : null
}
function resetScreen() {
  $('#notice').hidden = true
  clearMedia()
  xp = {}
  state.article = ''
  ambientAudio.stop()
  close()
  state.page = 'tools'
  state.c = view && channel('dmrio') ? 'dmrio' : 'launch'
  resetChat()
  state.team = 'orbit'
  state.drawer = ''
  state.topic = ''
  state.tab = 'Pesan'
  state.panel = false
  state.details = false
  previous = []
  next = []
  editDoc = null
  pendingFile = null
  render(true)
}
