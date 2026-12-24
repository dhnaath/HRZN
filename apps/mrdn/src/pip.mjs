// Use the browser's video or Document PiP. A resolved request alone doesn't prove playback.
let pipSession
const supportsDocPip = () => typeof window.documentPictureInPicture?.requestWindow === 'function'
function pipCapability() {
  const video =
    document.pictureInPictureEnabled &&
    typeof window.HTMLVideoElement?.prototype.requestPictureInPicture === 'function'
  return video && supportsDocPip()
    ? tr('Video dan jendela', 'Video and window')
    : video
      ? 'Video'
      : supportsDocPip()
        ? tr('Jendela', 'Window')
        : tr('Belum terdeteksi', 'Not detected')
}
const pipVideo = () => pipSession?.video
function pipNote(msg) {
  const out = $('#pipStatus')
  if (out && out.textContent !== msg) out.textContent = msg
}
function pipActive(s) {
  return s.doc
    ? !!s.win &&
        !s.win.closed &&
        window.documentPictureInPicture?.window === s.win &&
        s.video.ownerDocument === s.win.document
    : document.pictureInPictureElement === s.video
}
function pipProgress(s) {
  if (!s || pipSession !== s || !s.win || !pipActive(s)) return
  const v = s.video
  const width = s.doc ? s.win.innerWidth : s.win.width,
    height = s.doc ? s.win.innerHeight : s.win.height
  const time = v.currentTime
  if (!v.paused && !v.seeking && v.readyState >= 2 && time > s.last && time - s.last < 2) s.moved += time - s.last
  s.last = time
  const clock = Math.floor(s.moved)
  const size = width && height ? width + ' × ' + height : tr('ukuran belum tersedia', 'size pending')
  const state = v.paused
    ? tr('dijeda', 'paused')
    : clock > 0
      ? tr('video berjalan ', 'playing ') + clock + tr(' dtk', ' s')
      : tr('menunggu video', 'waiting for playback')
  const label = s.doc ? tr('PiP jendela', 'Window PiP') : 'PiP video'
  s.label = label + ' · ' + size
  pipNote(
    s.label + ' · ' + state + ' · ' + tr('Tekan tombol PiP lagi untuk kembali.', 'Press PiP again to return.')
  )
}
function finishPip(s) {
  if (!s || pipSession !== s) return
  const v = s.video
  clearTimeout(s.alarm)
  pipSession = null
  if (s.doc && s.win) {
    if (s.host.isConnected && v.ownerDocument !== document) s.host.prepend(v)
    s.placeholder?.remove()
    if (!s.win.closed) s.win.close()
  }
  const back = v.parentNode === s.host && v.isConnected && !pipActive(s)
  const played = Math.floor(s.moved)
  pipNote(
    (s.label || 'PiP') +
      ' · ' +
      (back ? tr('Kembali ke pemutar', 'Back in the player') : tr('Periksa pemutar', 'Check the player')) +
      ' · ' +
      (played > 0
        ? tr('video berjalan ', 'played ') + played + tr(' dtk di PiP', ' s in PiP')
        : tr('pemutaran belum terukur', 'playback not measured'))
  )
}
function disposePip() {
  const s = pipSession
  if (!s) return
  if (!s.doc && pipActive(s)) void document.exitPictureInPicture().catch(() => {})
  finishPip(s)
}
function monitorPip(v) {
  v.addEventListener('timeupdate', () => {
    if (pipVideo() === v) pipProgress(pipSession)
  })
  v.addEventListener('seeked', () => {
    if (pipVideo() === v) pipSession.last = v.currentTime
  })
  v.addEventListener('leavepictureinpicture', () => {
    if (pipVideo() === v && !pipSession.doc) finishPip(pipSession)
  })
  v.addEventListener('enterpictureinpicture', (ev) => {
    if (v !== $('#stage video') || document.pictureInPictureElement !== v) return
    if (!pipSession) pipSession = newPipSession(v, false)
    if (pipVideo() === v && !pipSession.doc) bindPipWindow(pipSession, ev.pictureInPictureWindow)
  })
}
function newPipSession(video, doc) {
  return { video, doc, host: video.parentNode, last: video.currentTime, moved: 0 }
}
function bindPipWindow(s, win) {
  if (!win || s.win === win) return
  clearTimeout(s.alarm)
  s.win = win
  s.last = s.video.currentTime
  win.addEventListener?.('resize', () => pipProgress(s))
  pipProgress(s)
}
async function togglePip(v, doc, demo) {
  if (pipSession?.win && pipActive(pipSession)) {
    const s = pipSession
    if (!s.doc) await document.exitPictureInPicture()
    if (s.doc || !pipActive(s)) finishPip(s)
    return
  }
  if (pipSession) return pipNote(tr('Permintaan masih diproses.', 'Request pending.'))
  if (!v) return
  if (!doc && document.pictureInPictureElement === v) return document.exitPictureInPicture()
  if (doc ? !supportsDocPip() : !v.requestPictureInPicture || document.pictureInPictureEnabled === false)
    return pipNote(tr('Mode PiP ini tidak tersedia di peramban.', 'This PiP mode is unavailable.'))
  if (demo && (!v.videoWidth || v.readyState < 1))
    return pipNote(
      tr('Video belum siap. Coba lagi setelah pratinjau muncul.', 'Wait for the preview and try again.')
    )
  const s = (pipSession = newPipSession(v, doc))
  pipNote(tr('Menunggu jendela PiP…', 'Waiting for PiP…'))
  s.alarm = setTimeout(() => {
    if (pipSession === s && !s.win) {
      pipSession = null
      pipNote(
        tr(
          'Jendela PiP belum terkonfirmasi. Coba mode lain jika tersedia.',
          'PiP not confirmed. Try another mode if available.'
        )
      )
    }
  }, 7000)
  try {
    if (demo && v.paused) void v.play().catch(() => {})
    const win = doc
      ? await window.documentPictureInPicture.requestWindow({ width: 480, height: 270 })
      : await v.requestPictureInPicture()
    if (pipSession !== s || !s.host.isConnected) {
      if (doc) win.close()
      else if (!pipSession && document.pictureInPictureElement === v) await document.exitPictureInPicture()
      return
    }
    if (doc) {
      if (!win || win.closed || win !== window.documentPictureInPicture.window) {
        win?.close()
        throw Error('PiP')
      }
      const body = win.document.body
      const style = win.document.createElement('style')
      style.textContent =
        'body{margin:0;background:#111}video{width:100vw;height:100vh;display:block;object-fit:contain}'
      win.document.head.append(style)
      win.document.title = 'MRDN · Picture-in-Picture'
      s.placeholder = document.createElement('p')
      s.placeholder.textContent = tr('Video berada di jendela PiP.', 'Video is in the PiP window.')
      s.host.prepend(s.placeholder)
      win.addEventListener('pagehide', () => finishPip(s), { once: true })
      const playing = !v.paused
      body.append(v)
      if (playing || demo) void v.play().catch(() => {})
    }
    bindPipWindow(s, win)
    if (!pipActive(s) || !s.win) throw Error('PiP')
  } catch (e) {
    if (pipSession !== s) return
    finishPip(s)
    pipNote(
      tr('PiP tidak terbuka', 'PiP did not open') +
        ' (' +
        e.name +
        '). ' +
        (e.name === 'InvalidStateError'
          ? tr('Tunggu video siap lalu coba lagi.', 'Wait for the video and try again.')
          : tr('Periksa izin peramban atau coba mode lain.', 'Check browser permissions or try another mode.'))
    )
  }
}
