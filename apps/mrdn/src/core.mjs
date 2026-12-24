import { channelSlug, channelAlias, canArchive } from './channels.mjs'
import { validatedFiles, cssColor } from './extensions.mjs'
import { blankWork, changeWork } from './work.mjs'
import { MessageIndex } from './adapters.mjs'

export const uid = () => crypto.randomUUID()
const txt = (v, length = 100) =>
  String(v ?? '')
    .trim()
    .slice(0, length)
const eq = (a, b) => a.toLowerCase() === b.toLowerCase()
export function check(v, why = 'Akses ditolak atau objek tidak tersedia.') {
  if (!v) throw Error(why)
  return v
}
const required = (v, n) => check(txt(v, n), 'Isian wajib diisi.')
const statuses = ['online', 'away', 'dnd', 'offline']
const toggle = (a, v, on = !a.includes(v)) => (on ? [...new Set([...a, v])] : a.filter((x) => x !== v))
export const policyKey = (c, t) => c + '|' + t.toLowerCase()
export const slide = (title = '', subtitle = '', layout = 'title', bullets = '') => ({
  id: uid(),
  title,
  subtitle,
  layout,
  bullets,
  columnLeft: '',
  columnRight: '',
  metricLabel: '',
  metricValue: '',
  notes: ''
})
export function newDoc(kind, title) {
  const data =
    kind === 'writer'
      ? { writer: { html: '' } }
      : kind === 'spreadsheet'
        ? { sheet: { cells: {}, styles: {}, cols: 16, rows: 36 } }
        : { presentation: { theme: 'light', slides: [slide(title)] } }
  return { title, kind, ...data }
}
export const defaultPrefs = () => ({
  read: [],
  saved: [],
  follow: [],
  stars: [],
  muted: [],
  policies: {},
  theme: 'iris',
  compact: false
})
export const seedUsers = ['ayu', 'rio', 'nara', 'dimas', 'salma', 'bima', 'lani']
export function seed() {
  const now = Date.now()
  const users = [
    'Ayu Lestari',
    'Rio Pratama',
    'Nara Putri',
    'Dimas Arya',
    'Salma Zahra',
    'Bima Yoga',
    'Lani Kirana'
  ].map((name, i) => ({
    name,
    id: seedUsers[i],
    handle: seedUsers[i],
    status: ['online', 'online', 'online', 'away', 'online', 'offline', 'dnd'][i],
    job: ['Manajer produk', 'Desainer produk', 'Manajer proyek', 'Pengembang', 'Penulis', 'Pemasaran', 'Analis'][
      i
    ],
    bio: '',
    pref: defaultPrefs()
  }))
  const teams = [{ id: 'orbit', name: 'Studio Orbit', members: [...seedUsers], owner: 'ayu' }]
  const channels = [
    ['general', 'umum', 'Pengumuman dan obrolan seluruh tim.'],
    ['launch', 'peluncuran-produk', 'Koordinasi tim untuk peluncuran Orbit 2.0, dari desain hingga kampanye.'],
    ['design', 'desain', 'Ulasan visual dan sistem desain.'],
    ['marketing', 'pemasaran', 'Rencana konten dan kampanye.'],
    ['tech', 'engineering', 'Pengembangan dan pengujian aplikasi.'],
    ['internal', 'internal', 'Pembahasan terbatas untuk koordinator.', ['nara', 'ayu']]
  ].map(([id, name, about, members]) => ({
    id,
    name,
    about,
    team: 'orbit',
    members: members || [...seedUsers],
    owner: 'ayu',
    private: !!members
  }))
  for (const user of seedUsers.slice(1, 5))
    channels.push({ id: 'dm' + user, team: 'orbit', dm: true, name: user, owner: 'ayu', members: ['ayu', user] })
  const deck = newDoc('presentation', 'Strategi Peluncuran Orbit 2.0')
  deck.presentation = {
    theme: 'orbit',
    slides: [
      slide('Orbit 2.0', 'Strategi Peluncuran Produk'),
      slide(
        'Prioritas tim',
        '',
        'bullets',
        'Selesaikan halaman produk\nSiapkan materi kampanye\nUji pengalaman pengguna'
      ),
      {
        ...slide('Jadwal rilis', '', 'columns'),
        columnLeft: 'Pekan pertama\nUji internal dan perbaikan',
        columnRight: 'Pekan kedua\nRilis terbatas dan evaluasi'
      },
      { ...slide('Target awal', '', 'metric'), metricValue: '500', metricLabel: 'pendaftar uji coba' },
      slide('Langkah berikutnya', '', 'bullets', 'Kunci desain final\nTinjau anggaran\nSiapkan pengumuman')
    ]
  }
  const budget = newDoc('spreadsheet', 'Anggaran Kampanye')
  budget.sheet.cells = {
    A1: 'Kebutuhan',
    B1: 'Jumlah',
    C1: 'Harga',
    D1: 'Subtotal',
    A2: 'Desain',
    B2: '3',
    C2: '400000',
    D2: '=B2*C2',
    A3: 'Produksi',
    B3: '4',
    C3: '350000',
    D3: '=B3*C3',
    A4: 'Distribusi',
    B4: '1',
    C4: '1200000',
    D4: '=B4*C4',
    A5: 'Total',
    D5: '=SUM(D2:D4)'
  }
  for (const k of ['A1', 'B1', 'C1', 'D1', 'A5', 'D5']) budget.sheet.styles[k] = { bold: true, bg: '#dedbff' }
  const brief = newDoc('writer', 'Brief Produk Orbit 2.0')
  brief.writer.html =
    '<h1>Brief Produk Orbit 2.0</h1><p>Tujuan tim adalah mempermudah pengguna baru menemukan ruang kerja mereka.</p><h2>Sebelum peluncuran</h2><ul><li>Uji alur orientasi bersama tim desain.</li><li>Periksa tautan dan salinan halaman produk.</li><li>Siapkan panduan singkat untuk pengguna.</li></ul><h2>Ukuran keberhasilan</h2><p>500 pendaftar pada tahap uji coba.</p>'
  const docs = [deck, brief, budget].map((d, i) => ({
    ...d,
    id: ['deck', 'brief', 'budget'][i],
    to: ['launch'],
    owner: ['rio', 'ayu', 'ayu'][i],
    version: 1,
    updatedAt: now - [20, 98, 180][i] * 60000
  }))
  const msgs = []
  const add = (id, c, u, text, topic, ago, rest = {}) =>
    msgs.push({ id, c, u, text, time: now - ago * 60000, topic, rx: [], ...rest })
  const rx = (e, ...by) => ({ e, by })
  add(
    'g1',
    'general',
    'nara',
    'Selamat datang di Studio Orbit! Kita pakai kanal ini untuk pengumuman tim.',
    'Pengumuman',
    1450,
    { pin: true }
  )
  add('a', 'launch', 'ayu', 'Dokumen acuan untuk persiapan peluncuran sudah siap.', 'Brief produk', 1500, {
    doc: 'brief',
    pin: true
  })
  add('b', 'launch', 'ayu', 'Silakan cek rincian biaya produksi dan distribusi.', 'Anggaran', 1490, {
    doc: 'budget'
  })
  add(
    'a1',
    'launch',
    'nara',
    'Pagi tim! 👋 Bagaimana progres persiapan peluncuran Orbit 2.0?',
    'Koordinasi',
    46,
    { rx: [rx('👋', 'ayu', 'rio', 'salma'), rx('🚀', 'dimas', 'bima')] }
  )
  add(
    'a2',
    'launch',
    'rio',
    'Materi presentasinya sudah siap. Boleh minta masukan, teman-teman?',
    'Materi presentasi',
    31,
    { doc: 'deck', rx: [rx('🔥', 'nara', 'dimas', 'ayu', 'salma'), rx('🙌', 'bima', 'lani')], pin: true }
  )
  add('r1', 'launch', 'salma', 'Judul dan urutan slidenya sudah jelas.', 'Materi presentasi', 30, { root: 'a2' })
  add('r2', 'launch', 'ayu', 'Aku tambahkan target uji coba di slide keempat.', 'Materi presentasi', 29, {
    root: 'a2'
  })
  add('r3', 'launch', 'rio', 'Siap, terima kasih!', 'Materi presentasi', 27, { root: 'a2' })
  add(
    'a3',
    'launch',
    'dimas',
    'Halaman produk sudah masuk tahap pengujian. @ayu bisa cek versi mobile sore ini?',
    'Halaman produk',
    18,
    { rx: [rx('👍', 'ayu', 'rio')] }
  )
  add('a4', 'launch', 'ayu', 'Siap, aku cek setelah makan siang ya!', 'Halaman produk', 8)
  add('d1', 'design', 'rio', 'Apakah ikon baru sudah sesuai?', 'Ikon', 46)
  add('e1', 'tech', 'dimas', 'Pemeriksaan tautan selesai, semua berfungsi.', 'Pengujian', 33)
  add('p1', 'marketing', 'salma', '@ayu Jadwal kampanye sudah siap untuk ditinjau.', 'Jadwal konten', 29)
  add('p2', 'marketing', 'bima', 'Aku mulai dari materi pengenalan fitur.', 'Jadwal konten', 24)
  add('f1', 'general', 'nara', '@all Evaluasi mingguan kita mulai pukul 15.00 WIB.', 'Pengumuman', 13)
  add('z1', 'internal', 'nara', 'Mari kita tinjau kapasitas tim.', 'Rencana', 183)
  add(
    'q01',
    'dmrio',
    'rio',
    'Pagi, Yu! Aku baru kirim dua versi sampul untuk Orbit. Sudah sempat lihat?',
    '',
    106
  )
  add('q02', 'dmrio', 'ayu', 'Sudah! Aku suka yang kedua. Warna birunya lebih hidup.', '', 102)
  add('q03', 'dmrio', 'rio', 'Kalau judulnya kita geser sedikit ke kiri, gimana?', '', 96)
  add('q04', 'dmrio', 'ayu', 'Setuju, biar ilustrasinya punya lebih banyak ruang.', '', 93, { quote: 'q03' })
  add('q05', 'dmrio', 'rio', 'Oke, aku coba sekarang 👍', '', 92)
  add(
    'q06',
    'dmrio',
    'rio',
    'Versi terbarunya sudah di folder desain. Bagian mana lagi yang perlu diubah?',
    '',
    17
  )
  add('q07', 'dmrio', 'ayu', 'Sampulnya sudah pas! Tinggal besarkan sedikit tanggal acaranya.', '', 14, {
    quote: 'q06'
  })
  add('q08', 'dmrio', 'ayu', 'Biar tetap terbaca di layar kecil.', '', 13)
  add('priv', 'dmrio', 'rio', 'Terima kasih masukannya, Ayu!', '', 9)
  add('q09', 'dmrio', 'rio', 'Bisa kita bahas bareng tim nanti sore?', '', 8)
  add('q10', 'dmrio', 'ayu', 'Bisa, jam tiga ya. Aku siapkan undangannya 🙌', '', 3, { quote: 'q09' })
  add('q11', 'dmsalma', 'salma', 'Draf pengumumannya sudah siap ✨', '', 23)
  add('q12', 'dmdimas', 'dimas', 'Aku cek lagi tampilan di ponsel, ya.', '', 45)
  add('priv2', 'dmnara', 'nara', 'Boleh bantu tinjau daftar periksa peluncuran?', '', 6)
  users[0].pref.read = msgs.filter((m) => !['p1', 'p2', 'f1', 'priv2'].includes(m.id)).map((m) => m.id)
  users[0].pref.saved = ['a2']
  users[0].pref.follow = ['a2']
  const books = [
    {
      id: 'launchlist',
      c: 'launch',
      title: 'Persiapan peluncuran',
      summary: 'Tinjau bersama sebelum rilis.',
      owner: 'nara',
      items: [
        'Tentukan target',
        'Siapkan materi',
        'Tinjau anggaran',
        'Uji halaman produk',
        'Umumkan peluncuran'
      ].map((title, i) => ({ title, done: i < 3 })),
      done: false
    }
  ]
  return { users, teams, channels, msgs, docs, books, rev: 0, operations: [] }
}

