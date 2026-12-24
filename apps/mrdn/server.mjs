import { bootstrap, apiRead, apiChange, apiSession } from './src/v4.mjs'
import WS from './assets/ws.cjs'
import http from 'node:http'
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import { seed, scope, command, check, uid, seedUsers, defaultPrefs } from './src/core.mjs'
import { hashPassword, verifyPassword } from './src/auth.mjs'
const base = dirname(fileURLToPath(import.meta.url))
export function localServer(path = resolve(base, 'data/studio.json'), deviceRun = '') {
  const socketUsers = new Map()
  function emit(event, data, allow = () => true) {
    for (const [ws, token] of socketUsers) {
      const user = sessions.get(token)
      if (!user) {
        ws.close()
        continue
      }
      if (ws.readyState === 1 && allow(user)) ws.send(JSON.stringify({ event, data, seq: ++ws.count }))
    }
  }
  const sessions = new Map(),
    clients = new Map()
  let db = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : seed()
  function save(next) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path + '.tmp', JSON.stringify(next), { mode: 0o600 })
    renameSync(path + '.tmp', path)
    db = next
    emit('revision', { rev: db.rev })
    for (const [target, key] of clients) if (sessions.has(key)) target.write('data: ' + db.rev + '\n\n')
  }
  if (!existsSync(path)) save(db)
  const app = http.createServer(async (req, res) => {
    const reply = (payload, status = 200) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(payload))
    }
    const url = req.url.split('?')[0]
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    if (!['localhost', '127.0.0.1'].includes(req.headers.host?.split(':')[0]))
      return reply({ error: 'Khusus localhost.' }, 403)
    if (url === '/offline') {
      res.writeHead(302, { Location: '/offline/' })
      res.end()
      return
    }
    if (url.startsWith('/offline/')) {
      const name = url.slice(9) || 'index.html'
      const type = new Map([
        ['index.html', 'text/html; charset=utf-8'],
        ['sw.js', 'text/javascript'],
        ['manifest.webmanifest', 'application/manifest+json'],
        ['icon.svg', 'image/svg+xml'],
        ['icon-192.png', 'image/png'],
        ['icon-512.png', 'image/png']
      ]).get(name)
      if (!type || req.method !== 'GET') return reply({}, 404)
      // Only the explicit test entry gets a run label. The cached shell stays identical.
      if (name === 'index.html' && req.url === '/offline/?uji=ikon' && /^[0-9]{6}$/.test(deviceRun)) {
        const html = readFileSync(resolve(base, 'dist/index.html'), 'utf8')
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
        return res.end(html.replace('data-server="0"', 'data-server="0" data-run="' + deviceRun + '"'))
      }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
      return res.end(readFileSync(resolve(base, 'dist', name)))
    }
    if (url === '/' || url === '/index.html') {
      const src = readFileSync(resolve(base, 'dist/index.html'), 'utf8').replace(
        'data-server="0"',
        'data-server="1"'
      )
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(src)
      return
    }
    if (!url.startsWith('/api/')) return reply({}, 404)
    const v4 = url.startsWith('/api/v4/')
    if (v4 && !['GET', 'POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) return reply({}, 405)
    if (url === '/api/v4/system/ping' && req.method === 'GET')
      return reply({ status: 'OK', version: '0.8.0', runtime: 'sphere-local' })
    const sid = req.headers.cookie?.match(/(?:^|;\s*)sphereSession=([^;]+)/)?.[1]
    try {
      let a = {}
      if (req.method === 'POST' || (v4 && ['DELETE', 'PATCH', 'PUT'].includes(req.method))) {
        check(
          (req.headers['content-type']?.split(';')[0] === 'application/json' ||
            (v4 &&
              req.method === 'DELETE' &&
              !req.headers['content-length'] &&
              !req.headers['transfer-encoding'])) &&
            (!req.headers.origin || req.headers.origin === 'http://' + req.headers.host)
        )
        const buf = []
        let size = 0
        for await (const part of req) {
          size += part.length
          check(size < 16000000, 'Batas permintaan 16 MB.')
          buf.push(part)
        }
        a = JSON.parse(Buffer.concat(buf).toString() || (v4 ? '{}' : ''))
        const account = req.method === 'POST' && ['/api/v4/users/login', '/api/v4/users/register'].includes(url)
        if (account) a = apiSession(url, a)
        if (url === '/api/session' || account) {
          if (sid) {
            sessions.delete(sid)
            for (const [ws, key] of socketUsers) if (key === sid) ws.close()
            for (const [r, k] of clients) if (k === sid) r.end()
          }
          if (a.mode === 'logout') {
            res.setHeader('Set-Cookie', 'sphereSession=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict')
            return reply({})
          }
          let id
          if (a.mode === 'demo') id = check(seedUsers.find((k) => k === a.id))
          else {
            const login = String(a.login || '')
              .trim()
              .toLowerCase()
            const password = String(a.password || '')
            check(password.length >= 5 && password.length <= 200, 'Gunakan kata sandi uji minimal 5 karakter.')
            if (a.mode === 'register') {
              const email = String(a.email || '')
                .trim()
                .toLowerCase()
              check(
                /^[a-z0-9._-]{3,40}$/.test(login) && /^[^@\s]+@[^@\s]+$/.test(email),
                'Nama pengguna atau email tidak valid.'
              )
              check(
                !db.users.some((u) => u.handle === login || u.email === email),
                'Email atau nama pengguna sudah terpakai.'
              )
              const nd = structuredClone(db)
              id = uid()
              nd.users.push({
                id,
                createdAt: Date.now(),
                first: String(a.first || login)
                  .trim()
                  .slice(0, 50),
                last: String(a.last || '')
                  .trim()
                  .slice(0, 50),
                name: [a.first || login, a.last].filter(Boolean).join(' ').trim().slice(0, 60) || login,
                handle: login,
                email,
                job: String(a.job || 'Anggota')
                  .trim()
                  .slice(0, 50),
                status: 'online',
                bio: '',
                pref: defaultPrefs(),
                auth: hashPassword(password)
              })
              nd.teams[0].members.push(id)
              for (const c of nd.channels)
                if (c.team === nd.teams[0].id && !c.private && !c.dm) c.members.push(id)
              nd.rev++
              save(nd)
            } else {
              const x = db.users.find((u) => u.auth && (u.handle === login || u.email === login))
              check(x && verifyPassword(password, x.auth.hash, x.auth.salt), 'Periksa akun dan kata sandi uji.')
              id = x.id
            }
          }
          const k = uid() + uid()
          sessions.set(k, id)
          res.setHeader('Set-Cookie', 'sphereSession=' + k + '; HttpOnly; SameSite=Strict; Path=/')
          if (account) return reply(bootstrap(scope(db, id)).current_user, a.mode === 'register' ? 201 : 200)
          return reply({ view: scope(db, id) })
        }
      }
      const id = sessions.get(sid)
      if (!id) return reply({ error: 'Sesi berakhir. Silakan pilih profil.' }, 401)
      if (v4 && req.method === 'GET') {
        const data = apiRead(scope(db, id), url, req.url)
        return data === undefined ? reply({}, 404) : reply(data)
      }
      if (url === '/api/view') return reply({ view: scope(db, id) })
      if (url === '/api/events') {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-store',
          Connection: 'keep-alive'
        })
        clients.set(res, sid)
        res.write('data: ' + db.rev + '\n\n')
        const keep = setInterval(() => res.write(': ping\n\n'), 20000)
        res.on('close', () => {
          clients.delete(res)
          clearInterval(keep)
        })
        return
      }
      if (url === '/api/typing' && req.method === 'POST') {
        const c = check(scope(db, id).channels.find((c) => c.id === a.c))
        const parent = String(a.parent || '')
        check(!parent || db.msgs.some((x) => !x.deletedAt && !x.root && x.c === c.id && x.id === parent))
        for (const [r, k] of clients)
          if (c.members.includes(sessions.get(k)) && id !== sessions.get(k)) {
            r.write('event: typing\ndata: ' + JSON.stringify({ c: c.id, id, parent }) + '\n\n')
          }
        return reply({})
      }
      if ((url === '/api/action' && req.method === 'POST') || v4) {
        const mapped = v4 ? apiChange(scope(db, id), req.method, url, a) : null
        if (mapped) a = mapped.packet
        const priorStatus = db.users.find((x) => x.id === id).status
        const priorCount = db.msgs.length
        const next = structuredClone(db),
          result = command(next, id, a)
        if (db.rev !== next.rev) {
          save(next)
          const user = db.users.find((u) => u.id === id)
          if (a.op === 'profile' || priorStatus !== user.status)
            emit(
              priorStatus !== user.status ? 'status_change' : 'user_updated',
              { user_id: id, status: user.status },
              (other) => db.teams.some((t) => t.members.includes(other) && t.members.includes(id))
            )
          const c = db.channels.find((c) => c.id === (result.c || a.c))
          const channelEvent = {
            team: 'team_created',
            channel: 'channel_created',
            dm: 'channel_created',
            channelEdit: 'channel_updated',
            channelArchive: 'channel_deleted',
            channelRestore: 'channel_created',
            channelInvite: 'user_added'
          }[a.op]
          if (channelEvent && c && c.members.includes(id))
            emit(channelEvent, { channel_id: c.id, team_id: c.team, rev: db.rev }, (k) => c.members.includes(k))
          const postEvent = (name, m) =>
            emit(name, { channel_id: m.c, post_id: m.id, rev: db.rev }, (k) =>
              db.channels.some((c) => c.id === m.c && !c.archivedAt && c.members.includes(k))
            )
          for (const m of db.msgs.slice(priorCount)) postEvent('posted', m)
          const m = db.msgs.find((k) => k.id === a.id)
          if (m) {
            const evt = {
              edit: 'post_edited',
              delete: 'post_deleted',
              pin: 'pin_updated',
              react: m.rx.some((r) => r.e === a.e && r.by.includes(id)) ? 'reaction_added' : 'reaction_removed'
            }[a.op]
            if (evt) postEvent(evt, m)
          }
        }
        if (mapped) return reply(mapped.format(bootstrap(scope(db, id)), result), mapped.status)
        return reply({ result, view: scope(db, id) })
      }
      reply({}, 404)
    } catch (e) {
      reply({ error: e.message }, 400)
    }
  })
  const hub = new WS.WebSocketServer({ noServer: true, maxPayload: 4096 })
  app.on('upgrade', (req, socket, head) => {
    const host = req.headers.host || '',
      origin = req.headers.origin,
      token = req.headers.cookie?.match(/(?:^|;\s*)sphereSession=([^;]+)/)?.[1]
    if (
      !/^(localhost|127\.0\.0\.1):\d+$/.test(host) ||
      (origin && origin !== 'http://' + host) ||
      req.url !== '/api/v4/websocket' ||
      !sessions.has(token)
    ) {
      socket.destroy()
      return
    }
    hub.handleUpgrade(req, socket, head, (ws) => {
      ws.count = 0
      socketUsers.set(ws, token)
      ws.on('close', () => socketUsers.delete(ws))
      ws.on('error', () => socketUsers.delete(ws))
      ws.send(
        JSON.stringify({
          event: 'hello',
          data: { server_version: 'Sphere-0.3', connection_id: uid(), rev: db.rev },
          seq: 0
        })
      )
      ws.on('message', (bytes) => {
        try {
          const { action, data, seq } = JSON.parse(String(bytes)),
            user = sessions.get(token)
          if (!user) return ws.close()
          if (action === 'authentication_challenge')
            return ws.send(JSON.stringify({ status: data?.token === token ? 'OK' : 'FAIL', seq_reply: seq || 1 }))
          const c = db.channels.find(
            (k) => !k.archivedAt && k.id === data?.channel_id && k.members.includes(user)
          )
          const parent = String(data?.parent_id || '')
          if (action === 'ping') return ws.send(JSON.stringify({ status: 'OK', seq_reply: seq }))
          if (
            action === 'user_typing' &&
            c &&
            (!parent || db.msgs.some((m) => m.id === parent && m.c === c.id && !m.root && !m.deletedAt))
          ) {
            emit(
              'typing',
              { user_id: user, channel_id: c.id, parent_id: String(data?.parent_id || '').slice(0, 64) },
              (i) => i !== user && c.members.includes(i)
            )
            for (const [res, key] of clients)
              if (c.members.includes(sessions.get(key)) && sessions.get(key) !== user)
                res.write('event: typing\ndata: ' + JSON.stringify({ c: c.id, id: user, parent }) + '\n\n')
          }
        } catch {}
      })
    })
  })
  return app
}
if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const flag = process.argv.indexOf('--port')
  const port = Number(flag !== -1 ? process.argv[flag + 1] : process.env.PORT || 4173)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Port harus antara 1 dan 65535.')
  localServer().listen(port, '127.0.0.1', () => console.log('MRDN lokal di http://127.0.0.1:' + port))
}
