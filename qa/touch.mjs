import { ready } from './ready.mjs'
import { chromium, webkit } from 'playwright'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const origin = process.env.HANDBOOK_URL
const url = origin || pathToFileURL('index.html').href
const hash = () => createHash('sha256').update(readFileSync('index.html')).digest('hex')
const report = { sha256: hash(), engines: {} }
async function touch(engine) {
  const browser = await engine.launch()
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(5000)
  let runs = 0
  try {
    await page.goto(url)
    await ready(page)
    const ids = await page
      .locator('aside .pathlink')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    assert.equal(ids.length, 10)
    for (const id of ids) {
      await page.tap('[data-act=menu]')
      await page.tap('#mobilepath a[href="' + id + '"]')
      await page.waitForFunction(
        (id) => document.querySelector('.mode a[aria-current]')?.getAttribute('href') === id,
        id,
      )
      const options = await page
        .locator('.ctrl')
        .evaluateAll((rows) =>
          rows.map((r) =>
            Array.from(r.querySelectorAll('button'), (b) => [b.dataset.key, b.dataset.val]),
          ),
        )
      const combinations = options.reduce(
        (rows, opts) => rows.flatMap((row) => opts.map((opt) => [...row, opt])),
        [[]],
      )
      for (const row of combinations) {
        for (const [key, val] of row) {
          const control = page.locator('[data-key="' + key + '"][data-val="' + val + '"]')
          if ((await control.getAttribute('aria-pressed')) !== 'true') await control.tap()
        }
        await page.tap('#run')
        await page.waitForSelector('#diagnosis')
        assert.equal(await page.innerText('#diagnosis small'), row.map((x) => x[1]).join(' / '))
        assert.doesNotMatch(await page.innerText('#diagnosis'), /undefined|NaN/)
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        assert.equal(await page.locator('#diagnosis .answers button').count(), 2)
        runs++
      }
    }
    assert.equal(runs, 65)
    assert.deepEqual(errors, [])
    report.engines[engine.name()] = { runs, errors }
    console.log(engine.name(), runs, 'passed')
  } finally {
    await browser.close()
  }
}
await Promise.all([touch(chromium), touch(webkit)])
assert.equal(report.sha256, hash())
mkdirSync('qa/artifacts', { recursive: true })
writeFileSync(
  origin ? 'qa/artifacts/site-touch.json' : 'qa/artifacts/touch.json',
  JSON.stringify(report, null, 2),
)
