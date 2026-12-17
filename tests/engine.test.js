import { test } from 'node:test'
import assert from 'node:assert/strict'
import { score, rank } from '../src/benefit-engine.js'
import { optimise } from '../src/optimizer.js'
import { compare } from '../src/scenario-engine.js'

const base = { method: 'area', resident: 60, capital: 100, maintenance: 10 }
const trees = {
  id: 'trees', name: 'Trees', capital: 100, maintenance: 8,
  area: 90, visitor: 40, space: 80, access: 30,
  growth: 1, heat: .2, usage: -.1
}
const seats = {
  id: 'seating', name: 'Shaded seating', capital: 60, maintenance: 5,
  area: 50, visitor: 80, space: 50, access: 90,
  growth: 0, heat: .4, usage: .5
}
const parkA = { id: 'A', designs: [trees, seats] }
const parkB = { id: 'B', designs: [{ ...trees, capital: 40, maintenance: 5, area: 70 }] }

test('area, visitor and stakeholder preferences can reverse rankings', () => {
  assert.equal(rank(parkA, base)[0].id, 'trees')
  assert.equal(rank(parkA, { ...base, method: 'visitor' })[0].id, 'seating')
  const settings = { ...base, method: 'preference' }
  assert.equal(rank(parkA, { ...settings, resident: 0 })[0].id, 'trees')
  assert.equal(rank(parkA, { ...settings, resident: 100 })[0].id, 'seating')
  assert.equal(score(trees, settings), 57)
})

test('climate and growth affect both thermal metrics, use affects visitors only', () => {
  const scenario = { growth: -50, heat: 25, usage: 20, cost: 30 }
  assert.equal(score(trees, base, scenario), 49.5)
  assert.equal(score(trees, { method: 'visitor' }, scenario), 21.56)
  assert.equal(rank(parkA, base, scenario)[0].maintenance, 7)
  assert.equal(seats.maintenance, 5)
})

test('a second-ranked design unlocks a stronger two-park portfolio', () => {
  const result = optimise([parkA, parkB], base)
  assert.deepEqual(result.choices.map(c => c.id), ['seating', 'trees'])
  assert.equal(result.capital, 100)
  assert.equal(result.maintenance, 10)
  assert.equal(result.score, 120)
  assert.equal(result.feasibleCount, 5)
})

test('annual maintenance binds even with abundant capital', () => {
  const result = optimise([parkA, parkB], { ...base, capital: 1000, maintenance: 9 })
  assert.deepEqual(result.choices.map(c => c.id), ['trees', 'existing'])
  assert.equal(result.feasibleCount, 4)
})

test('ties favour lower capital, then annual maintenance, then input order', () => {
  const alternatives = [
    trees, { ...trees, id: 'b', capital: 50 },
    { ...trees, id: 'c', capital: 50, maintenance: 5 },
    { ...trees, id: 'd', capital: 50, maintenance: 5 }
  ]
  assert.equal(optimise([{ id: 'A', designs: alternatives }], base).choices[0].id, 'c')
})

test('regret compares the same scenario and matches saved designs by park ID', () => {
  const saved = optimise([parkA, parkB], base)
  const result = compare([parkB, parkA], base, saved, { growth: -50, heat: 50 })
  assert.equal(result.feasible, true)
  assert.equal(result.retained.score, 102)
  assert.equal(result.regret, 0)
  assert.equal(result.changed, 0)
  assert.equal(saved.score, 120)
  const original = optimise([parkA], base)
  const next = compare([parkA], base, original, { growth: -50, heat: 50 })
  assert.equal(next.retained.score, 54)
  assert.equal(next.optimal.score, 60)
  assert.equal(next.changed, 1)
  assert.equal(next.regret, 6)
  assert.equal(next.relative, 10)
})

test('a maintenance overrun makes ordinary regret inapplicable', () => {
  const parks = [parkA, parkB]
  const saved = optimise(parks, base)
  const next = compare(parks, base, saved, { cost: 20 })
  assert.equal(next.retained.maintenance, 12)
  assert.equal(next.optimal.maintenance, 10)
  assert.equal(next.feasible, false)
  assert.equal(next.regret, null)
  assert.equal(next.relative, null)
})

test('no funds still yields a feasible existing layout with zero loss', () => {
  const settings = { ...base, capital: 0, maintenance: 0 }
  const original = optimise([parkA], settings)
  assert.equal(original.feasibleCount, 1)
  assert.equal(original.choices[0].id, 'existing')
  assert.equal(compare([parkA], settings, original).relative, 0)
})

test('reject invalid budgets, prices, weights, scenarios and saved options', () => {
  assert.throws(() => optimise([parkA], { ...base, capital: -1 }))
  assert.throws(() => optimise([{ id: 'A', designs: [{ ...trees, maintenance: -5 }] }], base))
  assert.throws(() => score(trees, { method: 'preference', resident: 101 }))
  assert.throws(() => score(trees, { method: 'other' }))
  assert.throws(() => rank(parkA, base, { cost: -110 }))
  assert.throws(() => compare([parkA], base, { choices: [{ parkId: 'A', id: 'gone' }] }))
})
