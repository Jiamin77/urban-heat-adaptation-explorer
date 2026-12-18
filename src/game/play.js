import { basemap } from '../basemap.js'
import { optionsFor } from '../optimizer.js'
import { portfolio } from './assessment.js'
import { eventFor, stages } from './state.js'
import { residents, reaction, roles, methods } from './story.js'
import { icon, btn, selected, title, tip, budgetInput, cash, pts } from './ui.js'
import { parkArt } from './park-art.js'
import { sprout, portrait } from './friends.js'

const city = basemap()
const go = icon('arrow')
const back = btn('back', icon('back') + 'Back', 'plain')
const sky = `<svg class="sky" aria-hidden="true" viewBox="0 0 760 490">
  <defs><path id="cloud" d="M0 0 Q-8-16 19-17C19-53 80-63 86-23Q117-30 124 0Z"/></defs>
  <circle cx="576" cy="103" r="63" fill="#f8d389"/><g fill="#fffef8" stroke="#e2e6d6" stroke-width="1.2">
  <use href="#cloud" x="568" y="142"/><use href="#cloud" transform="translate(92 124) scale(.78)"/><use href="#cloud" transform="translate(233 86) scale(.39)"/></g>
  <path d="M425 50q8-6 15 4 5-12 15-11M465 27q5-4 10 3 3-8 10-7M494 69q5-4 10 3 3-8 10-7" fill="none" stroke="#67847a" stroke-width="3" stroke-linecap="round"/>
  <g fill="#99b968"><path d="M625 386q-3-24 26-21-1 15-26 21M152 424q-22 1-25-16 23-2 25 16M48 211q-14 2-20-14 17-4 20 14"/></g></svg>`

export function landing(save) {
  const stats = [['trees', '5 parks', 'to look after'], ['coin', '£200,000', 'to invest'], ['year', '20 years', 'to plan for'], ['time', '10–15 min', 'to play']]
  return `<section class="hero">
    <div class="copy">
      <div class="eyebrow">${icon('leaf', 17)} A little city, a cooler future</div>
      <h1>Cooler<br><span>Together<svg aria-hidden="true" viewBox="0 0 360 20"><path d="M3 15Q154-8 348 10Q162 6 3 19Z" fill="#ecba58"/></svg></span></h1>
      <h2>The Urban Heat Adaptation Challenge</h2>
      <p>Five parks. One community. A changing climate.</p>
      <div class="row actions">${save
        ? btn('resume', 'Continue ' + go, 'primary') + btn('restart', 'New game')
        : btn('start', 'Start playing ' + go, 'primary') + btn('workshop', icon('people') + ' Workshop')}</div>
      ${save ? `<p class="small">Saved · ${save.mode === 'workshop' ? 'Workshop ' + save.seed : 'Free play'} · ${stages[save.stage]}</p>` : ''}
    </div>
    <div class="hero-art">${sky}${parkArt('A', 'seating')}<div class="hello"><div>Hi, I’m Sprout!</div>${sprout('happy')}</div></div>
  </section>
  <div class="stats card">${stats.map(([id, n, t]) => `<div><span class="chip">${icon(id, 26)}</span><div><strong>${n}</strong><span>${t}</span></div></div>`).join('')}</div>`
}

export function progress(s) {
  return `<ol class="progress" aria-label="Game progress">${stages.map((label, i) =>
    `<li ${s.stage === i ? 'aria-current="step"' : ''} class="${s.stage > i ? 'done' : ''}"><span>${s.stage > i ? icon('check', 14) : i + 1}</span>${label}</li>`).join('')}</ol>`
}

function resident(p, id = 'existing') {
  const [name, who] = residents[p.id]
  return `<div class="resident"><span>${portrait(p.id)}</span><div><strong>${name}</strong> <small>${who}</small>
    <p>“${reaction(p.id, id)}”</p></div></div>`
}

