// APP03 • Adaptasi lokal dari src/utils/{formula,export}.ts. Lihat docs/inventaris.md.
import { Calc } from './sources.mjs'
export function colIndexToLabel(index) {
  let label = ''
  let n = index
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label
    n = Math.floor(n / 26) - 1
  }
  return label
}
export function labelToColIndex(label) {
  let index = 0
  const upper = label.toUpperCase()
  for (let i = 0; i < upper.length; i++) {
    index = index * 26 + (upper.charCodeAt(i) - 64)
  }
  return index - 1
}
export function cellKey(col, row) {
  return `${colIndexToLabel(col)}${row + 1}`
}
export function parseCellKey(ref) {
  const match = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(ref.trim())
  if (!match) return null
  const col = labelToColIndex(match[1])
  const row = parseInt(match[2], 10) - 1
  if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || col < 0 || row < 0) return null
  return {
    col,
    row
  }
}
function expandRange(rangeStr) {
  const parts = rangeStr.split(':')
  if (parts.length !== 2) return []
  const start = parseCellKey(parts[0])
  const end = parseCellKey(parts[1])
  if (!start || !end) return []
  const minC = Math.min(start.col, end.col)
  const maxC = Math.max(start.col, end.col)
  const minR = Math.min(start.row, end.row)
  const maxR = Math.max(start.row, end.row)
  const keys = []
  if ((maxC - minC + 1) * (maxR - minR + 1) > 2500) return []
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      keys.push(cellKey(c, r))
    }
  }
  return keys
}
function tokenize(input) {
  const tokens = []
  let i = 0
  while (i < input.length) {
    const ch = input[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    if (ch === '"' || ch === "'") {
      const quote = ch
      i++
      let str = ''
      while (i < input.length && input[i] !== quote) {
        str += input[i++]
      }
      i++
      tokens.push({
        type: 'string',
        value: str
      })
      continue
    }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(input[i + 1] || ''))) {
      let num = ''
      while (i < input.length && /[\d.]/.test(input[i])) {
        num += input[i++]
      }
      tokens.push({
        type: 'number',
        value: parseFloat(num)
      })
      continue
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let ident = ''
      while (i < input.length && /[A-Za-z0-9_$]/.test(input[i])) {
        ident += input[i++]
      }
      tokens.push({
        type: 'ident',
        value: ident
      })
      continue
    }
    if (ch === '(' || ch === ')') {
      tokens.push({
        type: 'paren',
        value: ch
      })
      i++
      continue
    }
    if (ch === ',') {
      tokens.push({
        type: 'comma'
      })
      i++
      continue
    }
    if (ch === ':') {
      tokens.push({
        type: 'colon'
      })
      i++
      continue
    }
    const two = input.slice(i, i + 2)
    if (two === '<=' || two === '>=' || two === '<>' || two === '!=') {
      tokens.push({
        type: 'op',
        value: two
      })
      i += 2
      continue
    }
    if ('+-*/^=<>'.includes(ch)) {
      tokens.push({
        type: 'op',
        value: ch
      })
      i++
      continue
    }
    throw new Error(`Unexpected token: ${ch}`)
  }
  return tokens
}
function toNumber(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0
  if (typeof v === 'boolean') return v ? 1 : 0
  const cleaned = v.replace(/[$,\s%]/g, '')
  if (cleaned === '') return 0
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : NaN
}
export function evaluateCell(ref, cells, visited = new Set()) {
  if (/^=.*\b(SUMIF|COUNTIF|CONCATENATE|UPPER|LOWER|SQRT|POWER|LEN)\s*\(/i.test(cells[ref]))
    return Calc.evaluateCell(ref, calcCells(cells))
  const budget = visited.budget || { left: 10000 }
  return compute(ref, cells, visited, budget)
}
function compute(ref, cells, visited, budget) {
  if (--budget.left < 0) return '#LIMIT!'
  const key = ref.toUpperCase()
  const raw = cells[key]
  if (raw === undefined || raw === '') return ''
  if (!raw.startsWith('=')) {
    const trimmed = raw.trim()
    if (trimmed !== '' && !Number.isNaN(Number(trimmed.replace(/,/g, '')))) {
      return Number(trimmed.replace(/,/g, ''))
    }
    if (trimmed.endsWith('%') && !Number.isNaN(Number(trimmed.slice(0, -1)))) {
      return Number(trimmed.slice(0, -1)) / 100
    }
    return raw
  }
  if (visited.size > 128) return '#LIMIT!'
  if (visited.has(key)) return '#CYCLE!'
  const nextVisited = new Set(visited)
  nextVisited.budget = budget
  nextVisited.add(key)
  try {
    const expr = raw.slice(1).trim()
    if (!expr) return ''
    const tokens = tokenize(expr)
    let pos = 0
    const peek = () => tokens[pos]
    const consume = () => tokens[pos++]
    const collectArgValues = (expandRanges) => {
      const args = []
      if (peek()?.type === 'paren' && peek().value === ')') {
        return args
      }
      while (pos < tokens.length) {
        const t1 = tokens[pos]
        const t2 = tokens[pos + 1]
        const t3 = tokens[pos + 2]
        if (expandRanges && t1?.type === 'ident' && t2?.type === 'colon' && t3?.type === 'ident') {
          pos += 3
          const keys = expandRange(`${t1.value}:${t3.value}`)
          for (const k of keys) {
            const val = evaluateCell(k, cells, nextVisited)
            if (val !== '') args.push(val)
          }
        } else {
          args.push(parseComparison())
        }
        if (peek()?.type === 'comma') {
          consume()
        } else {
          break
        }
      }
      return args
    }
    const callFunction = (name) => {
      const upper = name.toUpperCase()
      consume()
      const values = collectArgValues(true)
      if (peek()?.type === 'paren' && peek().value === ')') {
        consume()
      } else {
        throw new Error('Missing )')
      }
      if (upper === 'SUM') {
        return values.reduce((acc, v) => acc + (Number.isNaN(toNumber(v)) ? 0 : toNumber(v)), 0)
      }
      if (upper === 'AVERAGE' || upper === 'AVG') {
        const nums = values.map(toNumber).filter((n) => !Number.isNaN(n))
        if (!nums.length) return 0
        return nums.reduce((a, b) => a + b, 0) / nums.length
      }
      if (upper === 'MIN') {
        const nums = values.map(toNumber).filter((n) => !Number.isNaN(n))
        return nums.length ? Math.min(...nums) : 0
      }
      if (upper === 'MAX') {
        const nums = values.map(toNumber).filter((n) => !Number.isNaN(n))
        return nums.length ? Math.max(...nums) : 0
      }
      if (upper === 'COUNT') {
        return values.map(toNumber).filter((n) => !Number.isNaN(n)).length
      }
      if (upper === 'ROUND') {
        const n = toNumber(values[0] ?? 0)
        const d = Math.max(0, Math.min(10, Math.floor(toNumber(values[1] ?? 0))))
        const factor = Math.pow(10, d)
        return Math.round(n * factor) / factor
      }
      if (upper === 'ABS') {
        return Math.abs(toNumber(values[0] ?? 0))
      }
      if (upper === 'IF') {
        const cond = values[0]
        const truthy = typeof cond === 'boolean' ? cond : toNumber(cond ?? 0) !== 0
        return truthy ? (values[1] ?? '') : (values[2] ?? '')
      }
      if (upper === 'CONCAT') {
        if (values.reduce((n, v) => n + String(v).length, 0) > 65536) return '#LIMIT!'
        return values.map((v) => String(v)).join('')
      }
      return '#NAME?'
    }
    const parsePrimary = () => {
      const t = peek()
      if (!t) return 0
      if (t.type === 'number') {
        consume()
        return t.value
      }
      if (t.type === 'string') {
        consume()
        return t.value
      }
      if (t.type === 'op' && (t.value === '+' || t.value === '-')) {
        consume()
        const v = toNumber(parsePrimary())
        return t.value === '-' ? -v : v
      }
      if (t.type === 'paren' && t.value === '(') {
        consume()
        const val = parseComparison()
        if (peek()?.type === 'paren' && peek().value === ')') {
          consume()
        }
        return val
      }
      if (t.type === 'ident') {
        consume()
        if (peek()?.type === 'paren' && peek().value === '(') {
          return callFunction(t.value)
        }
        const upper = t.value.toUpperCase()
        if (upper === 'TRUE') return true
        if (upper === 'FALSE') return false
        const parsed = parseCellKey(t.value)
        if (parsed) {
          const val = evaluateCell(cellKey(parsed.col, parsed.row), cells, nextVisited)
          return val === '' ? 0 : val
        }
        return '#REF!'
      }
      throw new Error('Syntax error')
    }
    const parsePower = () => {
      let left = parsePrimary()
      while (peek()?.type === 'op' && peek().value === '^') {
        consume()
        const right = parsePrimary()
        left = Math.pow(toNumber(left), toNumber(right))
      }
      return left
    }
    const parseMulDiv = () => {
      let left = parsePower()
      while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value
        const right = parsePower()
        if (op === '*') {
          left = toNumber(left) * toNumber(right)
        } else {
          const denom = toNumber(right)
          if (denom === 0) return '#DIV/0!'
          left = toNumber(left) / denom
        }
      }
      return left
    }
    const parseAddSub = () => {
      let left = parseMulDiv()
      while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value
        const right = parseMulDiv()
        left = op === '+' ? toNumber(left) + toNumber(right) : toNumber(left) - toNumber(right)
      }
      return left
    }
    const parseComparison = () => {
      let left = parseAddSub()
      while (peek()?.type === 'op' && ['=', '<', '>', '<=', '>=', '<>', '!='].includes(peek().value)) {
        const op = consume().value
        const right = parseAddSub()
        const ln = toNumber(left)
        const rn = toNumber(right)
        const useNum = !Number.isNaN(ln) && !Number.isNaN(rn)
        const a = useNum ? ln : String(left)
        const b = useNum ? rn : String(right)
        if (op === '=') left = a === b
        else if (op === '<>' || op === '!=') left = a !== b
        else if (op === '<') left = a < b
        else if (op === '>') left = a > b
        else if (op === '<=') left = a <= b
        else if (op === '>=') left = a >= b
      }
      return left
    }
    const result = parseComparison()
    if (budget.left < 0) return '#LIMIT!'
    if (typeof result === 'number' && Number.isNaN(result)) return '#VALUE!'
    return result
  } catch {
    return '#ERROR!'
  }
}
export function formatCellValue(value, format = 'general') {
  if (value === '') return ''
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  if (typeof value === 'string') return value
  if (format === 'currency') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }
  if (format === 'percent') {
    return `${(value * 100).toFixed(1)}%`
  }
  if (format === 'integer') {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0
    }).format(Math.round(value))
  }
  if (format === 'decimal') {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }
  if (Number.isInteger(value)) return String(value)
  return String(Math.round(value * 1e6) / 1e6)
}

