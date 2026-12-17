import WEIGHTS from '../data/preferences.json' with { type: 'json' }
export { WEIGHTS }

function weighted(w, area, visitor, design) {
  return w.area * area + w.visitor * visitor + w.space * design.space + w.access * design.access
}

export function score(design, settings, scenario = {}) {
  const { growth = 0, heat = 0, usage = 0 } = scenario
  const thermal = Math.max(0, 1 + (design.growth * growth + design.heat * heat) / 100)
  const area = design.area * thermal
  const visitor = design.visitor * thermal * Math.max(0, 1 + design.usage * usage / 100)
  let points
  if (settings.method === 'area') points = area
  else if (settings.method === 'visitor') points = visitor
  else if (settings.method === 'preference') {
    const r = settings.resident / 100
    if (!(r >= 0 && r <= 1)) throw new RangeError('Resident weight must be 0–100%')
    points = r * weighted(WEIGHTS.resident, area, visitor, design)
      + (1 - r) * weighted(WEIGHTS.manager, area, visitor, design)
  } else throw new RangeError('Unknown assessment method')

  if (!Number.isFinite(points) || points < 0) throw new RangeError('Invalid benefit inputs')
  return Math.round(points * 100) / 100
}

export function evaluateDesign(design, settings, scenario = {}) {
  const { cost = 0 } = scenario
  if (![design.capital, design.maintenance].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new RangeError('Design costs must be non-negative whole pounds')
  }
  if (!Number.isFinite(cost) || cost < -100) throw new RangeError('Invalid maintenance change')
  return {
    ...design,
    maintenance: Math.round(design.maintenance * (100 + cost) / 100),
    score: score(design, settings, scenario)
  }
}

export function rank(park, settings, scenario = {}) {
  return park.designs.map(d => evaluateDesign(d, settings, scenario))
    .sort((a, b) => b.score - a.score || a.capital - b.capital || a.maintenance - b.maintenance)
}