function tour(parks, s, p) {
  const next = parks.find(q => !s.visited.includes(q.id))
  return `<section class="split tour">
    <div class="card stack">
      <div class="row spread"><h1>Meet the neighbours</h1><b class="pill">${s.visited.length} / 5 met</b></div>
      <p>Choose a park on the map to hear a local story.</p>
      <div class="map"><svg aria-hidden="true" viewBox="0 0 1000 660">${city}</svg>
        ${parks.map(q => {
          const [lon, lat] = q.centre
          return `<button data-action="park" ${selected(q.id, p.id)} class="pin ${s.visited.includes(q.id) ? 'visited' : ''}" style="left:${50 + (lon + 2.242) / .0006}%;top:${50 - (lat - 53.48) / .0002376}%">
            <b>${s.visited.includes(q.id) ? icon('check', 18) : q.id}</b><span>${q.name}</span></button>`
        }).join('')}</div>
      ${tip(next ? 'I’m Sprout, your planning companion. These five parks are fictional. Who needs shade, and where?' : 'You’ve heard from all five neighbours. Which needs will shape your plan?', next ? 'happy' : 'proud')}
    </div>
    <div class="card stack">
      <div class="row spread"><h2>${p.name}</h2><small>${p.ha} ha · ${p.cover}% canopy</small></div>
      <div class="scene">${parkArt(p.id)}</div>
      ${resident(p)}<p>${p.note}</p>
      <div class="row spread"><small>Peak UTCI ${p.peak.toFixed(1)}°C · ${p.total.toLocaleString('en-GB')} person-minutes</small></div>
      <div class="row actions">${next ? btn('park', 'Next park ' + go, 'primary', `data-value="${next.id}"`) : ''}${btn('next', 'Set priorities ' + go, next ? 'plain' : 'primary')}</div>
    </div>
  </section>`
}

function priorities(s) {
  const { method, resident, capital, maintenance } = s.settings
  return `${title('What matters to you?', 'Choose a point of view and how to measure benefit. Your role gives you a prompt. You set the scoring rule.')}
  <div class="roles">${Object.entries(roles).map(([id, [name, hint]]) =>
    btn('role', `<span>${portrait(id)}</span><strong>${name}</strong><small>${hint}</small>`, 'role', selected(id, s.role))).join('')}</div>
  <div class="split priorities">
    <section class="card stack"><h2>Measure benefit</h2>
      ${Object.entries(methods).map(([id, [name, note]]) => btn('method', `<span><b>${name}</b><small>${note}</small></span><i></i>`, 'choice', selected(id, method))).join('')}
      ${method === 'preference' ? `<label class="slider">Resident share <output>${resident}%</output><input type="range" data-input="resident" value="${resident}" min="0" max="100"></label>
        <small>The balance goes to managers. Residents weight visitor use and access more. Managers weight area and usable space more.</small>` : ''}
    </section>
    <section class="card stack"><h2>Your two budgets</h2><p>Plan for the next 20 years. Construction is paid once. Upkeep must fit each year.</p>
      ${budgetInput('capital', capital)}${budgetInput('maintenance', maintenance)}
      <div class="row spread">${back}${btn('next', 'Start planning ' + go, 'primary')}</div>
    </section>
  </div>`
}

function meters(totals, settings) {
  return `<div class="meters">${['capital', 'maintenance'].map(key => {
    const amount = totals[key], cap = settings[key], left = cap - amount
    return `<div class="meter ${left < 0 ? 'over' : ''}"><span class="chip">${icon(key === 'capital' ? 'coin' : 'year', 23)}</span><div>
      <div class="row spread"><b>${key === 'capital' ? 'Capital' : 'Annual upkeep'}</b><strong>${cash(Math.abs(left))} ${left < 0 ? 'over' : 'left'}</strong></div>
      <div class="bar"><div style="width:${Math.min(100, amount * 100 / (cap || 1))}%"></div></div>
      <small>${cash(amount)} of ${cash(cap)}</small></div></div>`
  }).join('')}</div>`
}

function reveal(parks, s) {
  const e = eventFor(s)
  const before = portfolio(parks, s.settings, s.original)
  const now = portfolio(parks, s.settings, s.original, e.effect)
  return `<section class="event card stack"><div class="event-art"><span>${sprout(now.feasible ? 'warm' : 'concerned')}</span><span class="chip">${icon(e.icon, 40)}</span></div>
    <span class="eyebrow">A change before construction</span><h1>${e.title}</h1>
    <b class="pill">${e.metric}</b><p>${e.text}</p>
    <div class="compare"><div>Original benefit<strong>${pts(before.score)} → ${pts(now.score)} pts</strong></div>
    <div>Annual upkeep<strong>${cash(before.maintenance)} → ${cash(now.maintenance)}</strong></div></div>
    <p class="${now.feasible ? '' : 'warn'}">${now.feasible ? 'Your plan still fits. Would you keep it or make changes?' : `You’re ${cash(now.maintenance - s.settings.maintenance)} over the annual limit. Revise your plan or retain it for review as infeasible.`}</p>
    <div class="row actions">${btn('retain', 'Retain original')}${btn('revise', 'Revise plan ' + go, 'primary')}</div>
  </section>`
}

