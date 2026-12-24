import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Script } from 'node:vm'
import { MRDN_SUITE_LINKS, productOrigin } from '../../../packages/product-boundaries/index.mjs'
const read = (file) => readFileSync(file, 'utf8')
const modules =
  'icons samples templates sources extensions satu work ambient papers office channels adapters core docker art client app chat views editor planner library journal viewer community productivity notebook studio media webtools workspace pip readiness daily desktop actions events'.split(
    ' '
  )
const suiteOrigin = productOrigin(process.env.MRDN_SUITE_ORIGIN, 'http://localhost:3001')
const hrznOrigin = productOrigin(process.env.HRZN_ORIGIN, 'http://localhost:3000')
const js =
  'const sphereSuite=' + JSON.stringify({ origin: suiteOrigin, hrzn: hrznOrigin, links: MRDN_SUITE_LINKS }) + ';\n' +
  'const localModules=' +
  JSON.stringify(
    Object.fromEntries(
      ['pdf.min', 'pdf.worker.min', 'local-pdf'].map((n) => [
        n,
        readFileSync('assets/' + n + '.mjs').toString('base64')
      ])
    )
  ) +
  ';\n' +
  modules
    .map((k) =>
      read('src/' + k + '.mjs')
        .replace(/^import .*$/gm, '')
        .replace(/^export /gm, '')
    )
    .join('\n;\n')
new Script(js)
const html = `<!doctype html><html lang="id" data-server="0" data-sphere-product="mrdn"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><title>MRDN · Meridian | Sphere 360°</title><meta name="application-name" content="MRDN"><meta name="apple-mobile-web-app-title" content="MRDN"><meta name="theme-color" content="#f6f6fc"><meta name="description" content="Meridian menyatukan percakapan, tugas, agenda dan dokumen di platform Sphere 360°."><link rel="icon" href="data:,"><script type="text/javascript">
if(document.documentElement.dataset.server==='0' && ['http:', 'https:'].includes(location.protocol)){
const link=document.createElement('link')
link.rel='manifest'
link.href='./manifest.webmanifest'
document.head.append(link)
}
</script><style>
@font-face{font-family:Inter;font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${readFileSync('../../packages/design-system/fonts/Inter.woff2').toString('base64')}) format("woff2")}
${read('src/style.css')}
${read('src/chat.css')}
${read('src/glass.css')}
${read('src/desktop.css')}
${read('../../packages/design-system/tokens/foundation.css')}
${read('../../packages/design-system/materials/surfaces.css')}
${read('../../packages/design-system/adapters/native.css')}
${read('../../packages/design-system/accessibility/preferences.css')}
</style><style id="mathcss">${read('assets/katex.min.css')}</style><style>
/* ${read('assets/Inter-LICENSE.txt')} ${read('assets/Lucide-LICENSE.txt')} */
</style></head><body><div id="app">Membuka ruang kerja…</div><div id="printout"></div><dialog id="modal" aria-labelledby="dlgtitle"></dialog><div id="notice" role="status" hidden></div><input type="file" id="upload" multiple hidden><input type="file" id="import" accept=".csv,.txt,.html,.htm,.md" hidden><script type="text/plain" id="license">${read('assets/NOTICE.txt')}</script><script>${read('assets/katex.min.js')}</script><script>${read('assets/marked.js')}</script><script>'use strict';(()=>{${js.replace(/<\/script/gi, '<\\/script')}})();</script></body></html>`
mkdirSync('dist', { recursive: true })
writeFileSync('dist/index.html', html)
console.log('dist/index.html', Buffer.byteLength(html), 'bytes')

const shellVersion = createHash('sha256').update(html)
for (const file of ['icon-192.png', 'icon-512.png', 'icon.svg', 'manifest.webmanifest']) {
  const buf = readFileSync('assets/pwa/' + file)
  shellVersion.update(buf)
  writeFileSync('dist/' + file, buf)
}
writeFileSync(
  'dist/sw.js',
  read('assets/pwa/sw.js').replace('__BUILD__', shellVersion.digest('hex').slice(0, 16))
)
