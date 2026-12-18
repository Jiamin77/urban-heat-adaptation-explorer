import { perspectives, agreement, review } from './assessment.js'
import { achievements, eventFor } from './state.js'
import { roles, residents, badges, methods, reflections } from './story.js'
import { icon, btn, selected, title, tip, budgetInput, cash, pts, badgeList } from './ui.js'

// Deliberately unreachable until the player has submitted both decisions.
export function decisionLog(parks, s, caps) {
  if (s.stage !== 5) throw new Error('Finish your plan before reviewing it')
  const event = eventFor(s)
  const baseline = review(parks, s.settings, s.original)
  const originalAfter = review(parks, s.settings, s.original, event.effect)
  const final = review(parks, s.settings, s.plan, event.effect)
  return {
    game: 'Cooler Together', version: s.version, synthetic: true, horizonYears: 20,
    mode: s.mode, seed: s.seed, role: roles[s.role][0], settings: s.settings,
    visited: s.visited, methodsExplored: s.methods, original: s.original, submitted: s.plan,
    baseline, event, originalAfter, final, achievements: achievements(s).map(id => badges[id][0]),
    takeaway: reflections[s.reflection] ?? null,
    perspectivesAtBaseline: s.explored ? perspectives(parks, caps) : null
  }
}

function table(head, rows) {
  return `<div class="table" role="region" tabindex="0" aria-label="${head[0]} comparison"><table>
    <thead><tr>${head.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((x, i) => `<td data-label="${head[i + 1]}">${x}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`
}

export function commonTables(parks, profiles) {
  const pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => {
    const a = profiles[i], b = profiles[j]
    return [a.name + ' & ' + b.name, ...['unconstrained', 'optimal'].map(k => `${agreement(a[k], b[k])} / 5`)]
  })
  return table(['Shared choices', 'Without limits', 'With both limits'], pairs) +
    table(['Budgeted designs', ...profiles.map(x => x.name)], parks.map((p, i) =>
      [p.name, ...profiles.map(x => x.optimal.choices[i].name)]))
}

function common(parks, profiles, caps) {
  return `<section class="card stack common"><h2>Finding Common Ground</h2>
    <p>Can different priorities lead to the same investment? Try three independent assessments under baseline conditions.</p>
    ${profiles ? `<p>The community voice uses resident weights, the council planner uses visitor exposure and the park keeper uses manager weights. These controls only change this experiment.</p>
      <div class="split">${budgetInput('capital', caps.capital, 'lab-')}${budgetInput('maintenance', caps.maintenance, 'lab-')}</div>
      <div class="row actions">${btn('caps', 'My budgets', '', 'data-value="mine"')}${btn('caps', 'No funding', '', 'data-value="zero"')}${btn('caps', 'Full funding', '', 'data-value="full"')}</div>
      <div id="agreements">${commonTables(parks, profiles)}</div>
      ${tip('Matching designs do not prove shared priorities. Keeping a park unchanged also counts as a match. Try zero funding to see why.')}`
    : btn('perspectives', 'Compare perspectives ' + icon('arrow'), 'primary')}
  </section>`
}

function line(name, r) {
  const { retained, feasible, regret, relative } = r
  return [name, cash(retained.capital), cash(retained.maintenance), pts(retained.score),
    feasible ? 'Feasible' : '<b class="warn">Infeasible</b>', feasible ? `${pts(regret)} (${relative.toFixed(2)}%)` : 'Undefined']
}

export function report(parks, s, caps) {
  const log = decisionLog(parks, s, caps)
  const { baseline, originalAfter, final, event, settings } = log
  const { optimal, retained } = final
  const revised = parks.filter(p => s.original[p.id] !== s.plan[p.id]).length
  const matches = parks.filter(p => residents[p.id][3].includes(s.plan[p.id])).length
  const criterion = methods[settings.method][0] + (settings.method === 'preference' ? ` (${settings.resident}% residents)` : '')
  return `<div class="report stack">
    ${title('Your decision report', `Cooler Together · ${log.mode === 'workshop' ? 'Workshop ' : 'Free play · Seed '}${log.seed} · ${log.role} · ${criterion}`)}
    <section class="card stack">
      ${tip(`You ${revised ? `changed ${revised} of 5 designs` : 'kept your original plan'}. ${matches} of 5 scripted requests were met. What mattered most to you?`, 'proud')}
      <h2>${event.title} · ${event.metric}</h2><p>Limits of ${cash(settings.capital)} upfront and ${cash(settings.maintenance)} each year apply to every plan.</p>
      ${table(['Plan after event', 'Capital', 'Upkeep / yr', 'Points', 'Status', 'Regret (pts and %)'], [
        line('Original, retained', originalAfter), line('Your final plan', final),
        ['Model optimum', cash(optimal.capital), cash(optimal.maintenance), pts(optimal.score), 'Feasible', 'Reference']
      ])}
      ${originalAfter.feasible ? '' : `<p class="warn">The original plan exceeds annual upkeep by ${cash(originalAfter.retained.maintenance - settings.maintenance)}. Regret is undefined for an infeasible plan.</p>`}
      <p>Regret measures the benefit gap to the best affordable plan under the same priorities, budgets and event. The model found ${optimal.feasibleCount.toLocaleString('en-GB')} feasible plans. Its selected designs differ from yours at ${final.changed} of 5 parks.</p>
      <p class="small">Before the event, your plan scored ${pts(baseline.retained.score)} points. The baseline optimum scored ${pts(baseline.optimal.score)} points. Baseline regret was ${pts(baseline.regret)} points.</p>
    </section>
    <section class="card stack"><h2>Park by park</h2>
      ${table(['Park', 'Original', 'Final', 'Model after event', 'Request met?'], parks.map((p, i) =>
        [p.name, baseline.retained.choices[i].name, retained.choices[i].name, optimal.choices[i].name,
          residents[p.id][3].includes(s.plan[p.id]) ? 'Yes' : 'Open']))}
      <small>Fictional requests and synthetic benefit scores support discussion. They cannot establish real cooling or community approval.</small>
    </section>
    ${common(parks, log.perspectivesAtBaseline, caps)}
    <section class="card stack"><h2>What will you take away?</h2>
      <div class="takeaways">${reflections.map((text, i) => btn('reflection', text, 'choice', selected(i, s.reflection))).join('')}</div>
      ${badgeList(s)}
    </section>
    <div class="row actions">${btn('print', 'Print / save PDF')}${btn('download', 'Decision log · JSON')}${btn('restart', 'Play again ' + icon('arrow'), 'primary')}</div>
  </div>`
}
