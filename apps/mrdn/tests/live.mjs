// Opt-in network checks. Never send profile data, session keys, or device coordinates.
import assert from 'node:assert/strict'
import { remoteData, dailyPicks, checkedMediaURL, onlineImage } from '../src/extensions.mjs'
import { recalcWeather } from '../src/work.mjs'
import { app } from './dom/harness.mjs'
if (process.argv[2] !== '--live') {
  console.error('Tambahkan --live untuk menguji Wikipedia, Wikimedia, Open-Meteo dan sampel video publik MDN.')
  process.exit(2)
}
const origin = 'http://127.0.0.1:4173'
const log = (x) => console.log(x)
const timeout = () => AbortSignal.timeout(30000)
const http = async (url, opts) => {
  const r = await fetch(url, {
    ...opts,
    headers: {
      'User-Agent': 'MRDNLocalQA/0.8.0 (public API integration, localhost)',
      Origin: origin,
      ...opts.headers
    }
  })
  assert.ok(r.ok, 'HTTP ' + r.status + ' dari ' + new URL(url).hostname)
  assert.equal(new URL(r.url).protocol, 'https:')
  assert.equal(opts.credentials, 'omit')
  assert.equal(opts.referrerPolicy, 'no-referrer')
  return r
}
const checkOrigin = (r) =>
  assert.ok(
    ['*', origin].includes(r.headers.get('access-control-allow-origin')),
    'CORS tidak tersedia untuk localhost'
  )
const json = async (url, opts) => {
  const r = await http(url, opts)
  checkOrigin(r)
  assert.match(r.headers.get('content-type') || '', /json/)
  return r
}
let pass = 0,
  total = 0
async function check(id, desc, run) {
  total++
  try {
    const info = await run()
    log(id + ' | ' + desc + ' | Lulus | ' + info)
    pass++
  } catch (e) {
    log(
      id +
        ' | ' +
        desc +
        ' | Gagal | ' +
        (e.name || 'Error') +
        ' ' +
        String(e.message).split('\n')[0].slice(0, 112)
    )
    process.exitCode = 1
  }
}
const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })
const get = (kind, args) => remoteData(kind, { lang: 'id', ...args }, json, timeout())
const mediaOptions = () => ({ signal: timeout(), referrerPolicy: 'no-referrer', credentials: 'omit' })
log('MRDN 0.8.0 · Uji langsung ' + date + ' WIB · ' + process.version)
await check('LIVE-01', 'Wikipedia · cari', async () => {
  const list = await get('search', { query: 'Kopi' })
  assert.ok(list.some((p) => p.title === 'Kopi'))
  return list.length + ' hasil termasuk Kopi'
})
let imageUrl
await check('LIVE-02', 'Wikipedia · buka dan simpan', async () => {
  const result = await get('article', { query: 'Kopi' })
  const size = result.parse.text.length
  const cleansed = await app(
    String.raw`
  const article=prepareWiki(fixture)
  const cleanMarkup=document.createElement('template')
  cleanMarkup.innerHTML=article.content
  assert.equal(cleanMarkup.content.querySelector('script,iframe,form,style,object,[onclick]'),null)
  const url=cleanMarkup.content.querySelector('img')?.getAttribute('src')
  const id=(await wact('note',article,'',false)).id
  const saved=one(notesNow(),id)
  assert.equal(saved.wiki,'Kopi')
  assert.equal(saved.content,article.content)
  assert.equal(work().notes.find(n=>n.id===id).content.length,saved.content.length)
  const pane=document.createElement('template')
  pane.innerHTML=mdHTML(saved)
  assert.equal(pane.content.querySelector('img'),null)
  assert.ok(pane.content.textContent.includes('Kopi'))
  xp.allowImages=true
  await wact('reader',{images:true},'',false)
  pane.innerHTML=mdHTML(saved)
  assert.ok(pane.content.querySelector('img[src]'))
  return {url, length:saved.content.length}
 `,
    result
  )
  assert.ok(cleansed.length > 100 && cleansed.length <= 300000)
  imageUrl = onlineImage(cleansed.url || '')
  return size + ' karakter mentah, ' + cleansed.length + ' tersimpan pada profil uji sementara'
})
await check('LIVE-03', 'Wikimedia · gambar artikel', async () => {
  if (!imageUrl) {
    const page = await get('article', { query: 'Kopi tubruk' })
    imageUrl = onlineImage(page.parse.text.match(/<img[^>]+src="([^"]+)"/i)?.[1]?.replaceAll('&amp;', '&') || '')
  }
  assert.ok(imageUrl, 'Tidak ada gambar yang diizinkan')
  const r = await http(imageUrl, mediaOptions())
  const type = r.headers.get('content-type') || ''
  assert.match(type, /^image\//)
  const data = await r.arrayBuffer()
  assert.ok(data.byteLength > 100)
  return new URL(r.url).hostname + ' · ' + type + ' · ' + data.byteLength + ' byte'
})
await check('LIVE-04', 'Wikipedia · pilihan harian', async () => {
  const arr = await dailyPicks({ lang: 'id', date }, json, timeout())
  assert.ok(arr.length && arr[0].title, 'Belum ada pilihan dalam dua hari terakhir')
  return arr.length + ' judul, tanggal daftar pertama ' + arr[0].day
})
await check('LIVE-05', 'Wikipedia · acak', async () => {
  const title = await get('random', {})
  assert.ok(typeof title === 'string' && title.trim())
  return 'Judul diterima'
})
let place
await check('LIVE-06', 'Open-Meteo · cari kota', async () => {
  const arr = await get('city', { query: 'Bandung' })
  place = arr.find((p) => p.country_code === 'ID' && /Bandung/i.test(p.name))
  assert.ok(place, 'Tidak ada hasil Bandung')
  return arr.length + ' hasil, kota uji di Indonesia'
})
await check('LIVE-07', 'Open-Meteo · prakiraan dan pemetaan', async () => {
  const args = place || { latitude: -6.9175, longitude: 107.6191 }
  const raw = await get('weather', args)
  const view = recalcWeather(raw, 'Bandung')
  assert.ok(view.current && Number.isFinite(view.current.temperatureC))
  assert.equal(view.daily.length, 7)
  assert.ok(view.hourly.length > 0 && raw.hourly.time.length === 168)
  assert.equal(raw.timezone, 'Asia/Jakarta')
  return (
    raw.hourly.time.length +
    ' poin per jam, ' +
    view.hourly.length +
    ' ditampilkan, ' +
    view.daily.length +
    ' hari · ' +
    raw.timezone
  )
})
await check('LIVE-08', 'MDN · video HTTPS dan pembacaan sebagian', async () => {
  const url = checkedMediaURL('https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4')
  const r = await http(url, { ...mediaOptions(), headers: { Range: 'bytes=0-4095' } })
  checkOrigin(r)
  assert.equal(r.status, 206)
  assert.match(r.headers.get('content-type') || '', /^video\/mp4/)
  const bytes = Buffer.from(await r.arrayBuffer())
  assert.equal(bytes.length, 4096)
  assert.equal(bytes.subarray(4, 8).toString(), 'ftyp')
  assert.match(r.headers.get('content-range') || '', /^bytes 0-4095\//)
  return 'HTTP 206 · 4096 byte awal · MP4 · CORS'
})
log(pass + ' dari ' + total + ' pemeriksaan lulus')
