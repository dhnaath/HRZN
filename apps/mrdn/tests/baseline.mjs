// Jalankan hanya pada salinan kode sumber yang telah diperiksa.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import { MessageIndex } from '../src/adapters.mjs'
import { seed, scope, command, uid } from '../src/core.mjs'
import { evaluateCell, formatCellValue } from '../src/office.mjs'
const path = process.argv[2]
if (!path) throw Error('Sertakan direktori berisi 14 folder sumber.')
const load = (file) => import(pathToFileURL(resolve(path, file)))
const { MattermostStore } = await load('gitrepo-runner/server/store.ts')
const { ZulipStore } = await load('zulip-runner/server/store.ts')
const formula = await load('wps-office-docker/src/utils/formula.ts')
const s = seed(),
  cmd = (op, a) => command(s, 'ayu', { key: uid(), op, ...a })
test('BASE-01 Mattermost, reaksi, pencarian dan DM', () => {
  const old = new MattermostStore(),
    u = [...old.users.values()][0],
    other = [...old.users.values()][1]
  const c = old.getDmChannel(u.id, other.id)
  assert.equal(old.getDmChannel(other.id, u.id).id, c.id)
  const { c: dm } = cmd('dm', { team: 'orbit', members: ['rio'] })
  assert.equal(dm, cmd('dm', { team: 'orbit', members: ['rio'] }).c)
  const text = 'Uji Pembanding Satu'
  const post = old.createPost({ channel_id: c.id, user_id: u.id, message: text })
  const { msg } = cmd('send', { c: dm, text })
  for (let i = 0; i < 2; i++) {
    const active = !!old.toggleReaction(u.id, post.id, 'thumbs_up')
    cmd('react', { id: msg, e: '👍' })
    assert.equal(s.msgs.at(-1).rx.length > 0, active)
  }
  const index = new MessageIndex(scope(s, 'ayu'))
  for (const q of ['uji pembanding satu', 'pemBanding takada', 'is:pinned pembanding', 'pembanding']) {
    assert.deepEqual(
      index.searchPosts('ayu', q).map((m) => m.text),
      old.searchPosts(u.id, q).map((m) => m.message)
    )
  }
})
test('BASE-02 Zulip, topik awal, ubah semua, baca, resolusi, reaksi', () => {
  const old = new ZulipStore(),
    ch = old.getChannels()[0]
  const send = (content, topic) =>
    old.sendMessage({ sender_id: 1, type: 'stream', stream_id: ch.stream_id, content, topic })
  const sent = send('   Satu   ', '   '),
    id = cmd('send', { c: 'launch', text: '   Satu   ', topic: '   ' }).msg
  const found = (k) => s.msgs.find((x) => x.id === k)
  assert.equal(found(id).topic, sent.topic)
  assert.equal(found(id).text, sent.content)
  const a = send('Dua', 'QTesting'),
    b = send('Tiga', 'qtesting')
  const x = cmd('send', { c: 'launch', text: 'Dua', topic: 'QTesting' }).msg,
    y = cmd('send', { c: 'launch', text: 'Tiga', topic: 'qtesting' }).msg
  for (let i = 0; i < 2; i++) {
    const res = old.toggleResolveTopic(ch.stream_id, a.topic)
    assert.equal(res.topic, cmd('resolve', { id: x }).topic)
    assert.equal(b.topic, found(y).topic)
    const m = old.toggleReaction(a.id, 1, 'heart')
    cmd('react', { id: x, e: '❤️' })
    assert.equal(m.reactions.length, found(x).rx.length)
  }
  const read = old.markTopicAsRead(2, ch.stream_id, 'qtesting')
  command(s, 'rio', { key: uid(), op: 'read', topic: 'qtesting', c: 'launch' })
  assert.deepEqual(
    [a.id, b.id].map((k) => read.includes(k)),
    [x, y].map((k) => scope(s, 'rio').me.read.includes(k))
  )
  assert.throws(() => send(' ', 'x'))
  assert.throws(() => cmd('send', { c: 'launch', text: ' ' }))
})
test('BASE-03 WPS, 19 kombinasi ekspresi dan 5 format per hasil', () => {
  const samples = [
    '=1+2*3',
    '=ABS(-2)',
    '=ROUND(1.115,2)',
    '=COUNT(A1:A3)',
    '=SUM(A3:A1)',
    '=MIN(A1:A2)',
    '=MAX(A1:A2)',
    '=AVERAGE(A1:A3)',
    '=AVG(A2:A3)',
    '=IF(A1<2,"ok","no")',
    '=CONCAT("Rp",A3)',
    '=2^3',
    '=TRUE',
    '=1/0',
    '=B4',
    '=MISSING(0)',
    '=A1+A2',
    '=A3',
    '=-12.4'
  ]
  for (const f of samples) {
    const cells = { A1: '1', A2: '15', A3: '12%', B4: f }
    const before = formula.evaluateCell('B4', cells),
      after = evaluateCell('B4', cells)
    assert.equal(before, after, f)
    for (const fmt of ['general', 'percent', 'integer', 'decimal', 'currency'])
      assert.equal(formatCellValue(after, fmt), formula.formatCellValue(before, fmt))
  }
})

