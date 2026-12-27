import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
for (const engine of [chromium, firefox, webkit]) {
  const b = await engine.launch()
  try {
    const p = await b.newPage()
    p.setDefaultTimeout(4000)
    await p.goto(pathToFileURL('index.html').href + '#til')
    await p.locator('.daylink').click()
    await p.locator('.journal summary').press('Enter')
    assert.equal(await p.locator('.journal details .choice:visible').count(), 26)
    assert.equal(await p.locator('.journal li').count(), 3)
    for (const width of [320, 390, 861, 971, 1151, 1440]) {
      await p.setViewportSize({ width, height: 800 })
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width))
    }
    await p.reload()
    await p.locator('.journal a').click()
    await p.locator('.daylink').waitFor()
    console.log(engine.name(), 'journal passed')
  } finally {
    await b.close()
  }
}
