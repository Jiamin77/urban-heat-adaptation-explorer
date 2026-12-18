import { achievements, limits } from './state.js'
import { badges } from './story.js'
import { sprout } from './friends.js'

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7', back: 'M20 12H4m7-7-7 7 7 7', check: 'm4 12 5 5L20 6',
  leaf: 'M6 18C-1 6 15 6 20 3c0 11-3 19-14 15Zm-3 3 11-11',
  trees: 'M10 20v-8m-3-1 3 4 4-5m-8 6C2 15 1 10 5 8a5 5 0 0 1 10-1c5 2 4 9-1 9M4 21h16',
  seating: 'M2 9 12 3l10 6H2Zm3 1v11m14-11v11m-11-7h8m-8 3h8m-7 0v3m6-3v3',
  path: 'M2 9h20l-3-5H5L2 9Zm2 0v11m16-11v11m-10-8L7 21m7-9 3 9',
  relocate: 'M5 5h14v5H5zm-2 8h18M6 13v3m12-3v3M6 20h12m-3-2 3 2-3 2',
  existing: 'M2 17q5-11 10-5 6-10 10 5H2ZM8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 8q-5-3-5 2v4l-1 3h7M8 12h6',
  people: 'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-10 12a6 6 0 0 1 12 0M16 5a4 4 0 0 1 0 7m1 3q5 0 5 5',
  time: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  year: 'M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4m-8 7h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  eye: 'M2 12Q12-3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  heart: 'M12 21C-8 8 7-2 12 7c5-9 20 1 0 14Z',
  muted: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',
  settings: 'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  undo: 'M3 11h11a6 6 0 0 1 0 12M8 6l-5 5 5 5', lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3'
}
export const icon = (id, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
export const cash = n => '£' + n.toLocaleString('en-GB')
export const pts = n => n.toFixed(2)
export const btn = (action, label, type = '', attr = '') => `<button data-action="${action}" class="btn ${type}" ${attr}>${label}</button>`
export const selected = (value, current) => `data-value="${value}" aria-pressed="${value === current}"`
export const title = (name, text) => `<div class="intro"><h1>${name}</h1><p>${text}</p></div>`
export const tip = (text, mood = 'curious') => `<div class="tip"><span class="mini">${sprout(mood)}</span><div><b>Sprout</b><p>${text}</p></div></div>`
export function budgetInput(key, n, prefix = '') {
  const [min, max, step] = limits[key]
  return `<label class="slider">${key === 'capital' ? 'Capital' : 'Annual upkeep'} <output>${cash(n)}</output>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${n}" data-input="${prefix + key}"></label>`
}
export function badgeList(s) {
  return `<div class="badges">${achievements(s).map(key => {
    const [name, glyph, text] = badges[key]
    return `<span title="${text}">${icon(glyph, 17)}${name}</span>`
  }).join('')}</div>`
}
