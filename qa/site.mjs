import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pagePaths, parsePage } from '../src/navigation.js'
import { chromium } from 'playwright'

const listener = createServer().listen(0, '127.0.0.1')
await once(listener, 'listening')
const port = String(listener.address().port)
listener.close()
await once(listener, 'close')
const origin = 'http://127.0.0.1:' + port
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', HANDBOOK_URL: origin }
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port],
  { env, stdio: ['ignore', 'pipe', 'inherit'] },
)
const run = async (name) => {
  const child = spawn(process.execPath, ['qa/' + name + '.mjs'], { env, stdio: 'inherit' })
  const [code] = await once(child, 'exit')
  assert.equal(code, 0, name)
}
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Next failed to start')), 30000)
    server.once('exit', () => {
      clearTimeout(timeout)
      reject(new Error('Next exited'))
    })
    server.stdout.on('data', (data) => {
      console.log(data.toString())
      if (/ready|started/i.test(data.toString())) {
        clearTimeout(timeout)
        resolve()
      }
    })
  })
  const id = readFileSync('.next/BUILD_ID', 'utf8')
  assert.equal(new Set(pagePaths).size, 73)
  assert(pagePaths.includes('experiments'))
  for (const path of pagePaths) {
    const res = await fetch(origin + '/' + path)
    const html = await res.text()
    assert.equal(res.status, 200, path)
    assert(html.includes('<h1>'), path)
    assert(html.includes(parsePage(path).title.replaceAll('&', '&amp;')), path)
    assert(html.includes(id), path)
  }
  for (const path of ['/learn/missing', '/guide/invalid', '/not-a-page']) {
    const res = await fetch(origin + path)
    assert.equal(res.status, 404, path)
  }
  const browser = await chromium.launch()
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(5000)
    await p.goto(origin + '/til')
    await p.locator('.daylink[href="/til/2026-12-26-design-decisions"]').click()
    await p.locator('.journal summary').click()
    assert.equal(await p.locator('details .choice:visible').count(), 26)
    await p.reload()
    await p.locator('.journal li').first().waitFor()
    await p.goto(origin + '/#learn/loops')
    await p.waitForURL(origin + '/learn/loops')
    await p.waitForSelector('[data-ready=true]')
    assert.equal(await p.innerText('h1'), 'Feedback loops')
    await p.reload()
    await p.waitForSelector('[data-ready=true]')
    assert.equal(await p.innerText('h1'), 'Feedback loops')
    await p.goto(origin + '/#guide/28')
    await p.waitForURL(origin + '/guide/graphify')
    await p.waitForSelector('#ref28[open]')
    await p.goto(origin + '/apply/graph')
    await p.waitForSelector('[data-ready=true]')
    await p.goto(origin + '/')
    await p.waitForURL(origin + '/learn/graph')
    await p.waitForSelector('#run')
  } finally {
    await browser.close()
  }
  console.log('Verified 73 prerendered pages, 3 unknown paths, legacy links, refresh and resume.')
  mkdirSync('qa/artifacts', { recursive: true })
  for (const name of ['check', 'touch', 'replay', 'measure']) await run(name)
  assert.equal(id, readFileSync('.next/BUILD_ID', 'utf8'))
  writeFileSync('qa/artifacts/site.json', JSON.stringify({ id, paths: pagePaths.length }))
} finally {
  server.kill('SIGTERM')
}
