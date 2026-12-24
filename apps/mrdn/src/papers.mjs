export const Papers = (
  pdfjsLib,
  pdfjsWorker,
  JSZip,
  { PDFDocument, rgb, StandardFonts, PDFHexString, PDFName }
) => {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker
  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }
  function formatPdfDate(raw) {
    if (!raw) return '—'
    const match = /^D:(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?/.exec(raw)
    if (!match) return raw
    const [, y, mo = '01', d = '01', h = '00', mi = '00'] = match
    const dt = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi)))
    if (Number.isNaN(dt.getTime())) return raw
    return dt.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }
  function pointsToMm(pt) {
    return `${Math.round((pt / 72) * 25.4)} × `
  }
  function formatPageSize(w, h) {
    const mmW = Math.round((w / 72) * 25.4)
    const mmH = Math.round((h / 72) * 25.4)
    const inW = (w / 72).toFixed(2)
    const inH = (h / 72).toFixed(2)
    let label = ''
    if (Math.abs(mmW - 210) <= 2 && Math.abs(mmH - 297) <= 2) label = 'A4, '
    else if (Math.abs(mmW - 216) <= 2 && Math.abs(mmH - 279) <= 2) label = 'US Letter, '
    else if (Math.abs(mmW - 297) <= 2 && Math.abs(mmH - 210) <= 2) label = 'A4 Landscape, '
    void pointsToMm
    return `${label}${mmW} × ${mmH} mm (${inW} × ${inH} in)`
  }
  async function resolveOutline(pdf, rawItems, prefix = 'o') {
    if (!rawItems || rawItems.length === 0) return []
    const result = []
    for (let i = 0; i < rawItems.length; i++) {
      const item = rawItems[i]
      let pageNumber = null
      try {
        let dest = item.dest
        if (typeof dest === 'string') {
          dest = await pdf.getDestination(dest)
        }
        if (Array.isArray(dest) && dest[0]) {
          const idx = await pdf.getPageIndex(dest[0])
          pageNumber = idx + 1
        }
      } catch {
        pageNumber = null
      }
      const children = item.items?.length ? await resolveOutline(pdf, item.items, `${prefix}-${i}`) : []
      result.push({
        id: `${prefix}-${i}`,
        title: item.title || 'Untitled section',
        pageNumber,
        children
      })
    }
    return result
  }
  async function loadPdfFromBytes(bytes, fileName, sampleId) {
    const workerCopy = bytes.slice()
    const loadingTask = pdfjsLib.getDocument({
      data: workerCopy,
      cMapPacked: true
    })
    const pdfProxy = await loadingTask.promise
    let meta = {}
    try {
      meta = await pdfProxy.getMetadata()
    } catch {
      meta = {}
    }
    const info = meta.info ?? {}
    const outlineRaw = await pdfProxy.getOutline().catch(() => null)
    const outline = await resolveOutline(pdfProxy, outlineRaw)
    const defaultPageSizes = []
    for (let i = 1; i <= pdfProxy.numPages; i++) {
      const page = await pdfProxy.getPage(i)
      const vp = page.getViewport({
        scale: 1
      })
      defaultPageSizes.push({
        width: vp.width,
        height: vp.height
      })
    }
    const first = defaultPageSizes[0] ?? {
      width: 595,
      height: 842
    }
    const docTitle =
      (typeof info.Title === 'string' && info.Title.trim()) ||
      fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ')
    const fingerprint = (pdfProxy.fingerprints && pdfProxy.fingerprints[0]) || `${fileName}-${bytes.byteLength}`
    const properties = {
      title: docTitle,
      fileName,
      kind: 'pdf',
      author: typeof info.Author === 'string' && info.Author.trim() ? info.Author : '—',
      subject: typeof info.Subject === 'string' && info.Subject.trim() ? info.Subject : '—',
      keywords: typeof info.Keywords === 'string' && info.Keywords.trim() ? info.Keywords : '—',
      creator: typeof info.Creator === 'string' && info.Creator.trim() ? info.Creator : '—',
      producer: typeof info.Producer === 'string' && info.Producer.trim() ? info.Producer : '—',
      pdfVersion:
        typeof info.PDFFormatVersion === 'string' && info.PDFFormatVersion.trim()
          ? `PDF ${info.PDFFormatVersion}`
          : '—',
      creationDate: formatPdfDate(typeof info.CreationDate === 'string' ? info.CreationDate : undefined),
      modificationDate: formatPdfDate(typeof info.ModDate === 'string' ? info.ModDate : undefined),
      pageCount: pdfProxy.numPages,
      pageSizeLabel: formatPageSize(first.width, first.height),
      fileSizeBytes: bytes.byteLength,
      encrypted: Boolean(info.EncryptFilterName)
    }
    return {
      id: sampleId ? `sample:${sampleId}` : `pdf:${fingerprint}`,
      fileName,
      title: docTitle,
      kind: 'pdf',
      pageCount: pdfProxy.numPages,
      pdfProxy,
      imagePages: [],
      rawBytes: bytes,
      outline,
      properties,
      defaultPageSizes,
      sampleId
    }
  }
  function measureImageDimensions(url) {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () =>
        resolve({
          width: img.naturalWidth || 800,
          height: img.naturalHeight || 1000
        })
      img.onerror = () =>
        resolve({
          width: 800,
          height: 1000
        })
      img.src = url
    })
  }
  async function loadCbzFromFile(file) {
    const buffer = await file.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    const zip = await JSZip.loadAsync(bytes)
    const imageEntries = Object.values(zip.files)
      .filter((f) => !f.dir && /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name) && !f.name.startsWith('__MACOSX'))
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true
        })
      )
    if (imageEntries.length > 200 || imageEntries.reduce((n, e) => n + e._data.uncompressedSize, 0) > 80000000)
      throw Error('Arsip terlalu besar.')
    if (imageEntries.length === 0) {
      throw new Error('This archive does not contain any supported images.')
    }
    const imagePages = []
    const defaultPageSizes = []
    for (const entry of imageEntries) {
      const blob = new Blob([await entry.async('uint8array')], {
        type: /png$/i.test(entry.name) ? 'image/png' : 'image/jpeg'
      })
      const url = URL.createObjectURL(blob)
      imagePages.push(url)
      const dims = await measureImageDimensions(url)
      const scale = 640 / dims.width
      defaultPageSizes.push({
        width: dims.width * scale,
        height: dims.height * scale
      })
    }
    const title = file.name.replace(/\.cbz$/i, '').replace(/[_-]+/g, ' ')
    return {
      id: `cbz:${file.name}-${file.size}`,
      fileName: file.name,
      title,
      kind: 'cbz',
      pageCount: imagePages.length,
      pdfProxy: null,
      imagePages,
      rawBytes: bytes,
      outline: [],
      defaultPageSizes,
      properties: {
        title,
        fileName: file.name,
        kind: 'cbz',
        author: '—',
        subject: 'Comic Book Archive (CBZ)',
        keywords: '—',
        creator: '—',
        producer: 'Papers Archive Reader',
        pdfVersion: 'CBZ / ZIP',
        creationDate: new Date(file.lastModified).toLocaleDateString(),
        modificationDate: new Date(file.lastModified).toLocaleDateString(),
        pageCount: imagePages.length,
        pageSizeLabel: `${Math.round(defaultPageSizes[0].width)} × ${Math.round(defaultPageSizes[0].height)} px (normalized)`,
        fileSizeBytes: bytes.byteLength,
        encrypted: false
      }
    }
  }
  async function loadImageFromFile(file) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const url = URL.createObjectURL(file)
    const dims = await measureImageDimensions(url)
    const scale = Math.min(1, 760 / dims.width)
    const title = file.name.replace(/\.(png|jpe?g|webp|gif|bmp)$/i, '').replace(/[_-]+/g, ' ')
    return {
      id: `img:${file.name}-${file.size}`,
      fileName: file.name,
      title,
      kind: 'image',
      pageCount: 1,
      pdfProxy: null,
      imagePages: [url],
      rawBytes: bytes,
      outline: [],
      defaultPageSizes: [
        {
          width: dims.width * scale,
          height: dims.height * scale
        }
      ],
      properties: {
        title,
        fileName: file.name,
        kind: 'image',
        author: '—',
        subject: 'Raster Image Document',
        keywords: '—',
        creator: '—',
        producer: '—',
        pdfVersion: file.type || 'Image',
        creationDate: new Date(file.lastModified).toLocaleDateString(),
        modificationDate: new Date(file.lastModified).toLocaleDateString(),
        pageCount: 1,
        pageSizeLabel: `${dims.width} × ${dims.height} px`,
        fileSizeBytes: bytes.byteLength,
        encrypted: false
      }
    }
  }
  function disposeDocument(doc) {
    if (!doc) return
    doc.imagePages.forEach((url) => URL.revokeObjectURL(url))
    if (doc.pdfProxy) {
      const proxy = doc.pdfProxy
      if (typeof proxy.destroy === 'function') {
        proxy.destroy().catch(() => {})
      } else if (typeof proxy.cleanup === 'function') {
        Promise.resolve(proxy.cleanup()).catch(() => {})
      }
    }
  }
  async function searchPdfDocument(pdf, query, caseSensitive) {
    const needle = caseSensitive ? query : query.toLowerCase()
    if (!needle.trim()) return []
    const matches = []
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p)
      const viewport = page.getViewport({
        scale: 1
      })
      const textContent = await page.getTextContent()
      let combined = ''
      const charRanges = []
      for (const rawItem of textContent.items) {
        if (!('str' in rawItem) || !rawItem.str) continue
        const item = rawItem
        const str = item.str
        const start = combined.length
        combined += str
        const end = combined.length
        const tx = pdfjsLib.Util.transform(viewport.transform, item.transform)
        const itemHeight = Math.max(Math.hypot(tx[2], tx[3]), item.height || 10)
        const itemWidth = item.width * (viewport.scale || 1)
        const x = tx[4] / viewport.width
        const y = (tx[5] - itemHeight * 0.85) / viewport.height
        const w = itemWidth / viewport.width
        const h = (itemHeight * 1.15) / viewport.height
        charRanges.push({
          start,
          end,
          x,
          y,
          w,
          h
        })
        if (item.hasEOL) {
          combined += ' '
        } else if (!str.endsWith(' ')) {
          combined += ' '
        }
      }
      const haystack = caseSensitive ? combined : combined.toLowerCase()
      let idx = 0
      let indexInPage = 0
      while ((idx = haystack.indexOf(needle, idx)) !== -1) {
        const mEnd = idx + needle.length
        const rects = []
        for (const range of charRanges) {
          if (range.end <= idx || range.start >= mEnd) continue
          const len = Math.max(1, range.end - range.start)
          const subStart = Math.max(0, idx - range.start) / len
          const subEnd = Math.min(len, mEnd - range.start) / len
          rects.push({
            x: range.x + range.w * subStart,
            y: range.y,
            w: Math.max(0.008, range.w * (subEnd - subStart)),
            h: range.h
          })
        }
        const excerptStart = Math.max(0, idx - 28)
        const excerptEnd = Math.min(combined.length, mEnd + 36)
        const excerpt = combined.slice(excerptStart, excerptEnd).replace(/\s+/g, ' ').trim()
        matches.push({
          id: `m-${p}-${indexInPage}`,
          pageNumber: p,
          indexInPage,
          excerpt: `${excerptStart > 0 ? '…' : ''}${excerpt}${excerptEnd < combined.length ? '…' : ''}`,
          rects
        })
        indexInPage++
        idx += Math.max(1, needle.length)
      }
    }
    return matches
  }
  function hexToRgbTuple(hex) {
    const clean = hex.replace('#', '')
    const num = parseInt(clean, 16)
    return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255]
  }
  async function exportAnnotatedPdf(doc, annotations) {
    if (doc.kind !== 'pdf') {
      const out = await PDFDocument.create()
      const font = await out.embedFont(StandardFonts.Helvetica)
      for (let i = 0; i < doc.imagePages.length; i++) {
        const resp = await fetch(doc.imagePages[i])
        const buf = await resp.arrayBuffer()
        const lower = resp.headers.get('content-type') || ''
        let img
        if (lower.includes('png')) img = await out.embedPng(buf)
        else if (lower.includes('jpeg') || lower.includes('jpg') || new Uint8Array(buf)[0] === 255)
          img = await out.embedJpg(buf)
        else if (new Uint8Array(buf)[0] === 137) img = await out.embedPng(buf)
        else {
          const source = new Image()
          source.src = doc.imagePages[i]
          await source.decode()
          const el = document.createElement('canvas')
          el.width = source.naturalWidth
          el.height = source.naturalHeight
          el.getContext('2d').drawImage(source, 0, 0)
          img = await out.embedPng(el.toDataURL())
        }
        const page = out.addPage([img.width, img.height])
        page.drawImage(img, {
          x: 0,
          y: 0,
          width: img.width,
          height: img.height
        })
        void font
      }
      applyAnnotationsToPdfDoc(out, annotations)
      return out.save()
    }
    const out = await PDFDocument.load(doc.rawBytes.slice())
    applyAnnotationsToPdfDoc(out, annotations)
    return out.save()
  }
  function applyAnnotationsToPdfDoc(pdfDoc, annotations) {
    const pages = pdfDoc.getPages()
    for (const ann of annotations) {
      const page = pages[ann.pageNumber - 1]
      if (!page) continue
      const { width, height } = page.getSize()
      const [r, g, b] = hexToRgbTuple(ann.color)
      const color = rgb(r, g, b)
      if (ann.type === 'highlight') {
        page.drawRectangle({
          x: ann.x * width,
          y: (1 - ann.y - ann.h) * height,
          width: ann.w * width,
          height: ann.h * height,
          color,
          opacity: 0.34
        })
      } else if (ann.type === 'ink' && ann.points.length > 1) {
        for (let i = 1; i < ann.points.length; i++) {
          const a = ann.points[i - 1]
          const c = ann.points[i]
          page.drawLine({
            start: {
              x: a.x * width,
              y: (1 - a.y) * height
            },
            end: {
              x: c.x * width,
              y: (1 - c.y) * height
            },
            thickness: Math.max(1.2, ann.strokeWidth * width),
            color,
            opacity: 0.88
          })
        }
      } else if (ann.type === 'note') {
        const nx = ann.x * width
        const ny = (1 - ann.y) * height
        if (ann.text) {
          if (PDFHexString && PDFName) {
            const obj = pdfDoc.context.obj({
              Type: 'Annot',
              Subtype: 'Text',
              Rect: [nx - 8, ny - 8, nx + 8, ny + 8],
              Contents: PDFHexString.fromText(String(ann.text)),
              Name: 'Comment',
              C: [r, g, b]
            })
            page.node.addAnnot(pdfDoc.context.register(obj))
          }
          const msg = String(ann.text).replace(/[^\x20-\x7E\n]/g, '?')
          page.drawText(msg, {
            x: Math.max(4, Math.min(nx + 11, width - 160)),
            y: Math.max(20, ny - 3),
            maxWidth: Math.max(20, Math.min(155, width - 6)),
            size: 9,
            lineHeight: 11,
            color: rgb(0.12, 0.1, 0.23)
          })
        }
        page.drawRectangle({
          x: nx - 8,
          y: ny - 8,
          width: 16,
          height: 16,
          color,
          borderColor: rgb(0.2, 0.2, 0.22),
          borderWidth: 0.8
        })
      }
    }
  }

  return {
    formatBytes,
    loadPdfFromBytes,
    loadCbzFromFile,
    loadImageFromFile,
    disposeDocument,
    searchPdfDocument,
    exportAnnotatedPdf
  }
}
