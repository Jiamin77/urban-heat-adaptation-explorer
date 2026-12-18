import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { portfolio, review, perspectives, agreement } from '../src/game/assessment.js'
import { compare } from '../src/scenario-engine.js'

const designs = JSON.parse(await readFile(new URL('../data/interventions.json', import.meta.url), 'utf8'))
const parks = [...'ABCDE'].map(id => ({ id, designs: designs.filter(d => d.parkId === id) }))
const settings = Object.freeze({ capital: 200000, maintenance: 15000, method: 'visitor', resident: 60 })
const plan = Object.freeze({ A: 'relocate', B: 'path', C: 'relocate', D: 'seating', E: 'relocate' })
const existing = Object.fromEntries(parks.map(p => [p.id, 'existing']))

test('live assessment retains the player’s choices even when they are suboptimal', () => {
  const player = { ...existing, A: 'seating' }
  const result = portfolio(parks, settings, player)
  assert.deepEqual(result.choices.map(c => c.id), Object.values(player))
  assert.deepEqual([result.score, result.capital, result.maintenance], [98, 45000, 3000])
  assert.deepEqual(Object.keys(result).sort(), ['capital', 'choices', 'feasible', 'maintenance', 'score'])
  assert.equal(result.feasible, true)
  assert.equal(portfolio(parks, settings, existing).score, 0)
})

test('both budget limits are inclusive and neither can offset the other', () => {
  const exact = { ...settings, capital: 182000, maintenance: 14300 }
  assert.equal(portfolio(parks, exact, plan).feasible, true)
  for (const key of ['capital', 'maintenance']) {
    const tighter = { ...settings, [key]: exact[key] - 1 }
    assert.equal(portfolio(parks, tighter, plan).feasible, false)
    assert.equal(review(parks, tighter, plan).regret, null)
    assert.throws(() => portfolio(parks, { ...settings, [key]: -1 }, plan))
  }
})

test('assessment rejects incomplete, extra, inherited or unknown decisions', () => {
  const { E, ...partial } = plan
  const inherited = Object.assign(Object.create({ E }), partial, { F: 'existing' })
  for (const input of [null, partial, inherited, { ...plan, F: E }, { ...plan, A: 'missing' }]) {
    assert.throws(() => portfolio(parks, settings, input))
    assert.throws(() => review(parks, settings, input))
  }
})

test('review and live totals follow the professional engine in the same changed conditions', () => {
  const original = portfolio(parks, settings, plan)
  for (const scenario of [{}, { usage: -40 }, { heat: 25, growth: -50, cost: 20 }]) {
    const result = review(parks, settings, plan, scenario)
    assert.deepEqual(result, compare(parks, settings, original, scenario))
    assert.deepEqual(portfolio(parks, settings, plan, scenario), { ...result.retained, feasible: result.feasible })
  }
  const over = review(parks, settings, plan, { cost: 20 })
  assert.equal(over.retained.maintenance, 17160)
  assert.equal(over.feasible, false)
  assert.equal(over.regret, null)
  assert.equal(over.relative, null)
})

test('the three fixed profiles share budgets and remain independent of the player’s weights', () => {
  const profiles = perspectives(parks, settings)
  assert.deepEqual(profiles, perspectives(parks, { ...settings, method: 'preference', resident: 0 }))
  assert.deepEqual(profiles.map(p => p.name), ['Community voice', 'Council planner', 'Park keeper'])
  assert.deepEqual(profiles.map(p => p.unconstrained.score), [410.9, 432, 383.8])
  assert.deepEqual(profiles.map(p => p.optimal.score), [377.7, 365, 333.7])
  for (const p of profiles) {
    assert.equal(p.unconstrained.feasibleCount, 3125)
    assert.equal(p.optimal.feasibleCount, 1655)
    assert.equal(p.settings.capital, settings.capital)
    assert.equal(p.settings.maintenance, settings.maintenance)
  }
  const [community, planner, keeper] = profiles
  assert.equal(agreement(community.unconstrained, keeper.unconstrained), 1)
  assert.equal(agreement(community.optimal, keeper.optimal), 4)
  assert.equal(agreement(community.optimal, planner.optimal), 5)
})

test('all perspectives apply the scenario even when nothing can be funded', () => {
  const scenario = { usage: -40, heat: 20, cost: 20 }
  const profiles = perspectives(parks, { ...settings, maintenance: 0 }, scenario)
  assert.deepEqual(profiles.map(p => p.unconstrained.score), [394.44, 379.96, 397.85])
  assert.deepEqual(profiles.map(p => p.unconstrained.maintenance), [20880, 20160, 27480])
  for (const { optimal } of profiles) {
    assert.equal(optimal.feasibleCount, 1)
    assert.equal(optimal.score, 0)
    assert.equal(agreement(optimal, portfolio(parks, settings, existing)), 5)
  }
})

test('agreement compares each park by ID and counts retaining the existing layout', () => {
  const a = portfolio(parks, settings, { ...existing, A: 'path', B: 'trees' })
  const b = portfolio([...parks].reverse(), settings, { ...existing, A: 'trees', B: 'path' })
  assert.equal(agreement(a, b), 3)
  assert.equal(agreement(b, a), 3)
})
