import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { localServer } from '../server.mjs'
import { blankWork, changeWork, quickTask, satuBackup, merge, valotData } from '../src/work.mjs'
import { secondsForTask, dayBuckets, smartTimeGroups, weekSummary, withRunning, dueOrder } from '../src/satu.mjs'
import { Tick } from '../src/sources.mjs'
const stamp = Date.parse('2026-12-16T09:00:00Z')
function fixture() {
  const w = blankWork()
  const run = (action, data = {}, id = '', sec = 0) =>
    changeWork(w, { action, data, id, rev: w.rev }, {}, stamp + sec * 1000)
  const task = (title, props = {}) => run('task', { title, ...props }).id
  return { run, task, w }
}
test('TEST-078 Token Indonesia dan Inggris, hari lewat, tanpa tanggal dan urutan', () => {
  const { w } = fixture()
  for (const [level, p] of [
    ['tinggi', 5],
    ['sedang', 3],
    ['rendah', 1],
    ['high', 5],
    ['low', 1]
  ]) {
    const t = quickTask('Uji !' + level + ' besok ^Studio #satu #satu', w)
    assert.deepEqual(
      [t.title, t.dueDate, t.priority, t.list, t.tags],
      ['Uji', Tick.getOffsetDateISO(1), p, 'Studio', ['satu']]
    )
  }
  const rows = [null, -1, 1, 0, 3, 0].map((d, i) => ({
    dueDate: d == null ? '' : Tick.getOffsetDateISO(d),
    status: i === 5 ? 'done' : 'todo',
    priority: 1
  }))
  assert.deepEqual(
    dayBuckets(rows.sort(dueOrder)).map(([k]) => k),
    ['overdue', 'today', 'tomorrow', 'later', 'nodate', 'done']
  )
})
test('TEST-079 Pelacakan tunggal, waktu tertaut, selesai otomatis dan urungkan pengulangan', () => {
  const { w, task, run } = fixture(),
    id = task('Rencana', { repeat: 'daily', dueDate: '2026-12-16', steps: [{ title: 'Cek', done: true }] })
  run('trackTask', {}, id)
  const key = w.timer.id
  assert.ok(run('trackTask', {}, id, 1).already)
  assert.equal(secondsForTask(w, id, stamp + 32000), 32)
  const r = run('phase', { status: 'done' }, id, 45)
  assert.equal(w.timer, null)
  assert.equal(w.entries[0].reason, 'task-completed')
  assert.equal(secondsForTask(w, id), 45)
  assert.equal(w.tasks.length, 2)
  assert.equal(w.tasks[0].id, r.generated)
  assert.ok(!w.tasks[0].steps[0].done)
  run('undoTask', { rev: w.rev }, id)
  assert.equal(w.tasks.length, 1)
  assert.equal(w.tasks[0].next, null)
  assert.equal(w.entries[0].id, key)
  assert.equal(w.tasks[0].status, 'todo')
  run('phase', { status: 'done' }, id, 60)
  const rev = w.rev
  run('sub', { index: 0 }, w.tasks[0].id, 61)
  assert.throws(() => run('undoTask', { rev }, id, 62))
  assert.equal(w.tasks.length, 2)
})
test('TEST-080 Tugas lain, opsi penghentian, pergantian, jeda dan Pomodoro', () => {
  const { w, task, run } = fixture(),
    a = task('A'),
    b = task('B')
  run('trackTask', {}, a)
  run('phase', { status: 'done' }, b, 3)
  assert.equal(w.timer.taskId, a)
  run('settings', { stopOnDone: false })
  run('phase', { status: 'done' }, a, 4)
  assert.equal(w.timer.taskId, a)
  run('phase', { status: 'todo' }, b, 5)
  run('pause', {}, '', 6)
  assert.equal(secondsForTask(w, a, stamp + 8000), 6)
  assert.throws(() => run('trackTask', {}, b, 10))
  run('trackTask', { replace: w.timer.id }, b, 11)
  assert.equal(w.entries[0].seconds, 6)
  run('renameTimer', { title: 'Sesi dua' }, w.timer.id, 13)
  run('end', {}, '', 19)
  assert.equal(w.entries[0].title, 'Sesi dua')
  run('timer', { mode: 'focus', title: 'B', taskId: b }, '', 20)
  const k = w.timer.id
  assert.throws(() => run('end', { auto: true, timerId: k }, '', 21))
  run('end', { auto: true, timerId: k }, '', 1800)
  assert.equal(w.entries[0].seconds, 1500)
  assert.equal(w.tasks.find((t) => t.id === b).completedPomos, 1)
  assert.throws(() => run('end', { auto: true, timerId: k }, '', 1900))
})
test('TEST-081 Kelompok aktif, tag gabungan, tarif historis, batas mata uang dan pekan', () => {
  const { w, run } = fixture()
  const data = {
    title: 'ABC',
    projectId: 'p',
    client: 'C',
    currency: 'IDR',
    billable: true,
    rate: 3600,
    start: stamp,
    seconds: 30,
    tags: ['biru']
  }
  w.entries = [
    data,
    { ...data, title: ' abc ', tags: ['hijau'] },
    { ...data, currency: 'USD' },
    { ...data, projectId: 'lain' },
    { ...data, client: 'D' }
  ]
  run('timer', { title: 'aktif' })
  const now = stamp + 20000,
    groups = smartTimeGroups(withRunning(w, now))
  assert.equal(groups[0].active, true)
  assert.equal(groups.length, 5)
  assert.equal(groups[1].totalEarnings, 60)
  assert.deepEqual(groups[1].tags, ['biru', 'hijau'])
  const week = weekSummary(w, now)
  assert.equal(week.totalSeconds, 170)
  assert.equal(week.taskCount, 6)
  assert.equal(week.daily.length, 7)
})
test('TEST-082 Lepas daftar, proyek, klien dan tag tetap menjaga entri', () => {
  const { w, task, run } = fixture()
  const id = task('A', { list: 'Kerja', tags: ['penting'] })
  const p = run('project', { name: 'Satu', client: 'ABC', rate: 60, currency: 'USD' }).id
  const q = run('project', { name: 'Dua', client: 'XYZ' }).id
  run('entry', {
    title: 'A',
    tags: ['penting'],
    taskId: id,
    projectId: p,
    start: new Date(stamp).toISOString(),
    end: new Date(stamp + 10000).toISOString()
  })
  for (const [kind, key] of [
    ['tags', 'penting'],
    ['projects', p],
    ['lists', 'Kerja'],
    ['clients', 'ABC']
  ])
    run('detach', { kind, key })
  const e = w.entries[0]
  assert.equal(e.projectId, q)
  assert.equal(e.client, 'XYZ')
  assert.equal(e.rate, 60)
  assert.equal(e.currency, 'USD')
  assert.equal(w.tasks[0].list, 'Umum')
  assert.deepEqual(w.tasks[0].tags, [])
  assert.deepEqual(e.tags, [])
  assert.throws(() => run('detach', { kind: 'lists', key: 'Umum' }))
})
const backup = () => ({
  app: 'satu',
  version: 1,
  settings: { locale: 'en', stopTrackingOnTaskDone: false },
  tasks: {
    tasks: [{ id: 't', title: 'Satu', listId: 'l', subtasks: [{ title: 'Tes', completed: true }] }],
    lists: [{ id: 'l', name: 'Riset' }]
  },
  time: {
    projects: [{ id: 'p', name: 'A', clientId: 'c' }],
    clients: [{ id: 'c', name: 'B', currency: 'IDR', rate: 120, billable: true }],
    tags: [{ id: 'k', name: 'Tim' }],
    entries: [
      {
        id: 'e',
        taskName: 'Satu',
        taskRef: 't',
        projectId: 'p',
        clientId: 'c',
        tagIds: ['k'],
        startTime: new Date(stamp).toISOString(),
        endTime: new Date(stamp + 10000).toISOString(),
        billable: true
      }
    ],
    activeTracking: null,
    settings: { defaultCurrency: 'IDR' }
  }
})
test('TEST-083 Impor Satu dua penyimpanan, duplikasi, penolakan atomik, ganti dan ekspor balik', () => {
  const { w, task, run } = fixture()
  task('Lama')
  run('note', { title: 'Tetap', content: 'Privat' })
  const b = backup()
  run('merge', b)
  run('merge', b)
  assert.equal(w.tasks.length, 2)
  assert.equal(w.entries.length, 1)
  assert.equal(secondsForTask(w, 'tick-t'), 10)
  assert.equal(w.entries[0].projectId, 'val-p')
  assert.equal(w.prefs.locale, 'en')
  assert.equal(w.prefs.stopOnDone, false)
  const old = structuredClone(w),
    bad = backup()
  bad.time.entries[0].endTime = 'tidak-valid'
  assert.throws(() => run('replacePlanner', bad))
  assert.deepEqual(w, old)
  run('replacePlanner', b)
  assert.equal(w.tasks.length, 1)
  assert.equal(w.notes[0].title, 'Tetap')
  assert.equal(w.tasks[0].list, 'Riset')
  assert.ok(w.tasks[0].steps[0].done)
  const saved = JSON.parse(JSON.stringify(satuBackup(w)))
  const copy = blankWork()
  merge(copy, saved, {})
  assert.equal(copy.entries[0].taskId, copy.tasks[0].id)
  assert.equal(copy.entries[0].seconds, 10)
  run('replacePlanner', { ...valotData(w), entries: [] })
  assert.equal(w.tasks.length, 1)
  assert.equal(w.entries.length, 0)
})
test('TEST-084 Sesi aktif dan dijeda dipulihkan, cadangan tanpa rahasia, reset terbatas', () => {
  const { w, run, task } = fixture(),
    id = task('Jeda')
  run('note', { title: 'Tes', content: 'Rahasia contoh' })
  run('trackTask', {}, id)
  run('pause', {}, '', 8)
  const saved = satuBackup(w, 'dark', stamp + 14000)
  assert.ok(!JSON.stringify(saved).includes('Rahasia contoh'))
  assert.throws(() => run('clearPlanner'))
  const copy = blankWork()
  merge(copy, saved, {})
  assert.equal(copy.timer.taskId, id)
  assert.ok(copy.timer.paused)
  assert.equal(secondsForTask(copy, id, stamp + 80000), 8)
  run('end', {}, '', 17)
  run('clearPlanner')
  assert.equal(w.tasks.length, 0)
  assert.equal(w.notes.length, 1)
})
test('TEST-085 Server lokal dan manifest mandiri, isolasi rute, ikon dan pintasan', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pwa-')),
    s = localServer(join(dir, 'state.json'))
  s.listen(0, '127.0.0.1')
  await once(s, 'listening')
  t.after(() => {
    s.closeAllConnections()
    s.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const get = (p) => fetch('http://127.0.0.1:' + s.address().port + p)
  const manifest = await (await get('/offline/manifest.webmanifest')).json()
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.shortcuts.length, 3)
  for (const { src } of manifest.icons) assert.ok((await get('/offline/' + src.slice(2))).ok)
  assert.match(await (await get('/offline/')).text(), /data-server="0"/)
  assert.match(await (await get('/')).text(), /data-server="1"/)
  assert.equal((await get('/offline/data/state.json')).status, 404)
  assert.match((await get('/offline/sw.js')).headers.get('content-type'), /javascript/)
})
test('TEST-086 Cache PWA, pemulihan luring dan pengecualian API', async () => {
  const base = 'http://localhost/offline/',
    handlers = {},
    saved = new Map(),
    cleaned = []
  let owned, wait
  const cache = {
    addAll: async (urls) => urls.forEach((x) => saved.set(x, 'LOCAL ' + x)),
    match: (key) => saved.get(key)
  }
  const ctx = {
    self: {
      registration: { scope: base },
      addEventListener: (k, fn) => (handlers[k] = fn),
      skipWaiting() {},
      clients: { claim() {} }
    },
    URL,
    caches: {
      open: async (name) => {
        owned = name
        return cache
      },
      keys: async () => ['autre', 'sphere-static-/offline/-old', owned],
      delete: async (k) => cleaned.push(k)
    },
    fetch: async () => {
      throw Error('offline')
    }
  }
  runInNewContext(readFileSync('dist/sw.js', 'utf8'), ctx)
  for (const k of ['install', 'activate']) {
    handlers[k]({
      waitUntil(p) {
        wait = p
      }
    })
    await wait
  }
  assert.equal(saved.size, 5)
  assert.deepEqual(cleaned, ['sphere-static-/offline/-old'])
  const request = async (url, method = 'GET') => {
    let out
    handlers.fetch({
      request: { url, method },
      respondWith(p) {
        out = p
      }
    })
    return out
  }
  assert.equal(await request(base + '?source=pwa'), 'LOCAL ' + base + 'index.html')
  assert.equal(await request(base + 'api/view'), undefined)
  assert.equal(await request(base, 'POST'), undefined)
  assert.equal(await request('https://example.invalid/index.html'), undefined)
})

