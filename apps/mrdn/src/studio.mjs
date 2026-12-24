function toWPS(d) {
  const common = {
    title: d.title,
    id: d.id || uid(),
    type: d.kind,
    createdAt: new Date(d.createdAt || Date.now()).toISOString(),
    updatedAt: new Date(d.updatedAt || Date.now()).toISOString(),
    starred: work().favorites.includes(d.id)
  }
  if (d.writer)
    return {
      ...common,
      content: clean(d.writer.html),
      margin: d.writer.margin || 'normal',
      fontFamily: d.writer.font || 'sans',
      wordCount: countWordsFromHtml(d.writer.html)
    }
  if (d.sheet) {
    const { others = [], index = 0, ...first } = d.sheet,
      list = others.slice()
    list.splice(index, 0, first)
    const sheets = list.map((s, j) => ({
      id: s.id || 'sheet_' + j,
      name: s.name || 'Lembar ' + (j + 1),
      cols: s.cols,
      rows: s.rows,
      colWidths: s.colWidths,
      freezeHeader: s.freezeHeader !== false,
      cells: Object.fromEntries(
        [...new Set([...Object.keys(s.cells), ...Object.keys(s.styles)])].map((k) => [
          k,
          { value: s.cells[k] || '', style: s.styles[k] }
        ])
      )
    }))
    return { ...common, sheets, activeSheetId: sheets[index].id }
  }
  const p = d.presentation,
    themeId =
      p.themeId ||
      { navy: 'slate-navy', slate: 'charcoal', sand: 'warm-paper', orbit: 'slate-navy' }[p.theme] ||
      'classic-light'
  const slides = p.slides.map((s) => {
    const elements = [...(s.elements || [])],
      theme = deckColors[s.themeId] || deckColors[themeId]
    if (!s.free) {
      const title = {
        kind: 'text',
        x: 7,
        y: 11,
        w: 85,
        h: 24,
        text: s.title,
        fontSize: 47,
        fontWeight: 'bold',
        color: theme.text
      }
      const body = {
        ...title,
        y: 40,
        h: 54,
        fontSize: 29,
        fontWeight: 'normal',
        text: [s.subtitle, s.bullets, s.columnLeft, s.columnRight, s.metricValue, s.metricLabel]
          .filter(Boolean)
          .join('\n')
      }
      elements.unshift(title, body)
    }
    return {
      id: s.id,
      title: s.title,
      notes: s.notes,
      themeId: s.themeId || themeId,
      bgOverride: s.bgOverride,
      elements: elements.map((x) => ({ ...x, id: x.id || uid(), x: +x.x, y: +x.y, w: +x.w, h: +x.h }))
    }
  })
  return { ...common, slides, themeId, activeSlideId: p.activeSlideId || slides[0].id }
}
function paperCSS(o) {
  return (
    'font-size:' +
    Math.min(42, Math.max(10, +o.size || 16)) +
    'px;font-family:' +
    ({ serif: 'Georgia', mono: 'monospace' }[o.font] || 'Inter') +
    ';padding:' +
    ({ wide: 92, narrow: 26 }[o.margin] || 56) +
    'px'
  )
}
function applyRange(s, b) {
  const keys = expandRange(b.range.toUpperCase())
  need(
    keys.length &&
      keys.every((k) => {
        const { row, col } = parseCellKey(k)
        return row < s.rows && col < s.cols
      }),
    'Rentang di luar lembar atau lebih dari 2.500 sel.'
  )
  s.engine = b.engine
  s.freezeHeader = !!b.header
  s.colWidths ??= {}
  for (const k of keys) {
    const t = (s.styles[k] ??= {})
    if (b.format) t.format = b.format
    if (b.colorOn) t.color = cssColor(b.color)
    if (b.fill) t.bg = cssColor(b.fillColor)
    if (b.align) t.align = b.align
    if (b.bold) t.bold = !t.bold
    if (b.width) s.colWidths[parseCellKey(k).col] = Math.min(500, Math.max(50, +b.width))
    if (b.replace) {
      if (b.value) s.cells[k] = b.value
      else delete s.cells[k]
    }
  }
  return keys
}
function showRange(s) {
  dialog(
    'Rentang dan pengaturan lembar',
    input('Rentang', 'range', cell + ':' + cell, 'required') +
      line(
        input('Lebar kolom (px)', 'width', '', 'min=50 max=500', 'number'),
        select(
          'Mesin rumus',
          'engine',
          [
            ['classic', 'Klasik · APP03'],
            ['web', 'Web · APP07']
          ],
          s.engine
        )
      ) +
      tick('header', 'Bekukan baris pertama dan kecualikan saat mengurutkan', s.freezeHeader !== false) +
      line(
        select('Perataan', 'align', [['', 'Tetap'], ...words(['left', 'center', 'right'])]),
        select('Format', 'format', [
          ['', 'Tetap'],
          ...words(['general', 'integer', 'currency', 'percent', 'decimal'])
        ]),
        tick('bold', 'Balik tebal')
      ) +
      line(
        tick('fill', 'Terapkan latar'),
        input('Latar', 'fillColor', '#eae4ff', '', 'color'),
        tick('colorOn', 'Terapkan tinta'),
        input('Teks', 'color', '#32238b', '', 'color')
      ) +
      tick('replace', 'Ganti nilai seluruh rentang') +
      input('Nilai atau rumus', 'value'),
    (b) => {
      xp.undo = { id: editDoc.id, sheet: structuredClone(s), generation: generation + 1 }
      const keys = applyRange(s, b)
      close()
      changed()
      render()
      keys.forEach((k) => $('[data-cell="' + k + '"]')?.classList.add('selectedcell'))
    },
    'Terapkan',
    true
  )
}
function manageLayers(sl) {
  const els = (sl.elements ??= [])
  dialog(
    'Lapisan dan tema',
    line(toolBtn('jLayer', 'Plus', 'Tambah objek'), tick('free', 'Hanya objek bebas', sl.free)) +
      select(
        'Tema slide',
        'palette',
        [['', 'Ikuti tema dokumen'], ...Object.values(deckColors).map((t) => [t.id, t.name])],
        sl.themeId
      ) +
      line(
        tick('bgOn', 'Latar khusus', sl.bgOverride),
        input('Warna', 'bg', cssColor(sl.bgOverride, '#ffffff'), '', 'color')
      ) +
      els
        .map((x, i) =>
          line(
            btn('@oObject', 'Pencil', i + 1 + ' · ' + String(x.text || x.kind).slice(0, 32), String(i)),
            grow,
            ...[
              ['up', 'ChevronUp', 'Ke depan'],
              ['down', 'ChevronDown', 'Ke belakang'],
              ['copy', 'Copy', 'Duplikat'],
              ['remove', 'Trash2', 'Hapus']
            ].map(([k, ic, n]) => ib('@oReorder', ic, n, k + ':' + i))
          )
        )
        .reverse()
        .join(''),
    (b) => {
      sl.free = !!b.free
      sl.themeId = b.palette
      sl.bgOverride = b.bgOn ? b.bg : ''
      finishStudio()
    }
  )
}
function finishStudio() {
  close()
  changed()
  render()
}
function objectForm(o) {
  dialog(
    'Sunting objek',
    (o.kind === 'text'
      ? area('Isi', 'text', o.text) +
        line(
          input('Ukuran', 'fontSize', o.fontSize || 28, 'min=6 max=180', 'number'),
          select('Berat', 'fontWeight', words(['normal', 'medium', 'semibold', 'bold']), o.fontWeight),
          select('Rata', 'textAlign', words(['left', 'center', 'right']), o.textAlign),
          tick('italic', 'Miring', o.fontStyle === 'italic')
        )
      : o.kind === 'shape'
        ? select('Bentuk', 'shape', words(['rect', 'rounded', 'circle', 'line']), o.shape)
        : input('Teks alternatif', 'alt', o.alt)) +
      line(
        ...['x', 'y', 'w', 'h'].map((k, i) =>
          input(
            ['Kiri %', 'Atas %', 'Lebar %', 'Tinggi %'][i],
            k,
            o[k],
            'min=0 max=100 required step=any',
            'number'
          )
        )
      ) +
      line(
        input('Opasitas', 'opacity', o.opacity ?? 1, 'min=0 max=1 step=.01', 'number'),
        input('Warna', 'ink', cssColor(o.kind === 'shape' ? o.bg : o.color), '', 'color')
      ) +
      select('Letak', 'align', [
        ['', 'Posisi di atas'],
        ['center', 'Tengah'],
        ['left', 'Kiri'],
        ['right', 'Kanan'],
        ['top', 'Atas'],
        ['bottom', 'Bawah']
      ]),
    (b) => {
      for (const k of ['x', 'y', 'w', 'h', 'opacity', 'fontSize']) if (k in b) o[k] = +b[k]
      for (const k of ['text', 'shape', 'fontWeight', 'textAlign', 'alt']) if (k in b) o[k] = b[k]
      o.fontStyle = b.italic ? 'italic' : 'normal'
      o[o.kind === 'shape' ? 'bg' : 'color'] = b.ink
      if (b.align === 'center') {
        o.x = (100 - o.w) / 2
        o.y = (100 - o.h) / 2
      }
      if (b.align === 'left' || b.align === 'right') o.x = b.align === 'left' ? 0 : 100 - o.w
      if (b.align === 'top' || b.align === 'bottom') o.y = b.align === 'top' ? 0 : 100 - o.h
      finishStudio()
    },
    'Terapkan',
    true
  )
}
async function studioAction(a, v) {
  if (a === 'Template') return createDoc(officeImport(OFFICE_TEMPLATES[+v].create()))
  if (a === 'Out') {
    if (state.page === 'editor') await flushDoc()
    close()
    const d = docBy(v)
    return downloadBlob(JSON.stringify(toWPS(d)), safeFileName(d.title) + '.wps.json', 'application/json')
  }
  if (a === 'Range') return showRange(editDoc.sheet)
  const sl = editDoc.presentation.slides[slideNum],
    els = (sl.elements ??= [])
  if (a === 'Layers') return manageLayers(sl)
  if (a === 'Object') return objectForm(els[+v])
  if (a === 'Reorder') {
    const [what, j] = splitKey(v),
      i = +j
    if (what === 'copy') els.splice(i + 1, 0, { ...els[i], id: uid() })
    if (what === 'remove') els.splice(i, 1)
    if (what === 'up' && i < els.length - 1) els.splice(i + 1, 0, els.splice(i, 1)[0])
    if (what === 'down' && i > 0) els.splice(i - 1, 0, els.splice(i, 1)[0])
    changed()
    render()
    manageLayers(sl)
  }
}
document.addEventListener('pointerdown', (ev) => {
  const l = ev.target.closest?.('#previewSlide [data-layer]')
  if (!l || ev.button !== 0) return
  ev.preventDefault()
  const o = editDoc.presentation.slides[slideNum].elements[+l.dataset.layer],
    box = l.parentElement.getBoundingClientRect(),
    x = +o.x,
    y = +o.y
  l.setPointerCapture(ev.pointerId)
  l.onpointermove = (e) => {
    o.x = Math.max(0, Math.min(100 - o.w, x + ((e.clientX - ev.clientX) * 100) / box.width))
    o.y = Math.max(0, Math.min(100 - o.h, y + ((e.clientY - ev.clientY) * 100) / box.height))
    l.style.left = o.x + '%'
    l.style.top = o.y + '%'
  }
  l.onlostpointercapture = () => {
    l.onpointermove = null
    if (o.x !== x || o.y !== y) changed()
    else objectForm(o)
  }
})