import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { Tick, Clock, Ink, Calc, Photo, Movie, Sky } from '../src/sources.mjs'
import { readerOptions } from '../src/work.mjs'
import { Papers } from '../src/papers.mjs'
const slice = (file, start = 1, end = 1e6) =>
  readFileSync(resolve(path, file + '.ts'), 'utf8')
    .split('\n')
    .slice(start - 1, end)
    .join('\n')
    .replace(/^import .*$/gm, '')
const fromTS = (source) =>
  import(
    'data:text/javascript;base64,' +
      Buffer.from(stripTypeScriptTypes(source, { mode: 'transform' })).toString('base64')
  )
test('BASE-04 TickTick tanggal dan token', async () => {
  const old = await fromTS(slice('ticktick/src/utils/dates') + '\n' + slice('ticktick/src/utils/quickAddParser')),
    text = 'Demo !m #todo #Todo tomorrow ^desk',
    xs = [{ id: '1', name: 'Desk' }]
  assert.deepEqual(old.parseQuickAdd(text, xs), Tick.parseQuickAdd(text, xs))
  for (const rule of ['daily', 'monthly', 'weekdays'])
    assert.equal(old.nextRepeatDate('2026-01-30', rule), Tick.nextRepeatDate('2026-01-30', rule))
  assert.deepEqual(
    old.computeStreak(['2026-01-01', '2026-01-02']),
    Tick.computeStreak(['2026-01-01', '2026-01-02'])
  )
})
test('BASE-05 Valot durasi dan awal minggu', async () => {
  const old = await fromTS(slice('valot-runner/src/utils/time'))
  for (const t of [0, 59, 60, 3600, 4010]) assert.equal(old.formatDuration(t), Clock.formatDuration(t))
  const now = new Date('2026-12-19')
  assert.equal(+old.getStartOfWeek(now), +Clock.getStartOfWeek(now))
})
test('BASE-06 Iotas judul, centang dan penekanan', async () => {
  const old = await fromTS(slice('iotas/src/utils/markdown', 198, 513)),
    text = '## Tes\n- [ ] satu'
  assert.deepEqual(old.extractOutline(text), Ink.extractOutline(text))
  assert.equal(old.toggleCheckboxInMarkdown(text, 0), Ink.toggleCheckboxInMarkdown(text, 0))
  assert.deepEqual(old.applyMarkdownFormat(text, 3, 6, 'bold'), Ink.applyMarkdownFormat(text, 3, 6, 'bold'))
})
test('BASE-07 WPS Web SUMIF dan statistik', async () => {
  const old = await fromTS(slice('wps-office-web/src/utils/formulaEngine')),
    c = { A1: { value: '2' }, A2: { value: '7' }, A3: { value: '=SUMIF(A1:A2,">2")' } }
  assert.equal(old.evaluateCell('A3', c), evaluateCell('A3', { A1: '2', A2: '7', A3: c.A3.value }))
  assert.deepEqual(old.computeRangeStats(Object.keys(c), c), Calc.computeRangeStats(Object.keys(c), c))
})
test('BASE-08 Papers pencarian dengan kapitalisasi', async () => {
  const old = await fromTS(
    'const pdfjsLib={Util:{transform:(_,v)=>v}}\n' +
      slice('gnome-papers-document-viewer/src/utils/pdfEngine', 312, 400)
  )
  const api = Papers({ GlobalWorkerOptions: {}, Util: { transform: (_, v) => v } }, '', null, {}),
    p = {
      numPages: 1,
      getPage: () => ({
        getViewport: () => ({ width: 100, height: 100, scale: 1 }),
        getTextContent: () => ({
          items: [{ str: 'Ada Sphere', transform: [1, 0, 0, 4, 10, 10], width: 50, height: 10 }]
        })
      })
    }
  for (const exact of [true, false])
    assert.deepEqual(
      await api.searchPdfDocument(p, 'sphere', exact),
      await old.searchPdfDocument(p, 'sphere', exact)
    )
})
test('BASE-09 Loupe rasio dan ukuran', async () => {
  const old = await fromTS(slice('loupe-flathub-installer/src/utils/exifParser'))
  assert.equal(old.formatAspectRatio(96, 64), Photo.formatAspectRatio(96, 64))
  assert.equal(old.formatBytes(2300), Photo.formatBytes(2300))
})
test('BASE-10 Showtime subtitel', async () => {
  const old = await fromTS(slice('showtime-cloner/src/utils/subtitles')),
    s = '1\n00:00:10,000 --> 00:00:12,000\n<b>Uji</b>'
  for (const t of [9, 10, 12, 13])
    assert.deepEqual(
      old.findActiveCue(old.parseSubtitleFile(s), t),
      Movie.findActiveCue(Movie.parseSubtitleFile(s), t)
    )
})
test('BASE-11 Wike batas tipografi', async () => {
  const old = await fromTS(
    'const window={localStorage:{getItem:()=>JSON.stringify({fontSize:40,lineHeight:1.1})}}\n' +
      slice('wike-flatpak-runner/src/lib/storage', 9, 68)
  )
  const o = old.loadPreferences(),
    r = readerOptions({ fontSize: 40, lineHeight: 1.1 })
  assert.equal(o.fontSize, r.fontSize)
  assert.equal(o.lineHeight, r.lineHeight)
})
test('BASE-12 Weather unit dan kondisi', async () => {
  const old = await fromTS(slice('gnome-weather-runner/src/lib/weather', 51, 257))
  for (const unit of ['celsius', 'fahrenheit'])
    assert.equal(old.formatTemp(28, unit, true), Sky.formatTemp(28, unit, true))
  for (const k of [0, 2, 61, 95]) assert.deepEqual(old.describeWeatherCode(k), Sky.describeWeatherCode(k))
})

