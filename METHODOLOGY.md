# How the explorer compares investments

The explorer asks how a change in priorities or assumptions could alter a funding decision. All five parks are fictional. The geography is schematic and every observation, cost, preference and response to future conditions is synthetic. These examples cannot establish causal effects, forecast cooling or justify investment at a real site.

## Reading the map

[Park boundaries](data/parks.geojson) include a centre, area in hectares, tree cover percentage and main use. Each [zone](data/zones.geojson) links to its park by `parkId`. [Data assembly](src/data.js) matches each zone ID to a [thermal profile](data/thermal_profiles.json) and an [occupancy record](data/occupancy.json).

Peak Universal Thermal Climate Index (UTCI) is the highest zone value in °C. Zone use equals visitors multiplied by average minutes per visitor. For example, 28 visitors spending 27 minutes each in the seating area at Alder Gardens contribute 756 person-minutes. Park totals sum these products.

## Scoring a design

[Interventions](data/interventions.json) have four precomputed hypothetical scores on a common 0–100 scale. Area-weighted benefit represents improvement across space. Visitor-weighted benefit gives more importance to places where people spend time. The other scores represent usable space and accessible seating. The map illustrates the reasoning behind the first two measures. Editing zone observations alone leaves the design scores unchanged.

[The scoring function](src/benefit-engine.js) uses the area or visitor score directly, or combines all four using [illustrative preference weights](data/preferences.json).

| Group | Area | Visitor | Usable space | Accessible seating |
| --- | --- | --- | --- | --- |
| Residents | 10% | 40% | 10% | 40% |
| Managers | 40% | 10% | 40% | 10% |

Each group score is the sum of its weighted components. With resident share `r` expressed as a fraction, the preference score is `r × resident score + (1 − r) × manager score`.

## Allocating two budgets

For each park and design, a binary variable records whether the design is selected. [The optimiser](src/optimizer.js) maximises total points subject to separate limits on capital and annual maintenance in pounds. Each park receives exactly one option, including the existing layout with zero incremental cost and benefit.

Exact enumeration considers all four designs per park, even those ranked lower locally. It skips branches already over either budget. Scores are rounded per design and summed in integer hundredths. Ties favour lower capital, then lower maintenance, then the first combination encountered in input order, with existing layouts considered first.

## Testing the decision

Enter signed percentage changes for tree growth, heat, use and maintenance cost as G, H, U and C. Zero represents the baseline. Each design supplies its own growth, heat and usage sensitivities. The model applies these adjustments before scoring.

```text
factor      = max(0, 1 + (growth × G + heat × H) / 100)
new area    = area × factor
new visitor = visitor × factor × max(0, 1 + usage × U / 100)
new upkeep  = round(maintenance × (1 + C / 100))
```

Adjusted points can exceed 100. Capital, usable space and accessible seating stay fixed. Negative usage sensitivities allow a shift in use to favour some interventions while disadvantaging others.

[Scenario comparison](src/scenario-engine.js) revalues the original choices and solves again under the same changed conditions. The number of parks switching designs measures stability. A tie can change the selection without losing benefit.

Regret equals the new optimum minus the retained score. Relative loss divides regret by the new optimum and expresses it as a percentage. If both scores are zero, loss is zero. If either budget is exceeded, the retained portfolio is **infeasible** and both regret measures are undefined.

## Reproducing the example

Choose visitor weighting, £200,000 capital and £15,000 annual maintenance. Of 3,125 combinations, 1,655 are feasible. The optimum relocates seating at A, C and E, shades the path at B and adds shaded seating at D. It scores **365 points** for £182,000 capital and £14,300 per year.

Test each change separately against that portfolio.

| Change | Outcome |
| --- | --- |
| Use −40% | Four choices change. The optimum scores 333.72 against 307.42 retained, a loss of 26.30 points or 7.88%. |
| Maintenance cost +20% | Retaining the portfolio costs £17,160 annually, £2,160 above the limit. The new feasible optimum scores 336. Regret does not apply. |
