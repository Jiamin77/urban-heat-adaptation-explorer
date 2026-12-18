import { portfolio } from './assessment.js'
import { events, roles, methods, reflections } from './story.js'

export const stages = ['Explore', 'Prioritise', 'Invest', 'Observe', 'Adapt', 'Reflect']
export const limits = { capital: [0, 350000, 5000], maintenance: [0, 30000, 500] }
export const storageKey = 'urban-heat.cooler-together.v1'
export function begin(parks, seed, mode = 'free') {
  return {
    version: 1, seed, mode, stage: 0, park: parks[0].id, visited: [parks[0].id],
    role: 'planner', settings: { method: 'visitor', resident: 60, capital: 200000, maintenance: 15000 },
    methods: ['visitor'], tried: false, original: null, history: [],
    plan: Object.fromEntries(parks.map(p => [p.id, 'existing'])),
    adapting: false, explored: false, reflection: null
  }
}

export function eventFor(state) {
  if (state.stage < 4) return null
  // Workshop 1–4 always follow the printed order. The free-play seed is saved on first use.
  const n = state.mode === 'workshop' ? state.seed - 1 : (Math.imul(state.seed, 1664525) + 1013904223) >>> 0
  return events[n % events.length]
}

export function achievements(s) {
  const earned = { listener: s.visited.length === 5, first: s.tried, compare: s.methods.length > 1,
    budget: !!s.original, adapt: s.stage === 5, perspective: s.explored, reflect: s.reflection !== null }
  return Object.keys(earned).filter(key => earned[key])
}

const same = (a, b) => Object.keys(a).every(id => a[id] === b[id])
const validLimit = (key, n) => {
  const [min, max, step] = limits[key]
  return Number.isInteger(n) && n >= min && n <= max && n % step === 0
}
const unique = (list, allowed) => Array.isArray(list) && list.length === new Set(list).size &&
  list.every(x => typeof x === 'string' && allowed.includes(x))

// Load only a recognised schema. Revalue each plan from local data, never from stored scores.
export function restore(parks, raw) {
  try {
    const s = JSON.parse(raw)
    const ids = parks.map(p => p.id)
    const { capital, maintenance, resident, method } = s.settings
    if (s.version !== 1 || !Number.isInteger(s.seed) || s.seed < 1 ||
        !['free', 'workshop'].includes(s.mode) || s.seed > (s.mode === 'workshop' ? 4 : 4294967295) ||
        !Number.isInteger(s.stage) || !stages[s.stage] || !ids.includes(s.park) ||
        !unique(s.visited, ids) || !s.visited.includes(ids[0]) || (s.stage === 0 && !s.visited.includes(s.park)) ||
        !Object.keys(roles).includes(s.role) || !unique(s.methods, Object.keys(methods)) || !s.methods.includes(method) ||
        !validLimit('capital', capital) || !validLimit('maintenance', maintenance) ||
        !Number.isInteger(resident) || resident < 0 || resident > 100 ||
        ![s.tried, s.explored, s.adapting].every(v => typeof v === 'boolean') ||
        (s.reflection !== null && (!Number.isInteger(s.reflection) || !reflections[s.reflection])) ||
        (s.stage < 5 && (s.explored || s.reflection !== null)) ||
        (s.adapting && s.stage !== 4) || !Array.isArray(s.history) || s.history.length > 50) return null

    const current = portfolio(parks, s.settings, s.plan, eventFor(s)?.effect)
    if (s.stage < 4 ? s.original !== null : !portfolio(parks, s.settings, s.original).feasible) return null
    if (s.stage === 3 && !current.feasible) return null
    if (s.methods[0] !== 'visitor' || (s.stage >= 4 && !s.adapting && s.history.length)) return null
    if (s.stage === 4 && !s.adapting && !same(s.original, s.plan)) return null
    if (s.stage === 5 && !current.feasible && !same(s.original, s.plan)) return null
    for (const plan of s.history) portfolio(parks, s.settings, plan)
    return { ...s, settings: { capital, maintenance, resident, method } }
  } catch {
    return null
  }
}

// Only one path crosses the sealed first decision. The original is never edited in place.
export function move(parks, s, action, value) {
  const { stage, plan, park, settings, history } = s
  const editing = stage === 2 || (stage === 4 && s.adapting)
  const amend = next => ({ ...s, plan: next, history: [...history.slice(-49), plan] })
  const feasible = () => portfolio(parks, settings, plan, eventFor(s)?.effect).feasible
  switch (action) {
    case 'park':
      if (![0, 2, 3, 4].includes(stage) || !parks.some(p => p.id === value)) break
      return { ...s, park: value, visited: stage === 0 ? [...new Set([...s.visited, value])] : s.visited }
    case 'role':
      if (stage === 1 && Object.keys(roles).includes(value)) return { ...s, role: value }
      break
    case 'method':
      if (stage === 1 && Object.keys(methods).includes(value)) return {
        ...s, settings: { ...settings, method: value }, methods: [...new Set([...s.methods, value])]
      }
      break
    case 'resident':
    case 'capital':
    case 'maintenance':
      if (stage === 1 && (action === 'resident' ? Number.isInteger(value) && value >= 0 && value <= 100 : validLimit(action, value))) {
        return { ...s, settings: { ...settings, [action]: value } }
      }
      break
    case 'choose':
      if (editing && value !== plan[park] && (value === 'existing' ||
          parks.find(p => p.id === park).designs.some(d => d.id === value))) {
        return { ...amend({ ...plan, [park]: value }), tried: true }
      }
      break
    case 'undo':
      if (editing && history.length) return { ...s, plan: history.at(-1), history: history.slice(0, -1) }
      break
    case 'back':
      if (stage >= 1 && stage <= 3) return { ...s, stage: stage - 1, park: stage === 1 ? s.visited[0] : park }
      break
    case 'next':
      if (stage <= 1 || (stage === 2 && feasible())) return { ...s, stage: stage + 1 }
      break
    case 'seal':
      if (stage === 3 && feasible()) return { ...s, stage: 4, original: { ...plan }, history: [] }
      break
    case 'revise':
      if (stage === 4) return { ...s, adapting: true }
      break
    case 'reset':
      if (stage === 4 && editing && !same(plan, s.original)) return amend({ ...s.original })
      break
    case 'retain':
      if (stage === 4) return { ...s, plan: { ...s.original }, stage: 5, adapting: false, history: [] }
      break
    case 'finish':
      if (stage === 4 && editing && feasible()) return { ...s, stage: 5, adapting: false, history: [] }
      break
    case 'perspectives':
      if (stage === 5) return { ...s, explored: true }
      break
    case 'reflection':
      if (stage === 5 && Number.isInteger(value) && reflections[value]) return { ...s, reflection: value }
  }
  return s
}
