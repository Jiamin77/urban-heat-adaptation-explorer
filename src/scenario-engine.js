import { optimise, optionsFor } from './optimizer.js'

// Hold identities fixed, but recalculate benefits AND costs for the new conditions.
export function compare(parks, settings, original, scenario = {}) {
  const saved = new Map(original.choices.map(c => [c.parkId, c.id]))
  if (saved.size !== parks.length || original.choices.length !== parks.length) {
    throw new Error('Expected one saved choice per park')
  }
  const choices = parks.map(park => {
    const options = optionsFor(park, settings, scenario)
    const choice = options.find(c => c.id === saved.get(park.id))
    if (!choice) throw new Error('Unknown saved choice for park ' + park.id)
    return choice
  })
  const retained = {
    choices,
    capital: choices.reduce((total, c) => total + c.capital, 0),
    maintenance: choices.reduce((total, c) => total + c.maintenance, 0),
    score: choices.reduce((total, c) => total + Math.round(c.score * 100), 0) / 100
  }
  const optimal = optimise(parks, settings, scenario)
  const changed = optimal.choices.filter(c => c.id !== saved.get(c.parkId)).length
  const feasible = retained.capital <= settings.capital && retained.maintenance <= settings.maintenance
  const regret = feasible ? Math.round((optimal.score - retained.score) * 100) / 100 : null
  const relative = !feasible ? null : optimal.score ? Math.round(10000 * regret / optimal.score) / 100 : 0
  return { optimal, retained, feasible, regret, relative, changed }
}
