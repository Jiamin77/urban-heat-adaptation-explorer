import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { begin, move, stages, achievements, eventFor, restore } from '../src/game/state.js'
import { badges, events, reaction, residents } from '../src/game/story.js'
import { portfolio } from '../src/game/assessment.js'

const designs = JSON.parse(await readFile(new URL('../data/interventions.json', import.meta.url), 'utf8'))
const parks = [...'ABCDE'].map(id => ({ id, designs: designs.filter(d => d.parkId === id) }))
const step = (s, action, value) => move(parks, s, action, value)
const saveAndLoad = s => restore(parks, JSON.stringify(s))
const totals = s => portfolio(parks, s.settings, s.plan, eventFor(s)?.effect)
const invest = start => step(step(start, 'next'), 'next')

function observe(start = begin(parks, 2, 'workshop')) {
  let s = invest(start)
  const plan = { A: 'relocate', B: 'path', C: 'relocate', D: 'seating', E: 'relocate' }
  for (const [park, design] of Object.entries(plan)) {
    s = step(step(s, 'park', park), 'choose', design)
  }
  return step(s, 'next')
}

test('only sealing the observed plan reveals the event and locks the original decision', () => {
  const start = begin(parks, 1)
  assert.deepEqual(stages, ['Explore', 'Prioritise', 'Invest', 'Observe', 'Adapt', 'Reflect'])
  for (const action of ['choose', 'seal', 'finish', 'retain', 'revise', 'reflection']) {
    assert.equal(step(start, action, action === 'reflection' ? 0 : 'path'), start)
  }
  const draft = observe(start)
  assert.equal(stages[draft.stage], 'Observe')
  assert.equal(eventFor(draft), null)
  assert.equal(step(draft, 'next'), draft)
  assert.equal(step(draft, 'choose', 'trees'), draft)
  assert.equal(step(draft, 'back').stage, 2)
  const sealed = step(draft, 'seal')
  assert.deepEqual(sealed.original, draft.plan)
  assert.notEqual(sealed.original, sealed.plan)
  assert.deepEqual(sealed.history, [])
  for (const [action, value] of [['back'], ['undo'], ['finish'], ['choose', 'trees'],
    ['capital', 0], ['method', 'area'], ['role', 'voice'], ['perspectives']]) {
    assert.equal(step(sealed, action, value), sealed)
  }
  const final = step(sealed, 'retain')
  assert.equal(stages[final.stage], 'Reflect')
  assert.equal(step(final, 'revise'), final)
  assert.equal(step(final, 'back'), final)
})

test('replacing an intervention charges exactly one price, and undo restores both budgets', () => {
  const priority = step(begin(parks, 2), 'next')
  for (const [key, bad] of [['capital', 45001], ['maintenance', -500], ['resident', 101], ['method', 'other']]) {
    assert.equal(step(priority, key, bad), priority)
  }
  const limits = step(step(priority, 'capital', 45000), 'maintenance', 3000)
  const seating = step(step(limits, 'next'), 'choose', 'seating')
  assert.equal(step(seating, 'next').stage, 3)
  assert.equal(step(seating, 'choose', 'seating'), seating)
  assert.equal(step(seating, 'choose', 'unknown'), seating)
  const trees = step(seating, 'choose', 'trees')
  assert.deepEqual([totals(trees).capital, totals(trees).maintenance], [55000, 4800])
  assert.equal(step(trees, 'next'), trees)
  assert.deepEqual(step(trees, 'undo'), seating)
  for (const [key, tighter] of [['capital', 40000], ['maintenance', 2500]]) {
    const changed = step(step(step(seating, 'back'), key, tighter), 'next')
    assert.equal(step(changed, 'next'), changed)
    assert.equal(step(step(changed, 'choose', 'existing'), 'next').stage, 3)
  }
})

test('upkeep shock distinguishes retention from a feasible revision without changing the original', () => {
  const sealed = step(observe(), 'seal')
  assert.equal(totals(sealed).maintenance, 17160)
  const editing = step(sealed, 'revise')
  assert.equal(step(editing, 'finish'), editing)
  const removed = step(editing, 'choose', 'existing')
  assert.equal(step(removed, 'finish'), removed) // £15,240 still exceeds the cap.
  const revised = step(step(removed, 'park', 'D'), 'choose', 'relocate')
  const reset = step(revised, 'reset')
  assert.deepEqual(reset.plan, sealed.original)
  assert.deepEqual(step(reset, 'undo'), revised)
  const retained = step(revised, 'retain')
  assert.deepEqual(retained.plan, sealed.original)
  assert.equal(totals(retained).feasible, false)
  assert.deepEqual(saveAndLoad(retained), retained)
  const finished = step(revised, 'finish')
  assert.equal(finished.stage, 5)
  assert.equal(totals(finished).feasible, true)
  assert.deepEqual(finished.original, sealed.plan)
  assert.deepEqual(finished.history, [])
  assert.deepEqual(saveAndLoad(finished), finished)
})

