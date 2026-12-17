import { evaluateDesign } from './benefit-engine.js'

const existing = { id: 'existing', name: 'Existing layout', capital: 0, maintenance: 0, score: 0 }

export function optionsFor(park, settings, scenario) {
  const designs = park.designs.map(d => evaluateDesign(d, settings, scenario))
  return [existing, ...designs].map(({ id, name, capital, maintenance, score }) => ({
    parkId: park.id, id, name, capital, maintenance, score
  }))
}

// Enumerate one choice per park. Non-negative costs let us prune overspent
// branches without discarding any feasible combinations or distorting the count.
export function optimise(parks, settings, scenario = {}) {
  if (![settings.capital, settings.maintenance].every(n => Number.isFinite(n) && n >= 0)) {
    throw new RangeError('Budgets must be non-negative numbers')
  }
  const options = parks.map(park => optionsFor(park, settings, scenario))
  const choices = []
  let best, feasibleCount = 0

  // Sum integer hundredths so that equal point totals really tie.
  function visit(i, capital, maintenance, hundredths) {
    if (capital > settings.capital || maintenance > settings.maintenance) return
    if (i === options.length) {
      feasibleCount++
      const score = hundredths / 100
      if (!best || score > best.score || (score === best.score &&
        (capital < best.capital || (capital === best.capital && maintenance < best.maintenance)))) {
        best = { choices: [...choices], score, capital, maintenance }
      }
      return
    }
    for (const choice of options[i]) {
      choices[i] = choice
      visit(i + 1, capital + choice.capital, maintenance + choice.maintenance,
        hundredths + Math.round(choice.score * 100))
    }
  }

  visit(0, 0, 0, 0)
  return { ...best, feasibleCount }
}
