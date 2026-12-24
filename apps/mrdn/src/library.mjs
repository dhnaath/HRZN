const notesNow = () => work().notes.filter((n) => !n.deleted)
function mdHTML(n) {
  return richText(n.content, false, n.wiki)
}
function noteForm(n = {}) {
  const key = 'note-' + (n.id || 'new'),
    draft = xStorage(key),
    start = draft.title !== undefined ? draft : n
  const tools = [
    ['bold', 'Tebal'],
    ['italic', 'Miring'],
    ['heading-1', 'H1'],
    ['heading-2', 'H2'],
    ['heading-3', 'H3'],
    ['heading-4', 'H4'],
    ['heading-remove', 'Paragraf'],
    ['strikethrough', 'Coret'],
    ['horizontal-rule', 'Garis'],
    ['link', 'Tautan'],
    ['math', 'Rumus'],
    ['quote', 'Kutip'],
    ['code', 'Kode'],
    ['unordered-list', 'Daftar'],
    ['ordered-list', 'Urutan'],
    ['checkbox', 'Centang'],
    ['table', 'Tabel']
  ]
  dialog(
    n.id ? 'Sunting catatan' : 'Catatan baru',
    (start !== n ? '<small>Draf tersimpan di perangkat</small>' : '') +
      input('Judul', 'title', start.title, 'required') +
      line(input('Kategori', 'category', start.category || 'Umum'), input('Bahasa', 'lang', start.lang || 'id')) +
      noteBar(tools) +
      area('Markdown', 'content', start.content, 'id="md" maxlength="300000"'),
    async (b) => {
      const res = await commit('note', b, n.id, 'notes')
      xStorage(key, [])
      showNote(one(work().notes, res.id))
    },
    'Simpan',
    true
  )
  applyNoteStyle()
  $('#form').oninput = () => xStorage(key, Object.fromEntries(new FormData($('#form'))))
}
function applyInk(k) {
  const el = $('#md'),
    args = [el.value, el.selectionStart, el.selectionEnd]
  const o = ['link', 'math'].includes(k)
    ? Ink.insertTextAtSelection(
        ...args,
        k === 'link'
          ? '[' + (el.value.slice(args[1], args[2]) || 'teks') + '](https://)'
          : '$' + (el.value.slice(args[1], args[2]) || 'x^2') + '$'
      )
    : k === 'table'
      ? Ink.insertTextAtSelection(...args, Ink.buildMarkdownTable(3, 3))
      : k === 'enter'
        ? Ink.handleSmartEnter(...args)
        : Ink.applyMarkdownFormat(...args, k)
  if (!o) return false
  el.value = o.value
  el.focus()
  el.setSelectionRange(o.selectionStart, o.selectionEnd)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}
