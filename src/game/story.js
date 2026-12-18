export const residents = {
  A: ['Margaret', '72 · Regular visitor', 'I come here for a chat after lunch. Could we sit together without being out in the sun?', ['seating', 'relocate'], 'Now we can stay for a second cup of tea.', 'I’d still love a shady place to sit with my friends.'],
  B: ['Alex', 'Daily commuter', 'I cut through here on my way to work. That long stretch in the sun can feel endless.', ['path'], 'I could walk to the station in the shade!', 'My route to work is still quite exposed.'],
  C: ['Priya', 'Community organiser', 'Our summer gatherings fill this lawn. We need somewhere cool to rest without losing the open space.', ['seating', 'relocate'], 'People could take a break and still watch the games.', 'I wonder where people could sit during our next gathering.'],
  D: ['Oliver', '8 · After-school explorer', 'I like the slide! Could we have a cool spot for a break near the playground?', ['seating'], 'Now Grandma can sit near me when I play!', 'I still need somewhere close by to cool off.'],
  E: ['Jo', 'Neighbourhood gardener', 'The west side already has a lovely canopy. Could we move the benches under it?', ['relocate'], 'A reading spot under our old trees. Just what I hoped for!', 'There’s still room to sit under those old trees.']
}
export function reaction(id, design) {
  const [, , request, matches, yes, other] = residents[id]
  return design === 'existing' ? request : matches.includes(design) ? yes : other
}

export const roles = {
  planner: ['The Planner', 'What can both budgets sustain across five parks?'],
  voice: ['The Community Voice', 'Whose daily routine might change the most?'],
  keeper: ['The Park Keeper', 'How much room and upkeep will each design need?'],
  guardian: ['The Climate Guardian', 'What if tomorrow’s shade takes longer to grow?']
}
export const methods = {
  visitor: ['Visitor exposure', 'Prioritise cooling where people spend time.'],
  area: ['Park area', 'Prioritise cooling across the whole park.'],
  preference: ['Stakeholder mix', 'Blend cooling, visitor use, space and access.']
}
export const events = [
  { title: 'A hotter summer', icon: 'sun', effect: { heat: 30 }, metric: 'Heat intensity +30%', text: 'Longer hot spells raise the value of cooling. Designs with high heat sensitivity gain the most benefit.' },
  { title: 'Upkeep costs rise', icon: 'coin', effect: { cost: 20 }, metric: 'Annual upkeep +20%', text: 'New maintenance quotes have arrived. Every upgrade now costs a fifth more each year. Your two budgets stay the same.' },
  { title: 'Routines change', icon: 'people', effect: { usage: -40 }, metric: 'Park use shift −40%', text: 'Visits shift away from some spaces towards others. Visitor benefits can fall or rise, depending on the design.' },
  { title: 'Slow-growing trees', icon: 'trees', effect: { growth: -40 }, metric: 'Tree growth −40%', text: 'Young trees take longer to establish. Cooling benefits fall most for designs that rely on new growth.' }
]
export const reflections = [
  'I would ask more visitors what they need.',
  'I would leave more room for upkeep.',
  'I would test several futures before committing.',
  'I would keep my priorities and explain the trade-offs.'
]
export const badges = {
  listener: ['Community Listener', 'people', 'Meet every resident on the park tour.'],
  first: ['First Step', 'leaf', 'Try your first upgrade.'],
  compare: ['Open Mind', 'eye', 'Compare two ways of measuring benefit.'],
  budget: ['Budget Keeper', 'coin', 'Submit a plan within both limits.'],
  adapt: ['Future Ready', 'sun', 'Review your decision after the event.'],
  perspective: ['Different Perspectives', 'people', 'Explore the three stakeholder plans.'],
  reflect: ['Thoughtful Planner', 'heart', 'Choose a takeaway from this game.']
}