import { channelSlug, activeThreads, channelCounts } from '../src/channels.mjs'
import { bootstrap } from '../src/v4.mjs'
test('BASE-13 Mattermost alternatif, slug, sebutan, bisu, pencarian dan urutan utas', async () => {
  const source = 'git-repo-runner/server'
  const group = readFileSync(resolve(path, 'git-repo-runner/src/components/GlobalThreadsView.tsx'), 'utf8')
    .split('\n')
    .slice(41, 58)
    .join('\n')
  const old = await fromTS(`
 ${slice(source, 34, 40)}
 export {slugify}
 export function threadIds(posts){
 ${group}
 return threads.map(t=>[t.root.id,t.lastReply.id,t.participantIds])
 }
 export function compare(v,terms){
 const users=new Map(v.users.map(u=>[u.id,u]))
 const counters={unread_count:0,mention_count:0,is_muted:true}
 const getOrCreateMeta=()=>counters
 ${slice(source, 753, 775)}
 const ch=v.channels.find(c=>c.name==='tes-satu')
 for(const p of v.posts.filter(p=>p.channel_id===ch.id))markChannelUnreadForOthers({...ch,member_ids:['ayu']},p)
 const getReqUserId=()=>'ayu',getVisibleChannelsForUser=()=>v.channels,getVisiblePosts=()=>v.posts
 let matches
 const app={get(path,fn){fn({query:{terms}},{json:result=>{matches=result.map(x=>x.id)}})}}
 ${slice(source, 1373, 1422)}
 return {counters,matches}
 }
 `)
  for (const name of [' Q1 / Riset---Produk! ', 'Satu_dua', ' A . B ', 'HÉLO World', '#tes_satu', '---'])
    assert.equal(channelSlug(name), old.slugify(name))
  const db = seed(),
    run = (op, d, user = 'ayu') => command(db, user, { op, ...d, key: uid() })
  const c = run('channel', { team: 'orbit', name: 'Q1', slug: 'tes satu' }).c
  run('policy', { field: 'muted', c })
  const send = (text, root) => run('send', { c, text, root }, 'rio').msg
  const rootA = send('@ayu revisi angka'),
    rootB = send('angka @ayub')
  send('Catatan @here', rootB)
  send('Tinjau @ayu @ayu', rootA)
  for (const [i, m] of db.msgs.entries()) m.time = 1000 * i
  const v = scope(db, 'ayu'),
    b = bootstrap(v)
  for (const terms of [
    'from:@Pratama in:#tes-satu angka',
    'in:#Tes @AYU revisi',
    'from:rio tinjau',
    'from:rio in:#bukan'
  ]) {
    const { counters, matches } = old.compare(b, terms),
      meta = channelCounts(v).get(c)
    assert.equal(counters.mention_count, meta.mention_count)
    assert.equal(counters.unread_count, meta.unread_count)
    assert.deepEqual(
      new MessageIndex(v).searchPosts('ayu', terms).map((x) => x.id),
      matches
    )
  }
  assert.deepEqual(
    activeThreads(v)
      .filter((t) => t.lastReply)
      .map((t) => [t.root.id, t.lastReply.id, t.participantIds]),
    old.threadIds(b.posts)
  )
})

