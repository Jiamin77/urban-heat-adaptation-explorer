import { rank, WEIGHTS } from './benefit-engine.js'
import { compare } from './scenario-engine.js'
import { optimise } from './optimizer.js'
import { methods, cash, num, signed, icon, label, go } from './ui.js'

const hints = {
  area: 'Give equal weight to each unit of park area.',
  visitor: 'Give more weight to places where people spend time.',
  preference: 'Blend resident and manager priorities across four criteria.'
}
const criteria = {area:'Cooled area',visitor:'Visitor benefit',space:'Usable space',access:'Accessible seating'}
function slider(key, name, value, min, max, step, format) {
  return `<label class="slider"><span class="line">${name}<output id="out-${key}">${format(value)}</output></span>
    <input data-input="${key}" type="range" aria-label="${name}" min="${min}" max="${max}" value="${value}" step="${step}" style="--progress:${100*(value-min)/(max-min)}%">
    <small class="line"><span>${format(min)}</span><span>${format(max)}</span></small></label>`
}
function assessment(settings) {
  return `<h2>Assessment method</h2>
    <div class="choices">${Object.entries(methods).map(([id,title])=>`<button data-action="method" data-id="${id}" aria-pressed="${id===settings.method}">
      <i></i><span>${title}<small>${hints[id]}</small></span></button>`).join('')}</div>
    ${settings.method==='preference'?`<div class="separate">
      ${slider('resident','Resident weight',settings.resident,0,100,5,n=>n+'%')}
      <p class="muted">Managers receive the remaining <b id="manager">${100-settings.resident}%</b>.</p></div>`:''}`
}
export function controls(route, settings, scenario) {
  if (route === 'robustness') return `<aside class="panel pad controls">
    <div class="line"><h2>Scenario</h2><button data-action="baseline" class="text">${icon('reset',15)} Baseline</button></div>
    <p class="muted">Try a single change or combine factors below.</p>
    <div class="presets">${[['usage','Changed park use'],['growth','Slower tree growth'],['heat','Hotter summer'],['cost','Higher upkeep']].map(([key,name])=>`<button class="btn" data-action="preset" data-id="${key}">${name}</button>`).join('')}</div>
    ${slider('usage','Park use shift',scenario.usage,-60,60,5,signed)}
    ${slider('growth','Tree growth',scenario.growth,-60,40,5,signed)}
    ${slider('heat','Summer heat intensity',scenario.heat,0,50,5,signed)}
    ${slider('cost','Annual maintenance cost',scenario.cost,-30,50,5,signed)}
    <p class="muted">Changes are relative to the saved baseline. Heat intensity is a scenario index.</p></aside>`
  return `<aside class="panel pad controls">
    ${route==='investment'?`<div class="line"><h2>Budget limits</h2><button data-action="reset" class="text">${icon('reset',15)} Reset</button></div>
      ${slider('capital','Capital budget',settings.capital,0,400000,5000,cash)}
      ${slider('maintenance','Annual maintenance',settings.maintenance,0,30000,500,cash)}
      <div class="separate">${assessment(settings)}</div>`:assessment(settings)}
    </aside>`
}
function summary(title, value, caption, style='') {
  return `<div class="metric ${style}"><span>${title}</span><strong>${value}</strong><small>${caption}</small></div>`
}
function rankings(park, settings) {
  const rows = rank(park,settings)
  const winners = Object.keys(methods).map(method=>rank(park,{...settings,method})[0].name)
  const changed = new Set(winners).size > 1
  const r = settings.resident / 100
  return `<section class="panel pad">
    <div class="line"><h2>${park.name}</h2><span class="tag">${methods[settings.method]}</span></div>
    <p class="muted">Ranked by benefit score, out of 100 points</p>
    <div class="bars">${rows.map((d,i)=>`<div class="row">
      <span class="order">${i+1}</span><div><div class="line"><strong>${d.name}</strong><b>${num(d.score)}</b></div>
      <div class="track"><i style="width:${d.score}%"></i></div>
      <small>${cash(d.capital)} capital · ${cash(d.maintenance)} per year</small></div></div>`).join('')}</div>
    <div class="callout">${icon('chart',21)}<div><strong>${changed?'The top design changes with the method':'The same design leads across all methods'}</strong>
      <p>${Object.values(methods).map((method,i)=>`${method} → ${winners[i].toLowerCase()}`).join(' · ')}</p></div></div>
    <div class="actions">${go('investment','Optimise investments')}</div></section>
    <section class="panel pad">
      <h2>Design scores</h2><p class="muted">Synthetic points on a common scale. The percentages show the current stakeholder mix.</p>
      <div class="scroll"><table><thead><tr><th>Intervention</th>${Object.entries(criteria).map(([k,title])=>`<th>${title}<small>${num(100*(WEIGHTS.resident[k]*r+WEIGHTS.manager[k]*(1-r)))}%</small></th>`).join('')}</tr></thead>
      <tbody>${rows.map(d=>`<tr><td>${d.name}</td>${Object.keys(criteria).map(k=>`<td>${d[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    </section>`
}
function budget(name, used, cap) {
  return `<div><div class="line"><strong>${name}</strong><span>${cash(used)} / ${cash(cap)}</span></div>
    <div class="track"><i style="width:${cap?100*used/cap:0}%"></i></div><small>${cash(cap-used)} remaining</small></div>`
}
function portfolio(parks, settings, result) {
  const {choices,capital,maintenance,score,feasibleCount} = result
  const funded = choices.filter(c=>c.id!=='existing').length
  return `<section class="panel pad">
    <div class="line"><h2>Optimal portfolio</h2><span class="tag">${methods[settings.method]}</span></div>
    <div class="metrics">
      ${summary('Total benefit',num(score),'points','highlight')}
      ${summary('Parks funded',funded+' / '+parks.length,'with improvements')}
        ${summary('Feasible portfolios',num(feasibleCount),'of '+num(parks.reduce((total,p)=>total*(p.designs.length+1),1))+' combinations')}
    </div>
    <div class="budgets">${budget('Capital',capital,settings.capital)}${budget('Annual upkeep',maintenance,settings.maintenance)}</div>
    <div class="scroll"><table><thead><tr><th>Park</th><th>Intervention</th><th>Capital</th><th>Per year</th><th>Points</th></tr></thead>
      <tbody>${choices.map((c,i)=>`<tr><td>${label(c.parkId)}${parks[i].name}</td><td>${c.name}</td><td>${cash(c.capital)}</td><td>${cash(c.maintenance)}</td><td>${num(c.score)}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted">All four designs and the existing layout enter the search for each park. A lower-ranked design can free up funds for other parks.</p>
    <div class="actions"><button class="btn" data-action="csv">${icon('download')}Export CSV</button>
      <button class="btn primary" data-action="save">${icon('save')}Save & test robustness</button></div>
    <p class="muted">Saving replaces the baseline for this tab until you reload.</p></section>`
}
function heatmap(parks, settings, original, scenario) {
  const values = [-60,-40,-20,0,20,40,60]
  return `<section class="panel pad">
    <h2>Sensitivity to park use and upkeep</h2>
    <p class="muted">Select a cell to test the relative loss at that combination. Tree growth and heat stay fixed.</p>
    <div class="scroll"><div class="matrix"><span>Upkeep</span>${values.map(u=>`<span>${signed(u)}</span>`).join('')}
    ${[40,20,0,-10,-20].map(cost=>`<span>${signed(cost)}</span>${values.map(usage=>{
      const {relative} = compare(parks,settings,original,{...scenario,cost,usage})
      const value = relative===null?'N/A':relative.toFixed(1)+'%'
      return `<button class="${relative===null?'na':''}" aria-pressed="${scenario.usage===usage && scenario.cost===cost}"
        style="--loss:${Math.min(100,relative*6)}%" data-action="cell" data-id="${usage},${cost}"
        aria-label="Use ${signed(usage)}, upkeep ${signed(cost)}, ${relative===null?'infeasible':value+' loss'}">${value}</button>`
    }).join('')}`).join('')}</div></div>
    <p class="muted">Columns show park use shift. Green to orange shows increasing loss. N/A means the original portfolio exceeds the budget.</p>
    </section>`
}
function robustness(parks, saved, scenario) {
  const {settings,original} = saved
  const {optimal,retained,feasible,regret,relative,changed} = compare(parks,settings,original,scenario)
  const mix = settings.method === 'preference' ? ` (${settings.resident}% residents)` : ''
  return `<section class="panel pad">
    <div class="line"><h2>Decision regret</h2><span class="tag ${!feasible?'bad':''}">${feasible?'Feasible':'Infeasible'}</span></div>
    <p class="muted">${saved.pinned?'Saved':'Default'} baseline · ${methods[settings.method]}${mix} · ${cash(settings.capital)} capital · ${cash(settings.maintenance)}/year
      <a href="#investment">Change portfolio</a></p>
    <div class="metrics">
      ${summary('Re-optimised',num(optimal.score),'points')}
      ${summary('Original retained',num(retained.score),'points')}
      ${summary('Absolute regret',feasible?num(regret):'N/A',feasible?`${num(relative)}% relative loss`:'Over budget',feasible?'highlight':'bad')}
    </div>
    <div class="callout ${feasible?'':'bad'}">${icon('info',20)}<div>
      ${!feasible?`Keeping the original designs would cost ${cash(retained.maintenance)} per year, ${cash(retained.maintenance-settings.maintenance)} over budget. Regret is undefined.`
        :`Both portfolios use the same scenario. Re-optimising changes ${changed} of ${parks.length} decisions and gains ${num(regret)} points.`}
      ${settings.method==='area' && scenario.usage!==0?' Park use has no effect on an area-weighted score.':''}</div></div>
    <div class="scroll"><table><thead><tr><th>Park</th><th>Original design</th><th>Re-optimised design</th><th>Point change</th></tr></thead><tbody>
      ${optimal.choices.map((c,i)=>{
        const old=retained.choices[i]
        return `<tr><td>${label(c.parkId)}${parks[i].name}</td><td>${old.name}</td><td class="${old.id!==c.id?'different':''}">${c.name}</td><td>${num(c.score-old.score)}</td></tr>`
      }).join('')}</tbody></table></div>
    <p class="muted">Annual upkeep is ${cash(retained.maintenance)} if retained and ${cash(optimal.maintenance)} after re-optimisation.</p></section>
    ${heatmap(parks,settings,original,scenario)}`
}
export function results(route, parks, park, settings, saved, scenario) {
  if (route==='designs') return rankings(park,settings)
  if (route==='investment') return portfolio(parks,settings,optimise(parks,settings))
  return robustness(parks,saved,scenario)
}
