import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
import { runInContext, createContext } from 'node:vm'
export const req = createRequire(resolve(process.env.SPHERE_TEST_ROOT || 'tests/dom', 'package.json'))
const { JSDOM } = req('jsdom'),
  ICAL = req('ical.js').default || req('ical.js')
const html = readFileSync('dist/index.html', 'utf8'),
  scripts = html
    .split('<script>')
    .slice(1)
    .map((s) => s.split('</script>')[0])
const js = scripts.pop().split('\ninit().catch')[0]
export async function app(body, fixture) {
  const dom = new JSDOM(
    '<!doctype html><html><body><div id=app></div><div id=notice></div><dialog id=modal></dialog><div id=printout></div><style id=mathcss></style></body></html>',
    { url: 'http://localhost/' }
  )
  const w = dom.window
  if (fixture?.prepareWindow) fixture.prepareWindow(w)
  w.HTMLElement.prototype.scrollIntoView = function () {}
  w.HTMLElement.prototype.scrollTo = function (x, y) {
    this.scrollLeft = x
    this.scrollTop = y
  }
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  const ctx = createContext({
    fixture,
    indexedDB: req('fake-indexeddb').indexedDB,
    window: w,
    document: w.document,
    localStorage: w.localStorage,
    FormData: w.FormData,
    Event: w.Event,
    NodeFilter: w.NodeFilter,
    getSelection: () => w.getSelection(),
    matchMedia: () => ({ matches: false }),
    setInterval() {},
    setTimeout() {},
    clearTimeout() {},
    crypto,
    URL,
    structuredClone,
    assert,
    ICAL,
    console,
    URLSearchParams,
    atob,
    File,
    Blob,
    Date,
    AbortController
  })
  try {
    for (const lib of scripts) runInContext(lib, ctx)
    return await runInContext(
      js + 'volatile=seed();view=scope(volatile,ID);return (async()=>{render();' + body + '})();})()',
      ctx
    )
  } finally {
    w.close()
  }
}