function planning(parks, s, p, before) {
  const e = eventFor(s)
  const totals = portfolio(parks, s.settings, s.plan, e?.effect)
  const options = optionsFor(p, s.settings, e?.effect)
  const current = s.plan[p.id]
  const observe = s.stage === 3
  const choices = options.slice(1).concat(options[0])
  const active = totals.choices.find(c => c.parkId === p.id)
  const allowed = totals.feasible ? '' : 'disabled'
  const hint = totals.feasible ? roles[s.role][1] : 'Your draft is over budget. Try a smaller upgrade or keep a park as it is.'
  return `<div class="board-top">
      <div><h1>${observe ? 'Review your plan' : e ? 'Adapt your plan' : 'Plan your parks'}</h1>
      <p>${e ? e.metric : methods[s.settings.method][0] + ' · 20-year plan'}</p></div>
      ${meters(totals, s.settings)}
    </div>
    <div class="parkbar" role="group" aria-label="Choose park">${parks.map(q =>
      btn('park', `<b>${q.id}</b><span>${q.name}</span>${s.plan[q.id] !== 'existing' ? icon('check', 16) : ''}`, '', selected(q.id, p.id))).join('')}</div>
    <section class="split board">
      <div class="card scene-card">
        <div class="row spread"><h2>${p.name}</h2><span class="pill">${before ? 'Before' : active.name}</span></div>
        <div class="scene">${parkArt(p.id, before ? 'existing' : current)}
          ${current !== 'existing' ? btn('before', icon('eye', 17) + (before ? 'Show plan' : 'Show before'), 'peek', `aria-pressed="${before}"`) : ''}</div>
        ${resident(p, before ? 'existing' : current)}
      </div>
      <div class="card stack options">
        ${observe
          ? `<h2>Across the neighbourhood</h2><p>Compare each park with its existing layout before you save.</p>
            ${totals.choices.map((c, i) => btn('park', `<b>${parks[i].name}</b><span>${c.name}</span>`, 'choice overview', selected(c.parkId, p.id))).join('')}
            <strong>${pts(totals.score)} benefit points · ${totals.choices.filter(c => c.id !== 'existing').length} upgrades</strong>`
          : `<div class="row spread"><h2>Choose one design</h2>${btn('undo', icon('undo', 16) + ' Undo', 'plain', s.history.length ? '' : 'disabled')}</div>
            ${choices.map(c => btn('choose', `<span class="chip">${icon(c.id, 23)}</span><span><b>${c.name}</b>
              <small>${cash(c.capital)} · ${cash(c.maintenance)}/yr</small></span><strong>${pts(c.score)} pts</strong><i></i>`, 'choice', selected(c.id, current))).join('')}
            <small>${e ? 'Original here · ' + options.find(c => c.id === s.original[p.id]).name : 'A new choice replaces the previous one at this park.'}</small>`}
      </div>
    </section>
    <div class="board-foot row spread">${tip(observe ? 'Save your first plan to reveal a future event. Your priorities and budgets will be fixed.' : hint, totals.feasible ? 'happy' : 'concerned')}
      <div class="row actions">${e ? btn('reset', 'Restore original', 'plain') : back}
        ${observe ? btn('seal', icon('lock') + ' Save & reveal', 'primary') : e
          ? btn('retain', 'Retain original') + btn('finish', 'Finish ' + go, 'primary', allowed)
          : btn('next', 'Review plan ' + go, 'primary', allowed)}</div>
    </div>`
}

export function play(parks, s, before) {
  const p = parks.find(q => q.id === s.park)
  if (s.stage === 0) return tour(parks, s, p)
  if (s.stage === 1) return priorities(s)
  if (s.stage === 4 && !s.adapting) return reveal(parks, s)
  return planning(parks, s, p, before)
}
