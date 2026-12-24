function clean(source) {
  const template = document.createElement('template')
  template.innerHTML = source
  const allow =
    'P BR B STRONG I EM U STRIKE DEL H1 H2 H3 H4 H5 H6 SUB SUP KBD S MARK DETAILS SUMMARY BLOCKQUOTE UL LI OL PRE CODE HR A TABLE TBODY THEAD TR TD TH DIV SPAN FONT'.split(
      ' '
    )
  function copy(el) {
    if (el.nodeType === 3) return document.createTextNode(el.data)
    if (el.tagName === 'IMG' && inlineImage(el.getAttribute('src'))) {
      const img = document.createElement('img')
      img.alt = el.alt
      img.src = el.getAttribute('src')
      img.style.maxWidth = '100%'
      return img
    }
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'FORM'].includes(el.tagName)) return document.createTextNode('')
    if (!el.tagName || !allow.includes(el.tagName)) return document.createTextNode(el.textContent || '')
    const node = document.createElement(el.tagName.toLowerCase())
    for (const k of [
      'fontFamily',
      'fontSize',
      'lineHeight',
      'color',
      'backgroundColor',
      'fontWeight',
      'fontStyle',
      'textDecoration',
      'textAlign'
    ]) {
      const val = el.style?.[k]
      if (val && /^[\w (),.#%-]+$/.test(val)) node.style[k] = val
    }
    if (el.tagName === 'FONT' && /^[1-7]$/.test(el.size)) node.size = el.size
    if (el.tagName === 'FONT' && /^#[0-9a-f]{6}$/i.test(el.color)) node.color = el.color
    if (el.tagName === 'A' && /^https?:\/\//i.test(el.getAttribute('href') || '')) {
      node.href = el.getAttribute('href')
      node.target = '_blank'
      node.rel = 'noreferrer'
    }
    node.append(...[...el.childNodes].map(copy))
    return node
  }
  const box = document.createElement('div')
  box.append(...[...template.content.childNodes].map(copy))
  return box.innerHTML
}
function download(d, format = '') {
  if (d.writer) {
    const doc = { ...d, writer: { html: clean(d.writer.html) } }
    if (format === 'txt') exportWriterAsText(doc)
    else exportWriterAsHtml(doc, format === 'doc')
  } else if (d.sheet) downloadBlob(sheetToCsv(d.sheet), safeFileName(d.title) + '.csv', 'text/csv;charset=utf-8')
  else {
    const data = `<!doctype html><html lang="id"><meta charset="utf-8"><title>${h(d.title)}</title><style>${Array.from(
      document.querySelectorAll('style')
    )
      .map((t) => t.textContent)
      .join(
        '\n'
      )}body{overflow:auto!important;display:block;background:#e3e5ee} .show{max-width:1100px;margin:2em auto;break-after:page}</style>${d.presentation.slides.map((s) => '<section class="show">' + pageSlide(s, d.presentation.theme) + '</section>').join('')}</html>`
    downloadBlob(data, safeFileName(d.title) + '.html', 'text/html')
  }
}
function printSheet(sheet) {
  const coords = Object.keys(sheet.cells).map(parseCellKey).filter(Boolean)
  const cols = coords.reduce((m, x) => Math.max(m, x.col + 1), 1),
    rows = coords.reduce((m, x) => Math.max(m, x.row + 1), 1)
  return (
    '<table>' +
    Array.from(
      { length: Math.min(rows, sheet.rows) },
      (_, r) =>
        '<tr>' +
        Array.from({ length: Math.min(cols, sheet.cols) }, (_, c) => {
          const k = cellKey(c, r)
          return '<td>' + h(cellShown(sheet, k)) + '</td>'
        }).join('') +
        '</tr>'
    ).join('') +
    '</table>'
  )
}
function writer() {
  const cmds = [
    ['undo', 'Undo', 'Batalkan'],
    ['redo', 'Redo', 'Ulangi'],
    ['bold', 'Bold', 'Tebal'],
    ['italic', 'Italic', 'Miring'],
    ['underline', 'Underline', 'Garis bawah'],
    ['strikeThrough', 'Strikethrough', 'Coret'],
    ['removeFormat', 'Eraser', 'Hapus format'],
    ['justifyLeft', 'AlignLeft', 'Rata kiri'],
    ['justifyCenter', 'AlignCenter', 'Rata tengah'],
    ['justifyRight', 'AlignRight', 'Rata kanan'],
    ['justifyFull', 'AlignJustify', 'Rata kiri kanan'],
    ['insertUnorderedList', 'List', 'Daftar'],
    ['insertOrderedList', 'ListOrdered', 'Daftar angka'],
    ['link', 'Link', 'Tautan'],
    ['table', 'Table', 'Sisipkan tabel'],
    ['insertHorizontalRule', 'Minus', 'Garis pemisah'],
    ['today', 'Calendar', 'Tanggal'],
    ['zoomOut', 'ZoomOut', 'Perkecil'],
    ['zoomIn', 'ZoomIn', 'Perbesar']
  ]
  return `<div class="toolbar">${select('', 'block', [
    ['p', 'Paragraf'],
    ['h1', 'Judul 1'],
    ['h2', 'Judul 2'],
    ['h3', 'Judul 3']
  ])}${select('', 'sizeText', words(['1', '2', '3', '4', '5', '6', '7']), '3')}${cmds.map(([a, i, t]) => ib('exec', i, t, a, 16)).join('')}<input aria-label="Warna teks" type="color" name="foreColor"><input aria-label="Stabilo" type="color" name="hiliteColor" value="#fff2a1"></div><div class="canvas scroll"><div class="paper" id="writer" style="${paperCSS(editDoc.writer)}" contenteditable="true" role="textbox" aria-label="Isi dokumen" data-hint="Mulai menulis…">${clean(editDoc.writer.html)}</div></div><div class="stats"></div>`
}
function sheetView() {
  const s = editDoc.sheet
  const keys = Array.from({ length: s.cols }, (_, i) => colIndexToLabel(i))
  return `<div class="toolbar">${[
    ['bold', 'Bold'],
    ['italic', 'Italic'],
    ['left', 'AlignLeft'],
    ['center', 'AlignCenter'],
    ['right', 'AlignRight']
  ]
    .map(([a, i]) => ib('style', i, i, a))
    .join('')}${select(
    '',
    'num',
    [
      ['general', 'Umum'],
      ['currency', 'USD'],
      ['percent', 'Persen'],
      ['decimal', 'Desimal'],
      ['integer', 'Bulat']
    ],
    s.styles[cell]?.format
  )}<input type="color" name="bg" aria-label="Warna sel" value="#dedbff">${btn('extend', 'Plus', 'Baris', 'rows')}${btn('extend', 'Plus', 'Kolom', 'cols')}</div>
 <div class="formula"><b>${cell}</b>ƒx<input aria-label="Rumus" id="formula" value="${h(s.cells[cell])}" placeholder="Misalnya =SUM(A1:A5)"></div>
 <div class="canvas scroll" id="grid"><table class="${s.freezeHeader !== false ? 'freeze' : ''}"><thead><tr><th></th>${keys.map((k) => '<th>' + k + '</th>').join('')}</tr></thead><tbody>${Array.from(
   { length: s.rows },
   (_, r) =>
     `<tr><th>${r + 1}</th>${keys
       .map((col) => {
         const k = col + (r + 1)
         return `<td><input aria-label="${k}" data-cell="${k}" autocomplete="off"></td>`
       })
       .join('')}</tr>`
 ).join('')}</tbody></table></div>`
}
function syncGrid() {
  const s = editDoc.sheet
  $$('[data-cell]').forEach((el) => {
    const k = el.dataset.cell,
      style = s.styles[k] || {}
    if (el !== document.activeElement) el.value = cellShown(s, k)
    el.style.fontWeight = style.bold ? 'bold' : 'normal'
    el.style.fontStyle = style.italic ? 'italic' : 'normal'
    el.style.textAlign = style.align || 'left'
    el.style.backgroundColor = style.bg || ''
    el.style.color = style.color || (style.bg ? '#202335' : '')
    if (s.colWidths?.[parseCellKey(k).col])
      el.style.width = Math.max(50, Math.min(500, +s.colWidths[parseCellKey(k).col])) + 'px'
    el.classList.toggle('selectedcell', k === cell)
  })
  $('.formula b').textContent = cell
  $('[name=num]').value = s.styles[cell]?.format || 'general'
}
function deckView() {
  const p = editDoc.presentation,
    s = p.slides[slideNum]
  const fields = {
    title: ['subtitle'],
    bullets: ['bullets'],
    columns: ['columnLeft', 'columnRight'],
    metric: ['metricValue', 'metricLabel']
  }
  const names = {
    subtitle: 'Subjudul',
    bullets: 'Butir per baris',
    columnLeft: 'Kolom kiri',
    columnRight: 'Kolom kanan',
    metricValue: 'Angka',
    metricLabel: 'Keterangan',
    notes: 'Catatan pembicara'
  }
  return `<div class="toolbar">${btn('slide', 'Plus', 'Slide', 'add', 'outline')}${ib('slide', 'Copy', 'Duplikat', 'copy')}${ib('slide', 'Trash2', 'Hapus slide', 'remove')}${ib('slide', 'ChevronLeft', 'Geser ke kiri', 'left')}${ib('slide', 'ChevronRight', 'Geser ke kanan', 'right')}${select(
    '',
    'layout',
    [
      ['title', 'Judul'],
      ['bullets', 'Daftar'],
      ['columns', 'Dua kolom'],
      ['metric', 'Angka utama']
    ],
    s.layout
  )}${select(
    '',
    'themeDeck',
    [
      ['light', 'Terang'],
      ['slate', 'Batu'],
      ['navy', 'Biru'],
      ['sand', 'Pasir'],
      ['orbit', 'Orbit']
    ],
    p.theme
  )}${btn('@oLayers', 'Layers', 'Lapisan')}${btn('present', 'Play', 'Tayangkan', '', 'outline')}</div><div class="deck scroll"><div class="stage"><div id="previewSlide">${pageSlide(s, p.theme)}</div><div class="strip">${p.slides.map((item, i) => btn('snum', '', String(i + 1), i, 'outline ' + (i === slideNum ? 'focus' : ''))).join('')}</div></div><div class="props">${input('Judul slide', 'title', s.title, 'maxlength="160"')}${[...fields[s.layout], 'notes'].map((k) => area(names[k], k, s[k])).join('')}</div></div>`
}
function editor() {
  const d = editDoc
  return `<div class="editor"><div class="edhead">${ib('back', 'ChevronLeft', 'Kembali')}${fileIcon(d.kind)}<input id="edname" aria-label="Judul dokumen" maxlength="140" value="${h(d.title)}"><small id="saved">${dirty ? 'Belum tersimpan' : 'Tersimpan'}</small>${d.writer ? ib('jPaper', 'Type', 'Tampilan kertas') : d.presentation ? ib('jLayer', 'Layers', 'Lapisan slide') : ''}${ib('manual', 'Save', 'Simpan')}${ib('export', 'Download', 'Ekspor', d.id)}${ib('docMenu', 'Ellipsis', 'Pilihan dokumen', d.id)}${btn('sendDoc', 'Share2', 'Bagikan', d.id, 'primary')}</div>${officeTabs()}${d.writer ? writer() : d.sheet ? sheetTabs() + sheetView() : deckView()}</div>`
}
function stats() {
  if ($('#writer')) {
    const s = $('#writer').innerText.trim()
    $('.stats').textContent = (s ? s.split(/\s+/).length : 0) + ' kata · ' + s.length + ' karakter'
  }
}
function initEditor() {
  if (editDoc.sheet) syncGrid()
  else stats()
}
let saving = Promise.resolve(),
  generation = 0
function changed() {
  dirty = true
  generation++
  if ($('#saved')) $('#saved').textContent = 'Menyimpan…'
  clearTimeout(editTimer)
  editTimer = setTimeout(() => busy(flushDoc), 550)
}
async function flushDoc() {
  clearTimeout(editTimer)
  const save = async () => {
    if (!dirty || !editDoc) return
    if (!editDoc.title.trim()) {
      editDoc.title = docBy(editDoc.id)?.title || 'Tanpa judul'
      if ($('#edname')) $('#edname').value = editDoc.title
    }
    const doc = editDoc,
      n = generation
    const out = await act({ op: 'doc', id: doc.id, data: structuredClone(doc), version: doc.version }, false)
    doc.version = out.version
    if (n === generation) {
      dirty = false
      if ($('#saved')) $('#saved').textContent = 'Tersimpan'
    }
  }
  saving = saving.catch(() => {}).then(save)
  try {
    await saving
  } catch (e) {
    if ($('#saved')) $('#saved').textContent = 'Gagal menyimpan'
    if (e.message.startsWith('Dokumen berubah') && editDoc) {
      const local = structuredClone(editDoc)
      dialog(
        'Suntingan bertabrakan',
        '<p>Versi baru telah disimpan oleh pengguna lain. Simpan suntingan ini sebagai dokumen pribadi untuk membandingkannya.</p>' +
          btn('reloadDoc', 'RefreshCw', 'Abaikan suntingan lokal', local.id, 'outline'),
        async () => {
          const r = await act(
            { op: 'doc', data: { ...local, title: (local.title || 'Dokumen') + ' (salinan)' } },
            false
          )
          dirty = false
          await navigate({ page: 'editor', doc: r.doc })
        },
        'Simpan salinan'
      )
    }
    throw e
  }
}
function applyStyle(update) {
  const s = editDoc.sheet
  s.styles[cell] = { ...s.styles[cell], ...update }
  syncGrid()
  changed()
}
function formatText(cmd, value) {
  const wr = $('#writer')
  wr.focus()
  if (cmd === 'today') {
    cmd = 'insertText'
    value = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })
  }
  if (cmd === 'zoomIn' || cmd === 'zoomOut') {
    wr.style.zoom = Math.max(0.75, Math.min(1.35, (Number(wr.style.zoom) || 1) + (cmd === 'zoomIn' ? 0.1 : -0.1)))
    return
  }
  if (cmd === 'table') {
    cmd = 'insertHTML'
    value =
      '<table><tr><td>Kolom A</td><td>Kolom B</td></tr><tr><td><br></td><td><br></td></tr></table><p><br></p>'
  }
  if (cmd === 'link') {
    const sel = getSelection()
    if (!sel.rangeCount) return
    const range = sel.getRangeAt(0).cloneRange()
    return dialog('Sisipkan tautan', input('URL', 'url', 'https://', 'required', 'url'), (d) => {
      check(/^https?:\/\//.test(d.url), 'Gunakan URL HTTP atau HTTPS.')
      close()
      wr.focus()
      sel.removeAllRanges()
      sel.addRange(range)
      formatText(
        range.collapsed ? 'insertHTML' : 'createLink',
        range.collapsed ? '<a href="' + h(d.url) + '">' + h(d.url) + '</a>' : d.url
      )
    })
  }
  document.execCommand(cmd, false, value)
  editDoc.writer.html = clean(wr.innerHTML)
  stats()
  changed()
}
async function createDoc(data) {
  const r = await act({ op: 'doc', data }, false)
  await navigate({ page: 'editor', doc: r.doc })
}
async function officeAction(a, v, el) {
  let d = docBy(v)
  switch (a) {
    case 'newDoc':
      return menu(
        'Buat dokumen',
        Object.keys(kindMap).map((k) => ['createDoc', fileIcon(k), kindMap[k][1], k])
      )
    case 'createDoc':
      return dialog(
        kindMap[v][1] + ' baru',
        input('Judul', 'title', '', 'required maxlength="140"'),
        (data) => createDoc(newDoc(v, required(data.title, 140))),
        'Buat'
      )
    case 'reloadDoc':
      dirty = false
      await refresh()
      return navigate({ page: 'editor', doc: v }, false)
    case 'editDoc':
      return navigate({ page: 'editor', doc: v })
    case 'docMenu': {
      if (dirty) await flushDoc()
      d = docBy(v)
      return menu(d.title, [
        ['xLink', 'ListTodo', 'Jadikan tugas', 'doc:' + v],
        ['jJSON', 'Download', 'JSON MRDN', v],
        ['@oOut', 'Download', 'JSON WPS Web', v],
        ['duplicate', 'Copy', 'Duplikat pribadi', v],
        ['sendDoc', 'Share2', 'Bagikan ke kanal', v],
        ['export', 'Download', 'Ekspor', v],
        ['print', 'Printer', 'Cetak atau simpan PDF', v],
        ...(d.owner === ID
          ? d.to.map((k) => ['revoke', 'Unlink', 'Cabut akses ' + where(channel(k)), d.id + ':' + k])
          : []),
        d.owner === ID && ['deleteDoc', 'Trash2', 'Hapus dokumen', v]
      ])
    }
    case 'duplicate':
      return createDoc({ ...d, title: d.title + ' (salinan)' })
    case 'deleteDoc':
    case 'revoke': {
      const [id, c] = v.split(':')
      return confirmOp(
        c ? 'Cabut akses kanal?' : 'Hapus dokumen?',
        c
          ? 'Semua tautan dokumen di kanal ini akan dinonaktifkan.'
          : 'Dokumen akan hilang dari semua kanal dan tidak dapat dipulihkan.',
        async () => {
          await act({ op: c ? 'unshare' : 'deleteDoc', id, c }, false)
          if (!c) await navigate({ page: 'docs' })
          else {
            close()
            render()
          }
        },
        c ? 'Cabut akses' : 'Hapus'
      )
    }
    case 'share':
      return dialog(
        'Bagikan ke ' + where(active()),
        '<p>Semua anggota kanal dapat membaca dan menyunting dokumen. Pemilik dapat mencabut akses melalui menu dokumen.</p>' +
          view.docs
            .filter((k) => k.owner === ID || k.to.includes(state.c))
            .map((k) => row('attachDoc', fileIcon(k.kind), k.title, k.id))
            .join('') +
          btn('newDoc', 'Plus', 'Buat dokumen', '', 'outline')
      )
    case 'attachDoc':
      return postMessage($('#compose')?.value || '', v)
    case 'sendDoc': {
      await flushDoc()
      d = docBy(v)
      return dialog(
        'Bagikan dokumen',
        `<p>${h(d.title)} akan dapat dibaca dan disunting anggota kanal. Hanya pemilik yang dapat mencabut akses.</p>` +
          select(
            'Tujuan',
            'c',
            view.channels.filter((c) => d.owner === ID || d.to.includes(c.id)).map((c) => [c.id, where(c)]),
            state.c
          ) +
          input('Pesan opsional', 'body'),
        (data) => postMessage(data.body, v, data.c),
        'Bagikan'
      )
    }
    case 'manual':
      await flushDoc()
      hint('Dokumen tersimpan.')
      return
    case 'exec':
      return formatText(v)
    case 'style':
      return applyStyle(['bold', 'italic'].includes(v) ? { [v]: !editDoc.sheet.styles[cell]?.[v] } : { align: v })
    case 'extend': {
      const s = editDoc.sheet
      check(s[v] < (v === 'rows' ? 1000 : 100), 'Batas ukuran tabel tercapai.')
      s[v]++
      changed()
      render()
      return
    }
    case 'snum':
      slideNum = +v
      editDoc.presentation.activeSlideId = editDoc.presentation.slides[slideNum].id
      changed()
      render()
      return
    case 'slide': {
      const slides = editDoc.presentation.slides
      if (v === 'add' || v === 'copy') {
        check(slides.length < 200, 'Maksimal 200 slide.')
        slides.splice(
          slideNum + 1,
          0,
          v === 'add' ? slide('Judul slide', '', 'bullets') : { ...slides[slideNum], id: uid() }
        )
        slideNum++
      }
      if (v === 'remove') {
        check(slides.length > 1, 'Sisakan satu slide.')
        return confirmOp(
          'Hapus slide?',
          'Slide ini akan dikeluarkan dari presentasi.',
          () => {
            slides.splice(slideNum, 1)
            slideNum = Math.min(slides.length - 1, slideNum)
            close()
            changed()
            render()
          },
          'Hapus'
        )
      }
      if (v === 'left' || v === 'right') {
        const i = slideNum + (v === 'left' ? -1 : 1)
        if (slides[i]) {
          ;[slides[i], slides[slideNum]] = [slides[slideNum], slides[i]]
          slideNum = i
        }
      }
      changed()
      render()
      return
    }
    case 'present':
    case 'showSlide': {
      const p = editDoc.presentation,
        i = a === 'present' ? slideNum : Number(v)
      dialog(
        editDoc.title,
        pageSlide(p.slides[i], p.theme) +
          `<div class="strip">${i ? ib('showSlide', 'ChevronLeft', 'Sebelumnya', i - 1) : ''}${i + 1} / ${p.slides.length}${i < p.slides.length - 1 ? ib('showSlide', 'ChevronRight', 'Selanjutnya', i + 1) : ''}</div>`,
        null,
        '',
        true
      )
      return
    }
    case 'print': {
      await flushDoc()
      close()
      d = docBy(v)
      const box = $('#printout')
      box.innerHTML = d.writer
        ? '<div style="' + paperCSS(d.writer) + '">' + clean(d.writer.html) + '</div>'
        : d.sheet
          ? printSheet(d.sheet)
          : d.presentation.slides.map((s) => pageSlide(s, d.presentation.theme)).join('')
      window.print()
      return
    }
    case 'downloadDoc':
    case 'export': {
      await flushDoc()
      close()
      d = docBy(v)
      if (d.writer && a === 'export')
        return menu('Ekspor dokumen', [
          ['exportFormat', 'FileCode', 'HTML', v + ':html'],
          ['exportFormat', 'FileText', 'DOC berbasis HTML', v + ':doc'],
          ['exportFormat', 'File', 'Teks biasa', v + ':txt']
        ])
      download(d)
      return
    }
    case 'exportFormat': {
      const [k, f] = v.split(':')
      download(docBy(k), f)
      close()
      return
    }
    case 'docker':
      return dockerDialog()
    case 'downloadCompose':
      downloadBlob($('#config').textContent, v === 'cli' ? 'perintah.txt' : 'compose.yaml', 'text/plain')
      return
    case 'copyConfig':
      await navigator.clipboard.writeText($('#config').textContent)
      el.textContent = 'Disalin'
      return
  }
}
function dockerDialog() {
  dialog(
    'Konfigurasi Docker WPS',
    `<p>Hanya pembuat konfigurasi lokal. Tidak ada kontainer yang dijalankan.</p><div class="formgrid">${[
      ['Nama', 'container', 'wps-office'],
      ['Zona waktu', 'tz', 'Asia/Jakarta'],
      ['PUID', 'puid', '1000'],
      ['PGID', 'pgid', '1000'],
      ['Port HTTP', 'http', '3000'],
      ['Port HTTPS', 'https', '3001'],
      ['Folder', 'path', './config'],
      ['Memori bersama', 'shm', '1gb']
    ]
      .map((ar) => input(...ar, 'required'))
      .join('')}${select(
      'Restart',
      'restart',
      ['unless-stopped', 'always', 'no', 'on-failure'].map((k) => [k, k])
    )}${select('Format', 'format', [
      ['compose', 'Compose'],
      ['cli', 'CLI']
    ])}</div>${input('Profil seccomp lokal (.json) · kosong untuk bawaan', 'seccomp', '')}${tick('compat', 'Kompatibilitas antarmuka WPS lama · nonaktifkan seccomp hanya dalam contoh konfigurasi. Isolasi kontainer akan berkurang bila dipakai.')}${tick('auth', 'Variabel akun melalui lingkungan')}`,
    (data) => {
      const code = docker(data)
      dialog(
        'Konfigurasi lokal',
        '<pre id="config">' +
          h(code) +
          '</pre><div class="line">' +
          btn('docker', 'Pencil', 'Ubah', '', 'outline') +
          btn('copyConfig', 'Copy', 'Salin', '', 'outline') +
          btn('downloadCompose', 'Download', 'Unduh', data.format, 'primary') +
          '</div>'
      )
    },
    'Buat konfigurasi'
  )
}
