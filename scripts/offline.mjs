// Pack local ES modules as data URLs. An import map preserves module scopes and shared imports.
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { posix } from 'node:path'
const root = new URL('../', import.meta.url)
const read = path => readFile(new URL(path, root), 'utf8')
const url = (type, text) => 'data:' + type + ';base64,' + Buffer.from(text).toString('base64')
// Each download contains just its entry point and the modules it references.
const data = await Promise.all(['parks.geojson', 'zones.geojson', 'thermal_profiles.json', 'occupancy.json', 'interventions.json']
  .map(async name => JSON.parse(await read('data/' + name))))
const site = 'https://jiamin77.github.io/urban-heat-adaptation-explorer/'
async function bundle(input, style, entry, output) {
  const imports = {}
  async function pack(path) {
    if (path in imports) return
    const children = []
    const code = (await read(path)).replace(/(from\s+['"])(\.\.?\/[^'"]+)/g, (_, prefix, relative) => {
      const child = posix.join(posix.dirname(path), relative)
      children.push(child)
      return prefix + child
    })
    imports[path] = url(path.endsWith('.json') ? 'application/json' : 'text/javascript', code)
    for (const child of children) await pack(child)
  }
  await pack(entry)
  const css = await read(style)
  const html = (await read(input))
    .replace('href="./game.html"', `href="${site}game.html"`)
    .replace('href="./index.html"', `href="${site}"`)
    .replace(`<link rel="stylesheet" href="./${style}">`, () => '<style>' + css + '</style>')
    .replace(`<script type="module" src="./${entry}"></script>`, () =>
      '<script type="application/json" id="demo-data">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>\n' +
      '<script type="importmap">' + JSON.stringify({ imports }) + '</script>\n' +
      `<script type="module">import "${entry}"</script>`)
  await writeFile(new URL(output, root), html)
  console.log('Offline edition created at ' + output)
}

await mkdir(new URL('dist/', root), { recursive: true })
await bundle('index.html', 'assets/styles.css', 'src/app.js', 'dist/explorer.html')
await bundle('game.html', 'assets/game.css', 'src/game/main.js', 'dist/game.html')
