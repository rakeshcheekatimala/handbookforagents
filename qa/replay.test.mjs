import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { cases, strategies } from '../src/replay/cases.js'
import { replay, simulate } from '../src/replay/engine.js'
import { reconcile } from '../src/replay/check.js'
import { predictions } from './expected.mjs'

for (const [id, variants] of Object.entries(predictions)) {
  test(id + ' across all four strategies', () => {
    assert.deepEqual(Object.keys(variants), strategies)
    for (const [strategy, expected] of Object.entries(variants)) {
      const r = replay(id, strategy)
      assert.equal(r.verdict, expected)
      assert.deepEqual(
        r.events.map((e) => e.attempt),
        cases[id].schedule,
      )
      assert.deepEqual(replay(id, strategy), r)
      assert(Object.isFrozen(r.fixture.inputs[0]))
      if (id === 'timeout' && expected === 'pass') {
        assert.equal(r.replies[0].status, 'unknown')
        assert.equal(r.replies[1].receipt, r.ledger[0].receipt)
      }
    }
  })
}
test('the split reads are both empty before the first commit', () => {
  const { events } = replay('overlap')
  assert.deepEqual(
    events.map((e) => e.kind),
    ['miss', 'miss', 'charge', 'reply', 'charge', 'reply'],
  )
  assert.throws(() => simulate({ ...cases.overlap, schedule: ['A'] }, 'split'), /schedule/)
  assert.throws(() => replay('normal', 'fake'), /strategy/)
})
test('independent settlement controls, including offsetting defects', () => {
  const orders = [
    { id: '1', account: 'C', cents: 100 },
    { id: '2', account: 'C', cents: 200 },
  ]
  const a = { purchase: '1', account: 'C', cents: 100, receipt: 'X' }
  const b = { purchase: '2', account: 'C', cents: 200, receipt: 'Y' }
  const check = (rows, replies) => reconcile(orders, rows, replies).issues.map((i) => i.kind)
  assert.deepEqual(check([a, b]), [])
  assert.deepEqual(check([]), ['missing', 'missing'])
  assert.deepEqual(check([a, { ...a, receipt: 'Z' }]), ['duplicate', 'missing'])
  assert.deepEqual(check([a, { ...b, receipt: 'X' }]), ['receipt'])
  assert.deepEqual(check([a, { ...b, cents: 100 }]), ['amount'])
  assert.deepEqual(check([a, { ...b, account: 'D' }]), ['misattributed'])
  assert.deepEqual(
    check(
      [a, b],
      [
        { purchase: '1', receipt: 'Y', status: 'settled' },
        { purchase: '2', receipt: 'X', status: 'settled' },
      ],
    ),
    ['misattributed', 'misattributed'],
  )
  for (const [status, expected] of [
    ['unknown', 'unresolved'],
    ['declined', 'declined'],
  ])
    assert.deepEqual(check([a], [{ purchase: '2', status }]), [expected])
})
test('CLI emits reproducible JSON, rejects unknown and altered traces', () => {
  const args = ['scripts/replay.mjs', 'overlap', '--json']
  const bytes = execFileSync(process.execPath, args)
  assert.deepEqual(bytes, execFileSync(process.execPath, args))
  assert.deepEqual(JSON.parse(bytes), replay('overlap'))
  assert.equal(spawnSync(process.execPath, ['scripts/replay.mjs', '__proto__']).status, 1)
  assert.deepEqual(JSON.parse(readFileSync('docs/overlap.json')), replay('overlap'))
  execFileSync(process.execPath, ['scripts/replay.mjs', '--check', 'docs/overlap.json'])
  for (const trace of [{ schema: 'v0' }, { ...replay('overlap'), verdict: 'pass' }])
    assert.equal(
      spawnSync(process.execPath, ['scripts/replay.mjs', '--check', '-'], {
        input: JSON.stringify(trace),
      }).status,
      1,
    )
})
