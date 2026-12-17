import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { joinParks } from '../src/data.js'
import { portfolioCsv } from '../src/csv.js'
import { rank } from '../src/benefit-engine.js'
import { optimise } from '../src/optimizer.js'
import { compare } from '../src/scenario-engine.js'

const files = ['parks.geojson','zones.geojson','thermal_profiles.json','occupancy.json','interventions.json']
const data = await Promise.all(files.map(async file =>
  JSON.parse(await readFile(new URL('../data/' + file, import.meta.url), 'utf8'))))
const parks = joinParks(...data)
const settings = { method:'visitor', resident:60, capital:200000, maintenance:15000 }

test('all parks, zones, interventions and map totals are connected', () => {
  assert.equal(parks.length,5)
  assert.equal(new Set(parks.map(p=>p.id)).size,5)
  for (const park of parks) {
    assert.equal(park.zones.length,4)
    assert.equal(park.designs.length,4)
    assert.equal(new Set(park.designs.map(d=>d.id)).size,4)
    assert.ok(park.peak>0 && park.total>0)
    for (const {geometry} of [park,...park.zones]) {
      assert.deepEqual(geometry.coordinates[0][0],geometry.coordinates[0].at(-1))
    }
  }
  assert.equal(parks[0].peak,36.2)
  assert.equal(parks[0].total,1106)
})

test('walkthrough shows a local reversal and a different portfolio choice', () => {
  const [park] = parks
  assert.equal(rank(park,{...settings,method:'area'})[0].id,'trees')
  assert.equal(rank(park,settings)[0].id,'seating')
  const plan = optimise(parks,settings)
  assert.deepEqual(plan.choices.map(c=>c.id),['relocate','path','relocate','seating','relocate'])
  assert.deepEqual([plan.feasibleCount,plan.score,plan.capital,plan.maintenance],[1655,365,182000,14300])
  const shifted = compare(parks,settings,plan,{usage:-40})
  assert.deepEqual([shifted.regret,shifted.relative,shifted.changed],[26.3,7.88,4])
  const over = compare(parks,settings,plan,{cost:20})
  assert.deepEqual([over.retained.maintenance,over.feasible,over.relative,over.regret],[17160,false,null,null])
})

test('CSV export matches all park choices and totals with one column per field', () => {
  const plan = optimise(parks,settings)
  const rows = portfolioCsv(parks,settings,plan).split('\r\n').map(line=>line.slice(1,-1).split('","'))
  assert.equal(rows.length,7)
  assert.ok(rows.every(row=>row.length===9))
  plan.choices.forEach((c,i)=>assert.deepEqual(rows[i+1],[
    parks[i].name,c.name,String(c.capital),String(c.maintenance),String(c.score),
    'Visitor-weighted','','200000','15000'
  ]))
  assert.deepEqual(rows.at(-1).slice(0,5),['Total','','182000','14300','365'])
})

test('all 35 heatmap cells honour both constraints for each method', () => {
  for (const method of ['area','visitor','preference']) {
    const limits = {...settings,method}
    const original = optimise(parks,limits)
    for (const usage of [-60,-40,-20,0,20,40,60]) {
      for (const cost of [40,20,0,-10,-20]) {
        const {optimal,feasible,relative,regret} = compare(parks,limits,original,{cost,usage})
        assert.ok(optimal.maintenance<=limits.maintenance && optimal.capital<=limits.capital)
        assert.ok(feasible ? regret>=0 && relative>=0 && relative<=100 : regret===null && relative===null)
      }
    }
  }
})