export function downloadBlob(content, filename, mimeType) {
  const blob =
    content instanceof Blob
      ? content
      : new Blob([content], {
          type: mimeType
        })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function safeFileName(title) {
  return (
    (title || 'untitled')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'untitled'
  )
}
export function stripHtmlToText(html) {
  const temp = document.createElement('div')
  temp.innerHTML = html
  return temp.textContent || temp.innerText || ''
}
export function exportWriterAsHtml(doc, asWordDoc = false) {
  const body = doc.writer?.html || ''
  const wrapped = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(doc.title)}</title>
<style>
  body { font-family: "DM Sans", Arial, sans-serif; color: #1f2937; line-height: 1.65; max-width: 780px; margin: 40px auto; padding: 0 24px; }
  h1 { font-size: 28px; margin: 16px 0 8px; }
  h2 { font-size: 20px; margin: 18px 0 8px; }
  h3 { font-size: 16px; margin: 14px 0 6px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  td, th { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
  th { background: #f3f4f6; }
</style>
</head>
<body>${body}</body>
</html>`
  const ext = asWordDoc ? 'doc' : 'html'
  const mime = asWordDoc ? 'application/msword;charset=utf-8' : 'text/html;charset=utf-8'
  downloadBlob(wrapped, `${safeFileName(doc.title)}.${ext}`, mime)
}
export function exportWriterAsText(doc) {
  const text = stripHtmlToText(doc.writer?.html || '')
  downloadBlob(text, `${safeFileName(doc.title)}.txt`, 'text/plain;charset=utf-8')
}
export function sheetToCsv(sheet) {
  let maxRow = 0
  let maxCol = 0
  for (let r = 0; r < sheet.rows; r++) {
    for (let c = 0; c < sheet.cols; c++) {
      const k = cellKey(c, r)
      if (sheet.cells[k] && sheet.cells[k].trim() !== '') {
        maxRow = Math.max(maxRow, r)
        maxCol = Math.max(maxCol, c)
      }
    }
  }
  const lines = []
  for (let r = 0; r <= maxRow; r++) {
    const rowVals = []
    for (let c = 0; c <= maxCol; c++) {
      const k = cellKey(c, r)
      const val = sheet.cells[k] ? String(sheetValue(sheet, k)) : ''
      const escaped = /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val
      rowVals.push(escaped)
    }
    lines.push(rowVals.join(','))
  }
  return lines.join('\n')
}
export function parseCsvToCells(text) {
  const rowsData = []
  let row = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cur += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cur)
      cur = ''
    } else if (ch === '\r') {
      continue
    } else if (ch === '\n') {
      row.push(cur)
      rowsData.push(row)
      row = []
      cur = ''
    } else {
      cur += ch
    }
  }
  if (cur !== '' || row.length > 0) {
    row.push(cur)
    rowsData.push(row)
  }
  const cells = {}
  let maxCols = 16
  rowsData.forEach((cols, rIdx) => {
    maxCols = Math.max(maxCols, cols.length + 2)
    cols.forEach((val, cIdx) => {
      if (val !== '') {
        cells[cellKey(cIdx, rIdx)] = val
      }
    })
  })
  return {
    cells,
    rows: Math.max(32, rowsData.length + 10),
    cols: Math.min(26, maxCols)
  }
}
export function exportPresentationAsHtml(title, deck) {
  const palette = {
    light: {
      bg: '#ffffff',
      fg: '#111827',
      sub: '#4b5563',
      accent: '#2563eb'
    },
    slate: {
      bg: '#0f172a',
      fg: '#f8fafc',
      sub: '#cbd5e1',
      accent: '#f97316'
    },
    navy: {
      bg: '#10243e',
      fg: '#f8fafc',
      sub: '#cbd5e1',
      accent: '#38bdf8'
    },
    sand: {
      bg: '#f7f3ed',
      fg: '#1f2937',
      sub: '#57534e',
      accent: '#c2410c'
    }
  }
  const colors = palette[deck.theme] || palette.light
  const slidesHtml = deck.slides
    .map((s, idx) => {
      let inner = ''
      if (s.layout === 'title') {
        inner = `<h1>${escapeHtml(s.title)}</h1><p class="sub">${escapeHtml(s.subtitle)}</p>`
      } else if (s.layout === 'bullets') {
        const items = s.bullets
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => `<li>${escapeHtml(l)}</li>`)
          .join('')
        inner = `<h2>${escapeHtml(s.title)}</h2><ul>${items}</ul>`
      } else if (s.layout === 'columns') {
        inner = `<h2>${escapeHtml(s.title)}</h2><div class="cols"><div>${escapeHtml(s.columnLeft).replace(/\n/g, '<br/>')}</div><div>${escapeHtml(s.columnRight).replace(/\n/g, '<br/>')}</div></div>`
      } else {
        inner = `<h2>${escapeHtml(s.title)}</h2><div class="metric">${escapeHtml(s.metricValue)}</div><p class="sub">${escapeHtml(s.metricLabel)}</p>`
      }
      return `<section class="slide"><div class="num">${idx + 1} / ${deck.slides.length}</div>${inner}${layerHTML(s)}</section>`
    })
    .join('\n')
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { margin: 0; padding: 24px; background: #e5e7eb; font-family: "DM Sans", Arial, sans-serif; }
  .slide { width: 960px; height: 540px; margin: 0 auto 24px; padding: 56px 64px; box-sizing: border-box; background: ${colors.bg}; color: ${colors.fg}; display: flex; flex-direction: column; justify-content: center; position: relative; page-break-after: always; }
  .num { position: absolute; bottom: 20px; right: 28px; font-size: 12px; color: ${colors.sub}; }
  h1 { font-size: 48px; margin: 0 0 16px; line-height: 1.15; }
  h2 { font-size: 32px; margin: 0 0 20px; line-height: 1.2; }
  .sub { font-size: 20px; color: ${colors.sub}; margin: 0; }
  ul { font-size: 20px; line-height: 1.6; padding-left: 28px; color: ${colors.sub}; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; font-size: 18px; line-height: 1.6; color: ${colors.sub}; }
  .metric { font-size: 84px; font-weight: 700; color: ${colors.accent}; margin: 8px 0; }
  @media print { body { background: #fff; padding: 0; } .slide { margin: 0; width: 100vw; height: 100vh; } }
</style>
</head>
<body>${slidesHtml}</body>
</html>`
  downloadBlob(html, `${safeFileName(title)}.html`, 'text/html;charset=utf-8')
}
export function escapeHtml(input) {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export const calcCells = (cells) =>
  new Proxy(
    {},
    {
      get(_, k) {
        return typeof cells[k] === 'string' ? { value: cells[k] } : undefined
      }
    }
  )
export function changeGrid(s, ref, op) {
  const { col, row } = parseCellKey(ref)
  if (op === 'sum') {
    if (!row) throw Error('Pilih baris di bawah data.')
    s.cells[ref] = '=SUM(' + cellKey(col, 0) + ':' + cellKey(col, row - 1) + ')'
    return
  }
  const isCol = op.endsWith('Col'),
    axis = isCol ? 'cols' : 'rows',
    delta = op.startsWith('add') ? 1 : -1
  let order
  if (op === 'sort' || op === 'desc') {
    const base = s.freezeHeader === false ? 0 : 1,
      ids = Array.from({ length: s.rows - base }, (_, i) => i + base)
    order = new Map(
      ids
        .sort(
          (a, b) =>
            (op === 'desc' ? -1 : 1) *
            String(sheetValue(s, cellKey(col, a))).localeCompare(String(sheetValue(s, cellKey(col, b))), 'id', {
              numeric: true
            })
        )
        .map((x, i) => [x, i + base])
    )
  } else {
    if (s[axis] + delta < 1 || s[axis] + delta > (isCol ? 100 : 1000)) throw Error('Batas ukuran tabel.')
    s[axis] += delta
    if (isCol && s.colWidths)
      s.colWidths = Object.fromEntries(
        Object.entries(s.colWidths)
          .filter(([k]) => delta > 0 || +k !== col)
          .map(([k, v]) => [+k >= col ? +k + delta : +k, v])
      )
  }
  for (const name of ['cells', 'styles']) {
    const out = {}
    for (const [k, v] of Object.entries(s[name])) {
      let { col: c, row: r } = parseCellKey(k)
      if (order) r = order.get(r) ?? r
      else if (isCol) {
        if (delta < 0 && c === col) continue
        if (c >= col) c += delta
      } else {
        if (delta < 0 && r === row) continue
        if (r >= row) r += delta
      }
      out[cellKey(c, r)] = v
    }
    s[name] = out
  }
}
export function switchSheet(s, index) {
  const { others = [], index: active = 0, ...current } = s
  const list = others.slice()
  list.splice(active, 0, current)
  if (index === 'add') {
    index = list.length
    list.push({ name: 'Lembar ' + (index + 1), rows: 36, cols: 16, cells: {}, styles: {} })
  }
  if (index === 'delete') {
    if (list.length < 2) throw Error('Sisakan satu lembar.')
    list.splice(active, 1)
    index = Math.min(active, list.length - 1)
  }
  const next = list.splice(index, 1)[0]
  if (!next) throw Error('Lembar tidak tersedia.')
  return { ...next, index, others: list }
}
export const sheetValue = (s, k) =>
  s.engine === 'web' ? Calc.evaluateCell(k, calcCells(s.cells)) : evaluateCell(k, s.cells)
export const cellShown = (s, k) =>
  s.engine === 'web'
    ? Calc.formatCellValue(sheetValue(s, k), s.styles[k] || {})
    : formatCellValue(sheetValue(s, k), s.styles[k]?.format)

export function layerHTML(s) {
  const pct = (x) => Math.max(0, Math.min(100, Number(x) || 0)) + '%'
  const color = (x, f = '#7659ea') => (/^#[a-f0-9]{6}$/i.test(x) ? x : f)
  return (s.elements || [])
    .map((x, i) => {
      const weight = { medium: 500, semibold: 600, bold: 700 }[x.fontWeight] || 400,
        align = ['left', 'right', 'center'].includes(x.textAlign) ? x.textAlign : 'left'
      const style = `position:absolute;overflow:hidden;inset:auto;left:${pct(x.x)};top:${pct(x.y)};width:${pct(x.w)};height:${pct(x.h)};display:block;z-index:2;opacity:${Math.max(0, Math.min(1, Number(x.opacity ?? 1)))};font-size:${Math.min(180, Math.max(6, Number(x.fontSize) || 28)) / 9.6}cqw;font-weight:${weight};font-style:${x.fontStyle === 'italic' ? 'italic' : 'normal'};text-align:${align};line-height:1.2;white-space:pre-wrap;object-fit:cover;border:${x.borderColor ? '1px solid ' + color(x.borderColor) : 'none'};`
      const data = ' data-layer="' + i + '" style="' + style
      if (x.kind === 'image')
        return /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(x.src)
          ? '<img' + data + '" src="' + x.src + '" alt="' + escapeHtml(String(x.alt || '')) + '">'
          : ''
      if (x.kind === 'shape')
        return (
          '<i' +
          data +
          'background:' +
          color(x.bg) +
          ';border-radius:' +
          (x.shape === 'circle' ? '50%' : x.shape === 'rounded' ? '1cqw' : '0') +
          (x.shape === 'line' ? ';max-height:0.4cqw' : '') +
          '"></i>'
        )
      return (
        '<span' +
        data +
        'color:' +
        color(x.color, 'inherit') +
        ';background:' +
        color(x.bg, 'transparent') +
        '">' +
        escapeHtml(String(x.text || '')) +
        '</span>'
      )
    })
    .join('')
}
