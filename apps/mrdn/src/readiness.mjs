// Inspect only the controlling worker's small allow-list. No network calls or user data.
function readShell(worker) {
  if (!worker || !window.MessageChannel) return Promise.resolve(null)
  return new Promise((resolve) => {
    const pipe = new window.MessageChannel()
    const done = (result) => {
      clearTimeout(alarm)
      pipe.port1.close()
      resolve(result)
    }
    const alarm = setTimeout(() => done(null), 3000)
    pipe.port1.onmessage = (ev) => done(ev.data)
    try {
      worker.postMessage('sphere:readiness', [pipe.port2])
    } catch {
      done(null)
    }
  })
}
// The worker can be suspended between launch and opening the settings panel.
// Keep only the source of this document in memory, never across reloads.
let loadedVia = ''
async function currentShell() {
  const worker = window.navigator.serviceWorker?.controller
  const report = await readShell(worker)
  if (report && (report.via === 'cache' || report.via === 'network')) loadedVia = report.via
  return report
}
let installedHere = false
const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true
const isPwaPage = () => !server && ['http:', 'https:'].includes(window.location?.protocol)
const webInstall = () => isPwaPage() && typeof window.navigator.install === 'function'
const launchKey = 'pwa-launch:' + (isPwaPage() ? new URL('./', window.location.href).pathname : '')
const deviceCheckKey = launchKey + ':check'
function freshAppLaunch() {
  const nav = window.performance?.getEntriesByType?.('navigation')?.[0]
  return (
    isPwaPage() &&
    isStandalone() &&
    new URL(window.location.href).searchParams.get('source') === 'launcher' &&
    nav?.type === 'navigate'
  )
}
const launchViaApp = freshAppLaunch()
// Keep a single short-lived test marker in its own key. Never edit the user's work.
const runKey = 'sphere-device-run-v1'
const validRun = (run) => typeof run === 'string' && /^[0-9]{6}$/.test(run)
function deviceRecord(write) {
  if (!apiDB || volatile) return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const tx = apiDB.transaction('work', write ? 'readwrite' : 'readonly')
      const store = tx.objectStore('work')
      const req = write ? store.put(write, runKey) : store.get(runKey)
      tx.onabort = tx.onerror = () => resolve(null)
      tx.oncomplete = () => resolve(write || req.result || null)
    } catch {
      resolve(null)
    }
  })
}
function startDeviceRun() {
  const run = document.documentElement.dataset.run
  if (!validRun(run) || !isPwaPage() || new URL(window.location.href).searchParams.get('uji') !== 'ikon')
    return null
  return deviceRecord({ run, started: Date.now() })
}
let preparingRun
// The caller already required a trusted browser event on the PWA page.
async function rememberInstall() {
  if (!preparingRun) return
  const marker = await preparingRun
  if (marker && validRun(marker.run)) await deviceRecord({ ...marker, installed: true })
}
async function restoredRun() {
  const data = await deviceRecord()
  const age = Date.now() - data?.started
  if (!validRun(data?.run) || !Number.isFinite(age) || age < 0 || age > 1800000) return null
  return (data.installed === true ? 'BARU-' : 'SIAP-') + data.run
}
function showDeviceCheck() {
  if (!isPwaPage()) return false
  if (new URL(window.location.href).searchParams.get('uji') === 'ikon') {
    preparingRun = startDeviceRun()
    stash.set(deviceCheckKey, String(Date.now()))
    return true
  }
  const since = Date.now() - Number(stash.get(deviceCheckKey))
  return launchViaApp && since >= 0 && since < 1800000
}
if (launchViaApp) stash.set(launchKey, String(Date.now()))
function launchStatus() {
  if (launchViaApp) return tr('Dibuka mandiri dari URL awal', 'Opened standalone at start URL')
  const at = Number(stash.get(launchKey))
  return at > 0 && at <= Date.now() ? new Date(at).toLocaleString('id-ID') : tr('Belum tercatat', 'Not recorded')
}
async function inspectApp() {
  const target = $('#appHealth')
  if (!target) return
  const active = window.navigator.serviceWorker?.controller
  const file = window.location.protocol === 'file:'
  const report = server || file ? null : await currentShell()
  if (!target.isConnected) return
  const ready = report && report.ready === report.required && report.required === 5
  const offlineLaunch = Boolean(
    launchViaApp &&
      isStandalone() &&
      active?.state === 'activated' &&
      loadedVia === 'cache' &&
      ready &&
      apiDB &&
      !volatile
  )
  const status = server
    ? tr('Server lokal', 'Local server')
    : file
      ? tr('HTML mandiri', 'Standalone HTML')
      : offlineLaunch
        ? tr('MRDN dibuka dari cache', 'MRDN launched from cache')
        : ready
          ? tr('Siap digunakan luring', 'Offline ready')
          : tr('Belum siap luring', 'Not ready offline')
  const mode = isStandalone() ? tr('Jendela mandiri', 'Standalone window') : tr('Tab peramban', 'Browser tab')
  const installation =
    installedHere || isStandalone()
      ? tr('Terpasang', 'Installed')
      : installEvent
        ? tr('Siap dipasang', 'Install available')
        : webInstall()
          ? tr('Coba pasang lewat peramban', 'Try browser install')
          : tr('Belum terdeteksi', 'Not detected')
  const list = [
    [tr('Mode', 'Mode'), mode],
    [
      tr('Penyimpanan', 'Storage'),
      server
        ? tr('Server lokal', 'Local server')
        : volatile
          ? tr('Sementara di tab', 'Temporary in tab')
          : apiDB
            ? 'IndexedDB'
            : tr('Belum terhubung', 'Not connected')
    ]
  ]
  if (!server && !file)
    list.push(
      [
        tr('Pengendali luring', 'Service worker'),
        active?.state === 'activated' ? tr('Aktif', 'Active') : tr('Belum aktif', 'Not active')
      ],
      [tr('Berkas tersimpan', 'Cached files'), report ? report.ready + ' / ' + report.required : '—'],
      [
        tr('Sumber halaman', 'Page source'),
        loadedVia === 'cache'
          ? tr('Cache lokal', 'Local cache')
          : loadedVia === 'network'
            ? tr('Jaringan', 'Network')
            : tr('Belum diketahui', 'Unknown')
      ],
      [tr('Pemasangan', 'Installation'), installation],
      [tr('Peluncuran mandiri terakhir', 'Last standalone launch'), launchStatus()]
    )
  let runLabel
  if (offlineLaunch) {
    list.push([tr('Uji luring', 'Offline test'), tr('Jendela mandiri dari cache', 'Standalone from cache')])
    runLabel = await restoredRun()
    if (!target.isConnected) return
    if (runLabel) list.push([tr('Label uji Windows', 'Windows test label'), runLabel])
    stash.set(deviceCheckKey, '')
  }
  if (preparingRun) {
    const saved = await preparingRun
    if (!target.isConnected) return
    list.push([
      tr('Penanda uji', 'Test marker'),
      saved ? tr('Tersimpan', 'Saved') : tr('Gagal disimpan', 'Save failed')
    ])
  }
  list.push(['Picture-in-Picture', pipCapability()])
  const installBtn = $('#modal [data-a="@dInstall"]')
  if (installedHere || isStandalone()) {
    installBtn?.remove()
    $('#modal install')?.remove()
  }
  const explainer =
    file || server
      ? tr(
          'Untuk memasang MRDN, jalankan server dari ZIP dan buka /offline/. Data di tiap mode disimpan terpisah.',
          'To install MRDN, run the server from the ZIP and open /offline/. Each mode stores its own data.'
        )
      : offlineLaunch
        ? runLabel
          ? tr(
              'Jika kamu membuka MRDN dari menu Start, masukkan label uji di terminal MRDN untuk menyimpan laporan.',
              'If you opened MRDN from Start, enter the test label in the MRDN terminal to save your report.'
            )
          : tr(
              'Jendela mandiri terbuka dari cache. Untuk laporan Windows, mulai uji baru dari Uji-MRDN-Windows.cmd.',
              'Offline standalone launch detected. For a Windows report, start a new test from Uji-MRDN-Windows.cmd.'
            )
        : launchViaApp && ready
          ? tr(
              'Periksa sumber halaman. Untuk menguji pembukaan dari cache, tutup MRDN, hentikan server lalu buka lagi dari ikon.',
              'Check the page source. To verify a cached launch, close MRDN, stop the server and reopen from its icon.'
            )
          : ready
            ? tr(
                'Untuk menguji pemasangan, tutup tab setelah memasang MRDN dan buka lagi dari ikon aplikasi. Periksa catatan peluncuran di sini.',
                'After installing, close this tab and reopen MRDN from its app icon. Check the launch record here.'
              )
            : tr(
                'Buka halaman saat terhubung, tunggu sebentar, lalu periksa lagi. Pastikan penyimpanan situs diizinkan.',
                'Open while online, wait and check again. Allow site storage.'
              )
  target.innerHTML =
    '<div class="healthTitle">' +
    icon(ready ? 'CircleCheck' : 'Smartphone', 21) +
    h(status) +
    '</div><dl>' +
    list.map(([a, b]) => '<div><dt>' + h(a) + '</dt><dd>' + h(b) + '</dd></div>').join('') +
    '</dl><p>' +
    h(explainer) +
    '</p>'
}
function statusDialog() {
  dialog(
    tr('Status aplikasi', 'App status'),
    '<p><b>MRDN · Meridian</b> · Sphere 360°</p>' +
    '<div id="appHealth" aria-live="polite">' +
      tr('Memeriksa…', 'Checking…') +
      '</div>' +
      line(
        btn('@dReview', 'RefreshCw', tr('Periksa lagi', 'Check again'), '', 'outline'),
        btn('@dPipTest', 'PictureInPicture', tr('Uji video PiP', 'Test PiP video'), '', 'outline'),
        isPwaPage() && !isStandalone() && !installedHere
          ? btn('@dInstall', 'Smartphone', tr('Pasang aplikasi', 'Install app'), '', 'primary')
          : ''
      ) +
      (server
        ? '<a href="/offline/?uji=ikon" target="_blank" rel="noopener">' +
          tr('Buka versi luring dan uji pemasangan', 'Open offline edition and test installation') +
          '</a>'
        : '') +
      '<div id="installResult" role="status"></div>' +
      (isPwaPage() &&
      !installedHere &&
      !isStandalone() &&
      typeof window.HTMLInstallElement === 'function' &&
      !webInstall() &&
      !installEvent
        ? '<install></install>'
        : '')
  )
  return inspectApp()
}
async function runInstall() {
  if (installedHere || isStandalone()) return statusDialog()
  if (!isPwaPage() || (!installEvent && !webInstall())) {
    await statusDialog()
    const notice = $('#installResult')
    if (notice)
      notice.textContent = tr(
        'Jika tidak ada dialog, periksa menu pemasangan di peramban. Pada iPhone atau iPad gunakan Bagikan lalu Tambah ke Layar Utama.',
        'If no prompt appears, check the browser install menu. On iPhone or iPad use Share and Add to Home Screen.'
      )
    return
  }
  if (!$('#appHealth')) void statusDialog()
  const initial = $('#installResult')
  if (initial) initial.textContent = tr('Menunggu peramban…', 'Waiting for browser…')
  const ev = installEvent
  installEvent = null
  let answer = ''
  try {
    if (!ev) {
      const result = await window.navigator.install()
      const sameApp = result?.manifestId === new URL('./', window.location.href).href
      if (sameApp) installedHere = true
      answer = installedHere
        ? tr(
            'Peramban mengonfirmasi pemasangan. Buka MRDN dari ikon aplikasi.',
            'Installation confirmed. Open MRDN from its app icon.'
          )
        : tr(
            'Periksa ikon aplikasi dan buka MRDN untuk memeriksa mode jendela.',
            'Check the app icon and open MRDN to verify window mode.'
          )
    } else {
      await ev.prompt()
      const choice = await ev.userChoice
      answer =
        choice.outcome === 'accepted'
          ? tr('Permintaan pemasangan diterima.', 'Install request accepted.')
          : tr('Pemasangan dibatalkan.', 'Installation cancelled.')
    }
  } catch (err) {
    answer =
      err?.name === 'AbortError'
        ? tr(
            'Pemasangan dibatalkan atau tidak dapat diselesaikan.',
            'Installation cancelled or could not complete.'
          )
        : tr(
            'Dialog tidak bisa dibuka. Coba lagi melalui menu peramban.',
            'Unable to open the prompt. Try the browser menu.'
          )
  }
  if (!$('#appHealth')) return hint(answer)
  await inspectApp()
  const result = $('#installResult')
  if (result) result.textContent = answer
}
