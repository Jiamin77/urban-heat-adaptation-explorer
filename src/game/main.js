import { loadParks } from '../data.js'
import { portfolio, perspectives } from './assessment.js'
import { sprout } from './friends.js'
import { begin, move, restore, achievements, eventFor, storageKey, limits } from './state.js'
import { badges, reaction, residents } from './story.js'
import { icon, btn, cash, badgeList } from './ui.js'
import { landing, progress, play } from './play.js'
import { commonTables, decisionLog, report } from './report.js'

const $ = selector => document.querySelector(selector)
const game = $('#game')
const dialog = $('dialog')
const status = $('[role="status"]')
let parks, s, home = true, before = false, sound = false, audio, caps
let reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
let local = true
const startingCaps = () => ({ capital: s.settings.capital, maintenance: s.settings.maintenance })

function store() {
  try {
    if (s) localStorage.setItem(storageKey, JSON.stringify(s))
    else localStorage.removeItem(storageKey)
    local = true
  } catch {
    local = false
  }
}

function chime(earned) {
  if (!sound) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    for (const [i, hz] of (earned ? [523, 659, 784] : [440]).entries()) {
      const t = audio.currentTime + i * .085
      const tone = audio.createOscillator(), gain = audio.createGain()
      tone.frequency.value = hz
      tone.connect(gain).connect(audio.destination)
      gain.gain.setValueAtTime(.04, t)
      gain.gain.exponentialRampToValueAtTime(.0001, t + .2)
      tone.start(t)
      tone.stop(t + .21)
    }
  } catch {
    sound = false
    status.textContent = 'Sound unavailable in this browser.'
  }
}

function toolbar() {
  document.body.classList.toggle('reduce', reduce)
  $('#sound').innerHTML = icon(sound ? 'sound' : 'muted')
  $('#sound').title = sound ? 'Mute sound' : 'Turn on sound'
  $('#sound').setAttribute('aria-pressed', sound)
  $('#save').textContent = local ? (s ? 'Progress saved on this device' : 'Progress saves on this device') : 'Storage unavailable · Keep this tab open'
}

function render() {
  toolbar()
  game.innerHTML = home ? landing(s) : progress(s) + (s.stage === 5 ? report(parks, s, caps) : play(parks, s, before))
}

function modal(name, content) {
  dialog.innerHTML = `<div class="stack"><h2 id="dialog-title">${name}</h2>${content}${btn('close', 'Close', 'plain')}</div>`
  if (!dialog.open) dialog.showModal()
}

function settings() {
  modal('How to play', `<p>Explore the parks, choose your priorities and draft one design per park. Stay within both budgets. Submit to reveal a change before anything is built, then keep or revise your plan.</p>
    <p>Residents and park data are fictional. UTCI is a heat stress index. Points express modelled benefits. Resident comments are scripted and do not change scores.</p>
    <label class="row"><input type="checkbox" data-input="motion" ${reduce ? 'checked' : ''}>Reduce motion</label>
    ${s ? badgeList(s) + `<p class="small">One game saves in this browser when storage is available. Starting a new game replaces it.</p>` +
      btn('restart', 'New game') + btn('erase', 'Clear saved game', 'plain') : ''}`)
}

function start(mode, seed) {
  s = begin(parks, seed, mode)
  caps = startingCaps()
  home = false
  store()
}