export function scope(db, id) {
  const u = check(db.users.find((x) => x.id === id))
  const teams = db.teams.filter((t) => t.members.includes(id))
  const users = db.users
    .filter((x) => teams.some((t) => t.members.includes(x.id)))
    .map(({ id, name, handle, status, bio, job, first, last, nick, emoji }) => ({
      id,
      name,
      handle,
      status,
      bio,
      job,
      first,
      last,
      nick,
      emoji
    }))
  const channels = db.channels.filter(
    (c) => !c.archivedAt && teams.some((t) => t.id === c.team) && c.members.includes(id)
  )
  const allowed = (c) => channels.some((x) => x.id === c)
  const docs = db.docs
    .filter((d) => d.owner === id || d.to.some(allowed))
    .map((d) => ({ ...d, to: d.to.filter(allowed) }))
  const msgs = db.msgs.filter((m) => allowed(m.c) && !m.deletedAt)
  const { work2, work: legacyPersonal, ...settings } = u.pref
  const me = { ...settings, id, admin: id === 'ayu' || u.admin === true, work: work2 || blankWork(id === 'ayu') }
  me.archives = db.channels
    .filter((c) => c.archivedAt && c.owner === id && c.members.includes(id) && teams.some((t) => t.id === c.team))
    .map(({ id, name, team, archivedAt }) => ({ id, name, team, archivedAt }))
  const visibleIds = new Set(msgs.map((m) => m.id))
  for (const k of ['read', 'saved', 'follow', 'threadRead'])
    me[k] = (me[k] || []).filter((i) => visibleIds.has(i))
  for (const k of ['stars', 'muted']) me[k] = me[k].filter(allowed)
  if (me.unsub) me.unsub = me.unsub.filter(allowed)
  for (const field of ['colors', 'lastRead'])
    if (me[field]) me[field] = Object.fromEntries(Object.entries(me[field]).filter(([key]) => allowed(key)))
  me.policies = Object.fromEntries(Object.entries(me.policies).filter(([k]) => allowed(k.split('|')[0])))
  return { rev: db.rev, me, teams, users, channels, msgs, docs, books: db.books.filter((b) => allowed(b.c)) }
}
export function command(db, id, a) {
  check(!a.actor || a.actor === id, 'Akun telah berubah. Silakan muat ulang.')
  const v = scope(db, id),
    u = db.users.find((j) => j.id === id),
    p = u.pref
  check(typeof a.key === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(a.key), 'ID operasi tidak sah.')
  const key = id + ':' + a.key
  let prior = db.operations.find((op) => op.key === key)
  if (prior) return prior.result
  const getC = (k) => check(v.channels.find((x) => x.id === k))
  const getM = (k) => check(v.msgs.find((x) => x.id === k))
  const getD = (k) => {
    check(v.docs.some((d) => d.id === k))
    return db.docs.find((d) => d.id === k)
  }
  const makeChannel = (team, name, opts = {}) => {
    const t = check(v.teams.find((t) => t.id === team))
    name = required(name, 64).replace(/^#/, '').trim()
    check(
      name && !db.channels.some((y) => y.team === team && !y.dm && eq(y.name, name)),
      'Nama kanal kosong atau sudah terpakai.'
    )
    const slug = channelSlug(txt(opts.slug, 64) || name)
    check(
      slug && !db.channels.some((y) => y.team === team && !y.dm && channelAlias(y) === slug),
      'Alamat kanal kosong atau sudah dipakai, termasuk di arsip. Pilih alamat lain.'
    )
    const c = {
      createdAt: Date.now(),
      slug,
      header: txt(opts.header, 130),
      id: uid(),
      owner: id,
      name,
      team,
      about: txt(opts.about, 250),
      private: !!opts.private,
      members: opts.private
        ? [...new Set([id, ...(opts.members || []).filter((k) => t.members.includes(k))])]
        : [...t.members]
    }
    db.channels.push(c)
    return c
  }
  const post = (c, text, topic, root, extra = {}) => {
    const r = root ? getM(root) : null
    check(!r || (r.c === c.id && !r.root), 'Utas tidak tersedia.')
    const m = {
      id: uid(),
      c: c.id,
      time: Date.now(),
      u: id,
      topic: c.dm ? '' : r?.topic || txt(topic) || 'general chat',
      root: r?.id || '',
      text,
      rx: [],
      ...extra
    }
    db.msgs.push(m)
    p.read.push(m.id)
    if (r) p.follow = toggle(p.follow, r.id, true)
    return m.id
  }
  let result = {}
  switch (a.op) {
    case 'work': {
      const copy = structuredClone(v.me.work)
      result = changeWork(copy, a, v)
      p.work2 = copy
      if (['merge', 'replacePlanner'].includes(a.action)) {
        const theme = a.data?.theme || a.data?.settings?.theme
        if (['dark', 'system', 'light'].includes(theme)) p.theme = theme === 'light' ? 'iris' : theme
      }
      break
    }
    case 'subscription': {
      const c = getC(a.c)
      check(!c.dm)
      if (a.color) p.colors = { ...p.colors, [a.c]: cssColor(a.color) }
      if (a.off !== undefined) p.unsub = toggle(p.unsub || [], a.c, !!a.off)
      break
    }
    case 'threadRead': {
      const m = getM(a.id),
        ids = v.msgs.filter((x) => x.root === (m.root || m.id)).map((x) => x.id)
      p.threadRead = [...new Set([...(p.threadRead || []), ...ids])]
      p.read = [...new Set([...p.read, ...ids])]
      break
    }
    case 'rangeRead': {
      const m = getM(a.id)
      const keys = v.msgs
        .filter((x) => x.c === m.c && (!a.topic || eq(x.topic, m.topic)) && x.time >= m.time)
        .map((x) => x.id)
      for (const k of ['read', 'threadRead']) p[k] = (p[k] || []).filter((x) => !keys.includes(x))
      p.lastRead = { ...p.lastRead, [m.c]: m.time - 1 }
      break
    }
    case 'profile':
      for (const field of ['first', 'last', 'nick', 'emoji'])
        if (a[field] != null) u[field] = txt(a[field], field === 'emoji' ? 12 : 50)
      for (const field of ['singleTeam', 'classicRead', 'useNick', 'previews', 'suggestions'])
        if (a[field] != null) p[field] = !!a[field]
      if (a.name) u.name = required(a.name, 60)
      if (a.job != null) u.job = txt(a.job, 50)
      if (a.bio != null) u.bio = txt(a.bio, 60)
      if (statuses.includes(a.status)) u.status = a.status
      if (
        [
          'iris',
          'blue',
          'mint',
          'rose',
          'dark',
          'denim',
          'sapphire',
          'quartz',
          'indigo',
          'onyx',
          'schedule',
          'system'
        ].includes(a.theme)
      )
        p.theme = a.theme
      if (a.folds)
        for (const k of ['rooms', 'private', 'favorites'])
          if (typeof a.folds[k] === 'boolean') p.folds = { ...p.folds, [k]: a.folds[k] }
      if (a.enter != null) p.enter = !!a.enter
      if (a.clock != null) p.clock = !!a.clock
      if (a.compact != null) p.compact = !!a.compact
      break
    case 'team': {
      const team = {
        createdAt: Date.now(),
        slug: channelSlug(txt(a.slug, 48) || txt(a.name, 48)),
        name: required(a.name, 48),
        about: txt(a.about, 240),
        id: uid(),
        owner: id,
        members: [...new Set([id, ...(a.members || []).filter((k) => v.users.some((x) => x.id === k))])]
      }
      db.teams.push(team)
      v.teams.push(team)
      const home = makeChannel(team.id, 'umum', { slug: 'town-square', about: team.about })
      home.home = true
      result.c = home.id
      post(home, 'Selamat datang di ' + team.name + '.', 'Informasi kanal', '', { system: 'system_join_team' })
      break
    }
    case 'channel': {
      const c = makeChannel(a.team, a.name, a)
      result.c = c.id
      post(c, 'Membuat kanal #' + c.slug + '.', 'Informasi kanal', '', { system: 'system_join_channel' })
      break
    }
    case 'channelArchive': {
      const c = getC(a.c)
      check(canArchive(c, v.channels, id), 'Hanya pemilik yang dapat mengarsipkan kanal selain kanal utama.')
      c.archivedAt = Date.now()
      c.call = []
      break
    }
    case 'channelRestore': {
      check(v.me.archives.some((c) => c.id === a.c))
      const c = db.channels.find((k) => k.id === a.c)
      delete c.archivedAt
      result.c = c.id
      post(c, 'Memulihkan kanal #' + channelAlias(c) + '.', 'Informasi kanal', '', {
        system: 'system_channel_restored'
      })
      break
    }
    case 'channelInvite': {
      const c = getC(a.c),
        t = v.teams.find((t) => t.id === c.team)
      check(c.owner === id && c.private && !c.dm, 'Hanya pemilik kanal privat dapat menambahkan anggota.')
      check(
        Array.isArray(a.members) && a.members.length && a.members.every((k) => t.members.includes(k)),
        'Pilih anggota tim.'
      )
      const added = [...new Set(a.members)].filter((k) => !c.members.includes(k))
      if (added.length) {
        c.members.push(...added)
        post(
          c,
          'Menambahkan ' + added.map((k) => v.users.find((u) => u.id === k).name).join(', ') + '.',
          'Informasi kanal',
          '',
          { system: 'system_add_to_channel' }
        )
      }
      break
    }
    case 'fold':
      check(['rooms', 'private', 'favorites'].includes(a.section))
      p.folds = { ...p.folds, [a.section]: !!a.closed }
      break
    case 'dm': {
      const t = check(v.teams.find((t) => t.id === a.team)),
        members = [...new Set([id, ...a.members])].sort()
      check(members.length > 1 && members.every((k) => t.members.includes(k)), 'Pilih anggota tim.')
      let c = v.channels.find((y) => y.team === a.team && y.dm && [...y.members].sort().join() === members.join())
      if (!c) {
        c = {
          id: uid(),
          name: members.map((k) => v.users.find((x) => x.id === k).name).join(', '),
          members,
          team: a.team,
          dm: true,
          createdAt: Date.now(),
          owner: id
        }
        db.channels.push(c)
      }
      result.c = c.id
      break
    }
    case 'channelEdit': {
      const c = getC(a.c)
      check(!c.dm && c.owner === id, 'Hanya pemilik kanal yang dapat mengubah pengaturan.')
      const name = required(a.name, 64).replace(/^#/, '').trim()
      check(name, 'Nama wajib diisi.')
      check(
        !db.channels.some((y) => y.id !== c.id && y.team === c.team && !y.dm && eq(y.name, name)),
        'Nama sudah dipakai.'
      )
      c.slug = channelAlias(c)
      c.name = name
      for (const [field, limit, label, system] of [
        ['about', 250, 'Tujuan', 'system_purpose_change'],
        ['header', 130, 'Judul', 'system_header_change']
      ]) {
        if (a[field] == null) continue
        const val = txt(a[field], limit)
        if (val === (c[field] || '')) continue
        c[field] = val
        post(
          c,
          label + ' kanal ' + (val ? 'diperbarui menjadi “' + val + '”.' : 'dihapus.'),
          'Informasi kanal',
          '',
          { system }
        )
      }
      const team = v.teams.find((t) => t.id === c.team)
      if (c.private && a.members)
        c.members = [...new Set([id, ...a.members.filter((k) => team.members.includes(k))])]
      break
    }
    case 'policy': {
      const c = getC(a.c)
      if (a.topic) {
        const k = policyKey(c.id, required(a.topic, 102))
        if (['follow', 'mute', 'unmute'].includes(a.value)) p.policies[k] = a.value
        else delete p.policies[k]
      } else if (['muted', 'stars'].includes(a.field)) p[a.field] = toggle(p[a.field], c.id, a.on)
      break
    }
    case 'call': {
      const c = getC(a.c)
      if (!c.call?.length) post(c, 'Memulai sesi panggilan simulasi tanpa audio.', a.topic, '')
      c.call = toggle(c.call || [], id)
      break
    }
    case 'send': {
      const c = getC(a.c)
      let body = txt(a.text, 12000),
        extra = {}
      const files = validatedFiles(a.files || [a.file].filter(Boolean))
      if (files.length) extra = files.length === 1 ? { file: files[0] } : { files }
      if (a.quote) {
        const q = getM(a.quote)
        check(
          q.c === c.id && (!a.root ? !q.root : q.id === a.root || q.root === a.root),
          'Pesan asal berada di percakapan lain.'
        )
        extra.quote = q.id
      }
      if (a.doc) {
        const d = getD(a.doc)
        check(d.owner === id || d.to.includes(c.id), 'Hanya pemilik yang dapat memperluas akses.')
        if (!d.to.includes(c.id)) d.to.push(c.id)
        extra.doc = d.id
      }
      check(body || a.doc || files.length, 'Tulis pesan atau pilih lampiran.')
      const cmd = body.split(/\s+/, 1)[0],
        arg = body.slice(cmd.length).trim()
      if (!a.literal && cmd.startsWith('/') && !files.length && !a.doc) {
        const name = cmd.slice(1).toLowerCase()
        if (
          ![
            ...statuses,
            'status',
            'header',
            'purpose',
            'me',
            'echo',
            'shrug',
            'help',
            'playbook',
            'poll'
          ].includes(name)
        ) {
          result.notice = 'Perintah tidak dikenal. Gunakan /help untuk melihat daftar perintah.'
          break
        }
        if (name === 'me' && !arg) {
          result.notice = 'Ketik /me diikuti tindakan.'
          break
        }
        if (statuses.includes(name) || name === 'status') {
          u.status = check(
            statuses.find((s) => s === (name === 'status' ? arg : name)),
            'Pilih online, away, dnd, atau offline.'
          )
          result.notice = 'Status diperbarui.'
          break
        }
        if (name === 'header' || name === 'purpose') {
          check(!c.dm && c.owner === id, 'Hanya pemilik kanal.')
          const val = txt(arg, name === 'header' ? 130 : 250)
          c[name === 'header' ? 'header' : 'about'] = val
          extra.system = 'system_' + name + '_change'
          body =
            (name === 'header' ? 'Judul' : 'Tujuan') +
            ' kanal ' +
            (val ? 'diperbarui menjadi “' + val + '”.' : 'dihapus.')
        }
        if (name === 'me') {
          body = '*' + required(arg, 10000) + '*'
          extra.action = true
        }
        if (name === 'echo') {
          body = txt(arg, 10000) || '(empty echo)'
          extra.bot = true
        }
        if (name === 'shrug') body = (arg ? arg + ' ' : '') + '¯\\_(ツ)_/¯'
        if (name === 'help') {
          result.help = true
          break
        }
        if (name === 'playbook') {
          result.book = makeBook(c, arg || c.name, [])
          break
        }
        if (name === 'poll') {
          const options = [...arg.matchAll(/"([^"]+)"/g)].map((match) => txt(match[1])).filter(Boolean)
          body = options.shift() || arg || 'Pendapat tim'
          extra.poll = (options.length >= 2 ? options.slice(0, 8) : ['Ya', 'Tidak', 'Abstain']).map((label) => ({
            label,
            by: []
          }))
        }
      }
      result.msg = post(c, body, a.topic, a.root, extra)
      break
    }
    case 'read': {
      if (a.c && !a.topic && !a.msg) p.lastRead = { ...p.lastRead, [getC(a.c).id]: Date.now() }
      if (!a.c && !a.msg) p.lastRead = Object.fromEntries(v.channels.map((x) => [x.id, Date.now()]))
      if (a.msg && a.off) {
        const m = getM(a.msg)
        p.lastRead = { ...p.lastRead, [m.c]: m.time - 1 }
      }
      const ix = new MessageIndex(v)
      if (a.msg) ix.updateFlags(id, 'read', a.off ? 'remove' : 'add', [getM(a.msg).id])
      else if (a.c) {
        const c = getC(a.c)
        if (c.dm) ix.markDmAsRead(id, c.members)
        else if (a.topic) ix.markTopicAsRead(id, c.id, a.topic)
        else ix.markStreamAsRead(id, c.id)
      } else ix.markAllAsRead(id)
      p.read = [...ix.read]
      if (!a.c && !a.msg) p.threadRead = v.msgs.filter((m) => m.root).map((m) => m.id)
      break
    }
    case 'save':
    case 'pin':
    case 'follow':
    case 'react':
    case 'vote':
    case 'edit':
    case 'delete':
    case 'move':
    case 'resolve': {
      const m = getM(a.id),
        c = getC(m.c)
      if (a.op === 'save') p.saved = toggle(p.saved, m.id, a.on)
      if (a.op === 'follow') p.follow = toggle(p.follow, m.root || m.id)
      if (a.op === 'pin') m.pin = a.on ?? !m.pin
      if (a.op === 'react') {
        const e = required(a.e, 16)
        let r = m.rx.find((o) => o.e === e)
        if (!r) {
          r = { e, by: [] }
          m.rx.push(r)
        }
        r.by = toggle(r.by, id, a.on)
        r.times ??= {}
        if (r.by.includes(id)) r.times[id] ??= Date.now()
        else delete r.times[id]
        m.rx = m.rx.filter((r) => r.by.length)
      }
      if (a.op === 'vote') {
        const o = check(m.poll?.[Number(a.i)])
        o.by = toggle(o.by, id)
      }
      if (['edit', 'delete'].includes(a.op))
        check(m.u === id || v.me.admin, 'Hanya penulis atau admin yang dapat mengubah pesan ini.')
      if (a.op === 'edit') {
        m.text = required(a.text, 12000)
        m.edited = true
        m.editedAt = Date.now()
        m.action = false
      }
      if (a.op === 'delete') {
        const ids = db.msgs.filter((k) => !k.deletedAt && (k.id === m.id || k.root === m.id)).map((k) => k.id)
        for (const k of db.msgs)
          if (ids.includes(k.id)) Object.assign(k, { deletedAt: Date.now(), deletedBy: id })
        for (const member of db.users)
          for (const key of ['saved', 'read', 'follow'])
            member.pref[key] = member.pref[key].filter((k) => !ids.includes(k))
      }
      if (a.op === 'move' || a.op === 'resolve') {
        const target = getC(a.to || c.id)
        check(
          !target.dm && !c.dm && target.team === c.team && !m.root,
          'Pindahkan dari pesan utama di tim yang sama.'
        )
        check(
          target.id === c.id ||
            (!c.private &&
              !target.private &&
              c.members.length === target.members.length &&
              target.members.every((i) => c.members.includes(i))),
          'Tidak dapat memperluas audiens topik.'
        )
        const all = a.all || a.op === 'resolve'
        const next =
          a.op === 'resolve'
            ? m.topic.startsWith('✔ ')
              ? m.topic.slice(2)
              : '✔ ' + m.topic
            : required(a.topic)
        const group = v.msgs.filter(
          (k) => k.c === m.c && (all ? eq(k.topic, m.topic) : k.id === m.id || k.root === m.id)
        )
        check(
          group.every((k) => !k.doc || getD(k.doc).to.includes(target.id)),
          'Bagikan dokumen ke kanal tujuan terlebih dahulu.'
        )
        if (all) {
          const old = policyKey(m.c, m.topic),
            to = policyKey(target.id, next)
          if (old !== to)
            for (const user of db.users) {
              const map = user.pref.policies
              if (map[old]) {
                map[to] = map[old]
                delete map[old]
              }
            }
        }
        for (const k of group) {
          k.c = target.id
          k.topic = next
        }
        result.topic = next
        result.c = target.id
      }
      break
    }
    case 'book': {
      const title = required(a.title)
      const c = a.c ? getC(a.c) : makeChannel(a.team, title)
      result.book = makeBook(c, title, a.items || [], a.summary)
      result.c = c.id
      break
    }
    case 'check':
    case 'finish': {
      const b = check(v.books.find((x) => x.id === a.id))
      if (a.op === 'check') {
        const step = check(b.items[Number(a.i)])
        step.done = !step.done
        step.by = id
        step.time = step.done ? Date.now() : null
      } else {
        b.done = !b.done
        b.summary = txt(a.summary ?? b.summary, 500)
        b.end = b.done ? Date.now() : null
      }
      break
    }
    case 'doc': {
      const source = a.data
      check(['writer', 'spreadsheet', 'presentation'].includes(source.kind))
      const d = a.id ? getD(a.id) : { id: uid(), owner: id, to: [], version: 0, kind: source.kind }
      check(
        d.kind === source.kind && (!a.id || a.version === d.version),
        'Dokumen berubah. Salin suntingan sebelum memuat ulang.'
      )
      const k = { writer: 'writer', spreadsheet: 'sheet', presentation: 'presentation' }[d.kind]
      check(source[k] && JSON.stringify(source[k]).length < 4000000, 'Isi dokumen terlalu besar atau kosong.')
      if (k === 'sheet')
        check(
          Number.isInteger(source.sheet.rows) &&
            source.sheet.rows > 0 &&
            source.sheet.rows <= 1000 &&
            Number.isInteger(source.sheet.cols) &&
            source.sheet.cols > 0 &&
            source.sheet.cols <= 100 &&
            source.sheet.cells &&
            source.sheet.styles,
          'Ukuran tabel melebihi batas 1.000 × 100.'
        )
      if (k === 'presentation')
        check(source[k].slides?.length >= 1 && source[k].slides.length <= 200, 'Gunakan 1–200 slide.')
      if (k === 'writer') check(typeof source[k].html === 'string')
      if (k === 'sheet') {
        for (const x of source.sheet.others || []) {
          check(
            Number.isInteger(x.rows) &&
              x.rows > 0 &&
              x.rows <= 1000 &&
              Number.isInteger(x.cols) &&
              x.cols > 0 &&
              x.cols <= 100 &&
              x.cells &&
              x.styles &&
              Object.values(x.cells).every((k) => typeof k === 'string'),
            'Lembar tambahan rusak.'
          )
        }
        for (const [ref, value] of Object.entries(source[k].cells))
          check(
            /^[A-Z]{1,2}[1-9][0-9]{0,3}$/.test(ref) && typeof value === 'string' && value.length <= 30000,
            'Sel tidak valid atau terlalu panjang.'
          )
        check(
          Object.values(source[k].styles).every((style) => style && typeof style === 'object'),
          'Gaya sel tidak valid.'
        )
      }
      if (k === 'presentation') {
        const pres = source[k]
        check(
          ['orbit', 'light', 'slate', 'navy', 'sand'].includes(pres.theme) &&
            Array.isArray(pres.slides) &&
            pres.slides.every(
              (s) =>
                ['bullets', 'metric', 'columns', 'title'].includes(s.layout) &&
                [
                  'title',
                  'subtitle',
                  'bullets',
                  'columnLeft',
                  'columnRight',
                  'metricLabel',
                  'metricValue',
                  'notes'
                ].every((key) => typeof s[key] === 'string')
            ),
          'Struktur presentasi tidak valid.'
        )
      }
      d.title = required(source.title, 140)
      d[k] = structuredClone(source[k])
      d.updatedAt = Date.now()
      d.version++
      if (!a.id) db.docs.push(d)
      result.doc = d.id
      result.version = d.version
      break
    }
    case 'unshare':
    case 'deleteDoc': {
      const d = getD(a.id)
      check(d.owner === id, 'Hanya pemilik dokumen.')
      if (a.op === 'deleteDoc') db.docs = db.docs.filter((x) => x !== d)
      else d.to = d.to.filter((k) => k !== getC(a.c).id)
      for (const m of db.msgs)
        if (m.doc === d.id && (a.op === 'deleteDoc' || m.c === a.c)) {
          delete m.doc
          m.text = (m.text + ' [Akses dokumen dicabut]').trim()
        }
      break
    }
    default:
      throw Error('Operasi tidak dikenal.')
  }
  db.rev++
  db.operations.push({ key, result })
  if (db.operations.length > 512) db.operations.shift()
  return result
  function makeBook(c, title, items, summary = '') {
    const list = items
      .map((k) => txt(k, 160))
      .filter(Boolean)
      .slice(0, 60)
    const b = {
      id: uid(),
      owner: id,
      title: required(title),
      summary: txt(summary, 500),
      c: c.id,
      done: false,
      items: (list.length
        ? list
        : ['Tentukan ruang lingkup', 'Beri kabar kepada tim', 'Periksa hasil', 'Catat tindak lanjut']
      ).map((title) => ({ title, done: false }))
    }
    db.books.push(b)
    post(c, 'Memulai playbook **' + b.title + '**.', 'Playbook', '', { book: b.id })
    return b.id
  }
}
