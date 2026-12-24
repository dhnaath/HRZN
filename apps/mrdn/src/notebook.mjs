const prefs = () => preferences(work().prefs)
const checks = (flags, o) =>
  Object.entries(flags)
    .map(([k, t]) => tick(k, t, o[k]))
    .join('')
const checkedFlags = (flags, d) => Object.fromEntries(Object.keys(flags).map((k) => [k, !!d[k]]))
function richText(src, chat = false, wiki = '', chatRoom) {
  if (typeof marked === 'undefined') return h(src)
  const math = !chat && !wiki && prefs().math && typeof katex !== 'undefined'
  const { raw, parts } = math ? splitMath(String(src), katex.renderToString) : { raw: String(src), parts: [] }
  const md = wiki && /^\s*</.test(raw) ? raw : marked.parse(raw, { async: false, breaks: true, gfm: true })
  const temp = document.createElement('template')
  temp.innerHTML = md
  const opt = readerOptions(work().reader)
  if (wiki && !opt.info) temp.content.querySelectorAll('table.infobox').forEach((x) => x.remove())
  const images = []
  temp.content.querySelectorAll('img').forEach((img) => {
    const uri = img.getAttribute('src') || '',
      url = onlineImage(uri),
      alt = img.alt || 'Gambar'
    if (inlineImage(uri)) return
    img.replaceWith(
      url && wiki && xp.allowImages && opt.images
        ? 'SPHEREWIKIIMAGE' + (images.push(url) - 1) + 'END'
        : '[' + alt + ']'
    )
  })
  temp.content.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') || ''
    if (wiki && /^\/wiki\//.test(href)) a.setAttribute('href', 'https://' + opt.lang + '.wikipedia.org' + href)
  })
  const box = document.createElement('div')
  box.innerHTML = clean(temp.innerHTML)
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT),
    nodes = []
  while (walk.nextNode()) nodes.push(walk.currentNode)
  for (const node of nodes) {
    if (
      node.parentElement.closest('code,pre') ||
      (node.parentElement.closest('a') && !node.data.includes('SPHEREWIKIIMAGE'))
    )
      continue
    const segments = node.data.split(/(SPHEREMATH\d+END|SPHEREWIKIIMAGE\d+END|[@#][\w-]+(?:\.[\w-]+)*)/)
    if (segments.length <= 1) continue
    node.replaceWith(
      ...segments.map((s) => {
        const i = parseInt(s.replace(/\D/g, ''), 10)
        if (s.startsWith('SPHEREMATH') && parts[i]) {
          const x = document.createElement('span')
          x.innerHTML = parts[i]
          return x
        }
        if (s.startsWith('SPHEREWIKIIMAGE') && images[i]) {
          const x = document.createElement('img')
          x.alt = 'Ilustrasi Wikimedia'
          x.referrerPolicy = 'no-referrer'
          x.src = images[i]
          x.loading = 'lazy'
          return x
        }
        if (chat && /^[@#]/.test(s)) {
          const link = chatToken(s, chatRoom)
          if (link) return link
        }
        if (chat && s.startsWith('@')) {
          const x = document.createElement('mark')
          x.textContent = s
          return x
        }
        return s
      })
    )
  }
  if (chat)
    box.querySelectorAll('pre > code').forEach((code) => {
      const b = document.createElement('button')
      b.className = 'copycode'
      b.type = 'button'
      b.dataset.a = '@hCode'
      b.textContent = 'Salin kode'
      code.before(b)
    })
  return box.innerHTML
}
function noteBar(tools) {
  const o = prefs()
  return (
    '<div class="nbar" ' +
    (!o.bar ? 'hidden' : '') +
    '>' +
    line(...tools.map(([k, t]) => btn('jInk', '', t, k, 'bare'))) +
    '</div>' +
    line(
      btn('@nBar', 'Type', 'Format'),
      btn('@nPreview', 'Eye', 'Pratinjau'),
      btn('@nFocus', 'Maximize', 'Fokus'),
      ib('@nHelp', 'Info', 'Pintasan catatan')
    ) +
    '<article id="liveMD" class="mdtext" hidden></article>'
  )
}
function groupedNotes(list, card) {
  if (!prefs().group) return list.map(card).join('')
  const groups = new Map(
    ['Favorit', 'Hari ini', 'Kemarin', '7 hari terakhir', '30 hari terakhir', 'Lebih lama'].map((k) => [k, []])
  )
  for (const o of list) {
    const d = Tick.toISODate(new Date(o.updatedAt || Date.now()))
    groups
      .get(
        o.favorite
          ? 'Favorit'
          : d === today()
            ? 'Hari ini'
            : d === Tick.getOffsetDateISO(-1)
              ? 'Kemarin'
              : d >= Tick.getOffsetDateISO(-6)
                ? '7 hari terakhir'
                : d >= Tick.getOffsetDateISO(-29)
                  ? '30 hari terakhir'
                  : 'Lebih lama'
      )
      .push(o)
  }
  return [...groups]
    .map(([title, ns]) =>
      ns.length
        ? '<b class="sectionnote">' +
          title +
          '</b>' +
          ns
            .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
            .map(card)
            .join('')
        : ''
    )
    .join('')
}
function applyNoteStyle() {
  const o = prefs(),
    box = $('#modal')
  for (const el of $$('#md,article.mdtext', box)) {
    el.style.fontSize = o.font + 'px'
    el.style.maxWidth = o.width + 'ch'
    el.style.width = '100%'
    el.style.marginInline = 'auto'
    el.spellcheck = o.spell
    el.style.fontFamily = (el.id === 'md' ? o.mono : o.renderMono) ? 'monospace' : 'inherit'
  }
  if ($('#md')) {
    box.classList.toggle('nfocus', !!xp.nfocus)
    box.classList.toggle('nohead', !o.header)
    if (o.preview && $('#liveMD').hidden) {
      $('#liveMD').hidden = false
      $('#liveMD').innerHTML = richText($('#md').value)
    }
  }
}
const noteFlags = {
  math: 'Rumus KaTeX',
  mono: 'Editor monospace',
  renderMono: 'Bacaan monospace',
  spell: 'Periksa ejaan',
  bar: 'Tampilkan format',
  header: 'Judul editor',
  group: 'Kelompokkan menurut periode',
  preview: 'Pratinjau saat menulis'
}
function exportNote(n, format) {
  const html =
    '<!doctype html><html lang="id"><meta charset="utf-8"><title>' +
    h(n.title) +
    '</title><style>' +
    $('#mathcss').textContent +
    'body{max-width:74ch;margin:3em auto;font:17px/1.55 system-ui}img{max-width:100%}</style><h1>' +
    h(n.title) +
    '</h1>' +
    mdHTML(n) +
    '</html>'
  return downloadBlob(
    format === 'html' ? html : format === 'txt' ? stripHtmlToText(mdHTML(n)) : n.content,
    safeFileName(n.title) + '.' + format,
    format === 'html' ? 'text/html;charset=utf-8' : format === 'md' ? 'text/markdown' : 'text/plain'
  )
}
async function noteAction(a, v) {
  const o = prefs()
  if (a === 'Line') {
    const el = $('#md'),
      start = el.value.split('\n').slice(0, +v).join('\n').length
    el.focus()
    el.setSelectionRange(start, start)
    return
  }
  if (a === 'All') {
    const boxes = $$('input[name=batch]'),
      on = boxes.some((x) => !x.checked)
    boxes.forEach((x) => (x.checked = on))
    return hint(on ? boxes.length + ' catatan dipilih' : 'Pilihan dibatalkan')
  }
  if (a === 'Focus') {
    xp.nfocus = !xp.nfocus
    $('#modal').classList.toggle('nfocus', xp.nfocus)
    return
  }
  if (a === 'Bar') {
    $('.nbar').hidden = !$('.nbar').hidden
    return
  }
  if (a === 'Preview') {
    const article = $('#liveMD')
    article.hidden = !article.hidden
    article.innerHTML = richText($('#md').value)
    return
  }
  if (a === 'Options')
    return dialog(
      'Preferensi catatan',
      line(
        input('Huruf (px)', 'font', o.font, 'min=12 max=26', 'number'),
        input('Lebar (karakter)', 'width', o.width, 'min=48 max=120', 'number')
      ) +
        '<div class="formgrid">' +
        checks(noteFlags, o) +
        '</div>' +
        btn('@nHelp', 'Info', 'Pintasan'),
      (b) => commit('settings', { ...b, ...checkedFlags(noteFlags, b) })
    )
  if (a === 'Help') {
    const s =
      'Ctrl N catatan baru · Ctrl F cari · Ctrl J struktur · Ctrl Shift F fokus · Ctrl , pengaturan · Ctrl +/− ukuran · Ctrl ↑/↓ lebar · Ctrl S simpan · Ctrl B/I format'
    if ($('#md')) {
      const div = $('#liveMD')
      div.hidden = false
      div.textContent = s
      return
    }
    return dialog('Pintasan catatan', '<p>' + s + '</p>')
  }
  if (a === 'Files')
    return receiveFiles(
      '.md,.txt,.json',
      async (files) => {
        const notes = []
        need(files.reduce((s, f) => s + f.size, 0) < 5000000, 'Pilih berkas hingga total 5 MB.')
        for (const file of files) {
          const raw = await file.text()
          if (/\.json$/i.test(file.name)) {
            const d = JSON.parse(raw)
            if (d.parse) notes.push({ ...offlineArticle(d), id: uid() })
            else notes.push(...(Array.isArray(d) ? d : need(d.notes, 'Tidak ada notes dalam berkas JSON.')))
          } else
            notes.push({
              id:
                'text-' +
                file.size +
                '-' +
                file.lastModified +
                '-' +
                file.name.replace(/[^\w.-]/g, '_').slice(-50),
              title: file.name.replace(/\.[^.]+$/, ''),
              content: raw
            })
        }
        return commit('merge', { notes })
      },
      true
    )
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'md' && !$('#liveMD').hidden) $('#liveMD').innerHTML = richText(e.target.value)
})
document.addEventListener('keydown', (e) => {
  if (state.page !== 'notes' || !(e.ctrlKey || e.metaKey) || !view) return
  const k = e.key.toLowerCase(),
    el = $('#md'),
    o = prefs()
  if (!['n', 'f', 'j', ',', '?', '/', '+', '=', '-', 'arrowup', 'arrowdown'].includes(k)) return
  e.preventDefault()
  if (k === 'n') return noteForm()
  if (k === ',') return noteAction('Options')
  if (k === 'f' && e.shiftKey) return noteAction('Focus')
  if (k === 'f' || k === 'j') {
    if (!el) {
      if ($('#modal').open) {
        if (k === 'j') $('#modal [data-a=jHead]')?.focus()
        else {
          const q = window.prompt('Cari di catatan')
          if (q?.trim()) jFind(q.trim())
        }
      } else $('#nq')?.focus()
      return
    }
    if (k === 'j') {
      const box = $('#liveMD')
      box.hidden = false
      box.innerHTML =
        Ink.extractOutline(el.value)
          .map((s) => btn('@nLine', '', s.text, String(s.line), 'textbtn'))
          .join('') || 'Belum ada judul.'
      return
    }
    const q = window.prompt('Cari di catatan')
    if (q) {
      const i = el.value.toLowerCase().indexOf(q.toLowerCase())
      if (i >= 0) {
        el.focus()
        el.setSelectionRange(i, i + q.length)
      } else hint('Tidak ditemukan.')
    }
    return
  }
  if (['?', '/'].includes(k)) return noteAction('Help')
  busy(async () => {
    await wact(
      'settings',
      k.startsWith('arrow')
        ? { width: o.width + (k === 'arrowup' ? 6 : -6) }
        : { font: o.font + (k === '-' ? -1 : 1) },
      '',
      false
    )
    applyNoteStyle()
  })
})
