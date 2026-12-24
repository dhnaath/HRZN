function officeTabs() {
  return (
    '<div class="officeTabs">' +
    getTabs('office')
      .map((id) =>
        line(
          btn(
            'editDoc',
            '',
            docBy(id).title,
            id,
            id === state.doc && state.page === 'editor' ? 'xactive' : 'bare'
          ),
          ib('jCloseTab', 'X', 'Tutup dokumen', 'office:' + id, 14)
        )
      )
      .join('') +
    '</div>'
  )
}
function officeImport(b) {
  const kind = b.type || b.kind
  need(Object.hasOwn(kindMap, kind), 'Jenis dokumen tidak dikenali.')
  const d = newDoc(kind, titleOf(b.title))
  if (d.writer)
    d.writer = {
      html: clean(b.content ?? b.writer.html),
      font: b.fontFamily || b.writer?.font,
      margin: b.margin || b.writer?.margin
    }
  if (d.sheet) {
    if (b.sheet) d.sheet = b.sheet
    else {
      const list = b.sheets.map((x) => {
        const r = {
          id: x.id,
          colWidths: x.colWidths,
          freezeHeader: !!x.freezeHeader,
          engine: 'web',
          name: x.name,
          rows: x.rows,
          cols: x.cols,
          cells: {},
          styles: {}
        }
        for (const [k, c] of Object.entries(x.cells)) {
          r.cells[k] = String(c.value)
          if (c.style) r.styles[k] = c.style
        }
        return r
      })
      const index = Math.max(
        0,
        b.sheets.findIndex((x) => x.id === b.activeSheetId)
      )
      d.sheet = { ...list.splice(index, 1)[0], index, others: list }
    }
  }
  if (d.presentation)
    d.presentation = b.presentation || {
      theme: 'light',
      activeSlideId: b.activeSlideId,
      themeId: b.themeId,
      slides: b.slides.map((s) => ({
        ...slide(str(s.title)),
        id: s.id || uid(),
        free: true,
        themeId: s.themeId || b.themeId,
        bgOverride: s.bgOverride,
        elements: s.elements || [],
        notes: str(s.notes, 15000)
      }))
    }
  return d
}
function sheetTabs() {
  const s = editDoc.sheet,
    list = (s.others || []).slice(),
    i = s.index || 0
  list.splice(i, 0, s)
  return (
    '<div class="officeTabs">' +
    list
      .map((o, j) => btn('jSheet', '', o.name || 'Lembar ' + (j + 1), String(j), j === i ? 'xactive' : 'bare'))
      .join('') +
    ib('jSheet', 'Plus', 'Tambah lembar', 'add') +
    ib('jRename', 'Pencil', 'Ganti nama lembar') +
    (list.length > 1 ? ib('jSheet', 'Trash2', 'Hapus lembar', 'delete') : '') +
    btn('jGrid', 'Calculator', 'Olah data') +
    btn('@oRange', 'Sheet', 'Rentang') +
    '</div>'
  )
}
function jCreate(kind) {
  const d = newDoc(
    kind,
    { writer: 'Notulen rapat', spreadsheet: 'Anggaran acara', presentation: 'Rencana proyek' }[kind]
  )
  if (d.writer) d.writer.html = '<h1>Notulen rapat</h1><h2>Keputusan</h2><p>…</p><h2>Tindak lanjut</h2><p>…</p>'
  if (d.sheet)
    d.sheet.cells = {
      A1: 'Kegiatan',
      B1: 'Unit',
      C1: 'Biaya',
      D1: 'Subtotal',
      A2: 'Bahan',
      B2: '2',
      C2: '35000',
      D2: '=B2*C2'
    }
  if (d.presentation) d.presentation.slides.push(slide('Tahapan', '', 'bullets', 'Riset\nUji coba\nEvaluasi'))
  return createDoc(d)
}
function jFind(q, step = 1) {
  let art = $('article.mdtext')
  if (!art || !q) return
  if (xp.find !== q) {
    xp.find = q
    xp.hit = -1
    if (state.page === 'reader') {
      render()
      art = $('article.mdtext')
    }
  }
  const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT),
    ranges = []
  let node
  while ((node = walker.nextNode())) {
    let i = 0
    while ((i = node.data.toLowerCase().indexOf(q.toLowerCase(), i)) >= 0) {
      const r = document.createRange()
      r.setStart(node, i)
      r.setEnd(node, i + q.length)
      ranges.push(r)
      i += q.length
    }
  }
  if (!ranges.length) return hint('Teks tidak ditemukan.')
  xp.hit = (xp.hit + step + ranges.length) % ranges.length
  const r = ranges[xp.hit]
  r.startContainer.parentElement.scrollIntoView({ block: 'center' })
  const s = getSelection()
  s.removeAllRanges()
  s.addRange(r)
  hint('Ditemukan · ' + ranges.length)
}
async function journalAction(a, v) {
  const w = work(),
    n = one(w.notes, v),
    [k, key] = splitKey(v),
    d = editDoc,
    s = d?.sheet
  const edit = () => {
    changed()
    close()
    render()
  }
  switch (a) {
    case 'jShow':
      xp.show = v
      return render()
    case 'jSearch':
      xp.nq = $('#nq').value.toLowerCase()
      return render()
    case 'jOpen':
      return showNote(n)
    case 'jNew':
      return noteForm()
    case 'jEdit':
      return noteForm(n)
    case 'jInk':
      return applyInk(v)
    case 'jLock':
      await wact('lock', {}, v)
      return showNote(one(work().notes, v))
    case 'jMark':
      await wact('mark', { index: +key }, k)
      return showNote(one(work().notes, k))
    case 'jStar':
      return commit('batch', { ids: [v], favorite: !n.favorite })
    case 'jBatch': {
      const ids = $$('input[name=batch]:checked').map((x) => x.value)
      need(ids.length, 'Pilih satu atau beberapa catatan.')
      return dialog(
        'Kelola ' + ids.length + ' catatan',
        input('Kategori baru (opsional)', 'category') +
          select('Tindakan', 'act', [
            ['', 'Pertahankan'],
            ['yes', 'Favoritkan'],
            ['no', 'Lepas favorit'],
            ['trash', 'Masukkan ke sampah']
          ]) +
          toolBtn('jOut', 'Download', 'Unduh pilihan JSON', 'json'),
        (b) =>
          commit('batch', {
            ids,
            category: b.category,
            ...(['yes', 'no'].includes(b.act) ? { favorite: b.act === 'yes' } : {}),
            trash: b.act === 'trash'
          })
      )
    }
    case 'jWriter': {
      const doc = newDoc('writer', n.title)
      doc.writer.html = mdHTML(n)
      return createDoc(doc)
    }
    case 'jExport':
      return menu('Ekspor catatan', [
        ...['md', 'html', 'txt'].map((s) => ['jOut', 'Download', s.toUpperCase(), s + ':' + v]),
        ['jPrint', 'Printer', 'Cetak', v]
      ])
    case 'jOut': {
      if (v === 'json') {
        const ids = $$('input[name=batch]:checked').map((x) => x.value)
        return downloadBlob(
          JSON.stringify(w.notes.filter((x) => ids.includes(x.id))),
          'Catatan.json',
          'application/json'
        )
      }
      const o = one(w.notes, key)
      return exportNote(o, k)
    }
    case 'jPrint':
      return localPrint('<h1>' + h(n.title) + '</h1>' + mdHTML(n))
    case 'jImport':
      return receiveFiles('.md,.txt,.json', async (f) => {
        need(f.size < 2000000)
        const txt = await f.text(),
          b = /\.json$/i.test(f.name) ? JSON.parse(txt) : null
        if (b && !b.parse) return commit('merge', b)
        const data = b ? prepareWiki(b) : { title: f.name.replace(/\.[^.]+$/, ''), content: txt }
        const r = await wact('note', data, '', false)
        return openReader(one(work().notes, r.id))
      })
    case 'jHome':
      return navigate({ page: 'reader', article: '' })
    case 'jRead':
      return openReader(n)
    case 'jRandom': {
      const all = notesNow()
      need(all.length, 'Belum ada artikel.')
      return openReader(all[Math.floor(Math.random() * all.length)])
    }
    case 'jReadSearch':
      xp.rq = $('#rq').value.toLowerCase()
      return render()
    case 'jClearHistory':
      return confirmOp('Bersihkan riwayat?', 'Artikel dan penanda tetap ada.', () => commit('history'))
    case 'jBookmark':
      return dialog(
        'Penanda',
        input('Nama daftar · kosongkan untuk melepas', 'name', n.bookmark || 'Baca nanti', 'list=shelves') +
          '<datalist id=shelves>' +
          allShelves()
            .map((s) => '<option>' + h(s) + '</option>')
            .join('') +
          '</datalist>',
        (b) => commit('bookmark', b, v)
      )
    case 'jReader': {
      const o = readerOptions(w.reader)
      return dialog(
        'Tampilan baca',
        select(
          'Tema',
          'theme',
          [
            ['light', 'Terang'],
            ['sepia', 'Sepia'],
            ['night', 'Malam']
          ],
          o.theme
        ) +
          select(
            'Huruf',
            'font',
            [
              ['serif', 'Serif'],
              ['sans', 'Sans serif']
            ],
            o.font
          ) +
          select(
            'Lebar',
            'width',
            [
              ['normal', 'Normal'],
              ['wide', 'Lebar']
            ],
            o.width
          ) +
          input('Ukuran', 'fontSize', o.fontSize, 'min="14" max="24"', 'number') +
          input('Jarak', 'lineHeight', o.lineHeight, 'min=1.4 max=2 step=0.01', 'number') +
          selectLanguage(o.lang) +
          tick('images', 'Muat gambar Wikimedia pada sesi ini', o.images && xp.allowImages) +
          tick('info', 'Tampilkan infobox', o.info) +
          tick('keep', 'Simpan riwayat', o.keep),
        (b) => {
          xp.allowImages = !!b.images
          return commit('reader', { ...b, images: !!b.images, info: !!b.info, keep: !!b.keep })
        }
      )
    }
    case 'jFind':
      return dialog(
        'Temukan teks',
        input('Teks', 'term', xp.find, 'required'),
        (b) => {
          const q = titleOf(b.term)
          close()
          jFind(q)
        },
        'Berikutnya'
      )
    case 'jHead':
      for (const l of $$('[data-a=jHead]')) l.classList.toggle('xactive', l.dataset.v === v)
      return $$(
        'article.mdtext h1,article.mdtext h2,article.mdtext h3,article.mdtext h4,article.mdtext h5,article.mdtext h6',
        $('#modal[open]') || document
      )[+v]?.scrollIntoView({ block: 'center' })
    case 'jCloseTab':
      xStorage(
        k,
        getTabs(k).filter((id) => id !== key)
      )
      if (k === 'office' && state.page === 'editor' && state.doc === key) return goWork('docs')
      if (k === 'reader' && xp.tracks) delete xp.tracks[key]
      if (k === 'reader' && state.readerTab === key) return navigate({ page: 'reader', article: '' })
      return render()
    case 'jCity':
      xp.city = v
      return render()
    case 'jWeather':
      return receiveFiles('.json', async (f) => {
        need(f.size < 900000)
        const raw = JSON.parse(await f.text()),
          o = recalcWeather(raw, raw.name)
        dialog(
          'Impor prakiraan',
          input('Kota', 'name', o.name, 'required') +
            '<small>Data dengan nama kota impor yang sama akan diperbarui.</small>',
          (b) => {
            xp.city = 'sky-' + b.name
            return commit('weather', { raw, name: b.name })
          }
        )
      })
    case 'jFavorite':
      return commit('favorite', {}, v)
    case 'jFavOnly':
      xp.fav = !xp.fav
      return render()
    case 'jFile':
      return receiveFiles('.json', async (f) => {
        need(f.size < 4000000)
        return createDoc(officeImport(JSON.parse(await f.text())))
      })
    case 'jJSON':
      close()
      return downloadBlob(JSON.stringify(docBy(v)), safeFileName(docBy(v).title) + '.json', 'application/json')
    case 'jTemplates':
      return menu('Templat', [
        ...OFFICE_TEMPLATES.map((o, i) => [
          '@oTemplate',
          { writer: 'FileText', spreadsheet: 'Sheet', presentation: 'Presentation' }[o.type],
          o.title,
          String(i)
        ]),
        ['jCreate', 'FileText', 'Notulen rapat', 'writer'],
        ['jCreate', 'Sheet', 'Anggaran acara', 'spreadsheet'],
        ['jCreate', 'Presentation', 'Rencana proyek', 'presentation']
      ])
    case 'jCreate':
      return jCreate(v)
    case 'jPaper':
      return dialog(
        'Tampilan kertas',
        select('Margin', 'margin', words(['normal', 'wide', 'narrow']), d.writer.margin) +
          select('Huruf', 'font', words(['sans', 'serif', 'mono']), d.writer.font) +
          input('Ukuran teks (px)', 'size', d.writer.size || 16, 'min=10 max=42', 'number'),
        (b) => {
          Object.assign(d.writer, b)
          edit()
        }
      )
    case 'jSheet': {
      const run = () => {
        d.sheet = switchSheet(s, isNaN(+v) ? v : +v)
        cell = 'A1'
        edit()
      }
      return v === 'delete' ? confirmOp('Hapus lembar aktif?', 'Lembar lain akan tetap tersedia.', run) : run()
    }
    case 'jRename':
      return dialog('Ganti nama lembar', input('Nama', 'name', s.name, 'required'), (b) => {
        s.name = titleOf(b.name)
        edit()
      })
    case 'jGrid':
      return menu(
        'Olah data · ' + cell,
        [
          ['sum', 'Jumlah otomatis'],
          ['sort', 'Urutkan A–Z'],
          ['desc', 'Urutkan Z–A'],
          ['addRow', 'Sisipkan baris'],
          ['addCol', 'Sisipkan kolom'],
          ['delRow', 'Hapus baris'],
          ['delCol', 'Hapus kolom'],
          ['stat', 'Statistik rentang'],
          ['undo', 'Urungkan transformasi']
        ].map(([k, t]) => ['jTransform', 'Calculator', t, k])
      )
    case 'jTransform': {
      if (v === 'stat')
        return dialog('Statistik', input('Rentang', 'range', 'A1:B5', 'required'), (b) => {
          const keys = expandRange(b.range)
          need(keys.length, 'Pilih rentang hingga 2.500 sel.')
          const r = Calc.computeRangeStats(keys, calcCells(s.cells))
          dialog(
            'Statistik',
            `<p>Isi ${r.count} · Jumlah ${r.sum} · Rata-rata ${r.avg} · Min ${r.min} · Maks ${r.max}</p>`
          )
        })
      if (v === 'undo') {
        need(xp.undo?.id === d.id && xp.undo.generation === generation, 'Belum ada transformasi terakhir.')
        d.sheet = xp.undo.sheet
        xp.undo = null
      } else {
        xp.undo = { id: d.id, sheet: structuredClone(s), generation: generation + 1 }
        changeGrid(s, cell, v)
      }
      cell = 'A1'
      return edit()
    }
    case 'jLayer': {
      const o = d.presentation.slides[slideNum]
      dialog(
        'Lapisan slide',
        select('Objek', 'kind', [
          ['text', 'Teks'],
          ['shape', 'Bentuk'],
          ['image', 'Gambar']
        ]) +
          input('Isi teks', 'text') +
          '<label>Gambar PNG, JPEG atau WebP<input type="file" name="image" accept="image/png,image/jpeg,image/webp"></label>' +
          line(
            ...['x', 'y', 'w', 'h'].map((k, i) =>
              input(
                ['Kiri %', 'Atas %', 'Lebar %', 'Tinggi %'][i],
                k,
                [5, 70, 35, 16][i],
                'min=0 max=100',
                'number'
              )
            )
          ) +
          input('Warna', 'color', '#7052e6', '', 'color') +
          ((o.elements || []).length ? toolBtn('jUndoLayer', 'Undo', 'Buang lapisan teratas') : ''),
        async (b) => {
          const x = { ...b, id: uid(), bg: b.color }
          delete x.image
          if (b.kind === 'image') {
            need(b.image?.size && b.image.size < 1200000 && /^image\/(png|webp|jpeg)$/.test(b.image.type))
            x.src = await new Promise((y, n) => {
              const r = new FileReader()
              r.onload = () => y(r.result)
              r.onerror = n
              r.readAsDataURL(b.image)
            })
          }
          if (b.kind === 'text') titleOf(b.text)
          ;(o.elements ??= []).push(x)
          edit()
        },
        'Tambah'
      )
      return
    }
    case 'jUndoLayer':
      d.presentation.slides[slideNum].elements.pop()
      return edit()
  }
}
function localPrint(html) {
  close()
  $('#printout').innerHTML = html
  window.print()
  $('#printout').innerHTML = ''
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && ['nq', 'rq'].includes(e.target.id))
    busy(() => journalAction(e.target.id === 'nq' ? 'jSearch' : 'jReadSearch', ''))
})
