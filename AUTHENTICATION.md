# Authentication and request flow

This is a static, client-side application. It has no user accounts, login route, authentication middleware, database or token service. There is no password to set, OAuth callback to configure, or API key to obtain.

## Two separate access decisions

| Boundary | What happens |
| --- | --- |
| Public GitHub repository and GitHub Pages | Anyone can view the published demo and download the source. GitHub checks contributor permissions when someone pushes changes. The explorer never receives those GitHub credentials. |
| Running the explorer | Whoever can read the static files can inspect the full dataset and run the calculations. The application makes no identity or role checks. A saved HTML copy carries no access restrictions from GitHub. |

## Follow a request through the code

1. [The optional development server](scripts/serve.mjs) binds to `127.0.0.1`. It handles GET requests for the entry page, scripts, stylesheet, data and offline page. Other paths or methods return 404. It does not create a session, validate a bearer token or set cookies.
2. [The entry page](index.html) loads the local stylesheet and [application module](src/app.js). The [benefit engine](src/benefit-engine.js) imports the preference weights. [loadParks](src/data.js) requests five relative JSON and GeoJSON files with `credentials: 'omit'` and joins them in memory. All resources come from this project.
3. A map selection or slider change triggers [browser event handlers](src/app.js#L68-L131). They update local state and call the [ranking](src/benefit-engine.js), [optimisation](src/optimizer.js) and [scenario](src/scenario-engine.js) code as needed. The browser redraws the interface without calling an API. URL fragments select a view and contain no credentials.
4. **Save & test robustness** takes an [in-memory snapshot](src/app.js#L25-L27) of the current settings and choices. It lasts until the document reloads or closes. **Export CSV** formats the [CSV rows](src/csv.js), creates a [local Blob download](src/app.js#L56-L66) and revokes its temporary object URL. The downloaded file remains on the device.
5. [The offline builder](scripts/offline.mjs) embeds each mode’s data, modules and CSS in its own file for the [Explorer](dist/explorer.html) or [game](dist/game.html). Each works without HTTP requests. Following the link to the other mode opens the hosted edition.

## Game Mode

[Cooler Together](game.html) loads its own [interface](src/game/main.js) and the same public datasets and scoring code. The four planning roles are discussion prompts. They confer no permissions. A workshop number selects an event and grants no access to other players’ decisions.

The game writes one [validated round](src/game/state.js) to browser localStorage under `urban-heat.cooler-together.v1`. Progress includes choices, settings, event seed, undo history, visited parks and a selected reflection. The game recalculates results from local data. Clearing the save in Settings removes this key. If storage is unavailable, progress lasts only in the open page. People sharing a browser profile may see the saved round. An exported [decision log](src/game/report.js) is a local JSON file and a printed report stays under the player’s control.

## Credentials and tokens

Neither mode reads or writes passwords, session cookies, JWTs, access tokens or refresh tokens. Explorer Mode uses no browser storage. Neither mode attaches an Authorization header, calls the GitHub API, requests external map tiles or sends analytics. Asset requests in a hosted deployment are handled by the host. If access control is needed, it must cover the HTML, data and other static assets at the host.

Keep secrets and identifiable visitor records out of all source data and bundles. The renderer expects trusted project files. Reassess input handling, access controls and data protection before accepting external data or using real survey records.
