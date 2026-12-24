import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { seed, scope, command, uid } from '../src/core.mjs'
import { activeThreads, channelCounts, channelSlug, teamCode } from '../src/channels.mjs'
import { combinedSearch } from '../src/adapters.mjs'
import { localServer } from '../server.mjs'
import WS from '../assets/ws.cjs'
function fixture() {
  const db = seed(),
    run = (op, args = {}, user = 'ayu') => command(db, user, { op, key: uid(), ...args })
  return { db, run, get: (user = 'ayu') => scope(db, user) }
}
test('TEST-066 Ruang kerja, sambutan, alamat unik dan perlindungan kanal utama', () => {
  const { get, run } = fixture()
  assert.equal(teamCode('Satu'), 'SA')
  assert.equal(teamCode('Ruang Kerja Kita'), 'RK')
  const { c } = run('team', { name: 'Tim Riset', members: ['rio'] })
  const team = get().channels.find((k) => k.id === c).team
  assert.ok(get('rio').msgs.some((m) => m.c === c && m.text.includes('Tim Riset')))
  for (const id of [c, 'general', 'dmrio']) assert.throws(() => run('channelArchive', { c: id }))
  const slug = '  Roadmap Q1! ',
    name = 'Peta kerja'
  assert.equal(channelSlug(slug), 'roadmap-q1')
  const k = run('channel', { name, slug, team, header: 'Awal' }).c
  assert.throws(() => run('channel', { name: 'Lain', team, slug: 'roadmap-q1' }))
  run('channelEdit', { c: k, name: 'Peta', header: '', about: 'Fokus' })
  const edited = get().channels.find((x) => x.id === k)
  assert.deepEqual([edited.slug, edited.about, edited.header], ['roadmap-q1', 'Fokus', ''])
  assert.equal(get().msgs.filter((m) => m.c === k && m.system).length, 3)
})
test('TEST-067 Undangan privat, arsip, izin anggota, hasil pencarian dan pemulihan', () => {
  const { get, run, db } = fixture()
  const c = run('channel', { team: 'orbit', name: 'Uji satu', slug: 'uji01', private: true }).c
  const { msg } = run('send', { c, text: 'Arsip unik satu' })
  const search = (u) => combinedSearch(get(u), 'IN:#uji01 FROM:@Lestari Arsip unik')
  assert.equal(search('rio').length, 0)
  assert.throws(() => run('channelInvite', { c, members: ['rio'] }, 'rio'))
  assert.throws(() => run('channelInvite', { c, members: ['rio', 'stranger'] }))
  run('channelInvite', { c, members: ['rio', 'rio'] })
  run('channelInvite', { c, members: ['rio'] })
  assert.equal(get().msgs.filter((m) => m.c === c && m.system === 'system_add_to_channel').length, 1)
  assert.deepEqual(
    search('rio').map((m) => m.id),
    [msg]
  )
  assert.throws(() => run('channelArchive', { c }, 'rio'))
  run('policy', { c, field: 'stars' }, 'rio')
  run('channelArchive', { c })
  assert.equal(get().me.archives[0].name, 'Uji satu')
  assert.equal(get('rio').me.archives.length, 0)
  assert.equal(search('ayu').length, 0)
  assert.equal(search('rio').length, 0)
  assert.throws(() => run('send', { c, text: 'Susulan' }))
  assert.throws(() => run('channelRestore', { c }, 'rio'))
  assert.throws(() => run('channel', { team: 'orbit', name: 'Baru', slug: 'uji01' }))
  const restored = JSON.parse(JSON.stringify(db))
  command(restored, 'ayu', { op: 'channelRestore', c, key: uid() })
  assert.ok(scope(restored, 'rio').me.stars.includes(c))
  assert.ok(scope(restored, 'rio').msgs.some((m) => m.id === msg))
  assert.ok(!scope(restored, 'nara').msgs.some((m) => m.id === msg))
})
test('TEST-068 Sebutan tepat saat bisu, penanda baca dan pengaturan per akun', () => {
  const { get, run } = fixture(),
    c = 'design'
  run('read', { c })
  run('policy', { field: 'muted', c })
  run('fold', { section: 'favorites', closed: true })
  const meta = () => channelCounts(get()).get(c)
  for (const text of ['@ayub', '@ayu-lain', '@Ayu dua @ayu', '@here', '@all', '@channel'])
    run('send', { c, text }, 'rio')
  run('send', { c, text: '@ayu' })
  assert.deepEqual([meta().mention_count, meta().unread_count], [4, 0])
  assert.equal(get().me.folds.favorites, true)
  assert.ok(!get('rio').me.folds)
  run('read', { c })
  assert.equal(meta().mention_count, 0)
  assert.throws(() => run('fold', { section: 'unrecognized' }))
})
test('TEST-069 Utas berdasarkan aktivitas terakhir, daftar peserta dan draf perintah', () => {
  const { db, get, run } = fixture(),
    c = 'design'
  const send = (text, root = '', u) => run('send', { text, c, root }, u)
  const a = send('Utama').msg,
    b = send('Utama B').msg
  send('1', b, 'rio')
  send('2', a, 'rio')
  send('3', a, 'rio')
  db.msgs.at(-1).time = Date.now() + 100000
  const group = activeThreads(get())[0]
  assert.equal(group.root.id, a)
  assert.deepEqual(group.participantIds, ['ayu', 'rio'])
  assert.equal(group.unread, 2)
  run('threadRead', { id: a })
  assert.equal(activeThreads(get())[0].unread, 0)
  const n = db.msgs.length
  assert.ok(send('/me').notice)
  assert.ok(send('/rahasia pesan').notice)
  assert.ok(send('/help').help)
  assert.equal(db.msgs.length, n)
  send('/echo')
  assert.equal(db.msgs.at(-1).text, '(empty echo)')
  send('/header uji')
  send('/header')
  assert.equal(get().channels.find((x) => x.id === c).header, '')
})
async function host(t) {
  const dir = mkdtempSync(join(tmpdir(), 'sph4-')),
    server = localServer(join(dir, 'db.json')),
    sockets = []
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const addr = '127.0.0.1:' + server.address().port
  t.after(() => {
    sockets.forEach((s) => s.terminate())
    server.closeAllConnections()
    server.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const api = async (cookie, method, url, d, expected) => {
    const response = await fetch('http://' + addr + '/api/v4/' + url, {
      method,
      headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(d)
    })
    const data = await response.json()
    assert.ok(
      expected ? response.status === expected : response.ok,
      method + ' ' + url + ' ' + response.status + ' ' + (data?.error || '')
    )
    return { cookie: response.headers.get('set-cookie')?.split(';')[0], data }
  }
  const as =
    (cookie) =>
    async (...args) =>
      (await api(cookie, ...args)).data
  async function user(id) {
    const { cookie } = await api('', 'POST', 'users/login', { user_id: id })
    const ws = new WS('ws://' + addr + '/api/v4/websocket', { headers: { cookie } })
    sockets.push(ws)
    const events = []
    ws.on('message', (buf) => events.push(JSON.parse(buf)))
    await once(ws, 'message')
    return { call: as(cookie), events, ws }
  }
  return { api, as, user }
}
test('TEST-070 API v4, akun lokal, status, profil, preferensi dan tim', async (t) => {
  const { api, as } = await host(t)
  assert.equal((await api('', 'GET', 'system/ping')).data.status, 'OK')
  await api('', 'GET', 'bootstrap', undefined, 401)
  const password = uid(),
    account = {
      username: 'contoh',
      password,
      email: 'uji@example.test',
      first_name: 'Nama',
      last_name: 'Contoh',
      position: 'Penulis'
    }
  const reg = await api('', 'POST', 'users/register', account, 201),
    id = reg.data.id
  assert.equal(reg.data.first_name, 'Nama')
  await api('', 'POST', 'users/login', { user_id: id }, 400)
  await api('', 'POST', 'users/login', { login_id: 'contoh' }, 400)
  const client = as((await api('', 'POST', 'users/login', { login_id: 'contoh', password })).cookie)
  const b = await client('GET', 'bootstrap')
  assert.equal(b.current_user.id, id)
  assert.ok(!JSON.stringify(b).match(/"auth"|"email"|"work2"|"password"/))
  assert.equal((await client('GET', 'users/me')).position, 'Penulis')
  await client('PUT', 'users/ayu/patch', { position: 'Lain' }, 400)
  assert.equal(
    (
      await client('PUT', 'users/' + id + '/patch', {
        last_name: 'Uji',
        custom_status: { emoji: '🌱', text: 'Belajar' }
      })
    ).last_name,
    'Uji'
  )
  assert.equal((await client('PATCH', 'users/' + id + '/status', { status: 'dnd' })).status, 'dnd')
  const p = {
    theme: 'denim',
    message_display: 'compact',
    sidebar_collapsed_favorites: true,
    sidebar_collapsed_channels: true,
    sidebar_collapsed_dms: false
  }
  assert.deepEqual(await client('PUT', 'preferences', p), p)
  assert.deepEqual((await client('GET', 'bootstrap')).preferences, p)
  const team = await client('POST', 'teams', { display_name: 'Studi Lokal', description: 'Uji' }, 201)
  assert.equal(team.team.initials, 'SL')
  assert.equal(team.channel.name, 'town-square')
  assert.ok((await client('GET', 'teams')).some((t) => t.id === team.team.id))
  assert.ok((await client('GET', 'users')).some((t) => t.id === id))
})
test(
  'TEST-071 API v4, keanggotaan, pencarian, DM, notifikasi, peristiwa privat dan arsip',
  { timeout: 8000 },
  async (t) => {
    const { user } = await host(t),
      a = await user('ayu'),
      b = await user('rio'),
      other = await user('nara')
    const { channel } = await a.call(
      'POST',
      'channels',
      { team_id: 'orbit', display_name: 'Rencana', name: 'uji-slug', type: 'P' },
      201
    )
    const c = 'channels/' + channel.id
    const search = 'posts/search?terms=' + encodeURIComponent('from:@Lestari in:#uji-slug Bukti')
    const message = await a.call('POST', 'posts', { channel_id: channel.id, message: 'Bukti awal' })
    assert.equal((await b.call('GET', search)).length, 0)
    await a.call('POST', c + '/members', { user_id: 'rio' })
    assert.equal((await b.call('GET', search))[0].id, message.id)
    const changed = await a.call('PUT', c, { header: 'Baru', purpose: 'Lokal', display_name: 'Proyek' })
    assert.equal(changed.system_posts.length, 2)
    await b.call('POST', c + '/read')
    for (const op of ['favorite', 'favorite', 'mute']) await b.call('POST', c + '/' + op)
    await a.call('POST', 'posts', { channel_id: channel.id, message: '@rio satu' })
    const stats = (await b.call('GET', 'bootstrap')).channel_meta[channel.id]
    assert.deepEqual(
      [stats.is_favorite, stats.is_muted, stats.unread_count, stats.mention_count],
      [true, true, 0, 1]
    )
    for (const op of ['unmute', 'unfavorite', 'read']) await b.call('POST', c + '/' + op)
    assert.equal((await b.call('POST', 'channels/direct', { peer_user_id: 'ayu' })).id, 'dmrio')
    const ping = () =>
      new Promise((resolve) => {
        const cb = (data) => {
          if (JSON.parse(data).seq_reply === 4) {
            b.ws.off('message', cb)
            resolve()
          }
        }
        b.ws.on('message', cb)
        b.ws.send(JSON.stringify({ action: 'ping', seq: 4 }))
      })
    const parent = new Promise((resolve) => {
      b.ws.on('message', (data) => {
        const e = JSON.parse(data)
        if (e.event === 'typing') resolve(e.data.parent_id)
      })
    })
    a.ws.send(JSON.stringify({ action: 'user_typing', data: { channel_id: channel.id, parent_id: message.id } }))
    assert.equal(await parent, message.id)
    await b.call('DELETE', c, undefined, 400)
    await a.call('DELETE', c)
    await ping()
    assert.ok(b.events.some((e) => e.event === 'user_added' && e.data.channel_id === channel.id))
    assert.ok(b.events.some((e) => e.event === 'channel_deleted' && e.data.channel_id === channel.id))
    assert.equal((await b.call('GET', search)).length, 0)
    await a.call('POST', c + '/restore')
    assert.equal((await b.call('GET', search))[0].id, message.id)
    assert.ok(!JSON.stringify(other.events).includes(channel.id))
  }
)
test('TEST-072 API v4, lampiran, utas, reaksi, sematan, simpan, hapus dan perintah', async (t) => {
  const { user } = await host(t),
    { call } = await user('ayu')
  const file = { name: 'uji.txt', data_url: 'data:text/plain;base64,YQ==' }
  const p = await call('POST', 'posts', { channel_id: 'design', message: 'Satu', attachments: [file] }, 201)
  assert.equal(p.attachments[0].size, 1)
  const key = 'posts/' + p.id
  assert.equal(
    (await call('POST', 'posts', { root_id: p.id, channel_id: 'design', message: 'Dua' })).root_id,
    p.id
  )
  assert.equal((await call('PUT', key, { message: 'Edit' })).message, 'Edit')
  for (let i = 0; i < 2; i++) {
    await call('POST', 'reactions', { post_id: p.id, emoji_name: 'senang' })
    assert.equal((await call('POST', key + '/pin')).reactions.length, 1)
    assert.ok((await call('POST', key + '/save')).saved)
  }
  assert.ok(!(await call('POST', key + '/unpin')).is_pinned)
  assert.ok(!(await call('POST', key + '/unsave')).saved)
  await call('DELETE', 'users/ayu/posts/' + p.id + '/reactions/senang')
  const slash = (command) => call('POST', 'commands/execute', { command, channel_id: 'design' })
  assert.equal((await slash('/me halo')).post.type, 'me')
  assert.equal((await slash('/batal')).response_type, 'ephemeral')
  assert.equal((await slash('/dnd')).response_type, 'ephemeral')
  assert.equal((await slash('/echo selamat')).post.message, 'selamat')
  await call('DELETE', key)
  assert.ok(!(await call('GET', 'bootstrap')).posts.some((m) => m.id === p.id || m.root_id === p.id))
})

import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
test('TEST-077 Sambung ulang WebSocket, ping dan pembatalan saat keluar', () => {
  const src = readFileSync('src/client.mjs', 'utf8'),
    sockets = [],
    timers = new Map()
  let n = 0
  const schedule = (fn, delay) => {
    timers.set(++n, { fn, delay })
    return n
  }
  class WebSocket {
    constructor(url) {
      this.url = url
      this.readyState = 1
      sockets.push(this)
    }
    send(packet) {
      this.last = JSON.parse(packet)
    }
    close() {
      this.onclose?.()
    }
  }
  const ctx = {
    document: { documentElement: { dataset: { server: '1' } } },
    location: { host: 'localhost', protocol: 'http:' },
    WebSocket,
    setTimeout: schedule,
    setInterval: schedule,
    clearInterval: (k) => timers.delete(k),
    clearTimeout: (k) => timers.delete(k)
  }
  runInNewContext(src + '\nview={rev:1};openSocket()', ctx)
  assert.match(sockets[0].url, /v4\/websocket/)
  sockets[0].onopen()
  const heart = [...timers.values()][0]
  heart.fn()
  assert.equal(sockets[0].last.action, 'ping')
  sockets[0].close()
  const retry = [...timers.values()][0]
  assert.equal(retry.delay, 800)
  timers.clear()
  retry.fn()
  assert.equal(sockets.length, 2)
  sockets[1].close()
  assert.equal([...timers.values()][0].delay, 1600)
  runInNewContext('disconnectLive()', ctx)
  assert.equal(timers.size, 0)
})
