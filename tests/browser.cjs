// Run against the staged Pages site. Override GALLERY_URL to check a deployment.
const { webkit } = require('playwright')
const assert = require('node:assert/strict')

async function visit() {
  const browser = await webkit.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1152, height: 900 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(String(error)))
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.url())
    })
    const url = process.env.GALLERY_URL || 'http://127.0.0.1:8617/'
    const open = (path) => page.goto(new URL(path, url).href)
    const work = page.locator('#work')
    const decoded = async (name, print = name, width = 2880) => {
      await page.waitForLoadState('load')
      await page.locator('#work[src]').waitFor()
      await work.evaluate((img) => img.decode())
      assert.equal(await work.getAttribute('src'), 'plates/' + print + '.png')
      assert.equal(await page.locator('#file').getAttribute('href'), 'plates/' + name + '.png')
      assert.equal(await work.evaluate((i) => i.naturalWidth), width)
    }
    const proof = async (name) => {
      await page.evaluate(async () => {
        await Promise.all(Array.from(document.images, (img) => img.decode()))
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      })
      if (process.env.PROOFS) await page.screenshot({ path: 'work/' + name + '.png' })
    }
    const fits = async () =>
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    for (const query of ['', '?touches', '?touches=first']) {
      await open(query)
      assert.equal(await page.locator('script,dialog,canvas,audio').count(), 0)
      assert.equal(await page.locator('figure img').getAttribute('src'), 'plates/flat-large.png')
    }
    await proof('front')
    await page.locator('figure img').click()
    await decoded('flat-oil', 'flat-large', 1440)
    await page.locator('.brand').click()
    await page.getByRole('link', { name: 'All three' }).click()
    await page.locator('#turn img').waitFor()
    assert.equal(await page.locator('figure').count(), 3)
    for (const img of await page.locator('figure img').all()) await img.evaluate((i) => i.decode())
    await page.locator('#turn img').click()
    await decoded('broken-oil', 'broken-large', 1440)
    await page.locator('#actual').click()
    await decoded('broken-oil')
    await page.mouse.move(410, 390)
    await page.mouse.down()
    await page.mouse.move(560, 475, { steps: 7 })
    await page.mouse.up()
    const before = await work.boundingBox()
    assert.equal(before.width, 2880)
    await page.locator('#surface').click()
    await decoded('broken-plaster')
    assert.deepEqual(await work.boundingBox(), before)
    for (const [key, name] of [['3', 'flat'], ['1', 'veil'], ['2', 'broken']]) {
      await page.keyboard.press(key)
      await decoded(name + '-plaster')
      assert.deepEqual(await work.boundingBox(), before)
    }
    await page.locator('#surface').click()
    await decoded('broken-oil')
    assert.deepEqual(await work.boundingBox(), before)
    await page.setViewportSize({ width: 375, height: 812 })
    await page.locator('#fit').click()
    assert((await work.boundingBox()).width <= 375)
    await fits()
    await decoded('broken-oil', 'broken', 720)
    await proof('mobile-viewer')
    await open('studio/')
    await page.locator('.stain img').evaluate((i) => i.decode())
    await fits()
    await proof('mobile-studio')
    await page.locator('nav[aria-label="Milk"]').getByText('Cast').click()
    await decoded('veil-plaster', 'veil-cast', 720)
    await open('studio/sources.html')
    await fits()
    await open('')
    await fits()
    await proof('mobile-front')
    assert.deepEqual(errors, [])
    console.log(
      'Gallery, full oils and casts, fixed view, studio and mobile layout passed at ' + url,
    )
  } finally {
    await browser.close()
  }
}

visit().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
