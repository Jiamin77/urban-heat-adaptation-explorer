import { loadParks } from './data.js'
import { optimise } from './optimizer.js'
import { icon, signed, cash, smallButton, selectPark } from './ui.js'
import { portfolioCsv } from './csv.js'
import { controls, results } from './charts.js'
import { explorer, zoomMap, enablePan } from './map.js'

const pages = {
  parks: ['map', 'Park explorer', 'Explore heat stress and visitor activity across five public green spaces.'],
  designs: ['chart', 'Design comparison', 'See how different priorities change the ranking of the same four designs.'],
  investment: ['invest', 'Investment optimiser', 'Allocate capital and annual maintenance budgets across all five parks.'],
  robustness: ['pulse', 'Robustness', 'Test whether the same investment choices still make sense under new conditions.']
}
const main = document.querySelector('main')
const nav = document.querySelector('nav')
const guide = document.querySelector('#methods')
const status = document.querySelector('#status')
const defaults = {method:'visitor', resident:60, capital:200000, maintenance:15000}
const neutral = {usage:0, growth:0, heat:0, cost:0}
const map = {site:false, people:false, thermal:true, zoom:1, x:0, y:0}
const settings = {...defaults}
let parks, park, route, saved
let scenario = {...neutral}

function snapshot(pinned) {
  return { settings:{...settings}, original:optimise(parks,settings), pinned }
}

function renderResults() {
  document.querySelector('#results').innerHTML = results(route,parks,park,settings,saved,scenario)
}

function render() {
  const slug = location.hash.slice(1)
  route = Object.hasOwn(pages,slug) ? slug : 'parks'
  const [,title,description] = pages[route]
  document.title = title + ' · Urban Heat Adaptation Investment Explorer'
  nav.innerHTML = Object.entries(pages).map(([key,[glyph,name]])=>
    `<a href="#${key}" ${route===key?'aria-current="page"':''}>${icon(glyph)}${name}</a>`).join('')
  main.innerHTML = `<div class="intro">
    <div><h1>${title}</h1><p>${description}</p></div>
    <div class="context">${route==='designs'?selectPark(parks,park):`<span>${icon('pin',17)}Greater Manchester</span>`}
      <span class="synthetic">Synthetic data</span></div>
    </div>` + (route==='parks'?explorer(parks,park,map):`<div class="grid analytics">
      ${controls(route,settings,scenario)}<div id="results"></div></div>`)
  if (route==='parks') enablePan(map)
  else renderResults()
}

function select(id) {
  park = parks.find(p=>p.id===id)
  zoomMap(map,park,0)
  status.textContent = park.name+' selected'
}

function download() {
  const result = optimise(parks,settings)
  const csv = portfolioCsv(parks,settings,result)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
  link.download = 'synthetic-investment-portfolio.csv'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

function handleClick(event) {
  const button = event.target.closest('[data-action]')
  if (!button) return
  const {action,id} = button.dataset
  switch(action) {
      case 'skip': event.preventDefault(); return main.focus()
    case 'guide': return guide.showModal()
    case 'close': return guide.close()
    case 'csv': return download()
    case 'save':
      saved = snapshot(true)
      scenario = {...neutral}
      location.hash = 'robustness'
      return
    case 'park': select(id); break
    case 'next':
    case 'prev': select(parks[(parks.indexOf(park) + (action==='next'?1:-1) + parks.length) % parks.length].id); break
    case 'plus':
    case 'minus':
    case 'home': zoomMap(map,park,{plus:.5,minus:-.5,home:0}[action]); break
    case 'thermal':
    case 'people': map[action] = !map[action]; break
    case 'city':
    case 'site':
      map.site = action==='site'
      zoomMap(map,park,0)
      break
    case 'method': settings.method = id; break
    case 'reset': Object.assign(settings, defaults); break
    case 'baseline': scenario = {...neutral}; break
    case 'preset': scenario = {...neutral,[id]:{usage:-40,growth:-40,heat:30,cost:20}[id]}; break
    case 'cell': [scenario.usage,scenario.cost] = id.split(',').map(Number); break
    default: return
  }
  const showMap = !!button.closest('.zone-summary')
  render()
  const target = main.querySelector(`[data-action="${action}"]${id?`[data-id="${id}"]`:''}`)
  target?.focus({preventScroll:true})
  if (showMap) main.scrollIntoView()
}

function handleInput(event) {
  const input = event.target
  const key = input.dataset.input
  if (!key) return
  if (key==='park') {
    select(input.value)
    render()
    main.querySelector('select').focus({preventScroll:true})
    return
  }
  const value = Number(input.value)
  input.style.setProperty('--progress',100*(value-input.min)/(input.max-input.min)+'%')
  const output = document.querySelector('#out-'+key)
  if (route==='robustness') {
    scenario[key] = value
    output.textContent = signed(value)
  } else {
    settings[key] = value
    output.textContent = key==='resident'?value+'%':cash(value)
    if (key==='resident') document.querySelector('#manager').textContent = 100-value+'%'
  }
  renderResults()
}

function setupGuide() {
  document.querySelector('#guide').innerHTML = icon('book')+'<span>Methodology</span>'
  document.querySelector('#guide').setAttribute('aria-label','Methodology')
  guide.innerHTML = `<div class="line"><h2 id="guide-title">How the explorer works</h2>${smallButton('close','close','Close')}</div>
    <p>Five fictional parks illustrate public investment decisions. The map, costs, preferences and scores are synthetic. They cannot predict cooling or guide real spending.</p>
      <h3>1. Read the map</h3><p>Peak UTCI is the highest Universal Thermal Climate Index across four zones. Blue bubble area scales with person-minutes, calculated as visitors × mean stay. Turn on both layers to look for overlap.</p>
    <h3>2. Compare the same designs</h3><p>Area and visitor benefits are precomputed illustrative scores on a common 0–100 scale. Residents give 40% each to visitors and accessible seating, and 10% each to area and usable space. Managers reverse these weights. The slider blends the two groups.</p>
    <h3>3. Invest across parks</h3><p>Maximise total points under both budget limits. Each park receives one of four interventions or its existing layout. The search includes every option, even if it ranks lower within a park.</p>
    <h3>4. Test the decision</h3><p>Save the portfolio, then change future conditions. Design-specific sensitivities adjust scores for growth, heat and use. Upkeep changes affect all annual costs equally in percentage terms.</p>
    <p>Regret is the new optimum minus the original portfolio’s score under those same conditions. Relative loss divides this gap by the optimum. If keeping the original choices breaks a budget, regret is undefined.</p>
    <p class="callout">All calculations stay in this tab. Reloading clears the saved portfolio and resets the controls.</p>`
}

try {
  parks = await loadParks()
  park = parks[0]
  saved = snapshot(false)
  setupGuide()
  render()
  document.addEventListener('click',handleClick)
  main.addEventListener('input',handleInput)
  window.addEventListener('hashchange',()=>{
    render()
    main.focus({preventScroll:true})
    window.scrollTo(0,0)
  })
} catch(error) {
  main.textContent = 'The explorer could not start. Check the data files and use the local server or offline edition.'
  console.error(error)
}
