import { ready } from './ready.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { lessons, sources } from '../src/lessons.js'
import { labs, experiments } from '../src/labs.js'
import { topics } from '../src/guide.js'

const candidate = readFileSync('index.html')
const origin = process.env.HANDBOOK_URL
const url = origin || pathToFileURL(process.cwd() + '/index.html').href
const stats = {
  sha256: createHash('sha256').update(candidate).digest('hex'),
  bytes: candidate.length,
  gzipBytes: gzipSync(candidate).length,
  engines: {},
  issues: [],
}
mkdirSync('qa/artifacts', { recursive: true })
execFileSync(process.execPath, ['build.mjs', '--check'])
function fixtures() {
  assert.equal(lessons.length, 10)
  assert.equal(topics.length, 47)
  assert.equal(new Set(lessons.map((l) => l.id)).size, 10)
  for (const t of topics) assert(labs[t.id])
  let permutations = 0
  for (const l of lessons) {
    const lab = labs[l.id]
    assert(lab && experiments[l.id])
    assert.equal(l.why.length, 6)
    for (const id of l.related) assert(labs[id])
    for (const ref of l.refs) assert.match(sources[ref][1], /^https:/)
    const combinations = lab.controls.reduce(
      (rows, [key, , ...values]) => rows.flatMap((r) => values.map((v) => ({ ...r, [key]: v }))),
      [{}],
    )
    for (const state of combinations) {
      permutations++
      const [result, log, q, choices, answer, why, next] = lab.run(state)
      assert(result && log.length && q && choices[answer] && why && next)
      assert.doesNotMatch(lab.draw({ ...state, ran: true }), /undefined|NaN/)
    }
  }
  assert.match(labs.verify.run({ event: 'Concurrent', policy: 'Attempt' })[0], /2 charges/)
  assert.match(labs.verify.run({ event: 'Timeout', policy: 'Booking' })[0], /1 charge/)
  assert.match(labs.loops.run({ limit: 5, guard: 'On', failure: 'Missing key' })[0], /2 attempts/)
  assert.match(labs.loops.run({ limit: 5, guard: 'Off', failure: 'Outage' })[0], /Passed/)
  assert.match(labs.graph.run({ part: 'Booking', event: 'Outage', route: 'Direct' })[0], /undelivered/)
  assert.match(
    labs.graph.run({ part: 'Booking', event: 'Outage', route: 'Queue' })[0],
    /receipt delivered/,
  )
  stats.fixtureCombinations = permutations
}
// Expected first, comparison and independent answers are specified outside the site.
const paths = [
  ['handoff', 1, 1, 1, 'Echo'],
  ['loops', 0, 1, 2, 'Outage'],
  ['verify', 0, 1, 0, 'Timeout'],
  ['subagent', 0, 1, 2, 'Rewrite'],
  ['fanout', 0, 1, 1, 'Test patch'],
  ['graph', 1, 1, 2, 'Direct'],
  ['ontology', 1, 1, 0, 'Self'],
  ['council', 1, 1, 1, 'Shared verdict'],
  ['wiki', 1, 1, 2, 'Decision'],
  ['reflection', 0, 0, 1, 'Matched'],
]
const act = (name, n) => '[data-act="' + name + '"]' + (n === undefined ? '' : '[data-n="' + n + '"]')
const sizes = [320, 375, 390, 539, 768, 861, 971, 1100, 1280, 1440, 1920]
const noOverflow = async (p) => {
  const bad = await p.evaluate(() => {
    const clipped = []
    if (document.documentElement.scrollWidth > innerWidth + 1) clipped.push('page')
    for (const node of document.querySelectorAll(
      'button, .ctrl, #lab, main, .topnav, pre, .bar, .pathlink',
    )) {
      if (node.offsetWidth > 0 && node.scrollWidth > node.clientWidth + 2)
        clipped.push(node.outerHTML.slice(0, 85))
    }
    return [innerWidth, clipped]
  })
  assert.deepEqual(bad[1], [], p.url() + ' ' + bad[0] + ' ' + JSON.stringify(bad[1]))
}
async function scan(page, tag, report) {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  await page.evaluate(() => document.fonts.ready)
  const violations = await page.evaluate(async () =>
    (await axe.run()).violations.map((v) => [
      v.id,
      v.nodes.length,
      v.nodes[0].target[0],
      v.nodes[0].failureSummary,
    ]),
  )
  report.scans++
  if (violations.length) stats.issues.push({ tag, violations })
}
async function check(engine) {
  const browser = await engine.launch()
  const name = engine.name()
  const full = engine === chromium
  const report = (stats.engines[name] = {
    version: browser.version(),
    lessons: 0,
    scans: 0,
    widths: 0,
    downloads: 0,
    errors: [],
  })
  const c = await browser.newContext({
    viewport: { width: 1280, height: 865 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  })
  const p = await c.newPage()
  p.setDefaultTimeout(4000)
  p.on('pageerror', (e) => report.errors.push(e.message))
  p.on('requestfailed', (r) => report.errors.push(r.url() + ' ' + r.failure()?.errorText))
  p.on('request', (r) => {
    if (r.url().startsWith('http') && new URL(r.url()).origin !== origin)
      report.errors.push('Unexpected network ' + r.url())
  })
  const click = (q) =>
    p
      .locator(origin ? q.replace('"#', '"/') : q)
      .first()
      .click()
  p.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text().slice(0, 180))
  })
  const go = async (hash) => {
    if (origin) {
      await click('aside a[href="#' + hash + '"]')
      await p.waitForURL(origin + '/' + hash)
      return
    }
    await p.evaluate((h) => {
      location.hash = h
    }, hash)
    await p.waitForFunction(
      (h) => location.hash === '#' + h && document.querySelector('main:focus') !== null,
      hash,
    )
  }
  const download = async (q, file, fragment) => {
    const [d] = await Promise.all([p.waitForEvent('download'), click(q)])
    assert.equal(d.suggestedFilename(), file)
    const buf = readFileSync(await d.path())
    if (fragment) assert(buf.toString().includes(fragment), file)
    else assert(buf.equals(candidate))
    report.downloads++
  }
  try {
    await p.goto(url)
    await ready(p)
    await p.waitForSelector('#run')
    if (full) await scan(p, 'home', report)
    for (const [id, a, b, k, comparison] of paths) {
      await click('aside a[href="#learn/' + id + '"]')
      await p.waitForFunction(
        (path) => document.querySelector('a[aria-current="step"]')?.getAttribute('href') === path,
        (origin ? '/' : '#') + 'learn/' + id,
      )
      await click('#run')
      await click(act('diagnose', 1 - a))
      await p.waitForSelector('.bad')
      assert.equal(await p.locator('[data-act=prove]').count(), 0)
      await click(act('diagnose', a))
      await click(act('break'))
      await p.waitForSelector('#run:not([aria-disabled])')
      assert((await p.innerText('#diagnosis small')).includes(comparison), id)
      await click(act('diagnose', b))
      await click(act('prove', (k + 1) % 3))
      await p.waitForSelector('#transfer .bad')
      assert.equal(await p.locator('#draft').count(), 0)
      await click(act('prove', k))
      await p.waitForSelector('#draft')
      await p.fill('#draft', '<section>Private draft ' + id + '</section>')
      await click(act('lens', 2))
      assert.equal(await p.getAttribute(act('lens', 2), 'aria-pressed'), 'true')
      await click('#insight summary')
      const causeKey = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0][report.lessons]
      await click(act('cause', 1 - causeKey))
      await p.waitForSelector('.cause .bad')
      await click(act('cause', causeKey))
      await p.waitForSelector('.cause .response.yes')
      await click('#support summary')
      assert.equal(await p.locator('#insight li').count(), 5)
      assert((await p.locator('#support a[target="_blank"]').count()) > 0)
      if (full) {
        await scan(p, id, report)
        for (const width of sizes) {
          await p.setViewportSize({ width, height: 800 })
          await noOverflow(p)
          report.widths++
        }
        await p.setViewportSize({ width: 1280, height: 865 })
      }
      await click('.mode a[href="#apply/' + id + '"]')
      await p.waitForSelector('.apply')
      assert.equal(await p.locator('#run').count(), 0)
      assert((await p.innerText('.code')).length > 90)
      if (full || id === 'handoff') {
        await click(act('downloads'))
        await download(act('txt'), id + '.txt', await p.textContent('.code'))
        await click(act('downloads'))
        await download(act('md'), id + '.md', '## Verify')
        await click(act('downloads'))
        await download(act('skill'), 'SKILL.md', 'name: handbook-')
      }
      await click('.mode a[href="#learn/' + id + '"]')
      await p.waitForSelector('#draft')
      assert.equal(await p.inputValue('#draft'), '<section>Private draft ' + id + '</section>')
      await click(act('reset'))
      assert.equal(await p.locator('#diagnosis').count(), 0)
      report.lessons++
    }
    assert.equal(await p.innerText('.pathhead span:last-child'), '10/10')
    await click(act('bookmark'))
    await click(act('rate', 1))
    await click(act('comment'))
    await p.fill('#note', '<img src=x onerror="alert(1)">')
    await click(act('storeNote'))
    await click(act('theme'))
    await p.reload()
    await ready(p)
    await p.waitForSelector('#run')
    assert.equal(await p.getAttribute('html', 'data-theme'), 'dark')
    assert.equal(await p.innerText('.pathhead span:last-child'), '10/10')
    if (full) await scan(p, 'dark', report)
    await click('.topnav a[href="#saved"]')
    await p.waitForSelector('.private')
    assert.equal(await p.locator('main img').count(), 0)
    assert.match(await p.innerText('.private'), /onerror/)
    await click(act('remove'))
    await click(act('confirmRemove'))
    await p.getByText('Use the bookmark', { exact: false }).waitFor()
    await click('.topnav a[href="#notes"]')
    await p.waitForSelector('.today')
    if (full) await scan(p, 'notes', report)
    await download(act('reflection'), 'SKILL.md', 'name: handbook-reflect')
    await click('.topnav a[href="#guide"]')
    await p.waitForSelector('#ref46')
    assert.equal(await p.locator('main details').count(), 47)
    await click('#ref0 summary')
    await download(act('quickFile', 0), 'practice-01.txt', 'List confirmed')
    if (full) await scan(p, 'guide', report)
    await p.keyboard.press('/')
    await p.fill('#query', 'unknownzzzz')
    assert.match(await p.innerText('#matches'), /No results/)
    await p.fill('#query', 'Graphify')
    if (full) await scan(p, 'search', report)
    await click('#matches a[href^="#guide/"]')
    await p.waitForSelector('main details[open] .code')
    await click(act('search'))
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog', { state: 'hidden' })
    await p.setViewportSize({ width: 390, height: 844 })
    await click(act('menu'))
    await click('#mobilepath ' + act('group', 0))
    await click('#mobilepath ' + act('group', 0))
    if (full) await scan(p, 'menu', report)
    await click('#mobilepath a[href="#learn/handoff"]')
    await p.waitForSelector('#run')
    await noOverflow(p)
    await click('[data-val="Offline"]')
    await click('#run')
    await p.waitForSelector('#diagnosis')
    assert.match(await p.innerText('#diagnosis'), /Neon unavailable/)
    if (full) await scan(p, 'phone', report)
    await click(act('menu'))
    await click('.mobileNav a[href="#guide"]')
    await p.waitForSelector('#ref46')
    await p.goBack()
    await p.waitForSelector('#run')
    await p.setViewportSize({ width: 1280, height: 865 })
    await download('aside ' + act('offline'), 'handbook.html')
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await click('#run')
    await click(act('reset'))
    await p.waitForTimeout(500)
    assert.equal(await p.locator('#diagnosis').count(), 0)
    await click('#run')
    await click('aside a[href="#learn/verify"]')
    await p.waitForTimeout(500)
    assert.equal(await p.locator('#diagnosis').count(), 0)
    await go('learn/handoff')
    await p.evaluate(() => {
      window.testCopy = ''
      document.addEventListener('copy', () => (window.testCopy = String(getSelection())))
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
    })
    await click(act('copy'))
    assert(
      await p.evaluate(
        () =>
          window.testCopy === document.querySelector('.code').textContent ||
          document.querySelector('dialog textarea')?.value ===
            document.querySelector('.code').textContent,
      ),
    )
    if (await p.isVisible('dialog')) await p.keyboard.press('Escape')
    await p.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (t) => (window.testCopy = t) },
      })
    })
    await click(act('copy'))
    assert.equal(await p.evaluate(() => window.testCopy), await p.textContent('.code'))
    await click('#promptArea summary')
    await click(act('helloCopy'))
    assert.match(await p.evaluate(() => window.testCopy), /Hello from Astra/)
    await download(act('helloFile'), 'greeting.txt', 'Hello from Astra')
    await click(act('downloads'))
    await download(act('fonts'), 'handbook-fonts.css', 'SIL OPEN FONT LICENSE')
    await p.evaluate(() => {
      window.print = () => {
        window.printRequested = true
      }
    })
    await click(act('downloads'))
    await click(act('print'))
    assert(await p.evaluate(() => window.printRequested))
    if (full) {
      await p.emulateMedia({ media: 'print' })
      assert.equal(await p.isVisible('header'), false)
      assert(await p.isVisible('.code'))
      assert((await p.pdf()).length > 1000)
      await p.emulateMedia({ media: 'screen' })
    }
    await click('aside ' + act('today'))
    await p.waitForFunction(
      (names) => {
        const d = new Date()
        return (
          document.querySelector('h1').textContent ===
          names[
            Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % names.length
          ]
        )
      },
      lessons.map((l) => l.name),
    )
    await p.setViewportSize({ width: 320, height: 650 })
    await click(act('menu'))
    await click('.mobileNav a[href="#notes"]')
    await p.waitForSelector('.today')
    await noOverflow(p)
    await click('.today')
    await p.waitForSelector('#run')
    await noOverflow(p)
    await p.setViewportSize({ width: 1280, height: 865 })
    await p.evaluate(() => {
      localStorage.clear()
    })
    await p.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('Disabled')
        },
      })
    })
    await p.reload()
    await p.waitForSelector('.offlineHint')
    await click(act('bookmark'))
    assert.equal(await p.getAttribute(act('bookmark'), 'aria-pressed'), 'true')
    assert.deepEqual(report.errors, [])
    console.log(name, report)
  } catch (e) {
    console.error(
      name,
      p.url(),
      await p.title(),
      report,
      await p
        .locator('main')
        .innerText()
        .then((x) => x.slice(0, 500)),
    )
    throw e
  } finally {
    await browser.close()
  }
}
try {
  fixtures()
  // Let WebKit initialise its renderer without two competing cold starts.
  await check(webkit)
  const results = await Promise.allSettled([chromium, firefox].map(check))
  for (const result of results) if (result.status === 'rejected') console.error(result.reason)
  assert(
    results.every((r) => r.status === 'fulfilled'),
    'Browser suite failed',
  )
  console.log(JSON.stringify(stats.issues))
  assert.deepEqual(stats.issues, [])
  assert(candidate.equals(readFileSync('index.html')))
  console.log('PASS', stats.sha256, stats.fixtureCombinations, 'simulator configurations')
} finally {
  writeFileSync(
    origin ? 'qa/artifacts/site-check.json' : 'qa/artifacts/check.json',
    JSON.stringify(stats, null, 2),
  )
}
