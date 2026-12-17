# Urban Heat Adaptation Investment Explorer

**A spatial decision-support research prototype by Jiamin Qin · v0.1**

Which parks should receive funding, which interventions should be built, and when would it be worth revisiting those decisions? This interactive demo lets local authority planners, green-space managers and climate adaptation practitioners examine those questions in Greater Manchester.

It accompanies the proposed PhD research *Prioritising Heat Adaptation in Small Public Green Spaces in Greater Manchester*. All five parks, their boundaries, visitor patterns, costs and scores are **synthetic**. The street map is illustrative. The results show how a model responds to assumptions and cannot support real investment decisions.

## Open the demo

**[Download the single-file demo](dist/explorer.html)** using GitHub’s **Download raw file** button, then open the saved HTML in a current version of Chrome or Edge. It contains all data, artwork, styles and code. No package installation, account or internet connection is needed to run the saved copy.

For development, use Node.js 22.12 or later in the project root. There are no external dependencies.

```sh
node scripts/serve.mjs
```

Open [the local explorer](http://127.0.0.1:4173/). The source entry point uses ES modules and relative data requests, so serve it over HTTP. For direct file opening, use the bundled edition above.

```sh
node --test
node scripts/offline.mjs
```

The second command regenerates `dist/explorer.html`. Run it after changing the source or data and include the refreshed demo in your commit.

## A two-minute walkthrough

1. **Park explorer** — Select Alder Gardens, open **Park plan** and enable **Visitors** alongside **Heat stress**. The seating area combines the highest UTCI (36.2°C) with 756 of the park’s 1,106 person-minutes.
2. **Design comparison** — Switch from area weighting to visitor weighting. Tree planting leads on area (95 points), while shaded seating leads for visitors (98). Try stakeholder preferences and move the resident weight from 0% to 100%.
3. **Investment optimiser** — Press **Reset** to restore visitor weighting, £200,000 capital and £15,000 annual upkeep. Across all five parks the optimum spends £182,000 and £14,300 per year, earning 365 points. It relocates seats at Alder Gardens to leave room for improvements elsewhere. Export the choices to CSV or press **Save & test robustness**.
4. **Robustness** — Choose **Changed park use**. Retaining the original designs loses 26.30 points (7.88%) relative to re-optimising. Choose **Higher upkeep** to see the retained plan breach the annual cap. Select a heatmap cell to explore other combinations.

## Code and evidence

| Question | Implementation |
| --- | --- |
| Where do heat and visits coincide? | [Data assembly](src/data.js), [interactive map](src/map.js), [schematic basemap](src/basemap.js) |
| Which intervention scores highest? | [Benefit engine](src/benefit-engine.js), [preference weights](data/preferences.json) |
| Which choices fit both budgets? | [Exact optimiser](src/optimizer.js), [candidate designs](data/interventions.json) |
| How much would keeping the original choices cost in benefit? | [Scenario engine](src/scenario-engine.js), [charts and controls](src/charts.js) |

[Methodology and worked examples](METHODOLOGY.md) explain the scoring, constraints and limitations. The map uses GeoJSON and local SVG artwork. Intervention scores are precomputed examples, independent of the zone observations. Future work includes measured data, hourly thermal modelling and a matched Greater Manchester–Beijing comparison.

## Authentication and data flow

The demo has no sign-in or account system. The private repository controls who can download the source through GitHub. Anyone who receives a saved copy can open its contents. [Authentication and request flow](AUTHENTICATION.md) traces the source and offline paths, including what happens when you save a portfolio or export a CSV.