test('workshop events follow the printed order and apply only after submission', () => {
  const expected = [[{ heat: 30 }, 413.8, 14300], [{ cost: 20 }, 365, 17160],
    [{ usage: -40 }, 307.42, 14300], [{ growth: -40 }, 337.26, 14300]]
  expected.forEach(([effect, score, maintenance], i) => {
    const draft = observe(begin(parks, i + 1, 'workshop'))
    assert.equal(totals(draft).score, 365)
    const s = step(draft, 'seal')
    assert.deepEqual(eventFor(s).effect, effect)
    assert.deepEqual([totals(s).score, totals(s).maintenance], [score, maintenance])
    assert.equal(eventFor(step(s, 'retain')), eventFor(s))
  })
})

test('free play is reproducible across reloads and covers all event types', () => {
  const encountered = new Set()
  for (let seed = 1; seed <= 32; seed++) {
    const start = begin(parks, seed)
    const s = step(observe(start), 'seal')
    encountered.add(eventFor(s))
    assert.equal(eventFor(saveAndLoad(s)), eventFor(s))
    assert.equal(eventFor(step(observe(start), 'seal')), eventFor(s))
    assert.deepEqual(totals(s), portfolio(parks, s.settings, s.plan, eventFor(s).effect))
  }
  assert.equal(encountered.size, events.length)
})

test('progress can be restored at each stage, including an over-budget draft and capped undo history', () => {
  let s = begin(parks, 4294967295)
  assert.deepEqual(saveAndLoad(s), s)
  s = step(step(s, 'next'), 'capital', 0)
  assert.deepEqual(saveAndLoad(s), s)
  s = step(s, 'next')
  for (let i = 0; i < 55; i++) s = step(s, 'choose', i % 2 ? 'path' : 'trees')
  assert.equal(s.history.length, 50)
  assert.equal(totals(s).feasible, false)
  assert.deepEqual(saveAndLoad(s), s)
  const draft = observe()
  assert.deepEqual(saveAndLoad(draft), draft)
  const editing = step(step(draft, 'seal'), 'revise')
  assert.deepEqual(saveAndLoad(editing), editing)
})

test('restore rejects corrupt settings, plans, stages and inconsistent post-event snapshots', () => {
  for (const raw of ['{', '{}', 'null', '[]', '', undefined]) assert.equal(restore(parks, raw), null)
  const draft = observe()
  const sealed = step(draft, 'seal')
  for (const patch of [{ version: 2 }, { seed: 0 }, { seed: 5 }, { stage: 6 }, { visited: ['A', 'A'] },
    { methods: ['area'] }, { role: 'constructor' }, { plan: { A: 'path' } }, { history: [{}] },
    { settings: { ...draft.settings, maintenance: 0 } }, { explored: true }, { reflection: 0 },
    { original: draft.plan }, { adapting: true }]) {
    assert.equal(saveAndLoad({ ...draft, ...patch }), null)
  }
  assert.equal(saveAndLoad({ ...sealed, original: null }), null)
  const altered = { ...sealed.plan, E: 'existing' }
  assert.equal(saveAndLoad({ ...sealed, plan: altered }), null)
  assert.equal(saveAndLoad({ ...sealed, stage: 5, plan: altered }), null)
})

test('badges reward distinct visits and methods, a trial, submission and reflection', () => {
  let s = begin(parks, 1)
  for (const id of ['B', 'B', 'C', 'D', 'D']) s = step(s, 'park', id)
  assert.deepEqual(achievements(s), [])
  s = step(step(s, 'park', 'E'), 'next')
  s = step(s, 'method', 'visitor')
  assert.deepEqual(achievements(s), ['listener'])
  s = step(step(s, 'method', 'area'), 'next')
  s = step(step(s, 'choose', 'path'), 'undo')
  assert.deepEqual(achievements(s), ['listener', 'first', 'compare'])
  s = step(step(s, 'next'), 'seal')
  assert.ok(achievements(s).includes('budget'))
  assert.equal(step(s, 'reflection', 0), s)
  s = step(step(s, 'retain'), 'perspectives')
  assert.equal(step(s, 'reflection', -1), s)
  s = step(s, 'reflection', 0)
  assert.deepEqual(achievements(s).sort(), Object.keys(badges).sort())
  assert.deepEqual(saveAndLoad(s), s)
})

test('each resident responds to their own park and design, with the request restored on removal', () => {
  const preferred = { A: ['relocate', 'seating'], B: ['path'], C: ['seating', 'relocate'], D: ['seating'], E: ['relocate'] }
  for (const { id, designs } of parks) {
    const [, , request, , yes, other] = residents[id]
    assert.equal(new Set([request, yes, other]).size, 3)
    for (const d of designs) assert.equal(reaction(id, d.id), preferred[id].includes(d.id) ? yes : other)
    assert.equal(reaction(id, 'existing'), request)
  }
})
