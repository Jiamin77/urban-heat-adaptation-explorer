// Optional documentation build. Render only the project's self-contained demo.
const { chromium } = require('playwright')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { mkdir } = require('node:fs/promises')
const assert = require('node:assert/strict')

async function render() {
  const root = resolve(__dirname, '..')
  const out = resolve(root, 'assets/previews')
  await mkdir(out, { recursive: true })
  const browser = await chromium.launch({ headless: true, executablePath: process.env.PREVIEW_CHROME })
  try {
    const width = 1280
    const page = await browser.newPage({
      viewport: { width, height: 1500 }, offline: true,
      locale: 'en-GB', colorScheme: 'light', reducedMotion: 'reduce'
    })
    page.setDefaultTimeout(6000)
    await page.goto(pathToFileURL(resolve(root, 'dist/explorer.html')).href)
    const click = (role, name) => page.getByRole(role, { name, exact: true }).click()

    // Use panel boundaries so small differences in font metrics do not clip content.
    async function capture(name, panel, expected, includeHeader = false) {
      await page.getByText(expected, { exact: true }).first().waitFor()
      await page.mouse.move(0, 0)
      const box = await page.locator(panel).boundingBox()
      assert.ok(box && box.width > 0 && box.height > 0)
      const y = includeHeader ? 0 : Math.floor(box.y) - 16
      const edge = name.startsWith('designs')
        ? (await page.locator('#results .callout').boundingBox()).y - 6
        : box.y + box.height + 16
      const height = Math.ceil(edge) - y
      const x = includeHeader ? 0 : Math.floor(box.x) - 16
      const clip = { x: Math.max(0, x), y, width: includeHeader ? width : Math.min(page.viewportSize().width, Math.ceil(box.width) + 32), height }
      const png = await page.screenshot({ clip, animations: 'disabled', path: resolve(out, name + '.png') })
      console.log(name, clip.width, clip.height, png.length)
    }

    await capture('park-explorer', '.explore', 'Alder Gardens', true)
    await click('button', 'Park plan')
    await click('button', 'Visitors')
    await capture('park-plan', '.map-panel', '28 × 27 min = 756')

    await click('link', 'Compare designs')
    // Compact views keep both rankings legible side by side on GitHub.
    await page.setViewportSize({ width: 472, height: 2300 })
    await page.getByRole('button', { name: /^Area-weighted/ }).click()
    await capture('designs-area', '#results > section:first-child', '95')
    await page.getByRole('button', { name: /^Visitor-weighted/ }).click()
    await capture('designs', '#results > section:first-child', '98')
    await page.setViewportSize({ width, height: 1500 })
    await click('link', 'Optimise investments')
    await capture('investment', '.analytics', '1,655')

    await click('button', 'Save & test robustness')
    await click('button', 'Changed park use')
    await capture('robustness', '#results > section:first-child', '7.88% relative loss')
    await capture('sensitivity', '#results > section:last-child', '7.9%')
  } finally {
    await browser.close()
  }
}

render().catch(error => { console.error(error); process.exitCode = 1 })
