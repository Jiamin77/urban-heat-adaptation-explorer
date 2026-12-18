# Cooler Together · The Urban Heat Adaptation Challenge

**[Play Game Mode](https://jiamin77.github.io/urban-heat-adaptation-explorer/game.html)** · [Open Explorer Mode](https://jiamin77.github.io/urban-heat-adaptation-explorer/) · [Model and assumptions](METHODOLOGY.md)

What would you fund today if you had to explain the choice to park visitors 20 years from now? The game uses the Explorer’s five fictional Greater Manchester parks and scoring model. The 20-year horizon frames one future decision. The model takes two snapshots and makes no annual forecasts or discounted cash-flow calculations.

## One round

1. **Explore** the parks with Sprout. Look for places where heat and visitor activity overlap. Each resident describes one need.
2. **Prioritise** as the Planner, Community Voice, Park Keeper or Climate Guardian. The role gives a discussion prompt. Choose the scoring method and both budgets separately.
3. **Invest** in one option per park. Try alternatives and undo up to 50 edits. A draft may exceed a limit. To proceed, both totals must fit.
4. **Observe** the results and resident reactions. You can still go back. Submitting seals a copy of your plan, locks the priorities and budgets, clears undo history and reveals one event.
5. **Adapt** by keeping the original or revising it under the same event. A revised plan must fit both limits. You may keep an unaffordable original to see the shortfall.
6. **Reflect** on the report, compare perspectives and choose a takeaway. The game evaluates your own choices during play and reserves the optimiser comparison for review.

## Costs and resident feedback

Each cell gives **upfront / annual cost in thousands of pounds**. Keeping the existing layout adds £0 and zero benefit points, and repeats the resident’s request. A matching upgrade gets a positive response. Other upgrades leave a concern open. These [scripted reactions](src/game/story.js) contribute no points.

| Park and resident | Tree planting | Shaded seating | Path shading | Seating relocation | What meets the request? |
| --- | ---: | ---: | ---: | ---: | --- |
| A · Alder Gardens · Margaret | 55 / 4.8 | 45 / 3 | 65 / 3.6 | 20 / 1.8 | Shade or relocate seating for afternoon chats |
| B · Brookside Walk · Alex | 65 / 4 | 42 / 3.2 | 65 / 4.4 | 19 / 1.4 | Shade the route to work |
| C · Millfield Green · Priya | 60 / 5.6 | 46 / 3.9 | 54 / 3.8 | 23 / 2 | Shade or relocate seating beside the gathering space |
| D · Dalton Park · Oliver | 80 / 5 | 56 / 4.5 | 68 / 4.2 | 28 / 2.2 | Add shaded seating near play |
| E · Elm Close · Jo | 55 / 3.9 | 40 / 3.6 | 49 / 3.4 | 18 / 1.6 | Move seating under existing trees |

The default limits are £200,000 upfront and £15,000 per year. Each limit is inclusive. Savings in one budget cannot cover overspending in the other.

## Free Play and Workshop

Free Play draws a random positive 32-bit seed, stores it and deterministically chooses one of four events. Resuming preserves the event. In Workshop, groups choosing the same number face the same change. For a fair comparison, agree on starting budgets and a method before playing.

| Workshop | Event | Change from baseline |
| --- | --- | --- |
| 1 | A hotter summer | Heat intensity +30% |
| 2 | Upkeep costs rise | Annual maintenance +20%, rounded to whole pounds |
| 3 | Routines change | Park use −40%, which can raise or lower visitor scores |
| 4 | Slow-growing trees | Tree growth −40% |

Each event changes one input. [Design sensitivities](data/interventions.json) determine how growth and heat affect area and visitor benefits, and how use affects visitor benefits. Capital, usable space and accessible seating stay fixed.

## Reading the report

**Visitor exposure** (default) rewards cooling where people spend time. **Park area** rewards cooling across space. **Stakeholder mix** blends [resident and manager scores](data/preferences.json) for area, visitor use, usable space and accessible seating. The resident share starts at 60% and ranges from 0% to 100%.

The [exact optimiser](src/optimizer.js) considers 5⁵ = 3,125 combinations, skipping branches over budget. It sums each design’s points rounded to hundredths. Ties favour lower capital, then lower upkeep, then input order.

[Regret](src/scenario-engine.js) equals the best feasible score minus your plan’s score **under identical conditions**. Relative regret is 100 × regret divided by that optimum. Both round to two decimal places. A feasible zero optimum gives 0% loss. An unaffordable plan has undefined regret and relative regret. A different combination can tie for first place.

For example, take the [365-point baseline plan](METHODOLOGY.md#reproducing-the-example) into Workshop 3. Keeping it scores 307.42 under the new routines. The best feasible plan scores 333.72, so regret is **26.30 points (7.88%)**.

**Finding Common Ground** uses baseline conditions with all event changes set to zero. Compare Community voice (100% resident), Council planner (visitor exposure) and Park keeper (100% manager). For each pair, count identical choices across five parks before and after applying shared limits. Vary capital from £0 to £350,000 in £5,000 steps and annual upkeep from £0 to £30,000 in £500 steps. Agreement includes keeping the existing layout. A zero budget can produce five matches simply because nobody can invest.

## Achievements and privacy

[Seven achievements](src/game/state.js) reward participation independently of the score.

| Achievement | Earned by |
| --- | --- |
| Community Listener | Visit all five parks during Explore |
| First Step | Try an upgrade |
| Open Mind | Try two scoring methods |
| Budget Keeper | Submit within both budgets |
| Future Ready | Reach Reflect after keeping or revising the plan |
| Different Perspectives | Explore the three stakeholder plans |
| Thoughtful Planner | Choose a takeaway |

Sound starts muted. The game respects the system’s reduced-motion preference and offers a setting to reduce motion for this page. [Progress](src/game/state.js) saves in one local slot when browser storage is available. Select **Continue** to resume, or use **Settings → Clear saved game** to delete it. A new round replaces the old one. The temporary budget sliders in Finding Common Ground reset to your game budgets on reload. The game has no account or activity tracking.

Download the [decision log](src/game/report.js) as JSON to keep the original decision, event, revalued plans, criteria, budgets, model results, achievements and chosen reflection. If you opened Finding Common Ground, the log includes its current budget experiment. Use **Print / save PDF** for a readable report. A session records final decisions at each submission, without a timestamped history of individual clicks.

The people, observations, costs and preferences are synthetic. Benefits are precomputed examples. Changing a zone observation alone leaves them unchanged. The exercise supports discussion and cannot establish real cooling, community consent or investment value.
