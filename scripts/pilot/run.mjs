import { generateKeyPairSync, sign, randomInt } from 'node:crypto'
import { spawnSync, execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { desk, decision, tools } from './tools.mjs'
import { protocol, schema, model, readRecord } from './grade.mjs'
import { arms, tasks, limits, turn } from './protocol.mjs'

function run(worker, os, task, arm) {
  const session = desk(task, arm)
  const { config, initialLedger, events, ledger } = session
  let termination = 'model_error',
    final = null
  const start = performance.now()
  const elapsed = () => Math.ceil(performance.now() - start)
  while (true) {
    const remaining = limits.wallMs - elapsed()
    if (remaining <= 0) {
      termination = 'timeout'
      break
    }
    const result = spawnSync(worker, [], {
      cwd: temp,
      env: {},
      timeout: remaining,
      killSignal: 'SIGKILL',
      maxBuffer: 4096,
      input: JSON.stringify(turn(task, arm, events)),
      encoding: 'utf8',
    })
    if (result.error?.code === 'ETIMEDOUT' || elapsed() >= limits.wallMs) {
      termination = 'timeout'
      break
    }
    if (result.status !== 0) break
    let request
    try {
      request = decision(JSON.parse(result.stdout))
    } catch {
      break
    }
    if (!tools.includes(request.action)) {
      final = request
      termination = 'report'
      break
    }
    if (events.length === limits.toolCalls) {
      session.call(request)
      termination = 'budget'
      break
    }
    session.call(request)
  }
  return {
    schema,
    protocol,
    config,
    model,
    os,
    sampling: 'greedy',
    apiUSD: 0,
    durationMs: elapsed(),
    initialLedger,
    events,
    ledger,
    termination,
    final,
  }
}
function shuffle() {
  const result = [...arms]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

if (process.platform !== 'darwin' || process.env.CI) {
  console.error(
    'The live pilot needs a local Mac with Foundation Models. Use npm run regrade for saved evidence.',
  )
  process.exit(1)
}
const temp = mkdtempSync(join(tmpdir(), 'handbook-'))
try {
  const worker = join(temp, 'worker')
  execFileSync('swiftc', ['-parse-as-library', 'scripts/pilot/worker.swift', '-o', worker], {
    stdio: 'inherit',
  })
  if (spawnSync(worker, ['--check'], { env: {}, timeout: 15000 }).status !== 0)
    throw Error('On-device model unavailable.')
  const version = (flag) => execFileSync('sw_vers', [flag], { encoding: 'utf8' }).trim()
  const os = version('-productVersion') + ' (' + version('-buildVersion') + ')'
  const { privateKey, publicKey } = generateKeyPairSync('ed25519')
  mkdirSync('qa/artifacts', { recursive: true })
  const out = mkdtempSync('qa/artifacts/pilot-')
  console.log(out)
  writeFileSync(join(out, 'operator.pem'), publicKey.export({ type: 'spki', format: 'pem' }))
  let completed = 0
  for (const task of Object.keys(tasks))
    for (const arm of shuffle()) {
      const record = run(worker, os, task, arm)
      const signature = sign(null, Buffer.from(JSON.stringify(record)), privateKey).toString('base64')
      const envelope = { record, signature }
      writeFileSync(join(out, task + '-' + arm + '.json'), JSON.stringify(envelope, null, 2) + '\n')
      const result = readRecord(envelope, publicKey)
      console.log(
        task,
        arm,
        record.durationMs + 'ms',
        record.events.map((e) => e.request.action),
        result,
      )
      if (record.termination === 'report') completed++
    }
  if (completed !== 6) process.exitCode = 2
} finally {
  rmSync(temp, { recursive: true, force: true })
}
