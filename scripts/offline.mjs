// Pack local ES modules as data URLs. An import map preserves module scopes and shared imports.
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { posix } from 'node:path'
const root = new URL('../', import.meta.url)
const read = path => readFile(new URL(path, root), 'utf8')
const url = (type, text) => 'data:' + type + ';base64,' + Buffer.from(text).toString('base64')
const imports = { 'data/preferences.json': url('application/json', await read('data/preferences.json')) }
for (const file of await readdir(new URL('src/', root))) {
  if (!file.endsWith('.js')) continue
  const code = (await read('src/' + file)).replace(/(from\s+['"])(\.\.?\/[^'"]+)/g,
    (_, prefix, path) => prefix + posix.join('src', path))
  imports['src/' + file] = url('text/javascript', code)
}
const data = await Promise.all(['parks.geojson', 'zones.geojson', 'thermal_profiles.json', 'occupancy.json', 'interventions.json']
  .map(async name => JSON.parse(await read('data/' + name))))
const css = await read('assets/styles.css')
const html = (await read('index.html'))
  .replace('<link rel="stylesheet" href="./assets/styles.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="./src/app.js"></script>', () =>
    '<script type="application/json" id="demo-data">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>\n' +
    '<script type="importmap">' + JSON.stringify({ imports }) + '</script>\n' +
    '<script type="module">import "src/app.js"</script>')
await mkdir(new URL('dist/', root), { recursive: true })
await writeFile(new URL('dist/explorer.html', root), html)
console.log('Offline edition created at dist/explorer.html')
