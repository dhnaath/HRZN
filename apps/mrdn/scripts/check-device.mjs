// Optional interactive check. Only the local MRDN server is started.
// Windows reports a matching name only. No app IDs or account data are collected.
import { randomInt } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { localServer } from '../server.mjs'

export function startMenu(platform = process.platform, query = execFileSync) {
  if (platform !== 'win32') return 'manual'
  try {
    const script = [
      "$ErrorActionPreference = 'Stop'",
      "$count = @(Get-StartApps -Name 'MRDN*' | Where-Object { $_.Name -match '^MRDN(?:\\s*[·-]\\s*Meridian)?$' }).Count",
      "if ($count -gt 0) { 'found' } else { 'missing' }"
    ].join('; ')
    const answer = query('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
      encoding: 'utf8',
      timeout: 10000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
    return ['found', 'missing'].includes(answer) ? answer : 'manual'
  } catch {
    return 'manual'
  }
}
function printMenu(stage) {
  const match = startMenu()
  const text = {
    found: 'Nama MRDN ditemukan di Start. Pastikan ikonnya membuka aplikasi yang diuji.',
    missing: 'Nama MRDN belum ditemukan di Start. Periksa menu aplikasi secara manual.',
    manual: 'Periksa sendiri ikon MRDN di menu aplikasi sistem operasi.'
  }
  console.log(stage + ' | ' + text[match])
  return match
}
export function deviceReport({ platform, before, after, run, answer, started, stopped, checked }) {
  const windows = platform === 'win32'
  const timely = started < stopped && checked >= stopped && checked - started <= 1800000
  const label = answer.trim().toUpperCase()
  const labelMatched = /^[0-9]{6}$/.test(run) && (label === 'SIAP-' + run || label === 'BARU-' + run)
  const installSignal = labelMatched && label.startsWith('BARU-')
  const reopened = windows && timely && labelMatched && after === 'found'
  const newEntry = reopened && before === 'missing'
  return {
    version: '0.8.0',
    windows,
    before,
    after,
    started: new Date(started).toISOString(),
    stopped: new Date(stopped).toISOString(),
    checked: new Date(checked).toISOString(),
    within30Minutes: timely,
    labelMatched,
    installSignal,
    result:
      reopened && installSignal
        ? 'PEMASANGAN_DAN_BUKA_ULANG'
        : newEntry
          ? 'ENTRI_BARU_DAN_BUKA_ULANG'
          : reopened
            ? 'BUKA_ULANG_SAJA'
            : 'BELUM_TERVERIFIKASI',
    note: 'Label diketik pengguna setelah membuka dari Start. Panel hanya menampilkannya pada navigasi awal mandiri dengan cache lengkap dan penanda IndexedDB dari sesi ini. Pemeriksaan nama tidak membuktikan klik ikon.'
  }
}
export async function checkDevice() {
  const run = String(randomInt(100000, 1000000))
  const srv = localServer(undefined, run)
  await new Promise((ok, no) => {
    srv.once('error', no)
    srv.listen(4173, '127.0.0.1', ok)
  })
  const prompt = createInterface({ input: process.stdin, output: process.stdout })
  let stopped
  try {
    console.log('\nMRDN | Pemeriksaan Windows dan peluncuran dari menu Start\n')
    const before = printMenu('Awal')
    const started = Date.now()
    console.log('1. Buka http://127.0.0.1:4173/offline/?uji=ikon di Chrome atau Edge.')
    console.log('2. Pastikan status Aktif, IndexedDB, 5 / 5 dan Penanda uji Tersimpan.')
    console.log('   Jika perlu, muat ulang saat server masih aktif.')
    console.log('3. Pasang melalui panel atau menu peramban. Tunggu hingga ikon tersedia di Start.')
    console.log('4. Tutup semua tab dan jendela MRDN. Biarkan terminal ini terbuka.')
    await prompt.question('\nTekan Enter untuk memeriksa Start dan menghentikan server uji. ')
    const after = printMenu('Setelah uji')
    await new Promise((done) => {
      srv.close(done)
      srv.closeAllConnections()
    })
    stopped = Date.now()
    console.log('\nServer uji dihentikan. Buka MRDN dari menu Start dengan profil yang sama.')
    console.log('Lihat Pengaturan > Status aplikasi > Label uji Windows.')
    console.log(
      'Masukkan label BARU-xxxxxx atau SIAP-xxxxxx hanya jika membuka dari Start. Jika tidak ada, tekan Enter.'
    )
    const answer = await prompt.question('Label uji Windows > ')
    const checked = Date.now()
    const report = deviceReport({
      platform: process.platform,
      before,
      after,
      run,
      answer,
      started,
      stopped,
      checked
    })
    const name = 'Hasil-MRDN-Windows-' + checked + '.json'
    writeFileSync(resolve(name), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' })
    console.log('Hasil: ' + report.result + '\nLaporan ada di folder proyek: ' + name)
    console.log('Tidak ada data yang dikirim. Bagikan hanya file laporan tersebut bila diperlukan.')
  } finally {
    prompt.close()
    if (!stopped) {
      srv.close()
      srv.closeAllConnections()
    }
  }
}
if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  checkDevice().catch((e) => {
    console.error(
      e.code === 'EADDRINUSE'
        ? 'Port 4173 sedang dipakai. Tutup server MRDN uji sebelumnya sebelum mencoba lagi.'
        : 'Pemeriksaan berhenti. Periksa versi Node.js dan izin folder proyek.'
    )
    process.exitCode = 1
  })
}
