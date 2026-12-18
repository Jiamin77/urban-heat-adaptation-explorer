// Optional documentation build and end-to-end smoke test for the offline game.
const { chromium } = require('playwright')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { mkdir } = require('node:fs/promises')
const { json } = require('node:stream/consumers')
const assert = require('node:assert/strict')

async function render() {
  const root = resolve(__dirname, '..')
  const out = resolve(root, 'assets/previews')
  await mkdir(out, { recursive: true })
  const browser = await chromium.launch({ headless: true, executablePath: process.env.PREVIEW_CHROME })
  try {
    const width = 1360
    const page = await browser.newPage({
      viewport: { width, height: 720 }, offline: true, acceptDownloads: true,
      locale: 'en-GB', colorScheme: 'light', reducedMotion: 'reduce'
    })
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const button = (action, value) => page.locator(`button[data-action="${action}"]` +
      (value === undefined ? '' : `[data-value="${value}"]`))
    const click = (action, value) => button(action, value).click()
    const pressed = async (action, value) =>
      assert.equal(await button(action, value).getAttribute('aria-pressed'), 'true', `${action} ${value}`)

    // Capture the whole document, including the header and footer, at either stage.
    async function capture(name) {
      await page.locator('.toast').waitFor({ state: 'hidden' })
      await page.mouse.move(0, 0)
      const height = await page.evaluate(async () => {
        await document.fonts.ready
        window.scrollTo(0, 0)
        return document.documentElement.scrollHeight
      })
      const png = await page.screenshot({ fullPage: true, animations: 'disabled', path: resolve(out, name + '.png') })
      assert.equal(png.readUInt32BE(16), width, 'Unexpected horizontal overflow')
      assert.equal(png.readUInt32BE(20), height, 'Expected the full document height')
      console.log(name, width, height, png.length)
    }

    await page.goto(pathToFileURL(resolve(root, 'dist/game.html')).href)
    await button('workshop').waitFor()
    await capture('cooler-together')
    await click('workshop')
    await click('round', 2)
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next park', exact: true }).click()
    await click('next')
    await pressed('method', 'visitor')
    await click('next')
    await click('park', 'A')
    await click('choose', 'seating')
    await pressed('choose', 'seating')
    await capture('game-planning')
    await click('choose', 'trees')
    await pressed('choose', 'trees')
    await click('undo')
    await pressed('choose', 'seating')

    // Workshop 2 pushes the visitor optimum over the annual upkeep limit.
    const original = { A: 'relocate', B: 'path', C: 'relocate', D: 'seating', E: 'relocate' }
    for (const [park, design] of Object.entries(original)) {
      await click('park', park)
      await click('choose', design)
    }
    await click('next')
    await click('seal')
    const event = page.getByRole('heading', { name: 'Upkeep costs rise', exact: true })
    await event.waitFor()
    await page.reload()
    await click('resume')
    await event.waitFor()
    await click('revise')
    assert.ok(await button('finish').isDisabled())
    await click('park', 'A')
    await click('choose', 'existing')
    await click('finish')
    const report = await page.locator('.report').innerText()
    assert.match(report, /£2,160/)
    assert.match(report, /Infeasible/)
    await click('perspectives')
    await page.locator('#agreements').waitFor()
    await click('reflection', 0)
    await pressed('reflection', 0)

    const [download] = await Promise.all([page.waitForEvent('download'), click('download')])
    const log = await json(await download.createReadStream())
    assert.deepEqual(log.original, original)
    assert.deepEqual(log.submitted, { ...original, A: 'existing' })
    assert.equal(log.baseline.regret, 0)
    assert.equal(log.originalAfter.feasible, false)
    assert.equal(log.originalAfter.regret, null)
    assert.equal(log.final.feasible, true)
    assert.equal(log.perspectivesAtBaseline.length, 3)
    assert.ok(log.takeaway)
    assert.deepEqual(errors, [])
    console.log('Offline workshop, recovery and decision log passed')
  } finally {
    await browser.close()
  }
}

render().catch(error => { console.error(error); process.exitCode = 1 })
