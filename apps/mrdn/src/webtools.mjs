// Network calls require a user action. Background refresh is scoped to this tab.
const readingOptions = () => readerOptions(work().reader)
function selectLanguage(lang) {
  return input('Bahasa Wikipedia', 'lang', lang || 'id', 'required pattern="[a-z-]{2,12}" maxlength=12')
}
function lookupBox(kind) {
  const wiki = kind === 'wiki'
  dialog(
    wiki ? 'Wikipedia' : 'Cari lokasi',
    `<p>${wiki ? 'Kata pencarian dan kode bahasa akan dikirim ke Wikipedia.' : 'Nama kota dikirim ke Open-Meteo. Pilih hasil untuk mengirim koordinat dan mengambil prakiraan.'}</p>` +
      input(wiki ? 'Cari artikel' : 'Kota', 'query', '', 'id="webquery" autocomplete="off"') +
      (wiki
        ? selectLanguage(readingOptions().lang) +
          line(btn('@wDaily', 'CalendarDays', 'Pilihan hari ini'), btn('@wRandom', 'BookOpen', 'Acak daring'))
        : '') +
      tick('suggest', 'Tampilkan saran daring saat saya mengetik', false) +
      '<div id="pickweb" aria-live="polite"></div>',
    () => searchRemote(wiki ? 'search' : 'city'),
    'Cari'
  )
  let debounce
  $('#webquery').oninput = () => {
    clearTimeout(debounce)
    if ($('#form [name=suggest]').checked && $('#webquery').value.trim().length >= 2)
      debounce = setTimeout(() => busy(() => searchRemote(wiki ? 'search' : 'city')), 420)
  }
}
async function searchRemote(kind) {
  const box = $('#pickweb')
  if (!box) return
  const args = { lang: $('#form [name=lang]')?.value || 'id', query: $('#webquery').value.trim(), date: today() }
  if (['city', 'search'].includes(kind)) need(args.query.length >= 2, 'Ketik sedikitnya dua huruf.')
  xp.searchAbort?.abort()
  const ctrl = (xp.searchAbort = new AbortController())
  box.textContent = 'Mencari…'
  const alarm = setTimeout(() => ctrl.abort(), 15000)
  try {
    let list =
      kind === 'daily'
        ? await dailyPicks(args, fetch, ctrl.signal)
        : await remoteData(kind, args, fetch, ctrl.signal)
    if (!box.isConnected || ctrl !== xp.searchAbort) return
    if (kind === 'city')
      list = list.map((x) => ({ ...x, name: [x.name, x.admin1, x.country].filter(Boolean).join(', ') }))
    if (kind === 'random') list = list ? [{ title: list }] : []
    xp.results = list
    xp.lookupLang = args.lang
    const dateNotice =
      kind === 'daily' && list.length && list.every((x) => x.day === list[0].day) && list[0].day !== args.date
        ? '<p>Pilihan terbaru yang tersedia untuk ' + h(list[0].day) + '.</p>'
        : ''
    box.innerHTML =
      dateNotice +
      (list
        .map((x, i) =>
          row(
            kind === 'city' ? '@wPlace' : '@wArticle',
            kind === 'city' ? 'CloudSun' : 'BookOpen',
            kind === 'city' ? x.name : x.title,
            String(i),
            x.description ? '<small>' + h(str(x.description, 90)) + '</small>' : ''
          )
        )
        .join('') || 'Tidak ada hasil. Pilih bahasa lain atau coba lagi.')
  } catch (e) {
    if (ctrl === xp.searchAbort)
      box.textContent = 'Pencarian gagal. ' + e.message + ' Gunakan berkas lokal jika luring.'
  } finally {
    clearTimeout(alarm)
  }
}
function prepareWiki(data) {
  const lang = data.lang || 'id'
  const raw = data.parse?.text?.['*'] || data.parse?.text
  need(
    typeof raw === 'string' && raw.length <= 2000000,
    'Ukuran sumber artikel melampaui batas 2 juta karakter atau formatnya tidak sesuai.'
  )
  need(typeof data.parse?.title === 'string' && data.parse.title.trim(), 'Judul artikel tidak tersedia.')
  need(/^[a-z-]{2,12}$/.test(lang))
  const template = document.createElement('template')
  template.innerHTML = raw
  const root = template.content
  root
    .querySelectorAll('script,style,form,iframe,embed,object,.mw-editsection,.navbox,sup.reference,link,meta')
    .forEach((x) => x.remove())
  root.querySelectorAll('img').forEach((el) => {
    const src = onlineImage(el.getAttribute('src') || '')
    if (!src) {
      el.remove()
      return
    }
    const cleanImage = root.ownerDocument.createElement('img')
    cleanImage.src = src
    cleanImage.alt = el.alt || 'Ilustrasi'
    el.replaceWith(cleanImage)
  })
  root.querySelectorAll('a').forEach((a) => {
    const url = a.getAttribute('href') || ''
    if (/^\/wiki\/|^\.\/[^/]/.test(url))
      a.setAttribute('href', 'https://' + lang + '.wikipedia.org/wiki/' + url.replace(/^(\/wiki\/|\.\/)/, ''))
    else if (!/^https:\/\//.test(url)) a.removeAttribute('href')
  })
  for (const el of root.querySelectorAll('*'))
    for (const key of el.getAttributeNames())
      if (
        !(
          (el.nodeName === 'A' && key === 'href') ||
          (el.nodeName === 'IMG' && ['src', 'alt'].includes(key)) ||
          (el.nodeName === 'TABLE' && key === 'class' && el.classList.contains('infobox'))
        )
      )
        el.removeAttribute(key)
  for (const node of root.querySelectorAll('section,figure,figcaption,article')) {
    const div = root.ownerDocument.createElement('div')
    div.append(...node.childNodes)
    node.replaceWith(div)
  }
  const content = template.innerHTML
  need(root.textContent.trim() || root.querySelector('img'), 'Artikel tidak berisi teks atau gambar.')
  need(content.length <= 300000, 'Artikel melampaui batas 300.000 karakter. Pilih artikel lebih pendek.')
  return {
    title: titleOf(data.parse.title).replaceAll('_', ' '),
    lang,
    category: 'Bacaan',
    content,
    wiki: data.parse.title
  }
}
function readerBar(n) {
  const t = readTrack(),
    seq = t.list || []
  return line(
    t.pos > 0 ? ib('@wStep', 'ChevronLeft', 'Mundur di tab', '-1') : '',
    t.pos < seq.length - 1 ? ib('@wStep', 'ChevronRight', 'Maju di tab', '1') : '',
    btn('@wNew', 'Plus', 'Tab baru'),
    btn('@wShelves', 'Bookmark', 'Daftar penanda'),
    n?.wiki ? btn('@wSource', 'ArrowUpRight', 'Sumber artikel', n.id) : '',
    xp.find && n
      ? btn('@wPrev', 'ChevronLeft', 'Hasil sebelumnya') + btn('@wNext', 'ChevronRight', 'Hasil berikutnya')
      : ''
  )
}
function readTrack() {
  return xp.tracks?.[state.readerTab] || { list: [], pos: -1 }
}
async function goReader(n, tab, replace = false) {
  need(n && !n.deleted, 'Bacaan tidak tersedia.')
  const id = tab || n.id
  xp.tracks ??= {}
  if (!replace) xp.tracks[id] = historyPush(xp.tracks[id], n.id)
  rememberTab('reader', id)
  xp.find = ''
  xp.hit = 0
  await wact('history', {}, n.id, false)
  await navigate({ page: 'reader', article: n.id, readerTab: id })
}
function readerTabs() {
  return line(
    ...getTabs('reader').map((id) => {
      const t = xp.tracks?.[id],
        n = one(notesNow(), t?.list[t?.pos]) || one(notesNow(), id)
      return line(
        btn('@wSwitch', '', n.title, id, id === state.readerTab ? 'xactive' : 'bare'),
        ib('jCloseTab', 'X', 'Tutup tab', 'reader:' + id, 14)
      )
    })
  )
}
function wikiLinkHelp(n) {
  if (!/^[a-z-]{2,12}$/.test(n.lang)) return hint('Kode bahasa tidak valid.')
  const url = 'https://' + n.lang + '.wikipedia.org/wiki/' + encodeURIComponent(n.wiki)
  dialog(
    'Sumber artikel',
    `<p>Kontributor Wikipedia · ${h(n.title)}. Konten dibersihkan dan tampilannya disesuaikan. Lisensi media dapat berbeda.</p><a href="${h(url)}" target="_blank" rel="noreferrer">Artikel asli</a><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>`
  )
}
async function loadWiki(title, lang, inTab = false) {
  const owner = ID
  const old = work().notes.find((n) => !n.deleted && n.wiki === title && n.lang === lang)
  if (old) return goReader(old, inTab ? state.readerTab : null)
  const cancel = new AbortController()
  dialog('Membuka artikel', '<p>Memuat dari Wikipedia…</p>')
  const modal = $('#modal'),
    guard = $('#modal .fields')
  modal.addEventListener('close', () => cancel.abort(), { once: true })
  const alarm = setTimeout(() => cancel.abort(), 18000)
  try {
    const data = await remoteData('article', { query: title, lang }, fetch, cancel.signal)
    if (!guard.isConnected || !modal.open || ID !== owner) return
    const n = prepareWiki(data)
    const r = await wact('note', n, '', false)
    await goReader(one(work().notes, r.id), inTab ? state.readerTab : null)
  } catch (e) {
    if (guard.isConnected && modal.open && owner === ID)
      dialog('Artikel belum tersedia', '<p>' + h(e.message) + '</p>' + btn('@wWiki', 'Search', 'Coba lagi'))
  } finally {
    clearTimeout(alarm)
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('.readbox a')
  if (!el) return
  const u = new URL(el.href)
  if (!/^[a-z-]{2,12}\.wikipedia\.org$/.test(u.hostname) || !u.pathname.startsWith('/wiki/')) return
  e.preventDefault()
  const title = decodeURIComponent(u.pathname.slice(6)).replaceAll('_', ' ')
  confirmOp(
    'Buka di tab bacaan ini?',
    title + ' akan dimuat dari Wikipedia bila belum tersedia di perangkat.',
    () => loadWiki(title, u.hostname.split('.')[0], true),
    'Buka'
  )
})
const allShelves = () => [
  ...new Set([
    ...(work().shelves || []),
    ...work()
      .notes.map((o) => o.bookmark)
      .filter(Boolean)
  ])
]
function weatherLabel(code) {
  return (
    {
      0: 'Cerah',
      1: 'Sebagian besar cerah',
      2: 'Berawan sebagian',
      3: 'Mendung',
      45: 'Kabut',
      48: 'Kabut beku',
      51: 'Gerimis ringan',
      53: 'Gerimis',
      55: 'Gerimis lebat',
      56: 'Gerimis beku',
      57: 'Gerimis beku lebat',
      61: 'Hujan ringan',
      63: 'Hujan',
      65: 'Hujan lebat',
      66: 'Hujan beku',
      67: 'Hujan beku lebat',
      71: 'Salju ringan',
      73: 'Salju',
      75: 'Salju lebat',
      77: 'Butiran salju',
      80: 'Hujan lokal ringan',
      81: 'Hujan lokal',
      82: 'Hujan lokal lebat',
      85: 'Salju lokal',
      86: 'Salju lokal lebat',
      95: 'Badai petir',
      96: 'Badai dan hujan es',
      99: 'Badai es lebat'
    }[Number(code)] || 'Kondisi tidak diketahui'
  )
}
function meteoControls(x) {
  return (
    line(
      toolBtn('@wCity', 'Search', 'Cari kota'),
      toolBtn('@wGPS', 'Focus', 'Lokasi saya'),
      Number.isFinite(x?.latitude)
        ? toolBtn('@wUpdate', 'RefreshCw', 'Segarkan', x.id) +
            btn('@wAuto', 'Clock', xp.auto ? 'Hentikan otomatis' : 'Otomatis 30 menit')
        : ''
    ) +
    '<small>Hanya pencarian dan pembaruan daring yang mengakses Open-Meteo. Data lama tetap tersedia bila sambungan terputus.</small>'
  )
}
async function weatherFetch(place, auto = false) {
  const owner = ID,
    ctrl = new AbortController()
  xp.weatherAbort?.abort()
  xp.weatherAbort = ctrl
  const timer = setTimeout(() => ctrl.abort(), 15000)
  try {
    if (!auto) {
      close()
      hint('Memuat prakiraan…')
    }
    const raw = await remoteData('weather', place, fetch, ctrl.signal)
    if (ID !== owner || ctrl !== xp.weatherAbort) return
    const name = titleOf(place.name)
    if (auto && (!xp.auto || !one(work().weather, place.id))) return
    await wact('weather', { name, raw, online: true }, '', false)
    xp.city = 'sky-' + name
    if (state.page === 'weather') render()
    hint('Data Open-Meteo diperbarui.')
  } catch (e) {
    if (owner === ID) hint('Prakiraan belum diperbarui. ' + e.message)
  } finally {
    clearTimeout(timer)
  }
}
function detailsWeather(x) {
  const c = x.current,
    r = x.raw,
    unit = prefs().unit,
    show = (raw, v) => (raw == null ? '' : v)
  const hours = x.hourly.map((point, i) => {
    const j = r.hourly.time.indexOf(point.time)
    return `<div class="hourItem"><b>${h(point.time.slice(11, 16))}</b><strong>${temp(point.temperatureC)}</strong><small>${[show(r.hourly.weather_code?.[j], weatherLabel(point.weatherCode)), show(r.hourly.apparent_temperature?.[j], 'Terasa ' + temp(point.apparentTemperatureC)), show(r.hourly.precipitation_probability?.[j], point.precipitationProb + '% hujan'), show(r.hourly.precipitation?.[j], Sky.formatPrecip(point.precipitationMm, unit)), show(r.hourly.wind_speed_10m?.[j], Sky.formatWind(point.windSpeedKmh, unit)), show(r.hourly.relative_humidity_2m?.[j], 'Lembap ' + point.humidity + '%'), show(r.hourly.uv_index?.[j], 'UV ' + point.uvIndex)].filter(Boolean).map(h).join('<br>')}</small></div>`
  })
  const temps = x.hourly.map((o) => o.temperatureC),
    min = Math.min(...temps),
    max = Math.max(...temps)
  const chart =
    temps.length > 1
      ? `<svg viewBox="0 0 600 86" role="img" aria-label="Perubahan suhu dari ${temp(min)} hingga ${temp(max)}"><polyline fill="none" stroke="var(--a)" stroke-width="3" points="${temps.map((k, i) => (i * 590) / (temps.length - 1) + 5 + ',' + (75 - (62 * (k - min)) / Math.max(1, max - min))).join(' ')}"/></svg>`
      : ''
  return (
    line(
      ...[
        show(r.current.precipitation, 'Curah ' + Sky.formatPrecip(c.precipitationMm, unit)),
        show(r.current.cloud_cover, 'Awan ' + c.cloudCover + '%'),
        show(r.current.wind_direction_10m, 'Arah ' + Sky.windCompass(c.windDirectionDeg))
      ]
        .filter(Boolean)
        .map((v) => '<span>' + h(v) + '</span>')
    ) +
    '<h3>Per jam</h3>' +
    chart +
    '<div class="xhours">' +
    hours.join('') +
    '</div><h3>Harian</h3>' +
    x.daily
      .slice(0, 7)
      .map((d, i) => {
        const day = r.daily
        const detail = [
          d.sunrise ? 'Terbit ' + d.sunrise.slice(11, 16) : '',
          d.sunset ? 'Terbenam ' + d.sunset.slice(11, 16) : '',
          show(day.uv_index_max?.[i], 'UV ' + d.uvIndexMax),
          show(day.wind_speed_10m_max?.[i], 'Angin ' + Sky.formatWind(d.windSpeedMaxKmh, unit)),
          show(day.precipitation_sum?.[i], 'Curah ' + Sky.formatPrecip(d.precipitationSumMm, unit)),
          show(day.precipitation_probability_max?.[i], 'Peluang hujan ' + d.precipitationProbMax + '%'),
          show(r.hourly?.relative_humidity_2m, 'Kelembapan ' + d.avgHumidity + '%')
        ].filter(Boolean)
        return `<details><summary>${h(d.date)} · ${temp(d.tempMinC)} – ${temp(d.tempMaxC)} · ${show(day.weather_code?.[i], weatherLabel(d.weatherCode))}</summary><p>${detail.map(h).join(' · ')}</p>${d.segments
          .map((s, j) => {
            const at = [9, 15, 20, 2][j],
              hour = r.hourly?.time.findIndex((t) => t.startsWith(d.date) && +t.slice(11, 13) === at)
            return hour >= 0
              ? line(
                  ['Pagi', 'Siang', 'Malam', 'Dini hari'][j],
                  grow,
                  '<span>' + temp(s.temperatureC) + '</span>',
                  '<span>' + show(r.hourly.weather_code?.[hour], weatherLabel(s.weatherCode)) + '</span>',
                  '<span>' +
                    show(r.hourly.precipitation_probability?.[hour], s.precipitationProb + '% hujan') +
                    '</span>'
                )
              : ''
          })
          .join('')}</details>`
      })
      .join('')
  )
}
setInterval(() => {
  if (!view || state.page !== 'weather') return
  for (const e of $$('[data-timezone]')) e.textContent = Sky.getLocalClock(e.dataset.timezone)
  if (xp.auto && Date.now() >= xp.auto.next && !$('#modal').open) {
    const o = one(work().weather, xp.auto.id)
    if (o) {
      xp.auto.next = Date.now() + 1800000
      busy(() => weatherFetch(o, true))
    } else xp.auto = null
  }
}, 15000)
async function webAction(a, v) {
  const w = work()
  if (a === 'New') return navigate({ page: 'reader', readerTab: '', article: '' })
  if (a === 'Wiki' || a === 'City') return lookupBox(a === 'City' ? 'city' : 'wiki')
  if (a === 'Daily' || a === 'Random') return searchRemote(a.toLowerCase())
  if (a === 'Article') return loadWiki(xp.results[+v].title, xp.lookupLang, !!state.article)
  if (a === 'Place') return weatherFetch(xp.results[+v])
  if (a === 'GPS')
    return confirmOp(
      'Gunakan lokasi perangkat?',
      'Peramban akan meminta izin jika perlu. Koordinat empat desimal akan dikirim ke Open-Meteo dan tersimpan bersama prakiraan pribadi. Hapus lokasi dari menu cuaca untuk menghapus salinan di profil.',
      async () => {
        const owner = ID,
          place = await coordinates(navigator.geolocation)
        if (owner === ID) await weatherFetch(place)
      },
      'Minta lokasi'
    )
  if (a === 'Update') return weatherFetch(one(w.weather, v))
  if (a === 'Auto') {
    if (xp.auto) {
      xp.auto = null
      return render()
    }
    const x = one(w.weather, xp.city) || w.weather[0]
    return confirmOp(
      'Perbarui ' + x.name + ' setiap 30 menit?',
      'Selama halaman Cuaca terbuka, koordinat tersimpan akan dikirim kembali ke Open-Meteo. Berlaku sampai sesi ini berakhir.',
      () => {
        xp.auto = { id: x.id, next: Date.now() + 1800000 }
        close()
        render()
      }
    )
  }
  if (a === 'Shelves')
    return dialog(
      'Daftar penanda',
      toolBtn('@wShelf', 'Plus', 'Tambah daftar') +
        allShelves()
          .map((s) =>
            line(h(s), grow, ib('@wShelf', 'Pencil', 'Ubah nama', s), ib('@wDrop', 'Trash2', 'Hapus daftar', s))
          )
          .join('')
    )
  if (a === 'Shelf')
    return dialog('Daftar penanda', input('Nama', 'name', v, 'required'), (b) => {
      xp.collection = ''
      return commit('shelf', { ...b, old: v })
    })
  if (a === 'Drop')
    return confirmOp('Hapus daftar?', 'Artikelnya tetap tersedia.', () => {
      xp.collection = ''
      return commit('shelf', { old: v, remove: true, name: v })
    })
  if (a === 'Step') {
    const t = readTrack(),
      pos = t.pos + Number(v)
    need(one(notesNow(), t.list[pos]), 'Bacaan telah dihapus.')
    t.pos = pos
    return goReader(one(notesNow(), t.list[pos]), state.readerTab, true)
  }
  if (a === 'Switch') {
    const t = xp.tracks?.[v]
    return goReader(one(notesNow(), t?.list[t?.pos]) || one(notesNow(), v), v, !!t)
  }
  if (a === 'Source') return wikiLinkHelp(one(w.notes, v))
  if (a === 'Prev' || a === 'Next') return jFind(xp.find, a === 'Prev' ? -1 : 1)
}
