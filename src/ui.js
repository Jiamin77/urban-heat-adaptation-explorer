const paths = {
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
  chart:'M4 3v17h17 M8 6h10M8 11h6M8 16h12',
  invest:'M3 21h18M5 18h14M6 10v5m6-5v5m6-5v5M2 7h20L12 2z',
  pulse:'M2 12h5l3-9 4 18 3-9h5',
  book:'M12 6C8 3 4 4 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15',
  info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 11v6m0-10v.3',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  area:'M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5M8 8h8v8H8z',
  trees:'M12 17v5M6 17a4 4 0 0 1-1-8 7 7 0 0 1 14 0 4 4 0 0 1-1 8z',
  temp:'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 10v7m6-12h2m-2 4h2',
  people:'M14 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M16 4a3.5 3.5 0 0 1 0 7m1 4c4 0 5 3 5 6',
  prev:'M14 6l-6 6 6 6',next:'M10 6l6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',
  plus:'M4 12h16M12 4v16',minus:'M4 12h16',close:'M5 5l14 14M19 5L5 19',
  home:'M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.1',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',check:'M4 12l5 5 11-11',
  save:'M5 3h12l3 3v15H4V3h1m3 0v6h8V3M8 21v-8h8v8',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  sliders:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zM12 15h4v4h-4z'
}
export function icon(id, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
}
export const methods = { area: 'Area-weighted', visitor: 'Visitor-weighted', preference: 'Stakeholder preferences' }
export const num = n => n.toLocaleString('en-GB', {maximumFractionDigits:2})
export const cash = n => `£${num(n)}`
export const signed = n => `${n > 0 ? '+' : ''}${n}%`
export const label = id => `<span class="letter">${id}</span>`
export const go = (route, text) => `<a class="btn primary" href="#${route}">${text} ${icon('arrow')}</a>`
export function smallButton(action, glyph, title, disabled=false) {
  return `<button data-action="${action}" class="mini" aria-label="${title}" title="${title}" ${disabled ? 'disabled' : ''}>${icon(glyph)}</button>`
}
export const selectPark = (parks, park) => `<label class="selector">${icon('pin')}<select aria-label="Select park" data-input="park">${parks.map(p => `<option value="${p.id}" ${p.id===park.id?'selected':''}>${p.name}</option>`).join('')}</select></label>`