function download() {
  const file = new Blob([JSON.stringify(decisionLog(parks, s, caps), null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'cooler-together-' + s.seed + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function announce(previous, action) {
  if (!s || home) return
  const earned = achievements(s).find(x => !previous.includes(x))
  const p = parks.find(p => p.id === s.park)
  let message = ''
  if (action === 'park') message = p.name + '. ' + residents[p.id][2]
  if (action === 'choose' || action === 'undo' || action === 'reset') {
    const totals = portfolio(parks, s.settings, s.plan, eventFor(s)?.effect)
    message = `${reaction(p.id, s.plan[p.id])} ${cash(totals.capital)} capital. ${cash(totals.maintenance)} per year. ${totals.feasible ? 'Within budgets.' : 'Over budget.'}`
  }
  if (earned) {
    const toast = document.createElement('div')
    toast.className = 'toast'
    toast.innerHTML = icon(badges[earned][1]) + ' ' + badges[earned][0]
    $('.toast')?.remove()
    document.body.append(toast)
    setTimeout(() => toast.remove(), 2300)
    message += ' Achievement unlocked. ' + badges[earned][0]
  }
  status.textContent = message
  chime(!!earned)
}

function click(button) {
  const { action, value } = button.dataset
  if (action === 'close') return dialog.close()
  if (action === 'sound') {
    sound = !sound
    chime(false)
    return toolbar()
  }
  if (action === 'settings') return settings()
  if (action === 'erase') return modal('Clear this game?', '<p>This removes the saved decisions and progress from this browser.</p>' + btn('clear', 'Clear progress'))
  if (action === 'restart') return modal('Start a new game?', `<p>Starting a round replaces your saved game. You can keep a copy of a finished report by downloading its decision log first.</p>
    ${btn('start', 'Free play', 'primary')}${btn('workshop', 'Workshop')}`)
  if (action === 'workshop') return modal('Workshop mode', `<p>Choose the round number agreed by your group. Everyone with the same number gets the same event after submission.</p>
    <div class="takeaways">${[1, 2, 3, 4].map(n => btn('round', 'Round ' + n, '', `data-value="${n}"`)).join('')}</div>`)
  if (action === 'download') return download()
  if (action === 'print') return window.print()

  const previous = s ? achievements(s) : []
  const stage = s?.stage
  const id = s?.park
  if (dialog.open) dialog.close()
  before = action === 'before' && !before
  if (action === 'clear') {
    s = null
    home = true
    store()
  } else if (action === 'home') home = true
  else if (action === 'resume') home = false
  else if (action === 'start') start('free', Math.floor(Math.random() * 4294967295) + 1)
  else if (action === 'round') start('workshop', Number(value))
  else if (action === 'caps') {
    caps = value === 'mine' ? startingCaps() : value === 'zero' ? { capital: 0, maintenance: 0 } :
      { capital: limits.capital[1], maintenance: limits.maintenance[1] }
  } else if (action !== 'before') {
    s = move(parks, s, action, action === 'reflection' ? Number(value) : value)
    if (s.stage === 5 && stage !== 5) caps = startingCaps()
    store()
  }
  render()
  const jump = home || stage !== s.stage || ['resume', 'round', 'start', 'revise'].includes(action)
  if (jump) {
    game.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  } else {
    const match = [...game.querySelectorAll('[data-action]')].find(el =>
      el.dataset.action === action && el.dataset.value === value && !el.disabled)
    const target = match || (action === 'perspectives' ? $('.common input') : game)
    target.focus({ preventScroll: true })
    if (action === 'park' && id !== s.park && matchMedia('(max-width: 800px)').matches) {
      $(s.stage === 0 ? '.tour > :last-child' : '.board').scrollIntoView({ block: 'start' })
    }
  }
  announce(previous, action)
}

function input(el) {
  const key = el.dataset.input
  if (!key) return
  if (key === 'motion') {
    reduce = el.checked
    return toolbar()
  }
  const value = el.valueAsNumber
  el.parentElement.querySelector('output').textContent = key === 'resident' ? value + '%' : cash(value)
  if (key.startsWith('lab-')) {
    caps[key.slice(4)] = value
    $('#agreements').innerHTML = commonTables(parks, perspectives(parks, caps))
  } else {
    s = move(parks, s, key, value)
    store()
    toolbar()
  }
}

loadParks().then(data => {
  parks = data
  try {
    s = restore(parks, localStorage.getItem(storageKey))
  } catch {
    local = false
  }
  if (s) caps = startingCaps()
  $('.wordmark').innerHTML = `<span>${sprout('happy')}</span>Cooler Together`
  $('#settings').innerHTML = icon('settings')
  render()
  document.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]')
    if (button) click(button)
  })
  document.addEventListener('input', e => input(e.target))
}).catch(error => {
  game.innerHTML = '<p>Unable to load the game. Reload the page or use the offline edition.</p>'
  console.error(error)
})
