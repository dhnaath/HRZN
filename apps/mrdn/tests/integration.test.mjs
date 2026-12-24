import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { runInNewContext, runInThisContext } from 'node:vm'
import { scope, seed, command, uid } from '../src/core.mjs'
import {
  blankWork,
  changeWork,
  asBackup,
  preferences,
  reportWork,
  elapsed,
  readerOptions,
  recalcWeather,
  valotData
} from '../src/work.mjs'
import {
  checkedMediaURL,
  coordinates,
  remoteData,
  makeURL,
  splitMath,
  validatedFiles,
  threadLeft,
  filterRecent,
  ratioBox,
  historyPush,
  onlineImage
} from '../src/extensions.mjs'
import { changeGrid, sheetValue, cellShown, sheetToCsv, layerHTML } from '../src/office.mjs'
import { Photo, Clock } from '../src/sources.mjs'
import { docker } from '../src/docker.mjs'
import { PdfKit, Zip } from '../assets/local-pdf.mjs'
import { Papers } from '../src/papers.mjs'
import WS from '../assets/ws.cjs'
import { localServer } from '../server.mjs'
const room = () => {
  const db = seed()
  return {
    db,
    send: (actor, op, data) => command(db, actor, { ...data, op, key: uid() }),
    get: () => scope(db, 'ayu')
  }
}
const fresh = () => {
  const w = blankWork(true)
  return {
    w,
    run: (action, data = {}, id = '', now = Date.now()) =>
      changeWork(w, { action, data, id, rev: w.rev }, {}, now)
  }
}
test('TEST-036 Profil, emoji, tema, status langganan dan warna', () => {
  const { send, get } = room()
  send('ayu', 'profile', {
    nick: 'AJ',
    first: 'A',
    last: 'J',
    emoji: '📌',
    useNick: true,
    singleTeam: true,
    classicRead: true,
    theme: 'quartz'
  })
  send('ayu', 'subscription', { c: 'launch', off: true, color: '#ACEACE' })
  const v = get(),
    u = v.users.find((x) => x.id === 'ayu')
  assert.equal(u.nick, 'AJ')
  assert.equal(u.first + u.last, 'AJ')
  assert.equal(u.emoji, '📌')
  assert.ok(v.me.admin && v.me.singleTeam && v.me.classicRead && v.me.unsub.includes('launch'))
  assert.equal(v.me.theme, 'quartz')
  assert.equal(v.me.colors.launch, '#ACEACE')
  send('ayu', 'subscription', { c: 'launch', off: false })
  assert.ok(!get().me.unsub.includes('launch'))
})
test('TEST-037 Lampiran jamak, utas, rentang, admin dan hapus lunak', () => {
  const { db, send, get } = room(),
    f = { name: 'uji.png', data: 'data:image/png;base64,YQ==' }
  assert.throws(() => validatedFiles(Array(11).fill(f)))
  const root = send('rio', 'send', { c: 'launch', topic: 'Uji', files: [f, f] }).msg
  const child = send('rio', 'send', { c: 'launch', root, text: 'Utas' }).msg
  const count = () => threadLeft(get().msgs, root, 'ayu', get().me)
  assert.equal(get().msgs.find((m) => m.id === root).files.length, 2)
  assert.equal(count(), 1)
  send('ayu', 'threadRead', { id: root })
  assert.equal(count(), 0)
  send('ayu', 'read', { c: 'launch' })
  send('ayu', 'rangeRead', { id: root, topic: true })
  assert.equal(count(), 1)
  assert.ok(
    filterRecent(
      get().msgs,
      'mine',
      'Uji',
      'rio',
      () => true,
      () => '*'
    ).length
  )
  assert.throws(() => send('nara', 'edit', { id: child, text: 'C' }))
  send('ayu', 'edit', { id: child, text: 'C' })
  send('ayu', 'delete', { id: root })
  assert.ok(!get().msgs.some((m) => m.id === child))
  assert.ok(db.msgs.find((m) => m.id === child).deletedAt)
})
test('TEST-038 WebSocket lokal dua sesi, hello, mengetik, kirim, keluar', { timeout: 6500 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'sphere-')),
    s = localServer(join(dir, 'd.json')),
    socks = []
  t.after(() => {
    for (const ws of socks) ws.terminate()
    s.closeAllConnections()
    s.close()
    rmSync(dir, { force: true, recursive: true })
  })
  s.listen(0, '127.0.0.1')
  await once(s, 'listening')
  const base = '127.0.0.1:' + s.address().port
  const post = (api, obj, cookie = '') =>
    fetch('http://' + base + '/api/' + api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify(obj)
    })
  const connect = async (id) => {
    const cookie = (await post('session', { mode: 'demo', id })).headers.get('set-cookie').split(';')[0]
    const ws = new WS('ws://' + base + '/api/v4/websocket', { headers: { cookie } })
    socks.push(ws)
    assert.equal(JSON.parse((await once(ws, 'message'))[0]).event, 'hello')
    return { ws, cookie }
  }
  const a = await connect('ayu'),
    b = await connect('rio')
  const wait = once(a.ws, 'message')
  b.ws.send(JSON.stringify({ action: 'user_typing', data: { channel_id: 'launch' } }))
  assert.equal(JSON.parse((await wait)[0]).data.user_id, 'rio')
  const event = new Promise((ok) =>
    a.ws.on('message', (data) => {
      const o = JSON.parse(data)
      if (o.event === 'posted') ok(o)
    })
  )
  const res = await post('action', { op: 'send', key: uid(), text: 'Uji', c: 'launch' }, b.cookie)
  assert.equal((await event).data.post_id, (await res.json()).result.msg)
  const end = once(a.ws, 'close')
  await post('session', { mode: 'logout' }, a.cookie)
  await end
})
test('TEST-039 Ikon, kategori, jadwal, kuadran dan kosongkan sampah', () => {
  const { run, w } = fresh()
  run('dictionary', { name: 'Biru', kind: 'lists', color: '#0000ff' })
  const { id } = run('task', { list: 'Biru', quadrant: 'q4', dueTime: '15:00', title: 'A' })
  assert.equal(w.tasks[0].dueTime, '15:00')
  assert.equal(w.tasks[0].quadrant, 'q4')
  run('habit', { name: 'Baca', icon: 'B', category: 'Mind', color: '#ab12cd' })
  assert.equal(w.habits[0].icon, 'B')
  run('trash', {}, id)
  run('clearTrash')
  assert.equal(w.tasks.length, 3)
  assert.equal(w.decor['lists:Biru'].color, '#0000ff')
  const d = fresh()
  d.run('merge', asBackup(w))
  assert.equal(d.w.habits.find((x) => x.name === 'Baca').category, 'Mind')
})
test('TEST-040 Riwayat TickTick dan siklus panjang terpisah dari waktu kerja', () => {
  const { run, w } = fresh(),
    b = {
      tasks: [],
      pomoSettings: { focusMinutes: 45, shortBreakMinutes: 7, longBreakMinutes: 14, soundEnabled: false },
      focusSessions: [
        { id: 'f', taskTitle: 'A', completedAt: '2026-12-10T06:00:00Z', durationMinutes: 45, mode: 'focus' }
      ]
    }
  run('merge', b)
  run('merge', b)
  assert.equal(w.entries.length, 1)
  assert.equal(w.entries[0].seconds, 2700)
  run('timer', { mode: 'long', title: 'A' }, '', 0)
  assert.equal(elapsed(w.timer, 900000), 840)
  run('end', {}, '', 900000)
  assert.equal(w.breaks[0].seconds, 840)
  assert.equal(w.entries.length, 1)
  assert.equal(w.prefs.notify, false)
})
test('TEST-041 Tarif, ikon, arsip, tag, koreksi dan ekspor Valot', () => {
  const { run, w } = fresh()
  run('dictionary', { name: 'A', rate: 50, currency: 'JPY', kind: 'clients' })
  run('dictionary', { name: 'uji', kind: 'tags', color: '#010203' })
  const p = run('project', { name: 'Alpha', rate: 200, currency: 'JPY', client: 'A', icon: 'TreePine' }).id
  const b = { title: 'Satu', tags: ['uji'], start: '2026-10-01T12:00', end: '2026-10-01T12:30', client: 'A' }
  const ids = [run('entry', b).id, run('entry', b).id]
  assert.equal(reportWork(w.entries)[0].total, 50)
  run('bulk', { ids, projectId: p, tags: '*', billable: 'yes' })
  assert.equal(reportWork(w.entries)[0].total, 200)
  const data = valotData(w)
  assert.equal(data.projects[0].icon, 'TreePine')
  assert.equal(data.tags[0].color, '#010203')
  const next = fresh()
  next.run('merge', data)
  assert.equal(reportWork(next.w.entries)[0].total, 200)
  run('bulk', { ids, remove: true })
  assert.equal(w.entries.length, 0)
  run('project', { name: 'Alpha', archived: true }, p)
  assert.throws(() => run('timer', { projectId: p, title: 'X' }))
})
test('TEST-042 Pemulihan Valot aktif, preferensi, Senin/Minggu dan reset terbatas', () => {
  const { run, w } = fresh(),
    startTime = new Date().toISOString()
  const b = {
    settings: {
      useCustomAccent: true,
      accentColor: '#aaccee',
      firstDayOfWeek: 'sunday',
      csvExportEnabled: false,
      persistTaskName: true,
      lastTaskName: 'X'
    },
    entries: [{ id: 'm', taskName: 'Uji', startTime, endTime: null }],
    clients: []
  }
  run('merge', b)
  run('merge', b)
  assert.equal(w.timer.id, 'val-m')
  assert.equal(w.draft.title, 'X')
  assert.equal(w.prefs.showCSV, false)
  assert.equal(Clock.getStartOfWeek(new Date(), w.prefs.sunday ? 'sunday' : 'monday').getDay(), 0)
  run('resetTime')
  assert.equal(w.timer, null)
  assert.equal(w.notes.length, 2)
})
test('TEST-043 Dua mesin, urut tanpa header, lebar dan CSV', () => {
  const s = {
    engine: 'web',
    freezeHeader: false,
    cells: { A1: '1', A2: '9', B2: '=SUM(A1:A2)' },
    styles: { A1: { bold: true } },
    rows: 2,
    cols: 2,
    colWidths: { 0: 150 }
  }
  assert.equal(+sheetValue(s, 'B2'), 10)
  assert.ok(String(cellShown(s, 'B2')).includes('10'))
  changeGrid(s, 'A1', 'desc')
  assert.equal(s.cells.A1, '9')
  assert.ok(s.styles.A2.bold)
  assert.match(sheetToCsv(s), /10/)
  changeGrid(s, 'A1', 'addCol')
  assert.equal(s.colWidths[1], 150)
  s.engine = 'classic'
  assert.equal(+sheetValue(s, 'B1'), 9)
})
test('TEST-044 Profil seccomp JSON pada Compose dan CLI, tolak path bebas', () => {
  const b = {
    container: 'uji',
    tz: 'UTC',
    puid: 1,
    pgid: 1,
    http: 4040,
    https: 4041,
    path: './data',
    shm: '1gb',
    restart: 'no',
    seccomp: './profiles/office.json'
  }
  for (const format of ['cli', 'compose'])
    assert.match(docker({ ...b, format }), /seccomp=.\/profiles\/office.json/)
  assert.throws(() => docker({ ...b, seccomp: '.. /bad' }))
  assert.doesNotMatch(docker({ ...b, seccomp: '' }), /unconfined/)
  assert.match(docker({ ...b, seccomp: '', compat: 'yes' }), /seccomp=unconfined/)
})
test('TEST-045 KaTeX tertanam, kode tetap literal dan formula cacat aman', () => {
  const ctx = {}
  runInNewContext(readFileSync('assets/katex.min.js', 'utf8'), ctx)
  const { raw, parts } = splitMath(
    'Uji $x$ dan $$a^2+b^2$$, \x60$y$\x60, $\\unknowncmd{2}$',
    ctx.katex.renderToString
  )
  assert.equal(parts.length, 2)
  assert.match(parts[1], /katex-display/)
  assert.match(raw, /unknowncmd/)
  assert.match(raw, /\$y\$/)
  assert.ok(readFileSync('assets/katex.min.css', 'utf8').includes('base64,'))
})
test('TEST-046 MediaWiki, harian, acak dan respons gagal via transport sintetis', async () => {
  const get = (kind, data) =>
    remoteData(kind, { lang: 'id', query: 'Kota', date: '2026-12-19' }, async (url, o) => {
      assert.equal(o.credentials, 'omit')
      assert.match(url, /^https:\/\/id.wikipedia.org\//)
      return { ok: true, json: async () => data }
    })
  assert.equal((await get('search', { query: { pages: [{ title: 'A' }] } }))[0].title, 'A')
  assert.equal((await get('article', { parse: { title: 'Kota', text: '<p>B</p>' } })).lang, 'id')
  assert.equal((await get('daily', { tfa: { title: 'C' } }))[0].title, 'C')
  assert.equal(await get('random', { query: { random: [{ title: 'D' }] } }), 'D')
  await assert.rejects(get('article', {}))
  assert.throws(() => makeURL('article', { lang: 'a/b' }))
  assert.equal(onlineImage('https://example.test/1.jpg'), '')
})
test('TEST-047 Cabang riwayat, kelompok penanda, privasi dan preferensi', () => {
  const track = historyPush({ ...historyPush(historyPush(null, 'a'), 'b'), pos: 0 }, 'c')
  assert.deepEqual(track.list, ['a', 'c'])
  const { run, w } = fresh()
  run('shelf', { name: 'N' })
  run('bookmark', { name: 'N' }, 'rapat')
  run('shelf', { name: 'B', old: 'N' })
  assert.equal(w.notes[0].bookmark, 'B')
  run('reader', { lang: 'fr', keep: false, info: false, images: true })
  run('history', {}, 'rapat')
  assert.equal(w.history.length, 0)
  run('shelf', { remove: true, old: 'B', name: 'B' })
  assert.equal(w.notes[0].bookmark, '')
  assert.ok(readerOptions(w.reader).images)
})
test('TEST-048 Lokasi diizinkan, ditolak, tidak tersedia dan salah batas via sensor tiruan', async () => {
  const x = await coordinates({
    getCurrentPosition: (ok) => ok({ coords: { latitude: -0.012345, longitude: 110 } })
  })
  assert.equal(x.latitude, -0.0123)
  assert.ok(makeURL('weather', x).includes('forecast_days=7'))
  await assert.rejects(coordinates({ getCurrentPosition: (_, bad) => bad({ code: 1 }) }), /ditolak/)
  await assert.rejects(coordinates(null))
  assert.throws(() => makeURL('weather', { latitude: 91, longitude: 0 }))
})
test('TEST-049 Geocoder, prakiraan, kegagalan dan pemulihan unit via transport sintetis', async () => {
  const { run, w } = fresh(),
    place = { name: 'Kota A', latitude: 1, longitude: 2 }
  const fake = (obj) => async () => ({ ok: true, json: async () => obj })
  const list = await remoteData('city', { query: 'Kota' }, fake({ results: [place, {}] }))
  assert.equal(list.length, 1)
  const raw = await remoteData('weather', list[0], fake(w.weather[0].raw))
  run('weather', { raw, name: place.name, online: true })
  run('settings', { unit: 'fahrenheit' })
  assert.equal(w.weather[0].daily.length, 7)
  assert.equal(w.weather[0].hourly.length, 24)
  assert.equal(w.weather[0].daily[0].segments.length, 4)
  assert.equal(w.weather[0].longitude, 2)
  assert.equal(preferences(w.prefs).unit, 'fahrenheit')
  await assert.rejects(remoteData('weather', place, async () => ({ ok: false, status: 503 })))
  assert.equal(w.weather[0].online, true)
})
test('TEST-050 URL media, kredensial, rasio terkunci dan metadata EXIF buatan', async () => {
  assert.ok(checkedMediaURL('http://127.0.0.1:4173/demo.webm'))
  assert.ok(checkedMediaURL('https://example.test/a.mp4'))
  for (const u of [
    'file:///home/test',
    'javascript:void(0)',
    'https://u:pw@example.test/a',
    'http://example.test/'
  ])
    assert.throws(() => checkedMediaURL(u))
  const box = ratioBox({ x: 90, y: 90 }, { x: 10, y: 10 }, 1, 1600, 900)
  assert.equal(box.width * 16, box.height * 9)
  const exif = Buffer.from(
    'ffd8ffe1002245786966000049492a000800000001000f010200040000004142430000000000ffd9',
    'hex'
  )
  assert.equal(
    (await Photo.parseExifFromBuffer(exif.buffer.slice(exif.byteOffset, exif.byteOffset + exif.length)))
      .cameraMake,
    'ABC'
  )
})
test('TEST-051 Dua PDF sampel, teks catatan, anotasi dan tiga WebM lokal', async () => {
  const raw = readFileSync('src/samples.mjs', 'utf8')
  const { paper, films } = runInThisContext(
    '(PdfKit)=>{' + raw + ';return {paper:demoPapers(PdfKit),films:demoFilms}}'
  )(PdfKit)
  const engine = Papers({ GlobalWorkerOptions: {} }, null, Zip, PdfKit)
  for (const s of paper.SAMPLE_DOCS) {
    const { bytes } = await paper.buildSamplePdf(s.id)
    const data = await engine.exportAnnotatedPdf({ kind: 'pdf', rawBytes: bytes }, [
      { type: 'note', x: 0.25, y: 0.4, pageNumber: 1, color: '#ffbb00', text: 'Keterangan 01 • √2' }
    ])
    const copy = await PdfKit.PDFDocument.load(data)
    assert.equal(copy.getPageCount(), s.pageCount)
    const notes = copy.getPage(0).node.Annots()
    assert.equal(
      notes
        .lookup(notes.size() - 1)
        .get(PdfKit.PDFName.of('Contents'))
        .decodeText(),
      'Keterangan 01 • √2'
    )
  }
  assert.equal(films.length, 3)
  for (const f of films) {
    assert.equal(Buffer.from(f.webm, 'base64').readUInt32BE(), 0x1a45dfa3)
    assert.ok(f.audioTracks.length && f.subtitleTracks[0].cues.length)
  }
})
