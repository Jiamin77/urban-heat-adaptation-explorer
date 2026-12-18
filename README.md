<div align="center">

# Urban Heat Adaptation Investment Explorer

### Which parks should receive funding for shade, and when should that decision change?

A spatial decision-support prototype by **Jiamin Qin** · Greater Manchester · Synthetic data

**[Explorer Mode →](https://jiamin77.github.io/urban-heat-adaptation-explorer/)** &nbsp; · &nbsp; **[Game Mode · Cooler Together →](https://jiamin77.github.io/urban-heat-adaptation-explorer/game.html)** &nbsp; · &nbsp; [Research methods](METHODOLOGY.md) &nbsp; · &nbsp; [Game design](GAME_DESIGN.md)

</div>

[![Park explorer showing five fictional parks in Greater Manchester, with Alder Gardens selected and its peak heat stress and visitor use displayed.](assets/previews/park-explorer.png)](https://jiamin77.github.io/urban-heat-adaptation-explorer/)

*Select a park to compare four interventions. Then test how much a council can achieve across all five parks with £200,000 for construction and £15,000 a year for maintenance.*

## Game Mode · Cooler Together

[![Cooler Together. Sprout invites you to plan the future of five parks. Choose free play or a workshop round.](assets/previews/cooler-together.png)](https://jiamin77.github.io/urban-heat-adaptation-explorer/game.html)

**[Play the challenge](https://jiamin77.github.io/urban-heat-adaptation-explorer/game.html)** · 10–15 minutes · [Rules and research assumptions](GAME_DESIGN.md)

Meet five neighbours, choose how to value cooling and build a plan within two budgets. Submit it to reveal a change before construction. Keep or revise your choices, then compare them with the model under the same conditions. Both modes use the same parks and calculation engines.

[![Selecting shaded seating at Alder Gardens updates the park illustration, Margaret’s response and the remaining capital and upkeep budgets.](assets/previews/game-planning.png)](https://jiamin77.github.io/urban-heat-adaptation-explorer/game.html)

For a group discussion, choose **Workshop** and agree on a round number. After the event, open **Compare perspectives** in the report and try **No funding**. Why do three different assessments now agree at all five parks?

## Explorer Mode · A two-minute tour

### 1. Where do heat and visitor activity overlap?

In [Park explorer](https://jiamin77.github.io/urban-heat-adaptation-explorer/#parks), open **Park plan** at Alder Gardens and switch on **Visitors**. The seating area has the highest Universal Thermal Climate Index (UTCI) at **36.2°C**. It also accounts for **756 of 1,106 person-minutes** in the park. The blue circles show how much time visitors spend in each zone.

![Alder Gardens plan with four heat zones. The seating area has the largest visitor circle, with 28 visitors staying 27 minutes each.](assets/previews/park-plan.png)

### 2. Does the same design always win?

[Compare the four designs](https://jiamin77.github.io/urban-heat-adaptation-explorer/#designs) without changing the park. **Tree planting** leads when every part of the park counts equally. **Shaded seating** rises from third to first when the assessment gives more weight to places where people spend time.

| Area-weighted benefit | Visitor-weighted benefit |
| :---: | :---: |
| ![Tree planting ranks first with 95 points. Shaded seating ranks third with 45.](assets/previews/designs-area.png) | ![Shaded seating ranks first with 98 points. Tree planting ranks fourth with 54.](assets/previews/designs.png) |

Try **Stakeholder preferences** and move the resident weight from 0% to 100%. The four designs stay fixed while the balance between residents’ and managers’ priorities changes.

### 3. What can the council afford across five parks?

Open the [Investment optimiser](https://jiamin77.github.io/urban-heat-adaptation-explorer/#investment) and select **Reset**. Under the default budgets, 1,655 of 3,125 portfolios are feasible. The highest-scoring combination earns **365 points** and costs **£182,000 upfront** plus **£14,300 a year**.

At Alder Gardens, that combination relocates the seats for £20,000. Choosing the locally preferred shaded seating instead would add £25,000, more than the £18,000 left in the capital budget.

![Investment optimiser with two budget controls, five funded parks and a table of interventions and costs.](assets/previews/investment.png)

### 4. When is it worth changing the plan?

Choose **Save & test robustness**, then **Changed park use**. Under the new conditions, retaining the original designs earns 307.42 points. Revising four choices earns 333.72. The difference is **26.30 points**, or **7.88%** of the benefit now achievable.

![Decision regret under changed park use. The comparison shows four revised designs and one unchanged choice at Elm Close.](assets/previews/robustness.png)

In the [Robustness heatmap](https://jiamin77.github.io/urban-heat-adaptation-explorer/#robustness), each cell tests a different combination of park use and maintenance costs. With a 20% increase in upkeep, the original plan exceeds the annual limit by **£2,160**. The striped cells show where the original plan is no longer affordable.

![Sensitivity heatmap with relative losses across 35 scenarios. A 40% downward shift in use and unchanged upkeep gives 7.9% loss after rounding.](assets/previews/sensitivity.png)

## Research context

This prototype accompanies the proposed PhD research *Prioritising Heat Adaptation in Small Public Green Spaces in Greater Manchester*. It lets planners and green-space managers examine how a choice at one park can affect investment elsewhere.

All five parks are fictional. The map is schematic, and the costs, usage patterns, preferences and environmental scores are synthetic. The intervention scores are precomputed examples. They illustrate the decision method and cannot predict cooling at a real site.

| Research question | Data and code |
| :--- | :--- |
| Where do visitors experience heat? | [Park boundaries](data/parks.geojson) · [Zones](data/zones.geojson) · [Thermal profiles](data/thermal_profiles.json) · [Visitor activity](data/occupancy.json) |
| Which design ranks first? | [Benefit model](src/benefit-engine.js) · [Stakeholder weights](data/preferences.json) |
| Which portfolio fits both budgets? | [Interventions and costs](data/interventions.json) · [Exact optimiser](src/optimizer.js) |
| How stable is the decision? | [Scenario model](src/scenario-engine.js) · [Worked examples](METHODOLOGY.md) |

## Images and implementation

The [nine screenshots](assets/previews) come directly from the two working modes. The [street map](src/basemap.js), [park landscapes](src/landscape.js), [spatial layers](src/map.js), [isometric parks](src/game/park-art.js) and [Sprout and the neighbours](src/game/friends.js) are drawn locally in SVG. Both modes run in the browser without sign-in. Game Mode saves one round locally when browser storage is available. See [authentication and data flow](AUTHENTICATION.md).

<details>
<summary><strong>Run offline, test the model or regenerate the screenshots</strong></summary>

Open the [offline Explorer](dist/explorer.html) or [offline game](dist/game.html), choose **Download raw file** on GitHub and open the saved HTML in Chrome or Edge. Each file includes the data, artwork and application code for that mode. The links between modes open the hosted versions.

For development, use Node.js 22.12 or later in the project root. The application and model tests have no external dependencies.

```sh
node scripts/serve.mjs
```

Open [the local explorer](http://127.0.0.1:4173/) or [the local game](http://127.0.0.1:4173/game.html). Run the tests and regenerate both offline editions after changing the source or data.

```sh
node --test
node scripts/offline.mjs
```

Only the optional [Explorer screenshots](scripts/previews.cjs) and [game screenshots and workshop test](scripts/game-preview.cjs) need Playwright and Chromium. They run with networking disabled.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/previews.cjs
node scripts/game-preview.cjs
```

</details>

---

<div align="center">

**[Explore the model →](https://jiamin77.github.io/urban-heat-adaptation-explorer/)** · **[Play Cooler Together →](https://jiamin77.github.io/urban-heat-adaptation-explorer/game.html)**

</div>
