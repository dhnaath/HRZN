function icon(name, size = 18) {
  return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.Circle}</svg>`
}
const brand = `<svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke-width="3.25" transform="rotate(-31 20 20)"><ellipse cx="20" cy="20" rx="17" ry="16.5" stroke="#c8c2ff"/><ellipse cx="20" cy="20" rx="17" ry="9.7" stroke="#a698ff"/><ellipse cx="20" cy="20" rx="17.7" ry="3.1" stroke="#7e6aff"/></g></svg>`
const productLockup = `<span class="productLockup"><strong>MRDN</strong><span>Meridian</span></span>`
const faces = {
  ayu: ['#caaff9', '#edac7b', '#2b1c2d', '#6b53c9', 1],
  nara: ['#fcd39a', '#f6b78d', '#40212c', '#bc4f30', 2],
  rio: ['#a6cdf8', '#d69058', '#202032', '#245490', 3],
  dimas: ['#a2e3cf', '#dc9563', '#282432', '#195458', 4],
  salma: ['#efb4d3', '#b56644', '#61457c', '#834968', 5],
  bima: ['#f5c08a', '#a45335', '#291924', '#935832', 6],
  lani: ['#9bc4de', '#ffd6ac', '#643721', '#2959aa', 2]
}
function portrait(id) {
  if (!faces[id]) return '<b>' + h((person(id)?.name || '?').slice(0, 2).toUpperCase()) + '</b>'
  const [back, skin, hair, shirt, n] = faces[id],
    girls = [1, 2, 5].includes(n)
  const cut = [
    '',
    'M13 29Q6 7 22 5Q39 0 46 16L43 26Q34 26 21 15L13 29',
    'M12 27C1 1 29 1 33 6Q53 6 44 28Q38 25 36 15Q19 18 12 27',
    'M12 27Q3 10 13 10Q15 -1 26 6Q38 -2 41 7Q51 7 44 27L41 21L38 15Q20 23 16 17L14 27',
    'M12 29Q5 2 30 5L43 4L41 9Q51 16 44 27L38 16Q32 20 19 17L14 29',
    'M10 33Q5 7 26 6Q47 3 47 30Q39 16 24 14Q20 21 10 33',
    'M12 28Q2 23 9 16Q8 8 16 8Q21 -1 28 5Q35 0 40 7Q50 7 47 16Q51 24 44 27L40 17Q29 20 15 15L13 28'
  ][n]
  return `<svg role="presentation" viewBox="0 0 56 56"><path fill="${back}" d="M0 0h56v56H0z"/>${girls ? `<path fill="${hair}" d="M10 21C8 -4 45 -4 46 21Q48 37 53 45Q30 61 3 44Q8 38 10 21"/>` : ''}<path fill="${shirt}" d="M3 58Q5 44 24 44H33Q51 46 53 58"/><path fill="${skin}" d="M23 37V47Q28 53 34 47V37"/><path fill="#69291c" opacity=".28" d="M23 39L34 38V42L23 46"/><g transform="rotate(${n % 2 === 0 ? 4 : -5} 28 28)"><ellipse fill="${skin}" cx="13" cy="29" rx="4" ry="5"/><ellipse fill="${skin}" cx="43" cy="29" rx="4" ry="5"/><path fill="${skin}" d="M12 23Q11 7 28 8Q46 6 44 26L42 33Q39 43 29 43Q17 42 14 33Z"/><path fill="${hair}" d="${cut}"/><path stroke="#432330" stroke-width="1.6" stroke-linecap="round" fill="none" d="M19 24Q22 22 25 24M32 24Q35 22 38 24"/><g fill="#341c28"><ellipse cx="22" cy="28" rx="1.4" ry="2"/><ellipse cx="35" cy="28" rx="1.4" ry="2"/></g><path d="M28 28L27 32H29" stroke="#8c3c27" fill="none" opacity=".5" stroke-linecap="round"/><path d="M24 34Q28 41 34 34" fill="white" stroke="#843f37" stroke-width="1.2" stroke-linejoin="round"/>${[3, 1].includes(n) ? '<path stroke="#322239" fill="none" stroke-width="1.6" d="M15 26Q20 24 26 26Q27 34 21 33Q15 33 15 26M31 26Q36 24 42 26Q42 34 36 33Q31 33 31 26M26 27H31"/>' : ''}${girls ? '<g fill="#ffdc79"><circle cx="12" cy="33" r="2"/><circle cx="44" cy="33" r="2"/></g>' : ''}</g></svg>`
}
function av(id, size = 36, status = false) {
  const u = person(id)
  return `<span title="${h(u?.name)}" class="av" style="--size:${size}px">${portrait(id)}${status ? `<i class="presence ${u?.status}"></i>` : ''}</span>`
}
function pile(ids, n = 3, size = 26) {
  return `<span class="pile">${ids
    .slice(0, n)
    .map((x) => av(x, size))
    .join(
      ''
    )}${ids.length > n ? `<span class="more" style="--size:${size}px">+${ids.length - n}</span>` : ''}</span>`
}
function orbitArt() {
  return `<div aria-hidden="true" class="sculpture">${Array.from({ length: 29 }, (_, i) => `<i style="--i:${i};--a:${(i * 0.028 + 0.18).toFixed(2)}"></i>`).join('')}</div>`
}
function pageSlide(s, theme, mini = false) {
  const text = (t) => h(t).replaceAll('\n', '<br>')
  const content =
    s.layout === 'title'
      ? `<strong>${text(s.title)}</strong><span>${text(s.subtitle)}</span>`
      : `<strong class="smaller">${text(s.title)}</strong>` +
        (s.layout === 'bullets'
          ? `<ul>${s.bullets
              .split('\n')
              .map((t) => '<li>' + h(t) + '</li>')
              .join('')}</ul>`
          : s.layout === 'metric'
            ? `<b>${text(s.metricValue)}</b><span>${text(s.metricLabel)}</span>`
            : `<div class="columns"><span>${text(s.columnLeft)}</span><span>${text(s.columnRight)}</span></div>`)
  const t = deckColors[s.themeId],
    bg = cssColor(s.bgOverride, t?.bg || '')
  return `<div style="${bg ? 'background:' + bg + ';' : ''}${t?.text ? 'color:' + t.text : ''}" class="slide ${h(theme)} ${mini ? 'mini' : ''} ${s.layout === 'title' ? 'cover' : ''}">${s.layout === 'title' && theme === 'orbit' ? orbitArt() : ''}<div>${s.free ? '' : content}</div>${layerHTML(s)}</div>`
}
