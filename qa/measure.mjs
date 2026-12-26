import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const origin = process.env.HANDBOOK_URL
const name = process.argv[2] || 'index.html'
const bytes = readFileSync(name)
const stats = {
  sha256: createHash('sha256').update(bytes).digest('hex'),
  bytes: bytes.length,
  gzipBytes: gzipSync(bytes).length,
  runs: [],
}
const browser = await chromium.launch()
stats.chromium = browser.version()
try {
  for (const width of [1376, 390]) {
    for (let run = 1; run <= 3; run++) {
      const page = await browser.newPage({ viewport: { width, height: 844 } })
      const network = []
      page.on('request', (req) => {
        if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== origin) network.push(req.url())
      })
      await page.addInitScript(() => {
        window.metrics = { lcp: null, cls: 0, blocking: [], events: [] }
        for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask', 'event']) {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (type === 'largest-contentful-paint') metrics.lcp = entry.startTime
              if (type === 'layout-shift' && !entry.hadRecentInput) metrics.cls += entry.value
              if (type === 'longtask') metrics.blocking.push(entry.duration)
              if (type === 'event' && entry.name === 'click') metrics.events.push(entry.duration)
            }
          }).observe({ type, buffered: true, durationThreshold: 16 })
        }
      })
      await page.goto(origin || pathToFileURL(name).href)
      if (origin) await page.waitForSelector('[data-ready=true]')
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(450)
      await page.evaluate(() => {
        const gaps = []
        let last
        document.addEventListener(
          'click',
          (e) => {
            const start = performance.now()
            function frame() {
              const now = performance.now()
              if (last !== undefined) gaps.push(now - last)
              else window.metrics.firstFrame = now - start
              last = now
              if (now - start < 1100) requestAnimationFrame(frame)
              else {
                gaps.sort((a, b) => a - b)
                window.metrics.p95FrameGap = gaps[Math.floor(gaps.length * 0.95)]
                window.metrics.longestFrameGap = gaps.at(-1)
              }
            }
            requestAnimationFrame(frame)
          },
          { capture: true, once: true },
        )
      })
      await page.locator('#run,#play').first().click()
      await page.waitForFunction(() => window.metrics.longestFrameGap > 0)
      await page.waitForSelector('#diagnosis,#first')
      const result = await page.evaluate(() => ({
        ...window.metrics,
        transferred: performance
          .getEntriesByType('navigation')
          .concat(performance.getEntriesByType('resource'))
          .reduce((a, b) => a + b.transferSize, 0),
      }))
      stats.runs.push({ width, run, ...result, requests: network.length })
      assert.equal(network.length, 0)
      await page.close()
    }
  }
} finally {
  await browser.close()
}
mkdirSync('qa/artifacts', { recursive: true })
writeFileSync(
  'qa/artifacts/' +
    (origin ? 'site-performance' : name === 'index.html' ? 'performance' : 'baseline') +
    '.json',
  JSON.stringify(stats, null, 2),
)
console.log(stats)
