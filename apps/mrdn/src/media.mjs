let lastClosed, previewAudio, paperSamples
function mediaNav(m) {
  return line(
    toolBtn('@mUrl', 'Link', 'Putar URL'),
    toolBtn('@mSamples', 'Play', 'Contoh'),
    toolBtn('@mList', 'FolderOpen', 'Koleksi'),
    m && !m.remote && !m.film ? btn('@mPin', 'Plus', 'Simpan di koleksi') : '',
    lastClosed ? btn('@mUndo', 'Undo', 'Buka kembali') : ''
  )
}
function closeItem(m) {
  if (lastClosed) releaseMedia(lastClosed)
  lastClosed = m
  media = media.filter((x) => x !== m)
  currentFile = media.at(-1)
  close()
  render()
}
function vault(mode, key, m) {
  const owner = ID
  return new Promise((ok, no) => {
    const fail = () => no(Error('Koleksi tidak dapat diakses. Periksa izin dan ruang penyimpanan.'))
    const req = indexedDB.open('sphere-media-v3', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('files')
    req.onerror = fail
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction('files', mode === 'getAll' || mode === 'get' ? 'readonly' : 'readwrite'),
        s = tx.objectStore('files')
      const r =
        mode === 'getAll'
          ? s.getAll()
          : mode === 'put'
            ? s.put({ file: m.file, owner, id: key, date: Date.now() }, owner + ':' + key)
            : s[mode](owner + ':' + key)
      tx.oncomplete = () => {
        db.close()
        if (owner !== ID) return no(Error('Profil berubah.'))
        ok(
          mode === 'getAll' ? r.result.filter((y) => y.owner === owner).sort((a, b) => b.date - a.date) : r.result
        )
      }
      tx.onabort = tx.onerror = fail
    }
  })
}
function filmTools(m) {
  if (!m.film) return ''
  const f = m.film
  return line(
    h(f.subtitle),
    grow,
    btn('@mTrack', 'Headphones', 'Audio · ' + (m.sound || 'Mati')),
    btn('@mSubs', 'Type', 'Bahasa subtitel')
  )
}
function music(m, v) {
  if (previewAudio) {
    ambientAudio.stop()
    previewAudio = null
  }
  if (m?.sound && v && !v.paused) {
    ambientAudio.start(m.film.atmosphere, m.sound, 0.23 * v.volume, v.muted)
    previewAudio = m.id
  }
}
function paperModes(m) {
  return line(
    btn('@mThumb', 'BookOpen', 'Thumbnail'),
    ...Object.entries({ one: 'Tunggal', two: 'Dua halaman', flow: 'Gulir', show: 'Presentasi' }).map(([k, n]) =>
      btn('@mMode', '', n, k, (m.spread || 'one') === k ? 'xactive' : 'bare')
    ),
    btn('@mPrint', 'Printer', 'Cetak semua'),
    btn('@mMarks', 'Pencil', 'Daftar catatan')
  )
}
function spreadPages(m) {
  const n = m.doc.pageCount,
    list =
      m.spread === 'two'
        ? [m.page + 1].filter((i) => i <= n)
        : m.spread === 'flow'
          ? Array.from({ length: n - m.page }, (_, i) => m.page + i + 1)
          : []
  return list
    .map(
      (i) =>
        `<button class="pdfMore" data-a="zPage" data-v="${i}" title="Buka halaman ${i}"><canvas data-extra="${i}"></canvas>${i}</button>`
    )
    .join('')
}
async function paintPaper(m, i, c, scale = 1) {
  const d = m.doc,
    ctx = c.getContext('2d')
  if (d.pdfProxy) {
    const p = await d.pdfProxy.getPage(i),
      viewport = p.getViewport({ scale })
    c.width = viewport.width
    c.height = viewport.height
    await p.render({ canvasContext: ctx, viewport }).promise
  } else {
    const pic = new Image()
    pic.src = d.imagePages[i - 1]
    await pic.decode()
    const rate = Math.min(1, (scale * 1000) / pic.width)
    c.width = pic.width * rate
    c.height = pic.height * rate
    ctx.drawImage(pic, 0, 0, c.width, c.height)
  }
  drawMarks({ ...m, page: i }, null, c)
}
function observePaper(m, root) {
  const observer = new IntersectionObserver(
    (es) =>
      es.forEach(({ target: c, isIntersecting }) => {
        if (!isIntersecting || !c.isConnected) return
        observer.unobserve(c)
        busy(() => paintPaper(m, +c.dataset.extra, c, root.id === 'modal' ? 0.24 : 1))
      }),
    { root, rootMargin: '250px' }
  )
  for (const c of $$('canvas[data-extra]', root)) observer.observe(c)
  if (root.id === 'modal') root.addEventListener('close', () => observer.disconnect(), { once: true })
  else {
    xp.pageObserver?.disconnect()
    xp.pageObserver = observer
  }
}
async function printPaper(m) {
  const html = []
  need(m.doc.pageCount <= 100, 'Cetak hingga 100 halaman. Untuk dokumen panjang gunakan ekspor PDF.')
  hint('Menyiapkan halaman…')
  for (let i = 1; i <= m.doc.pageCount; i++) {
    const c = document.createElement('canvas')
    await paintPaper(m, i, c, 1.35)
    if (currentFile !== m || m.owner !== ID) return
    html.push(
      '<section style="break-after:page"><img style="max-width:100%;max-height:90vh" src="' +
        c.toDataURL('image/jpeg', 0.93) +
        '">' +
        m.marks
          .filter((x) => x.type === 'note' && x.pageNumber === i)
          .map((x) => '<p>' + h(x.text) + '</p>')
          .join('') +
        '</section>'
    )
  }
  localPrint(html.join(''))
}
function cropWindow(m) {
  const img = m.image
  dialog(
    'Potong gambar',
    select('Rasio saat menyeret', 'ratio', [
      ['', 'Bebas'],
      ['1', '1 × 1'],
      ['1.77777778', '16 × 9'],
      ['1.33333333', '4 × 3'],
      ['.75', '3 × 4'],
      ['.5625', '9 × 16']
    ]) +
      '<div class="cropBox"><img alt="Seret di atas gambar" src="' +
      img.dataUrl +
      '"><i></i></div>' +
      line(
        ...['x', 'y', 'width', 'height'].map((k, i) =>
          input(
            ['Kiri %', 'Atas %', 'Lebar %', 'Tinggi %'][i],
            k,
            [10, 10, 80, 80][i],
            'min=0 max=100 required step=any',
            'number'
          )
        )
      ),
    (b) => {
      delete b.ratio
      const crop = Object.fromEntries(Object.entries(b).map(([k, t]) => [k, +t / 100]))
      need(
        crop.width > 0 && crop.height > 0 && crop.x + crop.width <= 1.000001 && crop.y + crop.height <= 1.000001,
        'Area harus berada di dalam foto.'
      )
      return imageChange(m, { crop })
    },
    'Terapkan',
    true
  )
  const box = $('.cropBox'),
    r = $('.cropBox i'),
    f = $('#form').elements
  const show = () =>
    Object.assign(r.style, {
      left: f.x.value + '%',
      top: f.y.value + '%',
      width: f.width.value + '%',
      height: f.height.value + '%'
    })
  const point = (e) => {
    const a = box.getBoundingClientRect(),
      num = (x) => Math.max(0, Math.min(100, x * 100))
    return { x: num((e.clientX - a.left) / a.width), y: num((e.clientY - a.top) / a.height) }
  }
  box.onpointerdown = (e) => {
    e.preventDefault()
    const p = point(e)
    box.setPointerCapture(e.pointerId)
    box.onpointermove = (e) => {
      const shape = ratioBox(p, point(e), +f.ratio.value, img.width, img.height)
      for (const [k, v] of Object.entries(shape)) f[k].value = Math.floor(v * 1000) / 1000
      show()
    }
    box.onlostpointercapture = () => (box.onpointermove = null)
  }
  $('#form').oninput = show
  show()
}
async function mediaAction(a, v, demo = false) {
  const m = currentFile,
    video = pipVideo() || $('#stage video'),
    owner = ID
  if (a === 'Url')
    return dialog(
      'Putar media dari URL',
      input('URL langsung HTTPS atau localhost', 'url', '', 'required', 'url') +
        '<p>Alamat akan dimuat oleh pemutar peramban. Gunakan sumber tepercaya yang dapat diputar tanpa masuk. URL tidak disimpan ke koleksi.</p>',
      (b) => {
        const url = checkedMediaURL(b.url),
          u = new URL(url),
          item = {
            owner,
            id: uid(),
            urls: [],
            undo: [],
            rotation: 0,
            zoom: 0,
            cues: [],
            url,
            remote: true,
            file: { name: u.host + ' · ' + (u.pathname.split('/').pop() || 'Media'), size: 0 }
          }
        item.time = JSON.parse(stash.get(resumeKey(item)) || '{}').time || 0
        media.push(item)
        currentFile = item
        close()
        render()
      },
      'Muat'
    )
  if (a === 'Undo') {
    need(lastClosed?.owner === ID)
    currentFile = lastClosed
    media.push(lastClosed)
    lastClosed = null
    return render()
  }
  if (a === 'List') {
    const all = await vault('getAll')
    return dialog(
      'Koleksi perangkat',
      '<p>Salinan berkas yang kamu simpan di peramban ini.</p>' +
        all
          .map((y) =>
            line(
              btn('@mRestore', 'FolderOpen', y.file.name, y.id),
              grow,
              h(Photo.formatBytes(y.file.size)),
              ib('@mDelete', 'Trash2', 'Hapus salinan', y.id)
            )
          )
          .join('') +
        (all.length ? '' : 'Belum ada salinan.')
    )
  }
  if (a === 'Pin') {
    need(!m.remote && m.owner === ID)
    await vault('put', encodeURIComponent(m.file.name) + '-' + m.file.size, m)
    return hint('Salinan asli disimpan di koleksi.')
  }
  if (a === 'Restore') {
    const x = need(await vault('get', v))
    close()
    return openMedia([x.file])
  }
  if (a === 'Delete')
    return confirmOp(
      'Hapus dari koleksi?',
      'Berkas di disk tetap ada.',
      async () => {
        await vault('delete', v)
        close()
        hint('Salinan dihapus.')
      },
      'Hapus'
    )
  if (a === 'Samples')
    return menu('Contoh lokal', [
      ['@mPDF', 'FileText', 'Papers · Panduan', 'papers-guide'],
      ['@mPDF', 'FileText', 'Grid & Type', 'grid-typography'],
      ...demoFilms.map((f, i) => ['@mFilm', 'Play', f.title + ' · ' + f.duration + ' detik', String(i)])
    ])
  if (a === 'PDF') {
    close()
    await getEngine()
    const { bytes, descriptor } = await paperSamples.buildSamplePdf(v)
    if (owner === ID) return openMedia([new File([bytes], descriptor.fileName, { type: 'application/pdf' })])
  }
  if (a === 'Film') {
    const f = demoFilms[+v],
      file = new File([Uint8Array.from(atob(f.webm), (c) => c.charCodeAt(0))], f.title + '.webm', {
        type: 'video/webm'
      })
    close()
    await openMedia([file])
    if (currentFile?.file === file) {
      currentFile.film = f
      if (demo === true) Object.assign(currentFile, { loop: true, time: 0, pipTest: true })
      currentFile.cues = f.subtitleTracks[0]?.cues || []
      render()
    }
    return
  }
  if (a === 'Track' || a === 'Subs')
    return menu(a === 'Track' ? 'Musik' : 'Subtitel', [
      [a === 'Track' ? '@mSound' : '@mLanguage', 'X', 'Mati', ''],
      ...(a === 'Track' ? m.film.audioTracks : m.film.subtitleTracks).map((t) => [
        a === 'Track' ? '@mSound' : '@mLanguage',
        'Play',
        t.label,
        t.profile || t.id
      ])
    ])
  if (a === 'Sound') {
    m.sound = v
    music(m, video)
    close()
    $('[data-a="@mTrack"]').lastChild.textContent = 'Audio · ' + (v || 'Mati')
    return
  }
  if (a === 'Language') {
    m.cues = m.film.subtitleTracks.find((t) => t.id === v)?.cues || []
    close()
    return setCaptions(m, video)
  }
  if (a === 'Crop') return cropWindow(m)
  if (a === 'Marks')
    return dialog(
      'Catatan dokumen',
      m.marks
        .map((r, i) =>
          r.type === 'note'
            ? line(
                btn('zPage', 'BookOpen', 'Hal. ' + r.pageNumber, String(r.pageNumber)),
                h(r.text),
                grow,
                ib('@mNote', 'Pencil', 'Ubah catatan', String(i)),
                ib('@mRemove', 'Trash2', 'Hapus catatan', String(i))
              )
            : ''
        )
        .join('') || 'Pilih Catatan pada bilah alat, lalu klik halaman.'
    )
  if (a === 'Note')
    return dialog('Sunting catatan', area('Teks', 'text', m.marks[+v].text, 'required'), (b) => {
      m.marks[+v].text = b.text
      rememberMedia(m)
      close()
      render()
    })
  if (a === 'Remove') {
    m.marks.splice(+v, 1)
    rememberMedia(m)
    close()
    return render()
  }
  if (a === 'Thumb') {
    dialog(
      'Thumbnail',
      '<div class="thumbList">' +
        Array.from(
          { length: m.doc.pageCount },
          (_, i) =>
            `<button data-a="zPage" data-v="${i + 1}"><canvas data-extra="${i + 1}"></canvas>${i + 1}</button>`
        ).join('') +
        '</div>',
      null,
      '',
      true
    )
    return observePaper(m, $('#modal'))
  }
  if (a === 'Mode') {
    m.spread = v
    render()
    if (v === 'show' && !document.fullscreenElement) return $('#app').requestFullscreen()
    if (v !== 'show' && document.fullscreenElement) return document.exitFullscreen()
    return
  }
  if (a === 'Print') return printPaper(m)
}
document.addEventListener('keydown', (e) => {
  if (
    state.page !== 'media' ||
    !currentFile ||
    $('#modal').open ||
    e.target.closest('input,textarea,select,button')
  )
    return
  const v = $('#stage video')
  if (currentFile.doc && ['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp'].includes(e.key)) {
    e.preventDefault()
    busy(() => viewerAction('zPage', currentFile.page + (['ArrowRight', 'PageDown'].includes(e.key) ? 1 : -1)))
  }
  if (v && e.target !== v && e.key === ' ') {
    e.preventDefault()
    busy(() => (v.paused ? v.play() : v.pause()))
  }
})