import { dailyPicks, onlineImage } from '../src/extensions.mjs'
test('TEST-091 Kontrak instalasi di /offline/, cakupan, jalur, MIME dan dimensi dua ikon nyata', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pwa-link-'))
  const app = localServer(join(dir, 'sandbox.json'))
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.closeAllConnections()
    app.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const base = 'http://127.0.0.1:' + app.address().port + '/offline/'
  const initial = await fetch(base.slice(0, -1))
  assert.equal(initial.url, base)
  const index = await initial.text()
  const code = index.match(/<script type="text\/javascript">([\s\S]+?)<\/script>/)[1]
  function links(protocol, server) {
    const found = []
    runInNewContext(code, {
      location: { protocol },
      document: {
        documentElement: { dataset: { server } },
        createElement: () => ({}),
        head: { append: (e) => found.push(e) }
      }
    })
    return found
  }
  assert.equal(links('file:', '0').length, 0)
  assert.equal(links('http:', '1').length, 0)
  const [link] = links('http:', '0')
  assert.equal(link.rel, 'manifest')
  const res = await fetch(new URL(link.href, base))
  assert.match(res.headers.get('content-type'), /manifest\+json/)
  const m = await res.json()
  assert.ok(m.name && m.short_name)
  assert.equal(m.display, 'standalone')
  assert.equal(m.id, './')
  assert.equal(new URL(m.start_url, res.url).searchParams.get('source'), 'launcher')
  assert.equal(m.prefer_related_applications, false)
  for (const p of [m.id, m.scope, m.start_url, ...m.shortcuts.map((s) => s.url)]) {
    const dest = new URL(p, res.url)
    assert.equal(dest.origin + dest.pathname, base)
    assert.equal((await fetch(dest)).status, 200)
  }
  const icons = m.icons.filter((ic) => ic.type === 'image/png')
  assert.deepEqual(
    icons.map((i) => i.sizes),
    ['192x192', '512x512']
  )
  for (const i of icons) {
    const pic = await fetch(new URL(i.src, res.url))
    assert.equal(pic.headers.get('content-type'), 'image/png')
    const png = Buffer.from(await pic.arrayBuffer())
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal([png.readUInt32BE(16), png.readUInt32BE(20)].join('x'), i.sizes)
    assert.ok(i.purpose.split(' ').includes('any'))
  }
})
test('TEST-092 Sumber navigasi dan berkas luring, 503, 403, kehilangan ikon dan scope lain', async () => {
  const base = 'http://localhost/offline/'
  const cache = new Map(),
    handlers = {}
  let status = 200
  runInNewContext(readFileSync('dist/sw.js', 'utf8'), {
    self: {
      registration: { scope: base },
      addEventListener: (key, fn) => (handlers[key] = fn),
      skipWaiting: () => {}
    },
    URL,
    caches: {
      open: async () => ({
        addAll: async (urls) => urls.forEach((url) => cache.set(url, new Response(url))),
        match: async (u) => cache.get(u)
      })
    },
    fetch: async () => new Response('net', { status })
  })
  let work, report
  const waitUntil = (p) => (work = p)
  handlers.install({ waitUntil })
  await work
  const probe = async () => {
    handlers.message({
      data: 'sphere:readiness',
      source: { id: 'client' },
      ports: [{ postMessage: (a) => (report = a) }],
      waitUntil
    })
    await work
    return report
  }
  const open = async (url) => {
    let r
    handlers.fetch({ request: { url, method: 'GET' }, resultingClientId: 'client', respondWith: (p) => (r = p) })
    return r
  }
  assert.equal((await probe()).ready, 5)
  assert.equal(await (await open(base)).text(), 'net')
  assert.equal((await probe()).via, 'network')
  status = 503
  assert.equal(await (await open(base + '?source=launcher')).text(), base + 'index.html')
  assert.equal((await probe()).via, 'cache')
  assert.equal(await open('http://localhost/api/view'), undefined)
  status = 403
  assert.equal((await open(base)).status, 403)
  cache.delete(base + 'icon-192.png')
  assert.equal((await probe()).ready, 4)
})
test('TEST-093 Pilihan harian kosong, tanggal sumber lintas tahun dan izin gambar', async () => {
  const seen = []
  const fetchDay = async (url) => ({
    ok: true,
    json: async () => {
      seen.push(url)
      return seen.length === 1
        ? { image: {} }
        : { mostread: { date: '2026-12-30Z', articles: [{ title: 'Kopi' }] } }
    }
  })
  const data = await dailyPicks({ date: '2027-01-01', lang: 'id' }, fetchDay)
  assert.equal(seen.length, 2)
  assert.ok(seen[1].endsWith('2026/12/31'))
  assert.equal(data[0].day, '2026-12-30')
  assert.ok(onlineImage('//thumb.wikimedia.org/wikipedia/commons/thumb/test.png'))
  for (const src of [
    'https://thumb.wikimedia.org.example.org/wikipedia/a',
    'http://thumb.wikimedia.org/wikipedia/a',
    'https://thumb.wikimedia.org/files/a'
  ])
    assert.equal(onlineImage(src), '')
})

