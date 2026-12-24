const server = document.documentElement.dataset.server === '1'
const $ = (sel, root = document) => root.querySelector(sel),
  $$ = (sel, root = document) => [...root.querySelectorAll(sel)]
const h = (s) => escapeHtml(String(s ?? ''))
const stash = {
  get(key) {
    try {
      return localStorage.getItem('spherelocal-v1:' + key)
    } catch {}
  },
  set(key, value) {
    try {
      localStorage.setItem('spherelocal-v1:' + key, value)
    } catch {}
  }
}
let ID = stash.get('id') ?? 'ayu',
  view,
  apiDB,
  tabComm,
  live,
  volatile,
  lastTyping = 0
const hint = (s) => {
  const t = $('#notice')
  t.textContent = s
  t.hidden = false
  clearTimeout(hint.timer)
  hint.timer = setTimeout(() => (t.hidden = true), 3900)
}
const busy = (fn) => Promise.resolve().then(fn).catch(problem)
function problem(e) {
  const msg = e.message || String(e)
  const err = $('#modal[open] .err')
  if (err) err.textContent = msg
  else hint(msg)
}
async function request(path, data) {
  const response = await fetch(
    '/api/' + path,
    data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}
  )
  const j = await response.json()
  if (!response.ok) {
    if (response.status === 401) {
      disconnectLive()
      ID = ''
      view = null
      render()
    }
    throw Error(j.error || 'Gagal menyambung.')
  }
  return j
}
async function storage() {
  if (apiDB || volatile) return
  try {
    apiDB = await new Promise((yes, no) => {
      const op = indexedDB.open('SphereStudioLocal-v1', 1)
      op.onupgradeneeded = () => op.result.createObjectStore('work')
      op.onerror = () => no(op.error)
      op.onsuccess = () => yes(op.result)
    })
  } catch {
    volatile = seed()
    hint('Penyimpanan tidak tersedia. Perubahan hanya bertahan di tab ini.')
  }
}
async function local(action) {
  await storage()
  function apply(db) {
    const result = action ? command(db, ID, action) : {}
    return { view: scope(db, ID), result }
  }
  if (volatile) {
    const db = structuredClone(volatile),
      r = apply(db)
    volatile = db
    return r
  }
  return new Promise((resolve, reject) => {
    const tx = apiDB.transaction('work', 'readwrite'),
      store = tx.objectStore('work'),
      read = store.get('root')
    let val
    read.onsuccess = () => {
      try {
        const data = read.result || seed()
        val = apply(data)
        if (action || !read.result) store.put(data, 'root')
      } catch (e) {
        tx.abort()
        reject(e)
      }
    }
    tx.oncomplete = () => {
      if (action) tabComm?.postMessage({ rev: val.view.rev })
      resolve(val)
    }
    tx.onabort = () => reject(tx.error || Error('Gagal menyimpan. Periksa ruang perangkat.'))
  })
}
async function session(data) {
  disconnectLive()
  if (server) {
    const r = await request('session', data)
    ID = r.view?.me.id || ''
    view = r.view
  } else {
    ID = data.mode === 'logout' ? '' : data.id
    view = ID ? (await local()).view : null
  }
  stash.set('id', ID)
  if (view && server) connect()
}
let socket,
  reconnectTimer,
  heartbeat,
  delays = 0
function disconnectLive() {
  clearTimeout(reconnectTimer)
  clearInterval(heartbeat)
  live?.close()
  if (socket) {
    socket.onclose = null
    socket.close()
    socket = null
  }
}
function openSocket() {
  if (!server || !view || typeof WebSocket !== 'function') return
  const retry = () => {
    clearTimeout(reconnectTimer)
    reconnectTimer = setTimeout(openSocket, Math.min(20000, 800 * 2 ** Math.min(delays++, 5)))
  }
  try {
    const ws = (socket = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/v4/websocket'
    ))
    ws.onopen = () => {
      delays = 0
      clearInterval(heartbeat)
      heartbeat = setInterval(() => {
        if (ws.readyState === 1) ws.send(JSON.stringify({ action: 'ping' }))
      }, 25000)
    }
    ws.onmessage = (ev) => {
      if (ws !== socket) return
      const { event, data } = JSON.parse(ev.data)
      if (event === 'typing') indicate({ c: data.channel_id, id: data.user_id, parent: data.parent_id || '' })
      if (event === 'revision' && data.rev > view?.rev && live?.readyState !== 1) busy(refresh)
    }
    ws.onclose = () => {
      if (socket === ws && view) {
        clearInterval(heartbeat)
        retry()
      }
    }
  } catch {
    retry()
  }
}
function connect() {
  disconnectLive()
  openSocket()
  live = new EventSource('/api/events')
  live.addEventListener('typing', (e) => indicate(JSON.parse(e.data)))
  live.onmessage = (e) => {
    if (+e.data > view?.rev) setTimeout(() => busy(refresh), 130)
  }
}
async function refresh() {
  if (!view) return
  const r = server ? await request('view') : await local()
  if (!view) return
  if (r.view.me.id !== ID) {
    disconnectLive()
    view = null
    ID = ''
    resetScreen()
    hint('Akun berubah di tab lain. Buka ulang sesi.')
    return
  }
  if (r.view.rev <= view.rev) return
  view = r.view
  if (state.page === 'editor' && !view.docs.some((d) => d.id === state.doc)) {
    editDoc = null
    state.page = 'docs'
    render()
    hint('Akses dokumen berakhir.')
    return
  }
  if (state.page !== 'editor' && !$('#modal').open && !($('#stage video') && !$('#stage video').paused)) render()
}
async function act(a, redraw = true) {
  const packet = { key: uid(), actor: ID, ...a }
  const r = server ? await request('action', packet) : await local(packet)
  if (!view || ID !== r.view.me.id) throw Error('Sesi telah berubah. Muat ulang halaman.')
  if (r.view.rev >= view.rev) view = r.view
  if (redraw) render()
  if (r.result.notice) hint(r.result.notice)
  return r.result
}
function sendTyping() {
  if (Date.now() - lastTyping < 1600) return
  lastTyping = Date.now()
  if (server && socket?.readyState === 1)
    socket.send(JSON.stringify({ action: 'user_typing', data: { channel_id: state.c, parent_id: state.drawer } }))
  else if (server) request('typing', { c: state.c, parent: state.drawer }).catch(() => {})
  else tabComm?.postMessage({ typing: { c: state.c, id: ID, parent: state.drawer } })
}
function indicate({ c, id, parent = '' }) {
  if (state.drawer !== parent) return
  const label = $('#typing')
  if (id === ID || !label || !active()?.members.includes(id) || state.c !== c) return
  label.textContent = person(id)?.name + ' sedang mengetik…'
  clearTimeout(indicate.timer)
  indicate.timer = setTimeout(() => (label.textContent = ''), 2900)
}