document.addEventListener('keydown', (e) => {
  if (!$('#md')) return
  if (e.ctrlKey || e.metaKey) {
    const k = e.key.toLowerCase()
    if (['s', 'i', 'b'].includes(k)) {
      e.preventDefault()
      if (k === 's') $('#form').requestSubmit()
      else applyInk(k === 'b' ? 'bold' : 'italic')
    }
  } else if (e.target.id === 'md' && e.key === 'Enter' && !e.shiftKey && applyInk('enter')) e.preventDefault()
})
function noteView() {
  const w = work(),
    show = xp.show || 'all'
  const list = w.notes.filter(
    (n) =>
      !!n.deleted === (show === 'trash') &&
      (show !== 'favorite' || n.favorite) &&
      (!xp.category || xp.category === n.category) &&
      [n.title, n.content]
        .join(' ')
        .toLowerCase()
        .includes(xp.nq || '')
  )
  return (
    line(
      toolBtn('jNew', 'Plus', 'Catatan baru', '', true),
      toolBtn('@nFiles', 'Upload', 'Impor'),
      toolBtn('@nAll', 'Check', 'Pilih semua'),
      ib('@nOptions', 'Settings', 'Pengaturan catatan'),
      toolBtn('jBatch', 'SquareCheck', 'Pilihan'),
      grow,
      btn('go', 'BookOpen', 'Bacaan', 'reader')
    ) +
    line(
      pills(
        'jShow',
        [
          ['all', 'Semua'],
          ['favorite', 'Favorit'],
          ['trash', 'Sampah']
        ],
        show
      ),
      xOptions(
        'category',
        [['', 'Kategori'], ...words([...new Set(w.notes.map((x) => x.category))])],
        xp.category,
        'Kategori'
      ),
      `<input class="grow" id="nq" placeholder="Cari catatan" value="${h(xp.nq)}">`,
      ib('jSearch', 'Search', 'Cari catatan')
    ) +
    '<div class="xnotes">' +
    (groupedNotes(
      list,
      (n) =>
        `<section class="xbox">${line(`<input type="checkbox" name="batch" aria-label="Pilih ${h(n.title)}" value="${h(n.id)}">`, h(n.category), grow, n.readOnly ? icon('Lock') : '', ib('jStar', 'Star', n.favorite ? 'Hapus favorit' : 'Favorit', n.id, 18, n.favorite ? 'iconbtn p3' : 'iconbtn'))}${n.deleted ? line(h(n.title), ib('xTrash', 'Undo', 'Pulihkan', n.id), ib('xClear', 'Trash2', 'Hapus permanen', n.id)) : `<button class="xinfo" data-a="jOpen" data-v="${h(n.id)}"><strong>${h(n.title)}</strong><small>${h(Ink.extractExcerpt(n.content, n.title).slice(0, 130))}</small></button>`}</section>`
    ) || empty('NotebookPen', 'Tidak ada catatan.')) +
    '</div>'
  )
}
function contents(n) {
  let outline = Ink.extractOutline(n.content)
  if (n.wiki) {
    const temp = document.createElement('template')
    temp.innerHTML = n.content
    outline = [...temp.content.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((t) => ({ text: t.textContent }))
  }
  return line(...outline.map((s, i) => btn('jHead', '', s.text, String(i), 'textbtn')))
}
function showNote(n) {
  need(n && !n.deleted, 'Catatan tidak tersedia.')
  const v = n.id,
    steps = stepsFrom(n.content)
  xp.openNote = v
  dialog(
    n.title,
    line(
      n.readOnly ? '' : toolBtn('jEdit', 'Pencil', 'Sunting', v),
      toolBtn('xLink', 'ListTodo', 'Jadikan tugas', 'note:' + v, true),
      toolBtn('jWriter', 'FileText', 'Ke dokumen', v),
      ib('jLock', 'Lock', n.readOnly ? 'Buka kunci' : 'Kunci', v),
      ib('jRead', 'BookOpen', 'Baca', v),
      ib('jExport', 'Download', 'Ekspor', v),
      ib('xTrash', 'Trash2', 'Sampah', v)
    ) +
      '<small>' +
      h(n.category) +
      ' · ' +
      Ink.countWords(n.content) +
      ' kata' +
      (n.readOnly ? ' · Hanya baca' : '') +
      '</small>' +
      contents(n) +
      '<article class="mdtext">' +
      mdHTML(n) +
      '</article>' +
      (steps.length
        ? '<h4>Progres · ' +
          steps.filter((s) => s.done).length +
          '/' +
          steps.length +
          '</h4>' +
          steps
            .map((s, i) =>
              n.readOnly
                ? '<p>' + h((s.done ? '✓ ' : '○ ') + s.title) + '</p>'
                : row('jMark', s.done ? 'SquareCheck' : 'Square', s.title, v + ':' + i)
            )
            .join('')
        : ''),
    null,
    '',
    true
  )
  applyNoteStyle()
}
const getTabs = (k) =>
  xStorage(k).filter((id) => (k === 'office' ? docBy(id) : notesNow().some((n) => n.id === id)))
function rememberTab(k, id) {
  xStorage(k, [id, ...getTabs(k).filter((x) => x !== id)].slice(0, k === 'office' ? 8 : 10))
}
async function openReader(n) {
  return goReader(n)
}
function readView() {
  const w = work(),
    all = notesNow(),
    n = one(all, state.article),
    opt = readerOptions(w.reader),
    langs = [...new Set(all.map((o) => o.lang || 'id'))]
  const top =
    line(
      toolBtn('jImport', 'Upload', 'Impor artikel'),
      toolBtn('@wWiki', 'Search', 'Wikipedia'),
      toolBtn('jRandom', 'BookOpen', 'Acak'),
      btn('jReader', 'Settings', 'Tampilan'),
      grow,
      btn('go', 'NotebookPen', 'Catatan', 'notes')
    ) +
    readerTabs() +
    readerBar(n)
  if (n)
    return (
      top +
      `<div class="xbox readbox ${opt.theme} ${opt.width}">${line(btn('jHome', 'ChevronLeft', 'Koleksi'), grow, btn('jBookmark', 'Bookmark', n.bookmark || 'Tandai', n.id), btn('jFind', 'Search', 'Temukan'))}<h2>${h(n.title)}</h2><small>${h(n.lang || 'id')} · ${Math.max(1, Math.ceil(Ink.countWords(n.content) / 200))} menit baca</small>${contents(n)}<article class="mdtext" style="font:${opt.fontSize}px/${opt.lineHeight} ${opt.font === 'serif' ? 'Georgia,serif' : 'Inter,sans-serif'}">${mdHTML(n)}</article></div>`
    )
  const results = (
    xp.collection === 'history' ? w.history.map((id) => one(all, id)).filter(Boolean) : all
  ).filter(
    (x) =>
      (!xp.collection || xp.collection === 'history' || x.bookmark === xp.collection) &&
      (!xp.lang || (x.lang || 'id') === xp.lang) &&
      (x.title + ' ' + x.content).toLowerCase().includes(xp.rq || '')
  )
  return (
    top +
    line(
      `<input id="rq" class="grow" placeholder="Cari judul atau isi" value="${h(xp.rq)}">`,
      ib('jReadSearch', 'Search', 'Cari bacaan'),
      xOptions('lang', [['', 'Semua bahasa'], ...words(langs)], xp.lang, 'Bahasa'),
      xOptions(
        'collection',
        [['', 'Semua artikel'], ['history', 'Riwayat'], ...words(allShelves())],
        xp.collection,
        'Koleksi'
      ),
      ib('jClearHistory', 'Trash2', 'Hapus riwayat')
    ) +
    '<small>Koleksi lokal · Artikel baru dapat dimuat dari Markdown, teks atau JSON MediaWiki.</small>' +
    (results
      .map((o) =>
        row(
          'jRead',
          o.bookmark ? 'Bookmark' : 'BookOpen',
          o.title,
          o.id,
          '<small>' + h(o.bookmark || o.category) + '</small>'
        )
      )
      .join('') || empty('BookOpen', 'Tidak ada artikel yang cocok.'))
  )
}
function skyLabel(c) {
  return weatherLabel(c)
}
const temp = (c) => Sky.formatTemp(c, xp.unit, true)
function worldList(xs) {
  return (
    '<div class="xnotes">' +
    xs
      .map(
        (x) =>
          `<button class="xbox xinfo" data-a="jCity" data-v="${h(x.id)}"><b>${h(x.name)} · ${temp(x.current.temperatureC)}</b><small><span data-timezone="${h(x.timezone)}">${Sky.getLocalClock(x.timezone)}</span> · ${h(x.timezone)}${x.daily.length ? ' · ' + temp(x.daily[0].tempMinC) + ' – ' + temp(x.daily[0].tempMaxC) : ''}</small></button>`
      )
      .join('') +
    '</div>'
  )
}
function weatherView() {
  const xs = work().weather,
    x = one(xs, xp.city) || xs[0],
    c = x?.current
  xp.unit = prefs().unit
  const top =
    meteoControls(x) +
    line(
      toolBtn('jWeather', 'Upload', 'Impor prakiraan JSON'),
      grow,
      xOptions(
        'unit',
        [
          ['celsius', '°C'],
          ['fahrenheit', '°F']
        ],
        xp.unit,
        'Satuan'
      )
    ) +
    worldList(xs)
  if (!x) return top + empty('CloudSun', 'Pilih salinan prakiraan lokal.')
  const raw = x.raw.current
  return (
    top +
    `<section class="xfocus">${line(icon('CloudSun', 34), '<b>' + h(x.name) + '</b>', ib('xRemove', 'Trash2', 'Hapus lokasi', 'weather:' + x.id))}<strong>${temp(c.temperatureC)}</strong><p>${raw.weather_code == null ? 'Kondisi tidak tercantum' : skyLabel(c.weatherCode)} · ${x.demo ? 'Simulasi' : x.online ? 'Open-Meteo' : 'Data impor'} · ${h(c.time)}</p>${line(...[raw.apparent_temperature != null && 'Terasa ' + temp(c.apparentTemperatureC), raw.relative_humidity_2m != null && 'Kelembapan ' + c.humidity + '%', raw.pressure_msl != null && Sky.formatPressure(c.pressureHpa, xp.unit), raw.wind_speed_10m != null && 'Angin ' + Sky.formatWind(c.windSpeedKmh, xp.unit), x.raw.hourly?.uv_index && 'UV ' + c.uvIndex].filter(Boolean).map((val) => '<span>' + h(val) + '</span>'))}</section><small>Jam kota mengikuti perangkat. Waktu pengamatan mengikuti sumber.</small>${detailsWeather(x)}`
  )
}