test('TEST-097 Pemeriksaan nama Start dibatasi, tanpa keluaran lain atau kesimpulan instalasi', async () => {
  const { startMenu } = await import('../scripts/check-device.mjs')
  let queried = false
  const check = (exe, args, opts) => {
    queried = true
    assert.equal(exe, 'powershell.exe')
    assert.match(args.at(-1), /Get-StartApps -Name 'MRDN\*'/)
    assert.equal(opts.timeout, 10000)
    return 'found\r\n'
  }
  assert.equal(startMenu('linux', check), 'manual')
  assert.equal(queried, false)
  assert.equal(startMenu('win32', check), 'found')
  assert.equal(queried, true)
  assert.equal(
    startMenu('win32', () => {
      throw Error('unavailable')
    }),
    'manual'
  )
  assert.equal(
    startMenu('win32', () => 'missing'),
    'missing'
  )
  assert.equal(
    startMenu('win32', () => 'other name'),
    'manual'
  )
})

test('TEST-104 Pemeriksaan penanda khusus sesi di URL uji dan isolasi cache', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'sphere-test-'))
  const app = localServer(join(dir, 'data.json'), '528819')
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.closeAllConnections()
    app.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const base = 'http://127.0.0.1:' + app.address().port + '/offline/'
  const check = await fetch(base + '?uji=ikon')
  assert.equal(check.headers.get('cache-control'), 'no-store')
  assert.match((await check.text()).slice(0, 150), /data-run="528819"/)
  for (const name of ['index.html', '?source=launcher', '']) {
    const page = await fetch(base + name)
    assert.equal(await page.text(), readFileSync('dist/index.html', 'utf8'))
  }
})
test('TEST-105 Batas kesimpulan pemasangan, Start, label, OS dan peluncuran ulang', async () => {
  const { deviceReport } = await import('../scripts/check-device.mjs')
  const make = (over = {}) =>
    deviceReport({
      platform: 'win32',
      before: 'missing',
      after: 'found',
      run: '348552',
      answer: 'baru-348552',
      started: 100,
      stopped: 500,
      checked: 800,
      ...over
    })
  assert.equal(make().result, 'PEMASANGAN_DAN_BUKA_ULANG')
  assert.equal(make({ answer: 'SIAP-348552' }).result, 'ENTRI_BARU_DAN_BUKA_ULANG')
  assert.equal(make({ before: 'found', answer: 'SIAP-348552' }).result, 'BUKA_ULANG_SAJA')
  for (const bad of [
    { checked: 100 },
    { platform: 'linux' },
    { after: 'manual' },
    { after: 'missing' },
    { checked: 2000000 },
    { answer: '' },
    { answer: 'BARU-000000' }
  ]) {
    assert.equal(make(bad).result, 'BELUM_TERVERIFIKASI')
  }
  assert.doesNotMatch(JSON.stringify(make()), /348552/)
  assert.doesNotMatch(JSON.stringify(make({ answer: 'nama contoh' })), /nama contoh/)
})

