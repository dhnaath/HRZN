const teamMatch = (id) => !view.me.singleTeam || channel(id)?.team === team().id
const memberLabel = (u) =>
  u ? (view.me.useNick && u.nick ? u.nick : u.name) + (u.emoji ? ' ' + u.emoji : '') : 'Anggota'
const colorIcon = (c) =>
  `<span style="color:${cssColor(view.me.colors?.[c.id], 'inherit')};display:flex">${icon(c.private ? 'Lock' : 'Hash')}</span>`
const recentBar = () =>
  line(
    xOptions(
      'recent',
      [
        ['', 'Semua'],
        ['new', 'Belum dibaca'],
        ['mine', 'Saya ikut'],
        ['done', 'Selesai']
      ],
      xp.recent,
      'Saring percakapan'
    ),
    `<input id="recentQuery" value="${h(xp.recText)}" placeholder="Cari percakapan">`,
    ib('@cRecent', 'Search', 'Terapkan pencarian')
  )
const scrollFields = ['#feed', '#threadscroll', '.view', '#grid', '.canvas']
const scrollNow = () => scrollFields.map((k) => [$(k)?.scrollTop || 0, $(k)?.scrollLeft || 0])
function restoreScroll(pos) {
  scrollFields.forEach((s, i) => $(s)?.scrollTo(pos[i][1], pos[i][0]))
}
// Accent values may come from imported preferences. Keep white button labels and
// accent text readable without changing the user's stored color.
function readableAccent(hex, lightText = false) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16))
  const luminance = (channel) => {
    const x = channel / 255
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  }
  for (let step = 0; step <= 20; step++) {
    const color = rgb.map((x) => Math.round(x + (((lightText ? 255 : 0) - x) * step) / 20))
    const [r, g, b] = color.map(luminance)
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
    if (lightText ? l >= 0.55 : l <= 0.18) return '#' + color.map((x) => x.toString(16).padStart(2, '0')).join('')
  }
}
function applyTheme() {
  const key = view.me.theme === 'schedule' ? scheduledTheme() : view.me.theme,
    t = sourceThemes[key],
    body = document.body
  body.dataset.theme =
    (key === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) || t?.isDark ? 'dark' : key
  const chromeColor = document.querySelector('meta[name="theme-color"]')
  if (chromeColor) chromeColor.content = body.dataset.theme === 'dark' ? '#191928' : '#f6f6fc'
  const accent = desktopAccent() || (work().prefs?.accent ? cssColor(work().prefs.accent) : t?.buttonBg)
  const vars = {
    rail: t?.sidebarBg,
    railText: t?.sidebarText,
    active: accent && readableAccent(accent, body.dataset.theme === 'dark'),
    a: accent && readableAccent(accent),
    bg: t?.centerChannelBg,
    body: t?.centerChannelColor
  }
  for (const [name, x] of Object.entries(vars)) body.style.setProperty('--' + name, x || '')
  body.classList.toggle('focusOnly', !!xp.focusOnly)
}
function fullProfile(u) {
  const p = view.me
  const names = [
    ['name', 'Nama tampilan'],
    ['first', 'Nama depan'],
    ['last', 'Nama belakang'],
    ['nick', 'Julukan'],
    ['job', 'Jabatan'],
    ['bio', 'Status khusus'],
    ['emoji', 'Emoji status']
  ]
  const flags = [
    ['compact', 'Pesan ringkas'],
    ['clock', 'Jam 12 jam'],
    ['enter', 'Enter mengirim pesan', true],
    ['previews', 'Pratinjau gambar', true],
    ['useNick', 'Tampilkan julukan'],
    ['suggestions', 'Saran saat mengetik', true],
    ['classicRead', 'Hitung pesan utama sejak kunjungan terakhir'],
    ['singleTeam', 'Batasi kotak masuk dan dokumen bersama ke tim aktif']
  ]
  dialog(
    'Profil dan tampilan',
    '<div class="formgrid">' +
      names.map(([k, t]) => input(t, k, u[k], k === 'name' ? 'required maxlength=60' : '')).join('') +
      select('Kehadiran', 'status', Object.entries(statusLabels), u.status) +
      select(
        'Tema',
        'theme',
        [
          ['iris', 'Iris'],
          ['blue', 'Samudra'],
          ['mint', 'Pirus'],
          ['rose', 'Mawar'],
          ['dark', 'Malam'],
          ['system', 'Ikuti sistem'],
          ['schedule', 'Otomatis sesuai jam'],
          ...Object.entries(sourceThemes).map(([k, t]) => [k, t.type])
        ],
        p.theme
      ) +
      flags.map(([k, t, on]) => tick(k, t, p[k] ?? on)).join('') +
      '</div>',
    async (data) => {
      await act({ op: 'profile', ...data, ...Object.fromEntries(flags.map(([k]) => [k, !!data[k]])) })
      close()
    },
    'Simpan',
    true
  )
}
function attachmentStrip(m) {
  return asList(m)
    .map((f, i) =>
      line(
        view.me.previews !== false && /^data:image\/(png|jpeg|gif|webp);base64,/.test(f.data)
          ? `<img class="cthumb" alt="${h(f.name)}" src="${h(f.data)}">`
          : /^data:audio\/(ogg|mp4|webm|mpeg|wav);base64,/.test(f.data)
            ? `<audio controls preload="metadata" aria-label="${h(f.name)}" src="${h(f.data)}"></audio>`
            : '',
        btn('@cFile', 'Download', f.name, m.id + ':' + i, 'outline attachment'),
        ib('@cPreview', 'Eye', 'Buka secara lokal', m.id + ':' + i)
      )
    )
    .join('')
}
function selectAttachments(accept = '*/*', capture = '') {
  close()
  const dest = draftKey()
  return receiveFiles(
    accept,
    async (files) => {
      if (!Array.isArray(files)) files = [files]
      need(
        files.length + (pendingFile?.length || 0) <= 10 && files.every((x) => x.size <= 5242880),
        'Maksimal 10 berkas, masing-masing hingga 5 MiB.'
      )
      const selected = await Promise.all(
        files.map(
          (f) =>
            new Promise((resolve, reject) => {
              const r = new FileReader()
              r.onload = () => resolve({ name: f.name, data: r.result })
              r.onerror = reject
              r.readAsDataURL(f)
            })
        )
      )
      need(dest === draftKey(), 'Kanal sudah berubah.')
      pendingFile = validatedFiles([...(pendingFile || []), ...selected])
      render()
      $('#compose')?.focus()
    },
    !capture,
    capture
  )
}
function suggestCompose(t) {
  const term = t.value.slice(0, t.selectionStart).match(/(?:^|\s)([@#/:])([^\s]*)$/),
    box = $('#suggestions')
  if (!box) return
  box.innerHTML = ''
  if (!term || view.me.suggestions === false) return
  const source =
    term[1] === '@'
      ? view.users.filter((x) => active().members.includes(x.id)).map((x) => ['@' + x.handle, x.name])
      : term[1] === '#'
        ? view.channels
            .filter((c) => c.team === active().team && !c.dm)
            .map((x) => ['#' + channelAlias(x), x.name])
        : term[1] === '/'
          ? [
              'help',
              'poll',
              'playbook',
              'me',
              'status',
              'shrug',
              'echo',
              'header',
              'purpose',
              'online',
              'away',
              'dnd',
              'offline'
            ].map((s) => ['/' + s, 'Perintah'])
          : [
              ['👍', 'suka'],
              ['❤️', 'hati'],
              ['🎉', 'tada'],
              ['🚀', 'roket'],
              ['👋', 'halo']
            ]
  box.innerHTML = source
    .filter((a) => a.join(' ').toLowerCase().includes(term[2].toLowerCase()))
    .slice(0, 5)
    .map(([s, label]) => btn('@cSuggest', '', s + ' · ' + label, s, 'bare'))
    .join('')
}
async function communityAction(a, v) {
  const [id, i] = splitKey(v)
  if (a === 'Team')
    return dialog(
      team().name,
      '<p>' +
        h(team().about || 'Ruang kerja tim') +
        '</p>' +
        team()
          .members.map((k) => row('person', 'User', person(k)?.name, k))
          .join('')
    )
  if (a === 'Recent') {
    xp.recText = $('#recentQuery').value
    return render()
  }
  if (a === 'Range')
    return dialog(
      'Tandai belum dibaca',
      select('Cakupan', 'range', [
        ['channel', 'Kanal atau DM'],
        ['topic', 'Topik ini']
      ]),
      async (b) => {
        await act({ op: 'rangeRead', id: v, topic: b.range === 'topic' })
        close()
      }
    )
  if (a === 'Suggest') {
    const el = $('#compose'),
      end = el.selectionStart,
      token = el.value.slice(0, end).match(/[@#/:][^\s]*$/)?.[0]
    if (token) {
      el.setRangeText(v + ' ', end - token.length, end, 'end')
      el.dispatchEvent(new Event('input', { bubbles: true }))
      el.focus()
    }
    return
  }
  if (a === 'Channels')
    return dialog(
      'Langganan kanal',
      view.channels
        .filter((x) => x.team === team().id && !x.dm)
        .map((c) =>
          line(
            colorIcon(c),
            h(c.name),
            grow,
            ib('@cColor', 'Pencil', 'Warna ' + c.name, c.id),
            toolBtn('@cToggle', '', view.me.unsub?.includes(c.id) ? 'Langganan' : 'Berhenti', c.id)
          )
        )
        .join('') +
        '<small>Berhenti menyembunyikan kanal dari navigasi dan notifikasi. Keanggotaan dan izin tidak berubah.</small>'
    )
  if (a === 'Color')
    return dialog(
      'Warna kanal',
      input('Warna', 'color', cssColor(view.me.colors?.[v]), '', 'color'),
      async (b) => {
        await act({ op: 'subscription', c: v, color: b.color })
        return communityAction('Channels', '')
      }
    )
  if (a === 'Toggle') {
    await act({ op: 'subscription', c: v, off: !view.me.unsub?.includes(v) })
    return communityAction('Channels', '')
  }
  if (a === 'File' || a === 'Preview') {
    const f = need(asList(msg(id))[+i]),
      bytes = Uint8Array.from(atob(f.data.split(',')[1]), (c) => c.charCodeAt(0))
    if (a === 'File') return downloadBlob(bytes, f.name, 'application/octet-stream')
    return openMedia([new File([bytes], f.name, { type: f.data.split(/[;:]/)[1] })])
  }
}
document.addEventListener('keydown', (e) => {
  if (e.target.id === 'recentQuery' && e.key === 'Enter') busy(() => communityAction('Recent', ''))
  if (e.target.id === 'compose' && e.key === 'Tab' && $('#suggestions button')) {
    e.preventDefault()
    $('#suggestions button').click()
  }
})
if (typeof matchMedia === 'function')
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (view) applyTheme()
  })
