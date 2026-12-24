let media = [],
  currentFile,
  engine
const resumeKey = (m) =>
  'media:' +
  m.owner +
  ':' +
  (m.remote ? 'url:' + new URL(m.url).origin + new URL(m.url).pathname : m.file.name + ':' + m.file.size)
function rememberMedia(m) {
  const data = JSON.stringify({ page: m.page, marks: m.marks, time: m.time })
  stash.set(resumeKey(m), data)
  if (stash.get(resumeKey(m)) !== data && !m.warned) {
    m.warned = true
    hint('Kuota tidak cukup. Ekspor hasil sebelum menutup.')
  }
}
async function getEngine() {
  if (!engine) {
    const moduleUrl = (n) =>
      URL.createObjectURL(
        new Blob([Uint8Array.from(atob(localModules[n]), (c) => c.charCodeAt(0))], { type: 'text/javascript' })
      )
    const [{ PdfKit, Zip }, lib] = await Promise.all([
      import(moduleUrl('local-pdf')),
      import(moduleUrl('pdf.min'))
    ])
    paperSamples = demoPapers(PdfKit)
    engine = Papers(lib, moduleUrl('pdf.worker.min'), Zip, PdfKit)
  }
  return engine
}
function releaseMedia(m) {
  if (m.doc) engine.disposeDocument(m.doc)
  for (const u of [m.url, ...m.urls]) if (u) URL.revokeObjectURL(u)
}
function clearMedia() {
  if (lastClosed) releaseMedia(lastClosed)
  lastClosed = null
  xp.pageObserver?.disconnect()
  media.forEach(releaseMedia)
  currentFile = null
  media = []
}
async function openMedia(files) {
  const owner = ID
  hint('Membuka berkas lokal…')
  let last,
    errors = []
  for (const file of files) {
    try {
      need(owner === ID)
      const m = { file, id: uid(), owner, urls: [], undo: [], rotation: 0, zoom: 0, cues: [] }
      const r = JSON.parse(stash.get(resumeKey(m)) || '{}')
      m.time = r.time || 0
      m.marks = r.marks || []
      if (/\.(pdf|cbz)$/i.test(file.name)) {
        need(file.size < 80000000, 'Berkas terlalu besar.')
        const p = await getEngine()
        m.doc = /\.cbz$/i.test(file.name)
          ? await p.loadCbzFromFile(file)
          : await p.loadPdfFromBytes(new Uint8Array(await file.arrayBuffer()), file.name)
        m.page = Math.max(1, Math.min(r.page || 1, m.doc.pageCount))
      } else {
        const image = /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name)
        need(
          image || /\.(mp4|m4v|webm|mov|ogv|ogg|mp3|m4a|wav|mkv|flac)$/i.test(file.name),
          'Format lokal tidak didukung.'
        )
        m.url = URL.createObjectURL(file)
        if (image) {
          const pic = new Image()
          pic.src = m.url
          await pic.decode()
          m.original = m.image = {
            dataUrl: m.url,
            width: pic.naturalWidth,
            height: pic.naturalHeight,
            blob: file
          }
          if (/\.jpe?g$/i.test(file.name))
            m.exif = await Photo.parseExifFromBuffer(await file.slice(0, 1048576).arrayBuffer()).catch(() => null)
        }
      }
      if (owner !== ID) {
        releaseMedia(m)
        return
      }
      media.push(m)
      last = m
    } catch (e) {
      errors.push(file.name + ' · ' + e.message)
    }
  }
  if (last) {
    currentFile = last
    await navigate({ page: 'media' })
  }
  hint(errors.join(' · ') || 'Berkas dibuka di perangkat.')
}
function gallery() {
  const m = currentFile?.owner === ID ? currentFile : null
  const open = toolBtn('zOpen', 'FolderOpen', 'Buka berkas', '', true)
  if (!m)
    return (
      mediaNav() +
      `<div class="xdrop">${icon('Image', 50)}<h2>Buka berkas di perangkat</h2><p>Seret PDF, CBZ, foto, video atau audio ke sini. Kamu juga bisa menempel gambar.</p>${open}<small>Berkas tetap di perangkat. Gunakan Simpan di koleksi untuk membuka kembali setelah muat ulang.</small></div>`
    )
  const d = m.doc,
    img = m.image
  const top =
    mediaNav(m) +
    line(
      open,
      ...media
        .filter((x) => x.owner === ID)
        .map((x) =>
          btn(
            'zSelect',
            x.doc ? 'FileText' : x.image ? 'Image' : 'Video',
            x.file.name,
            x.id,
            x === m ? 'xactive' : 'bare'
          )
        )
    ) +
    line(
      '<b class="ellipsis">' + h(m.file.name) + '</b>',
      grow,
      ib('zDetails', 'Info', 'Properti'),
      ib('zFull', 'Maximize', 'Layar penuh'),
      ib('zClose', 'X', 'Tutup berkas ini')
    )
  const sizes = line(
    ib('zZoom', 'ZoomOut', 'Perkecil', '-1'),
    btn('zZoom', '', m.zoom ? Math.round(m.zoom * 100) + '%' : 'Pas', '0'),
    ib('zZoom', 'ZoomIn', 'Perbesar', '1'),
    btn('zZoom', '', 'Asli', 'full'),
    ib('zRotate', 'RotateCw', 'Putar 90°'),
    ib('zUndo', 'Undo', 'Urungkan'),
    ib('zSave', 'Download', d ? 'Ekspor PDF' : 'Unduh gambar'),
    ib('zPrint', 'Printer', 'Cetak')
  )
  const nav = d
    ? line(
        ib('zPage', 'ChevronLeft', 'Sebelumnya', String(m.page - 1)),
        btn('zPages', '', m.page + ' / ' + d.pageCount),
        ib('zPage', 'ChevronRight', 'Berikutnya', String(m.page + 1)),
        d.pdfProxy ? btn('zSearch', 'Search', 'Cari PDF') : '',
        btn('zInvert', 'Sun', 'Inversi'),
        ...['Sorot', 'Pena', 'Tambah catatan'].map((s, i) =>
          btn(
            'zTool',
            ['Highlighter', 'PenLine', 'Pencil'][i],
            s,
            ['highlight', 'ink', 'note'][i],
            m.tool === ['highlight', 'ink', 'note'][i] ? 'xactive' : 'bare'
          )
        )
      )
    : img
      ? line(
          ib('zFlip', 'FlipHorizontal', 'Balik mendatar', 'flipX'),
          ib('zFlip', 'FlipVertical', 'Balik tegak', 'flipY'),
          btn('@mCrop', 'Crop', 'Potong'),
          btn('zReset', 'RefreshCw', 'Reset'),
          btn('zCopy', 'Copy', 'Salin'),
          img.width + ' × ' + img.height
        )
      : line(
          btn('zSeek', '', '−10 dtk', '-10'),
          btn('zSeek', '', '+10 dtk', '10'),
          btn('zLoop', 'Repeat', m.loop ? 'Ulang aktif' : 'Ulang'),
          btn('zSpeed', 'Timer', (m.speed || 1) + '×'),
          btn('zCaption', 'Type', 'Subtitel'),
          m.cues.length ? ib('zClear', 'X', 'Lepas subtitel') : '',
          ib('zRotate', 'RotateCw', 'Putar 90°'),
          btn('zPip', 'PictureInPicture', 'Picture-in-Picture'),
          supportsDocPip() ? btn('zWindow', 'LayoutGrid', tr('PiP jendela', 'Window PiP')) : '',
          ib('zFrame', 'Camera', 'Tangkap bingkai')
        )
  return (
    top +
    (d ? paperModes(m) : filmTools(m)) +
    nav +
    (d || img
      ? sizes
      : '<p class="pipMonitor" id="pipStatus" role="status">' +
        h(
          m.pipTest
            ? tr(
                'Pilih Picture-in-Picture untuk memutar contoh lokal berulang. Tekan lagi untuk kembali.',
                'Choose Picture-in-Picture to play the local sample on repeat. Press again to return.'
              )
            : ''
        ) +
        '</p>') +
    `<div class="xstage ${h(m.spread)}"><div id="stage">${d ? '<canvas id="pagepdf"></canvas><canvas id="marks"></canvas>' : img ? '<img alt="Pratinjau" src="' + img.dataUrl + '">' : '<video controls playsinline preload="metadata"></video><div id="captions"></div>'}</div>${d ? spreadPages(m) : ''}</div>` +
    (d
      ? m.marks
          .filter((x) => x.type === 'note' && x.pageNumber === m.page)
          .map((x) => '<p>' + h(x.text) + '</p>')
          .join('')
      : '') +
    (m.found ? line(btn('zResults', 'Search', m.found.length + ' hasil')) : '')
  )
}
function mediaSizing(m) {
  const el = $('#stage')
  if (!el) return
  const c = $('#pagepdf') || $('#stage img')
  if (c) {
    const width = m.image?.width || c.width / 1.6
    el.style.width =
      (m.zoom
        ? width * m.zoom
        : Math.min(width, ($('.xstage').clientWidth - 32) * (m.spread === 'two' ? 0.48 : 1))) + 'px'
  }
  el.style.transform = 'rotate(' + m.rotation + 'deg)'
  el.style.filter = m.invert ? 'invert(1)' : ''
}
function setCaptions(m, video) {
  const label = $('#captions')
  if (!label) return
  label.textContent = Movie.findActiveCue(m.cues, video.currentTime)?.text || ''
}
async function mountMedia() {
  const m = currentFile,
    d = m?.doc,
    canvas = $('#pagepdf'),
    video = $('#stage video')
  if (!m || m.owner !== ID) return
  if (video) {
    monitorPip(video)
    if (m.pipTest) video.muted = true
    video.onloadedmetadata = () => {
      video.currentTime = m.time > 3 && m.time < video.duration - 4 ? m.time : 0
      video.playbackRate = m.speed || 1
      video.loop = !!m.loop
    }
    video.ontimeupdate = () => {
      if (video.isConnected) {
        m.time = video.currentTime
        rememberMedia(m)
        setCaptions(m, video)
      }
    }
    video.onerror = () =>
      hint(
        m.remote
          ? 'Gagal memuat video. Periksa URL langsung, izin lintas asal dan codec.'
          : 'Format atau codec ini tidak dapat diputar.'
      )
    if (m.remote) video.crossOrigin = 'anonymous'
    if (m.film) {
      video.onplaying = video.onvolumechange = () => {
        if (video.isConnected) music(m, video)
      }
      video.onpause = () => {
        if (previewAudio === m.id) music()
      }
    }
    video.src = m.url
  }
  if (d && canvas) {
    observePaper(m, $('.xstage'))
    const ctx = canvas.getContext('2d')
    if (d.pdfProxy) {
      const page = await d.pdfProxy.getPage(m.page),
        viewport = page.getViewport({ scale: 1.6 })
      canvas.width = viewport.width
      canvas.height = viewport.height
      await page.render({ canvasContext: ctx, viewport }).promise
    } else {
      const i = new Image()
      i.src = d.imagePages[m.page - 1]
      await i.decode()
      canvas.width = i.naturalWidth
      canvas.height = i.naturalHeight
      ctx.drawImage(i, 0, 0)
    }
    if (!canvas.isConnected) return
    const ov = $('#marks')
    ov.width = canvas.width
    ov.height = canvas.height
    ov.style.touchAction = m.tool ? 'none' : 'auto'
    drawMarks(m)
    let mark
    const pos = (e) => {
      const r = ov.getBoundingClientRect()
      return {
        x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
        y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      }
    }
    ov.onpointerdown = (e) => {
      if (!m.tool) return
      if (m.rotation % 360) return hint('Kembalikan rotasi sebelum menandai.')
      ov.setPointerCapture(e.pointerId)
      const p = pos(e)
      mark = {
        type: m.tool,
        pageNumber: m.page,
        ...p,
        color: m.tool === 'ink' ? '#6d45ef' : '#ffc100',
        w: 0.09,
        h: 0.025,
        points: [p],
        strokeWidth: 0.004
      }
    }
    ov.onpointermove = (e) => {
      if (!mark) return
      const p = pos(e)
      mark.points.push(p)
      if (mark.type === 'highlight') {
        mark.w = Math.abs(p.x - mark.points[0].x)
        mark.h = Math.max(0.014, Math.abs(p.y - mark.points[0].y))
        mark.x = Math.min(mark.points[0].x, p.x)
        mark.y = Math.min(mark.points[0].y, p.y)
      }
      drawMarks(m, mark)
    }
    ov.onpointerup = () => {
      if (!mark) return
      const x = mark
      mark = null
      const add = (text) => {
        x.text = text
        m.marks.push(x)
        rememberMedia(m)
        drawMarks(m)
      }
      if (x.type === 'note')
        dialog('Catatan halaman', area('Teks', 'text', '', 'required'), (b) => {
          add(b.text)
          close()
          render()
        })
      else add('')
    }
    ov.onpointercancel = () => {
      mark = null
      drawMarks(m)
    }
  }
  mediaSizing(m)
}
function drawMarks(m, temp, extra) {
  const c = extra || $('#marks'),
    ctx = c.getContext('2d'),
    w = c.width,
    b = c.height
  if (!extra) ctx.clearRect(0, 0, w, b)
  for (const r of [
    ...m.marks,
    temp,
    ...(m.hit?.rects || []).map((x) => ({ ...x, pageNumber: m.hit.pageNumber, color: '#68d9fd' }))
  ]) {
    if (!r || r.pageNumber !== m.page) continue
    ctx.fillStyle = ctx.strokeStyle = r.color
    if (r.type === 'ink') {
      ctx.beginPath()
      ctx.lineWidth = r.strokeWidth * w
      for (const p of r.points) ctx.lineTo(p.x * w, p.y * b)
      ctx.stroke()
    } else if (r.type === 'note') {
      ctx.fillRect(r.x * w - 9, r.y * b - 9, 18, 18)
    } else {
      ctx.globalAlpha = 0.38
      ctx.fillRect(r.x * w, r.y * b, r.w * w, r.h * b)
      ctx.globalAlpha = 1
    }
  }
}
async function imageChange(m, patch) {
  need(m.image.width * m.image.height <= 40000000, 'Gambar terlalu besar untuk diedit.')
  const o = await Photo.renderEditedImage({
    src: m.image.dataUrl,
    rotation: 0,
    preferredMime: 'image/png',
    ...patch
  })
  m.undo.push(m.image)
  m.urls.push(o.dataUrl)
  m.image = o
  close()
  render()
}
async function viewerAction(a, v) {
  const m = currentFile,
    d = m?.doc,
    video = pipVideo() || $('#stage video')
  if (a === 'zOpen')
    return receiveFiles('.pdf,.cbz,.png,.jpg,.jpeg,.gif,.webp,.avif,.bmp,video/*,audio/*', openMedia, true)
  if (a === 'zAttach') {
    const f = need(msg(v)?.file)
    need(/^data:[^,]*;base64,/.test(f.data))
    return openMedia([new File([Uint8Array.from(atob(f.data.split(',')[1]), (x) => x.charCodeAt(0))], f.name)])
  }
  need(m?.owner === ID)
  switch (a) {
    case 'zSelect':
      currentFile = need(one(media, v))
      return render()
    case 'zClose':
      return confirmOp(
        'Tutup berkas?',
        'Penutupan terakhir bisa diurungkan selama sesi ini. Berkas asli tetap ada.',
        () => {
          closeItem(m)
        }
      )
    case 'zDetails':
      return dialog(
        m.file.name,
        Object.entries({
          Ukuran: Photo.formatBytes(m.file.size),
          ...(d?.properties || {}),
          ...(m.image
            ? {
                Dimensi: m.image.width + ' × ' + m.image.height,
                Rasio: Photo.formatAspectRatio(m.image.width, m.image.height),
                ...m.exif
              }
            : {})
        })
          .map(([k, t]) => line(h(k), grow, h(t)))
          .join('')
      )
    case 'zFull':
      return document.fullscreenElement ? document.exitFullscreen() : $('#app').requestFullscreen()
    case 'zZoom':
      m.zoom = v === 'full' ? 1 : +v ? Math.min(4, Math.max(0.25, (m.zoom || 1) + Number(v) * 0.25)) : 0
      return render()
    case 'zRotate':
      if (m.image) return imageChange(m, { rotation: 90 })
      m.rotation = (m.rotation + 90) % 360
      return mediaSizing(m)
    case 'zInvert':
      m.invert = !m.invert
      return mediaSizing(m)
    case 'zFlip':
      return imageChange(m, { [v]: true })
    case 'zCrop':
      return dialog(
        'Potong gambar',
        line(
          ...['x', 'y', 'width', 'height'].map((k, i) =>
            input(
              ['Kiri %', 'Atas %', 'Lebar %', 'Tinggi %'][i],
              k,
              [10, 10, 80, 80][i],
              'min=0 max=100 required',
              'number'
            )
          )
        ),
        (b) => {
          const crop = Object.fromEntries(Object.entries(b).map(([k, t]) => [k, +t / 100]))
          need(crop.width > 0 && crop.height > 0 && crop.x + crop.width <= 1 && crop.y + crop.height <= 1)
          return imageChange(m, { crop })
        }
      )
    case 'zCopy':
      need(
        (await Photo.copyImageToClipboard(m.image.dataUrl)) === 'image',
        'Akses papan klip tidak tersedia. Unduh gambar sebagai PNG.'
      )
      return hint('Disalin.')
    case 'zReset':
      m.undo.push(m.image)
      m.image = m.original
      return render()
    case 'zUndo':
      if (m.image) m.image = m.undo.pop() || m.original
      else {
        m.marks.pop()
        rememberMedia(m)
      }
      return render()
    case 'zSave':
      if (d)
        return downloadBlob(
          await engine.exportAnnotatedPdf(d, m.marks),
          m.file.name.replace(/\.\w+$/, '') + '-anotasi.pdf',
          'application/pdf'
        )
      return downloadBlob(m.image.blob, m.image === m.original ? m.file.name : 'Suntingan.png')
    case 'zTool':
      m.tool = m.tool === v ? '' : v
      return render()
    case 'zPage':
      m.page = Math.max(1, Math.min(d.pageCount, Number(v)))
      rememberMedia(m)
      close()
      return render()
    case 'zPages': {
      const tree = (xs) =>
        xs.map((x) => row('zPage', 'BookOpen', x.title, String(x.pageNumber || 1)) + tree(x.children)).join('')
      return dialog(
        'Ke halaman',
        input('Halaman', 'page', m.page, 'min=1 required max=' + d.pageCount, 'number') + tree(d.outline),
        (b) => viewerAction('zPage', b.page)
      )
    }
    case 'zSearch':
      return dialog(
        'Cari PDF',
        input('Teks', 'term', '', 'required') + tick('exact', 'Peka huruf besar'),
        async (b) => {
          m.found = await engine.searchPdfDocument(d.pdfProxy, titleOf(b.term), !!b.exact)
          return viewerAction('zResults')
        },
        'Cari'
      )
    case 'zResults':
      return dialog(
        m.found.length + ' hasil',
        m.found
          .slice(0, 250)
          .map((o, i) => row('zHit', 'Search', o.pageNumber + ' · ' + o.excerpt, String(i)))
          .join('') || 'Tidak ditemukan.'
      )
    case 'zHit':
      m.hit = m.found[+v]
      return viewerAction('zPage', m.hit.pageNumber)
    case 'zPrint': {
      const c = $('#pagepdf')
      if (!c) return localPrint('<img style="max-width:100%" src="' + m.image.dataUrl + '">')
      const tmp = document.createElement('canvas')
      tmp.width = c.width
      tmp.height = c.height
      const ctx = tmp.getContext('2d')
      ctx.drawImage(c, 0, 0)
      ctx.drawImage($('#marks'), 0, 0)
      return localPrint('<img style="max-width:100%" src="' + tmp.toDataURL() + '">')
    }
    case 'zSeek':
      video.currentTime = Math.max(0, video.currentTime + Number(v))
      return
    case 'zLoop':
      m.loop = video.loop = !video.loop
      $('[data-a=zLoop]').lastChild.textContent = m.loop ? 'Ulang aktif' : 'Ulang'
      hint(m.loop ? 'Pengulangan aktif' : 'Pengulangan mati')
      return
    case 'zSpeed':
      m.speed = video.playbackRate = video.playbackRate >= 2 ? 0.5 : video.playbackRate + 0.25
      $('[data-a=zSpeed]').lastChild.textContent = m.speed + '×'
      $('[data-a=zSpeed]').setAttribute('aria-label', m.speed + '×')
      return hint(m.speed + '×')
    case 'zCaption':
      return receiveFiles('.srt,.vtt', async (file) => {
        need(file.size < 2000000)
        m.cues = Movie.parseSubtitleFile(await file.text())
        if (m.cues.length && !$('[data-a=zClear]'))
          $('[data-a=zCaption]').insertAdjacentHTML('afterend', ib('zClear', 'X', 'Lepas subtitel'))
        setCaptions(m, video)
        hint(m.cues.length + ' baris subtitel')
      })
    case 'zClear':
      m.cues = []
      $('[data-a=zClear]')?.remove()
      return setCaptions(m, video)
    case 'zPip':
    case 'zWindow':
      return togglePip(video, a === 'zWindow', m.pipTest)
    case 'zFrame': {
      need(video.videoWidth, 'Tunggu video siap.')
      const el = document.createElement('canvas')
      el.width = video.videoWidth
      el.height = video.videoHeight
      el.getContext('2d').drawImage(video, 0, 0)
      return el.toBlob((b) => downloadBlob(b, 'Bingkai.png'))
    }
  }
}
document.addEventListener('paste', (e) => {
  if (view && state.page === 'media' && e.clipboardData.files.length)
    busy(() => openMedia([...e.clipboardData.files]))
})