test('TEST-120 Identitas produk MRDN dan kesinambungan data aplikasi', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  const manifest = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'))
  assert.ok(html.includes('<title>MRDN · Meridian | Sphere 360°</title>'))
  assert.ok(html.includes('<strong>MRDN</strong><span>Meridian</span>'))
  assert.ok(html.includes('MRDN · Picture-in-Picture'))
  assert.ok(!html.includes('<strong>Sphere</strong>'))
  assert.equal(manifest.name, 'MRDN · Meridian')
  assert.equal(manifest.short_name, 'MRDN')
  assert.equal(manifest.id, './')
  assert.equal(manifest.scope, './')
  assert.equal(manifest.start_url, './?source=launcher#/')
  for (const key of ['SphereStudioLocal-v1', 'spherelocal-v1:', 'sphere-media-v3']) assert.ok(html.includes(key))
})

test('TEST-121 Bundel luring menyertakan palet bersama, mode aksesibilitas dan kertas solid', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  const css = readFileSync('src/glass.css', 'utf8')
  const chat = readFileSync('src/chat.css', 'utf8')
  const manifest = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'))
  assert.equal(manifest.background_color, manifest.theme_color)
  assert.ok(html.includes(`<meta name="theme-color" content="${manifest.theme_color}">`))
  assert.ok(html.includes(css))
  assert.ok(html.indexOf(css) > html.indexOf(chat))
  assert.match(chat, /background: var\(--atmosphere\)/)
  assert.doesNotMatch(chat, /--atmosphere:|--bubble:|--pane:/)
  for (const part of [
    '--atmosphere:',
    '--pane:',
    '--bubble:',
    'prefers-reduced-motion: reduce',
    'prefers-reduced-transparency: reduce',
    'prefers-contrast: more',
    '@supports not',
    '@media screen'
  ])
    assert.ok(css.includes(part), part)
  assert.match(css, /\.paper,\s*#grid,[^{]*\{\s*background: var\(--paper\)/)
  assert.doesNotMatch(css, /@import|url\(/)
})
