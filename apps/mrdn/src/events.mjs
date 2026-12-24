document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]')
  if (!el) return
  e.preventDefault()
  busy(() => action(el.dataset.a, el.dataset.v || '', el))
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!formAction) return
  const data = Object.fromEntries(new FormData(e.target)),
    button = $('button[type=submit]', e.target)
  if (button?.disabled) return
  if (button) button.disabled = true
  busy(async () => {
    try {
      await formAction(data)
    } finally {
      if (button) button.disabled = false
    }
  })
})
document.addEventListener('mousedown', (e) => {
  if (e.target.closest('[data-a=exec]')) e.preventDefault()
})
document.addEventListener('focusin', (e) => {
  const k = e.target.dataset.cell
  if (k) {
    cell = k
    const val = editDoc.sheet.cells[k] || ''
    $('#formula').value = val
    e.target.value = val
    syncGrid()
    e.target.select()
  }
})
document.addEventListener('focusout', (e) => {
  if (e.target.dataset.cell && $('#grid')) syncGrid()
})
document.addEventListener('input', (e) => {
  const t = e.target
  if (t.name === 'memberFilter') {
    for (const label of $$('fieldset .tick', t.form))
      label.hidden = !label.textContent.toLowerCase().includes(t.value.trim().toLowerCase())
    return
  }
  if (t.name === 'query') {
    find(t.value)
    return
  }
  if (t.id === 'compose') {
    sendTyping()
    suggestCompose(t)
    syncChatField()
    stash.set(draftKey(), t.value)
    t.style.height = 'auto'
    t.style.height = Math.min(t.scrollHeight, 132) + 'px'
    return
  }
  if (t.closest('#modal') || !editDoc || state.page !== 'editor') return
  if (t.id === 'edname') {
    editDoc.title = t.value
    changed()
  }
  if (t.id === 'writer') {
    editDoc.writer.html = clean(t.innerHTML)
    stats()
    changed()
  }
  if (t.dataset.cell || t.id === 'formula') {
    const s = editDoc.sheet
    if (t.value) s.cells[cell] = t.value
    else delete s.cells[cell]
    if (t.dataset.cell) $('#formula').value = t.value
    syncGrid()
    changed()
  }
  if (t.closest('.props')) {
    const deck = editDoc.presentation,
      s = deck.slides[slideNum]
    s[t.name] = t.value
    $('#previewSlide').innerHTML = pageSlide(s, deck.theme)
    changed()
  }
})
document.addEventListener('paste', (e) => {
  if (e.target.closest?.('#writer')) {
    e.preventDefault()
    const html = e.clipboardData.getData('text/html')
    if (html) formatText('insertHTML', clean(html))
    else formatText('insertText', e.clipboardData.getData('text/plain'))
  }
})
document.addEventListener('drop', (e) => {
  if (e.target.closest?.('#writer')) e.preventDefault()
})

