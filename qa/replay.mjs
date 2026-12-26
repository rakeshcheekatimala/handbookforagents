import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { predictions } from './expected.mjs'
import { replay, markdown } from '../src/replay/engine.js'

const origin = process.env.HANDBOOK_URL
const home = origin || pathToFileURL('index.html').href
const link = (path) => home + (origin ? '/' : '#') + path
const route = (id) => link('experiments' + (origin ? '?case=' : '/') + id)
const summary = {}
const q = (act) => '[data-act="' + act + '"]'
async function check(engine) {
  const browser = await engine.launch()
  const full = engine === chromium
  const stats = (summary[engine.name()] = { runs: 0, scans: 0, downloads: 0, touch: false })
  const errors = []
  const page = await browser.newPage({ viewport: { width: 1376, height: 844 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  const watch = (p) => {
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180))
    })
    p.on('requestfailed', (r) => errors.push(r.url() + ' ' + r.failure()?.errorText))
    p.on('request', (r) => {
      if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== origin) errors.push(r.url())
    })
  }
  watch(page)
  const download = async (selector, name) => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.click(selector)])
    assert.equal(file.suggestedFilename(), name)
    stats.downloads++
    return readFileSync(await file.path(), 'utf8')
  }
  async function scan() {
    if (!full) return
    if (!(await page.evaluate(() => !!window.axe)))
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    await page.evaluate(() => document.fonts.ready)
    const violations = await page.evaluate(async () =>
      (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
    )
    assert.deepEqual(violations, [])
    stats.scans++
  }
  const step = async (n) => {
    for (let i = 0; i < n; i++) await page.click(q('next'))
  }
  const widthCheck = async () => {
    for (const width of [320, 375, 390, 460, 461, 540, 680, 768, 861, 971, 1100, 1376, 1920]) {
      await page.setViewportSize({ width, height: 844 })
      const bad = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            'html,main,.replay,button,.selectors,.runbar,.entry,.pair,.guess,pre',
          ),
        ]
          .filter((el) => el.offsetWidth && el.scrollWidth > el.clientWidth + 2)
          .map((el) => el.outerHTML.slice(0, 65)),
      )
      assert.deepEqual(bad, [], width + 'px: ' + JSON.stringify(bad))
    }
  }
  try {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (t) => (window.copied = t) },
      }),
    )
    await page.goto(link('learn/verify'))
    await page.waitForSelector('[data-ready=true]')
    await page.click(q('bookmark'))
    await page.click(q('comment'))
    await page.fill('textarea', 'PRIVATE-NOTE-TEST')
    await page.click(q('storeNote'))
    await page.getByText('Replay the failure').click()
    await page.waitForURL(route('overlap'))
    await page.waitForSelector('[data-case=overlap]')
    assert.equal(await page.isDisabled(q('next')), true)
    await scan()
    const first = page.locator('[data-guess="1"]')
    await first.focus()
    await page.keyboard.press('Enter')
    await page.locator(q('next')).focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press('Enter')
    assert.match(await page.innerText('.narration'), /stale/)
    await page.keyboard.press('Enter')
    await page.click(q('prev'))
    assert.match(await page.innerText('.narration'), /stale/)
    await step(3)
    await page.click(q('next'))
    assert(await page.locator('.findings:focus').count())
    assert.match(await page.innerText('.pair'), /2 charges · \$240/)
    assert.match(await page.innerText('.pair'), /1 charge · \$120/)
    assert.match(await page.innerText('.findings'), /step 3 that read was stale/)
    await page.click('.findings summary')
    await page.click('.findings details:first-of-type .btn')
    const prompt = await page.evaluate(() => window.copied)
    assert.match(prompt, /ABAABB/)
    assert.equal(
      await download('.findings details:first-of-type .btn:last-child', 'overlap-split.txt'),
      prompt,
    )
    await page.click('.findings details:last-of-type summary')
    assert.equal(await download(q('markdown'), 'overlap-split.md'), markdown(replay('overlap')))
    await page.click(q('theme'))
    await page.waitForSelector('html[data-theme=dark]')
    await scan()
    if (full) await widthCheck()
    await page.click(q('compare'))
    assert.equal(await page.inputValue('.selectors label:last-child select'), 'atomic')
    await page.click('[data-guess="1"]')
    await step(6)
    await page.waitForSelector('[data-verdict=pass]')
    await page.click('.findings .cue a')
    await page.waitForSelector('[data-case=separate]')
    await page.click('[data-guess="2"]')
    await step(6)
    await page.waitForSelector('[data-verdict=suppressed]')
    await page.click('.findings .cue a')
    await page.waitForSelector('[data-case=timeout]')
    await page.click('[data-guess="1"]')
    await step(6)
    await page.click('[data-pick="2"]')
    await page.waitForSelector('.answers .bad')
    await page.click('[data-pick="1"]')
    await page.waitForSelector('.answers .good')
    assert.match(await page.innerText('.response'), /Receipt R101/)
    await scan()
    await page.click(q('reset'))
    assert.equal(await page.locator('.findings').count(), 0)
    for (const [id, variants] of Object.entries(predictions)) {
      await page.selectOption('.selectors label:first-child select', id)
      await page.waitForSelector('[data-case=' + id + ']')
      await page.waitForURL(route(id))
      for (const [strategy, verdict] of Object.entries(variants)) {
        const model = replay(id, strategy)
        await page.selectOption('.selectors label:last-child select', strategy)
        await page.click('[data-guess="0"]')
        await step(model.events.length)
        assert.equal(await page.getAttribute('.findings', 'data-verdict'), verdict)
        if (full || id === 'overlap') {
          await page.click('.findings details:last-of-type summary')
          const data = await download(q('json'), id + '-' + strategy + '.json')
          assert.deepEqual(JSON.parse(data), model)
          assert(!data.includes('PRIVATE-NOTE-TEST'))
        }
        stats.runs++
      }
    }
    await page.reload()
    await page.waitForSelector('[data-case=separate]')
    await page.waitForSelector('[data-ready=true]')
    await page.click('.replay a[href$="apply/verify"]')
    await page.waitForURL(link('apply/verify'))
    await page.waitForSelector('[data-act=bookmark][aria-pressed=true]')
    assert.match(await page.innerText(q('comment')), /Edit/)
    await page.getByText('Replay the failure').click()
    await page.waitForSelector('[data-case=overlap]')
    await page.goBack()
    await page.waitForURL(link('apply/verify'))
    await page.waitForSelector('.apply')
    await page.goto(route('invalid'))
    await page.waitForSelector('[data-case=overlap]')
    if (origin) {
      await page.getByText('Copy case link').click()
      assert.equal(await page.evaluate(() => window.copied), route('overlap'))
      await page.goto(home + '/#experiments/timeout')
      await page.waitForURL(route('timeout'))
      await page.waitForSelector('[data-case=timeout]')
    }
    if (engine !== firefox) {
      const mobile = await browser.newPage({
        isMobile: true,
        hasTouch: true,
        viewport: { width: 390, height: 844 },
      })
      mobile.setDefaultTimeout(8000)
      watch(mobile)
      await mobile.goto(route('overlap'))
      await mobile.waitForSelector('[data-ready=true]')
      await mobile.tap('[data-guess="2"]')
      const y = await mobile.locator(q('next')).evaluate((el) => el.offsetTop)
      for (let i = 0; i < 6; i++) {
        await mobile.tap(q('next'))
        assert.equal(await mobile.locator(q('next')).evaluate((el) => el.offsetTop), y)
      }
      await mobile.waitForSelector('[data-verdict=duplicate]')
      await mobile.tap(q('compare'))
      assert.equal(await mobile.isDisabled(q('next')), true)
      await mobile.tap('[data-guess="1"]')
      for (let i = 0; i < 6; i++) await mobile.tap(q('next'))
      await mobile.waitForSelector('[data-verdict=pass]')
      stats.touch = true
    }
    assert.equal(stats.runs, 16)
    assert.deepEqual(errors, [])
    console.log(engine.name(), stats)
  } catch (e) {
    console.error(engine.name(), page.url(), errors)
    throw e
  } finally {
    await browser.close()
  }
}
for (const engine of [chromium, firefox, webkit]) await check(engine)
mkdirSync('qa/artifacts', { recursive: true })
writeFileSync(
  'qa/artifacts/' + (origin ? 'site-' : '') + 'replay.json',
  JSON.stringify(summary, null, 2),
)
