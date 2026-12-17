import { basemap } from './basemap.js'
import { landscape } from './landscape.js'
import { icon, num, smallButton, go } from './ui.js'

const city = basemap()
const heat = t => t < 32 ? '#f4cd64' : t < 34 ? '#f5ac45' : t < 36 ? '#f48a45' : t < 38 ? '#ee6043' : '#cb3543'
const cityPoint = ([lon,lat]) => [500 + (lon+2.242)/.00006, 330 - (lat-53.48)/.000036]
function parkSite(park, thermal) {
  const [lon,lat] = park.centre
  const scale = Math.sqrt(park.ha * 10000 / 5000)
  const path = geometry => geometry.coordinates[0].map(([x,y]) =>
    `${500+(x-lon)*66400*8.4/scale},${330-(y-lat)*111200*8.4/scale}`).join(' ')
  const trees = [[160,185],[198,175],[232,186],[270,185],[320,162],[305,203],[388,174],[173,292],[165,338],[204,477],[248,483],[282,500],[326,490],[601,499],[663,497],[832,456],[849,412],[820,232],[760,184],[729,167]]
  return `<rect width="1000" height="660" fill="#edf1e9"/>
    <polygon points="${path(park.geometry)}" stroke="#659478" stroke-width="12" fill="#c5deaa"/>
    ${park.zones.map(zone => `<polygon points="${path(zone.geometry)}" fill="${thermal ? heat(zone.utci) : '#acd6a1'}" fill-opacity=".73" stroke="#fffbee" stroke-width="8"/>`).join('')}
    <path d="M144 339Q360 298 528 343T878 329 M519 85Q541 210 527 340T500 575" stroke="#fff8e2" fill="none" stroke-width="15"/>
    ${trees.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%4*4+14}" fill="${i%2?'#3e895e':'#64a35b'}" stroke="#458a5e" opacity=".8"/>`).join('')}
    ${[567,626,685,744].map(x => `<path d="M${x} 375h35m-35 6h35" stroke="#704e34" stroke-width="4"/>`).join('')}`
}
function layerButton(action, title, active, glyph) {
  return `<button class="layer" data-action="${action}" aria-pressed="${active}">${icon(glyph,16)}${title}</button>`
}
function marker(park, selected, state) {
  const [x,y] = cityPoint(park.centre)
  const {thermal, people} = state
  return `<button class="marker ${selected?'selected':''}" style="left:${x/10}%;top:${y/6.6}%;--heat:${heat(park.peak)};--size:${Math.round(Math.sqrt(park.total)*2.55)}px" data-action="park" data-id="${park.id}" aria-pressed="${selected}" aria-label="${park.name}, ${park.peak}°C peak UTCI, ${num(park.total)} person-minutes">
    ${thermal?'<span class="hotspot"></span>':''}${people?'<span class="bubble"></span>':''}
    <span class="point">${park.id}</span>
      <span class="mapname">${park.name}${thermal?`<b>${park.peak.toFixed(1)}°</b>`:''}${people?`<small>${num(park.total)} person-min</small>`:''}</span>
  </button>`
}
function zoneLabel(zone, index, state) {
  return `<div class="marker zone" style="left:${index%2?68:33}%;top:${index>1?66:36}%;--size:${Math.round(Math.sqrt(zone.personMinutes)*3.4)}px">
    ${state.people?'<span class="bubble"></span>':''}
    <span class="mapname">${zone.name}${state.thermal?`<b>${zone.utci.toFixed(1)}°</b>`:''}
    ${state.people?`<small>${zone.visitors} × ${zone.minutes} min = ${zone.personMinutes}</small>`:''}</span></div>`
}
function mapPanel(parks, park, state) {
  const {site,thermal,people,zoom} = state
  return `<section class="panel map-panel" aria-label="Spatial explorer">
    <div class="map-tools">
      <div class="segmented">
        ${layerButton('city','All parks',!site,'map')}${layerButton('site','Park plan',site,'layers')}
      </div>
      <div class="toggles">${layerButton('thermal','Heat stress',thermal,'temp')}${layerButton('people','Visitors',people,'people')}</div>
    </div>
    <div class="map-frame">
      <div class="plot" style="width:${zoom*100}%;height:${zoom*100}%;left:${state.x}%;top:${state.y}%">
        <svg aria-hidden="true" viewBox="0 0 1000 660" width="100%" height="100%" preserveAspectRatio="none">${site?parkSite(park,thermal):city}</svg>
        ${site ? park.zones.map((z,i)=>zoneLabel(z,i,state)).join('') : parks.map(p=>marker(p,p===park,state)).join('')}
      </div>
      <div class="zoom">${smallButton('plus','plus','Zoom in',zoom>=2.5)}${smallButton('minus','minus','Zoom out',zoom<=1)}${smallButton('home','home','Reset map view')}</div>
      <div class="legend">
        ${thermal?`<div><strong>${site?'Zone':'Peak'} UTCI</strong><span>29°C</span><i></i><span>39°C</span></div>`:''}
        ${people?'<div><em></em><strong>Visitor use</strong> Person-minutes</div>':''}
        ${!thermal&&!people?'Base map · No data layers':''}
      </div>
      <span class="credit">${site?park.name+' · ':''}Illustrative map</span>
    </div>
  </section>`
}
function details(park) {
  const stats = [['area','Park area',park.ha.toFixed(2)+' ha'],['trees','Tree cover',park.cover+'%'],
    ['temp','Peak UTCI',park.peak.toFixed(1)+'°C'],['people','Person-minutes',num(park.total)]]
  return `<aside class="panel detail">
    <div class="art">${landscape(park.id)}<span>Park ${park.id}</span></div>
    <div class="inner">
      <div class="line"><div><h2>${park.name}</h2><p>${park.use}</p></div>
        <div class="arrows">${smallButton('prev','prev','Previous park')}${smallButton('next','next','Next park')}</div></div>
      <div class="stats">${stats.map(([glyph,name,value])=>`<div class="${glyph}"><small>${icon(glyph,16)}${name}</small><strong>${value}</strong></div>`).join('')}</div>
      <p class="note">${park.note}</p>
      ${go('designs','Compare designs')}
    </div>
  </aside>`
}
export function explorer(parks, park, state) {
  return `<div class="grid explore">${mapPanel(parks,park,state)}${details(park)}</div>
    <section class="panel pad zone-summary">
      <div class="line"><h2>${park.name} by zone</h2><button class="btn" data-action="${state.site?'city':'site'}">${icon('layers',16)}${state.site?'Show all parks':'View park plan'}</button></div>
      <div class="scroll"><table><thead><tr><th>Zone</th><th>UTCI</th><th>Visitors</th><th>Mean stay</th><th>Person-minutes</th></tr></thead>
      <tbody>${park.zones.map(z=>`<tr><td>${z.name}</td><td><i class="swatch" style="background:${heat(z.utci)}"></i>${z.utci.toFixed(1)}°C</td><td>${z.visitors}</td><td>${z.minutes} min</td><td>${num(z.personMinutes)}</td></tr>`).join('')}</tbody></table></div>
      <p class="muted">UTCI measures outdoor thermal stress. Person-minutes combine the number of visitors and how long they stay in each zone.</p>
    </section>`
}
export function zoomMap(state, park, delta) {
  const point = state.site ? [500,330] : cityPoint(park.centre)
  state.zoom = delta ? Math.max(1,Math.min(2.5,state.zoom+delta)) : 1
  state.x = clamp(50 - point[0] / 10 * state.zoom, state.zoom)
  state.y = clamp(50 - point[1] / 6.6 * state.zoom, state.zoom)
}
const clamp = (value, zoom) => Math.max(100*(1-zoom),Math.min(0,value))
export function enablePan(state) {
  const frame = document.querySelector('.map-frame')
  if (!frame || state.zoom === 1) return
  frame.classList.add('draggable')
  const plot = frame.querySelector('.plot')
  frame.onpointerdown = event => {
    if (event.target.closest('button')) return
    frame.setPointerCapture(event.pointerId)
    const {clientX,clientY} = event
    const {x,y,zoom} = state
    frame.onpointermove = e => {
      state.x = clamp(x+(e.clientX-clientX)*100/frame.clientWidth,zoom)
      state.y = clamp(y+(e.clientY-clientY)*100/frame.clientHeight,zoom)
      plot.style.left = state.x+'%'
      plot.style.top = state.y+'%'
    }
    frame.onlostpointercapture = () => { frame.onpointermove = null }
  }
}