document.addEventListener('change', (e) =>
  busy(async () => {
    const t = e.target
    if (t.type === 'file' && t.closest('#modal')) return
    if (t.type === 'file') {
      const file = t.files[0]
      t.value = ''
      if (!file) return
      check(file.size < 2000000, 'Impor dibatasi 2 MB.')
      const text = await file.text(),
        csv = /\.csv$/i.test(file.name),
        data = newDoc(csv ? 'spreadsheet' : 'writer', file.name.replace(/\.[^.]+$/, '') || 'Impor')
      if (csv) {
        const result = parseCsvToCells(text)
        const max = Object.keys(result.cells).reduce((n, k) => Math.max(n, parseCellKey(k).col + 1), 0)
        check(max <= 100 && result.rows <= 1000, 'CSV melebihi batas. Data tidak diimpor.')
        data.sheet = { ...result, cols: Math.max(max, result.cols), styles: {} }
      } else
        data.writer.html = /\.html?$/i.test(file.name)
          ? clean(text)
          : '<p>' + h(text).replaceAll('\n', '<br>') + '</p>'
      await createDoc(data)
      return
    }
    if (t.name === 'filter') {
      state.filter = t.value
      render()
      return
    }
    if (t.closest('#modal') || state.page !== 'editor') return
    if (t.name === 'sizeText') formatText('fontSize', t.value)
    if (t.name === 'block') formatText('formatBlock', t.value)
    if (['foreColor', 'hiliteColor'].includes(t.name)) formatText(t.name, t.value)
    if (['num', 'bg'].includes(t.name)) applyStyle({ [t.name === 'num' ? 'format' : 'bg']: t.value })
    if (['layout', 'themeDeck'].includes(t.name)) {
      const deck = editDoc.presentation
      if (t.name === 'layout') deck.slides[slideNum].layout = t.value
      else {
        deck.theme = t.value
        deck.themeId = ''
        deck.slides.forEach((s) => {
          s.themeId = ''
          s.bgOverride = ''
        })
      }
      changed()
      render()
    }
  })
)
document.addEventListener('keydown', (e) => {
  const k = e.key,
    ctrl = e.ctrlKey || e.metaKey,
    t = e.target
  if ($('#modal').open) {
    if (
      ['ArrowUp', 'ArrowDown'].includes(k) &&
      (t.name === 'query' || t.closest('#matches')) &&
      $('#matches button')
    ) {
      e.preventDefault()
      const items = $$('#matches button'),
        i = items.indexOf(t)
      if (k === 'ArrowUp' && i === 0) $('#modal input[name=query]')?.focus()
      else
        items[
          i === -1 && k === 'ArrowUp'
            ? items.length - 1
            : (i + (k === 'ArrowUp' ? -1 : 1) + items.length) % items.length
        ].focus()
      return
    }
    if (k === 'Enter' && t.name === 'query' && t.id !== 'webquery') {
      e.preventDefault()
      $('#matches button')?.click()
    }
    if (['ArrowRight', 'ArrowLeft'].includes(k) && $('#modal .slide'))
      $('#modal [data-a=showSlide][title=' + (k === 'ArrowRight' ? 'Selanjutnya' : 'Sebelumnya') + ']')?.click()
    return
  }
  if (!view) return
  if (e.altKey && !ctrl && k.toLowerCase() === 'n') {
    e.preventDefault()
    return busy(() => action('@lCapture',''))
  }
  if (ctrl && e.shiftKey && k.toLowerCase() === 'l') {
    e.preventDefault()
    return busy(() => action('go','tools'))
  }
  if (k === 'Escape') {
    if ($('.appTile.isFlipped')) return unflipTile()
    if (state.drawer || state.panel) busy(() => action('closepanel'))
    else document.body.classList.remove('navopen')
    return
  }
  if (ctrl && k.toLowerCase() === 's' && state.page === 'editor') {
    e.preventDefault()
    busy(() => action('manual'))
    return
  }
  if (ctrl && k.toLowerCase() === 'k') {
    e.preventDefault()
    busy(() => action('search'))
    return
  }
  if (t.id === 'compose' && k === 'Enter' && !e.shiftKey && !e.isComposing && (ctrl || view.me.enter !== false)) {
    e.preventDefault()
    $('[data-a=send]').click()
    return
  }
  if (
    t.dataset.cell &&
    ((k === 'ArrowLeft' && !t.selectionStart) || (k === 'ArrowRight' && t.selectionEnd === t.value.length))
  ) {
    const { col, row } = parseCellKey(cell),
      n = cellKey(col + (k === 'ArrowLeft' ? -1 : 1), row)
    const nextCell = $('[data-cell="' + n + '"]')
    if (nextCell) {
      e.preventDefault()
      nextCell.focus()
    }
    return
  }
  if ((t.dataset.cell || t.id === 'formula') && ['Enter', 'ArrowDown', 'ArrowUp', 'Tab'].includes(k)) {
    const { col, row } = parseCellKey(cell),
      n = k === 'Tab' ? cellKey(col + (e.shiftKey ? -1 : 1), row) : cellKey(col, row + (k === 'ArrowUp' ? -1 : 1))
    const target = $('[data-cell="' + n + '"]')
    if (target) {
      e.preventDefault()
      target.focus()
    }
    return
  }
  if (t.closest('input,textarea,select,[contenteditable]') || ctrl || e.altKey) return
  if (k === '/') {
    e.preventDefault()
    action('search')
  }
  if (k === '?') help()
  if (k === 'I') busy(() => action('go', 'inbox'))
  if (k === 't')
    busy(async () => {
      await navigate({ page: 'inbox', inbox: 'Terbaru' })
    })
  if (k === 'c') {
    e.preventDefault()
    $('#compose')?.focus()
  }
  if (k === 'r' && state.page === 'room' && roots().length) busy(() => jump(roots().at(-1), true))
  if (k === 'x' && state.page === 'room') busy(() => action('roomread'))
})
window.addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault()
    e.returnValue = ''
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && dirty) busy(flushDoc)
  else if (!document.hidden) busy(refresh)
})
async function init() {
  if ('BroadcastChannel' in window) {
    tabComm = new BroadcastChannel('sphere-local-1')
    tabComm.onmessage = (e) => {
      if (e.data.typing) indicate(e.data.typing)
      if (e.data.rev > view?.rev) busy(refresh)
    }
  }
  if (server) {
    try {
      view = (await request('view')).view
      ID = view.me.id
      connect()
    } catch {
      if (!stash.get('serverboot')) {
        await session({ mode: 'demo', id: 'ayu' })
        stash.set('serverboot', '1')
      }
    }
  } else if (ID) view = (await local()).view
  if (view) {
    if (window.location.hash || new URLSearchParams(window.location.search).get('source') === 'launcher')
      await openDayRoute(true)
    else {
      state.page = 'tools'
      state.c = channel('dmrio') ? 'dmrio' : state.c
    }
  }
  render(true)
  if (!server && ['http:', 'https:'].includes(window.location.protocol) && 'serviceWorker' in navigator) {
    void currentShell()
    if (view && showDeviceCheck()) void statusDialog()
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      void currentShell()
      void inspectApp()
    })
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
      xp.offlineUnavailable = true
    })
  }
}
init().catch((e) => {
  $('#app').textContent = 'Tidak dapat membuka penyimpanan lokal. ' + e.message
})
