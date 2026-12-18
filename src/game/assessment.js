import { optionsFor, optimise } from '../optimizer.js'
import { compare } from '../scenario-engine.js'

const profiles = [
  { name: 'Community voice', method: 'preference', resident: 100 },
  { name: 'Council planner', method: 'visitor', resident: 50 },
  { name: 'Park keeper', method: 'preference', resident: 0 }
]
const unlimited = { capital: Number.MAX_SAFE_INTEGER, maintenance: Number.MAX_SAFE_INTEGER }

function decisions(parks, plan) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan) ||
      parks.length !== 5 || new Set(parks.map(p => p.id)).size !== 5 ||
      Object.keys(plan).length !== 5 || parks.some(p => !Object.hasOwn(plan, p.id))) {
    throw new Error('Choose one design or the existing layout for each of the five parks')
  }
  return parks.map(({ id }) => ({ parkId: id, id: plan[id] }))
}

// During play, score only the player's choices. Never search for a better plan here.
export function portfolio(parks, settings, plan, scenario = {}) {
  if (![settings.capital, settings.maintenance].every(n => Number.isFinite(n) && n >= 0)) {
    throw new RangeError('Budgets must be non-negative numbers')
  }
  const choices = decisions(parks, plan).map(({ parkId, id }, i) => {
    const choice = optionsFor(parks[i], settings, scenario).find(c => c.id === id)
    if (!choice) throw new Error('Unknown design for park ' + parkId)
    return choice
  })
  const capital = choices.reduce((sum, c) => sum + c.capital, 0)
  const maintenance = choices.reduce((sum, c) => sum + c.maintenance, 0)
  const score = choices.reduce((sum, c) => sum + Math.round(c.score * 100), 0) / 100
  const feasible = capital <= settings.capital && maintenance <= settings.maintenance
  return { choices, score, capital, maintenance, feasible }
}

// After submission the analysis engine revalues both plans in exactly the same scenario.
export function review(parks, settings, plan, scenario = {}) {
  return compare(parks, settings, { choices: decisions(parks, plan) }, scenario)
}

export function perspectives(parks, settings, scenario = {}) {
  return profiles.map(({ name, method, resident }) => {
    const profile = { ...settings, method, resident }
    return {
      name,
      settings: profile,
      unconstrained: optimise(parks, { ...profile, ...unlimited }, scenario),
      optimal: optimise(parks, profile, scenario)
    }
  })
}

export function agreement(a, b) {
  const byPark = new Map(a.choices.map(c => [c.parkId, c.id]))
  return b.choices.filter(c => byPark.get(c.parkId) === c.id).length
}