import { dayBuckets, smartTimeGroups, secondsForTask, weekSummary } from '../src/satu.mjs'
import { quickTask, blankWork, changeWork, satuBackup } from '../src/work.mjs'
test('BASE-14 Satu 0.1, token dua bahasa, pengelompokan, waktu dan urungkan', async () => {
  const dir = 'satu-super-app/src/modules/'
  const oldTask = await fromTS(
    ['dates', 'quickAddParser', 'quickAddBilingual', 'rules']
      .map((name) => slice(dir + 'tasks/domain/' + name, name === 'rules' ? 26 : 1))
      .join('\n')
  )
  const oldTime = await fromTS(
    ['time', 'tracking', 'grouping'].map((name) => slice(dir + 'time/domain/' + name)).join('\n')
  )
  const w = blankWork()
  const run = (action, data, id = '', now = Date.now()) =>
    changeWork(w, { action, data, id, rev: w.rev }, {}, now)
  for (const text of [
    'Susun laporan #kerja !tinggi',
    'Baca buku hari ini !rendah',
    'Rapat besok ^Studio !sedang',
    'Tes minggu depan #Tag',
    'Test today !high',
    'Kerja tomorrow !medium #a #a'
  ]) {
    const original = oldTask.parseQuickAddBilingual(
        text,
        w.lists.map((x) => ({ name: x, id: x }))
      ),
      mapped = quickTask(text, w)
    assert.deepEqual(
      [mapped.title, mapped.priority, mapped.tags, mapped.list, mapped.dueDate],
      [original.title, original.priority || 0, original.tags, original.listId || 'Umum', original.dueDate || '']
    )
    run('task', mapped)
  }
  const groupIds = oldTask
    .groupTasks(w.tasks, { showCompleted: true })
    .map((g) => [g.key, g.tasks.map((x) => x.id)])
  assert.deepEqual(
    dayBuckets(w.tasks).map(([k, xs]) => [k, xs.map((x) => x.id)]),
    groupIds
  )
  const now = Date.parse('2026-12-16T11:00:00Z')
  const id = run('task', { title: 'Ulang', repeat: 'daily', dueDate: '2026-12-16' }).id
  run('trackTask', {}, id, now - 64000)
  run('phase', { status: 'done' }, id, now - 4000)
  const before = satuBackup(w, 'iris', now)
  const orig = oldTask.undoComplete(before.tasks.tasks, id, w.tasks.find((t) => t.id === id).next)
  run('undoTask', { rev: w.rev }, id, now)
  assert.deepEqual(
    w.tasks.map((t) => [t.id, t.status]),
    orig.map((t) => [t.id, t.status])
  )
  run('trackTask', {}, id, now - 3000)
  const originalBackup = await fromTS(slice('satu-super-app/src/platform/legacyImport'))
  const originalDefaults = await fromTS(slice(dir + 'time/domain/defaults'))
  const exported = JSON.parse(JSON.stringify(satuBackup(w, 'iris', now)))
  assert.equal(originalBackup.isSatuBackup(exported), true)
  const v = oldTime.normalizeLoaded(exported.time, originalDefaults.DEFAULT_SETTINGS)
  assert.equal(v.activeTracking.taskRef, id)
  assert.equal(v.entries.length, 2)
  assert.ok(v.entries.every((e) => exported.tasks.tasks.some((t) => t.id === e.taskRef)))
  assert.equal(secondsForTask(w, id, now), oldTime.secondsForTask(v.entries, id, now))
  const week = weekSummary(w, now)
  assert.deepEqual({ taskCount: week.taskCount, totalSeconds: week.totalSeconds }, oldTime.weeklyStats(v, now))
  const groups = oldTime.groupEntries(v.entries, { nowMs: now, defaultCurrency: 'IDR', getClient: () => null })
  const current = smartTimeGroups([{ ...w.timer, active: true, seconds: 3 }, ...w.entries])
  assert.deepEqual(
    current.map((g) => [g.title, g.totalSeconds, g.active]),
    groups.map((g) => [g.taskName, g.totalSeconds, g.isActive])
  )
})
