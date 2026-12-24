// Functions shared by local storage, HTTP and UI.
export function checkedMediaURL(input) {
  const u = new URL(input)
  if (
    (u.protocol !== 'https:' &&
      !(u.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname))) ||
    u.username ||
    u.password
  )
    throw Error('Gunakan HTTPS atau alamat loopback tanpa kredensial.')
  return u.href
}
export function coordinates(geo, timeout = 12000) {
  return new Promise((ok, fail) => {
    if (!geo?.getCurrentPosition)
      return fail(Error('Lokasi tidak tersedia. Gunakan HTTPS atau localhost dan periksa izin peramban.'))
    geo.getCurrentPosition(
      ({ coords }) => {
        const latitude = +Number(coords.latitude).toFixed(4),
          longitude = +Number(coords.longitude).toFixed(4)
        if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180))
          return fail(Error('Koordinat tidak valid.'))
        ok({ latitude, longitude, name: 'Lokasi perangkat' })
      },
      (e) =>
        fail(
          Error(
            { 1: 'Izin lokasi ditolak.', 2: 'Lokasi tidak ditemukan.', 3: 'Waktu pencarian habis.' }[e.code] ||
              'Lokasi tidak tersedia.'
          )
        ),
      { maximumAge: 60000, timeout, enableHighAccuracy: false }
    )
  })
}
export function makeURL(kind, args = {}) {
  const { lang = 'id', query = '', latitude, longitude, date } = args
  if (!/^[a-z]{2,12}(?:-[a-z]{2,10})?$/.test(lang)) throw Error('Kode bahasa tidak valid.')
  const base = 'https://' + lang + '.wikipedia.org/'
  const wiki = (p) =>
    base + 'w/api.php?' + new URLSearchParams({ format: 'json', formatversion: 2, origin: '*', ...p })
  if (kind === 'search')
    return wiki({
      action: 'query',
      generator: 'prefixsearch',
      gpssearch: query,
      gpslimit: 8,
      prop: 'pageimages|description',
      piprop: 'thumbnail',
      pithumbsize: 120
    })
  if (kind === 'article')
    return wiki({
      action: 'parse',
      page: query,
      prop: 'text|sections|displaytitle',
      redirects: 1,
      disableeditsection: 1
    })
  if (kind === 'random') return wiki({ action: 'query', list: 'random', rnnamespace: 0, rnlimit: 1 })
  if (kind === 'daily') return base + 'api/rest_v1/feed/featured/' + date.replaceAll('-', '/')
  if (kind === 'city')
    return (
      'https://geocoding-api.open-meteo.com/v1/search?' +
      new URLSearchParams({ name: query, count: 8, language: 'id', format: 'json' })
    )
  if (
    kind !== 'weather' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  )
    throw Error('Koordinat tidak valid.')
  const fields =
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m'
  return (
    'https://api.open-meteo.com/v1/forecast?' +
    new URLSearchParams({
      latitude: latitude.toFixed(4),
      longitude: longitude.toFixed(4),
      current: fields + ',cloud_cover,pressure_msl,wind_direction_10m',
      hourly: fields + ',precipitation_probability,uv_index',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
      timezone: 'auto',
      forecast_days: 7
    })
  )
}
export async function remoteData(kind, args, http = fetch, signal) {
  const url = makeURL(kind, args)
  const r = await http(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!r.ok) throw Error('Layanan merespons ' + r.status + '. Coba lagi atau impor berkas.')
  const d = await r.json()
  if (d.error) throw Error(String(d.error.info || d.reason || 'Respons layanan tidak valid.').slice(0, 200))
  switch (kind) {
    case 'city':
      return (d.results || [])
        .filter((x) => Number.isFinite(x.latitude) && Number.isFinite(x.longitude))
        .slice(0, 8)
    case 'search':
      return (d.query?.pages || [])
        .sort((a, b) => a.index - b.index)
        .map((p) => ({ title: p.title, description: p.description }))
    case 'daily':
      return [d.tfa, ...(d.mostread?.articles || []), ...(d.onthisday || []).flatMap((k) => k.pages || [])]
        .filter(Boolean)
        .map((x) => ({
          title: x.titles?.normalized || x.title,
          description: x.extract,
          day: d.mostread?.articles?.includes(x) ? d.mostread.date?.slice(0, 10) || args.date : args.date
        }))
        .filter((x) => x.title)
        .slice(0, 18)
    case 'random':
      return d.query?.random?.[0]?.title
    case 'article':
      if (!d.parse?.text) throw Error('Artikel tidak ditemukan.')
      return { ...d, lang: args.lang }
    case 'weather':
      return { ...d, latitude: args.latitude, longitude: args.longitude }
    default:
      throw Error('Permintaan tidak dikenal.')
  }
}
// Some editions only have a picture of the day. Look back once and show the actual date.
export async function dailyPicks(args, http = fetch, signal) {
  const list = await remoteData('daily', args, http, signal)
  if (list.length) return list
  const prior = new Date(args.date + 'T00:00:00Z')
  prior.setUTCDate(prior.getUTCDate() - 1)
  return remoteData('daily', { ...args, date: prior.toISOString().slice(0, 10) }, http, signal)
}
export const cssColor = (x, fallback = '#7356d9') => (/^#[\da-f]{6}$/i.test(x) ? String(x) : fallback)
export const onlineImage = (src) => {
  try {
    const u = new URL(src, 'https://upload.wikimedia.org')
    return ['https://upload.wikimedia.org', 'https://thumb.wikimedia.org'].includes(u.origin) &&
      !u.username &&
      !u.password &&
      u.pathname.startsWith('/wikipedia/')
      ? u.href
      : ''
  } catch {
    return ''
  }
}
export const inlineImage = (s) =>
  typeof s === 'string' && /^data:image\/(?:png|gif|webp|jpeg);base64,[\da-z+/=]+$/i.test(s) && s.length < 2600000
export const asList = (m) => m?.files || [m?.file].filter(Boolean)
export function validatedFiles(list) {
  if (!Array.isArray(list) || list.length > 10) throw Error('Maksimal 10 lampiran.')
  let size = 0
  return list.map((f) => {
    if (
      !f?.name?.trim() ||
      !/^data:[\w/+.-]*;base64,[A-Za-z0-9+/]*={0,2}$/.test(f.data) ||
      f.data.length > 6991000
    )
      throw Error('Berkas tidak valid atau lebih dari 5 MB.')
    const bytes = Math.floor((f.data.split(',')[1].replace(/=+$/, '').length * 3) / 4)
    if (bytes > 5242880 || (size += bytes) > 10485760) throw Error('Batas 5 MiB per berkas dan 10 MiB per pesan.')
    return { name: f.name.trim().slice(0, 150), data: f.data }
  })
}
export const threadLeft = (msgs, id, person, me) =>
  msgs.filter((m) => m.root === id && m.u !== person && !(me.threadRead || []).includes(m.id)).length
export function filterRecent(msgs, filter, term, id, unread, where) {
  const groups = new Map()
  for (const m of msgs) {
    const k = m.c + '|' + m.topic.toLowerCase()
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k).push(m)
  }
  return [...groups.values()]
    .filter(
      (g) =>
        g.some((m) => (m.topic + ' ' + m.text + ' ' + where(m.c)).toLowerCase().includes(term.toLowerCase())) &&
        (!filter ||
          (filter === 'new' && g.some(unread)) ||
          (filter === 'mine' && g.some((m) => m.u === id)) ||
          (filter === 'done' && g[0].topic.startsWith('✔ ')))
    )
    .map((g) => g[0])
}
export function splitMath(src, render) {
  const parts = []
  const raw = src.replace(/```[\s\S]*?```|`[^`\n]*`|\$\$[\s\S]+?\$\$|\$(?!\s)(?:[^$\n]*?)?[^\s$]\$/g, (m) => {
    if (!m.startsWith('$')) return m
    const block = m.startsWith('$$'),
      n = block ? 2 : 1
    try {
      const html = render(m.slice(n, -n), {
        throwOnError: true,
        displayMode: block,
        trust: false,
        strict: 'ignore',
        maxSize: 12,
        maxExpand: 250
      })
      return 'SPHEREMATH' + (parts.push(html) - 1) + 'END'
    } catch {
      return m
    }
  })
  return { raw, parts }
}
export function historyPush(track, id) {
  const list = (track?.list || []).slice(0, (track?.pos ?? -1) + 1)
  if (list.at(-1) !== id) list.push(id)
  if (list.length > 100) list.shift()
  return { list, pos: list.length - 1 }
}
export function ratioBox(pt, tip, ratio, w, h) {
  let dx = tip.x - pt.x,
    dy = tip.y - pt.y
  if (ratio) {
    const r = (ratio * h) / w,
      size = Math.min(Math.abs(dx), Math.abs(dy) * r)
    dx = Math.sign(dx) * size
    dy = (Math.sign(dy) * size) / r
  }
  return { x: Math.min(pt.x, pt.x + dx), y: Math.min(pt.y, pt.y + dy), width: Math.abs(dx), height: Math.abs(dy) }
}
