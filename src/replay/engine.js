import { provider } from './provider.js'
import { cases } from './cases.js'
import { checker, reconcile } from './check.js'

export function simulate(fixture, strategy) {
  if (
    !fixture ||
    !Object.hasOwn(cases, fixture.id) ||
    JSON.stringify(fixture) !== JSON.stringify(cases[fixture.id])
  )
    throw Error('Unknown schedule or fixture revision. Use a frozen case.')
  const service = provider(strategy)
  const pending = new Map()
  const replies = []
  const events = fixture.schedule.map((attempt, i) => {
    const input = fixture.inputs.find((r) => r.id === attempt)
    const purchase = fixture.purchases.find((p) => p.id === input.purchase)
    const base = { step: i + 1, attempt, purchase: purchase.id }
    let request = pending.get(attempt)
    if (!request) {
      request = service.open(purchase, attempt)
      pending.set(attempt, request)
      return {
        ...base,
        key: request.key,
        kind: strategy !== 'split' ? 'open' : request.prior ? 'hit' : 'miss',
      }
    }
    if (!request.receipt) {
      const effect = service.accept(request)
      request.receipt = effect.receipt
      return { ...base, key: request.key, ...effect }
    }
    const reply = input.lost ? { status: 'unknown' } : { status: 'settled', receipt: request.receipt }
    replies.push({ attempt, purchase: purchase.id, ...reply })
    return { ...base, key: request.key, kind: input.lost ? 'timeout' : 'reply', ...reply }
  })
  return { events, ledger: service.ledger, replies }
}
export function replay(id, strategy = 'split') {
  const fixture = cases[id]
  const effects = simulate(fixture, strategy)
  return {
    schema: 'replay-v1',
    synthetic: true,
    fixture,
    strategy,
    ...effects,
    checker,
    ...reconcile(fixture.purchases, effects.ledger, effects.replies),
    limits: 'Fixed order, retained keys, synthetic USD. Reconcile unknown outcomes before a late retry.',
  }
}
export function describe(e) {
  const msg = {
    open: 'sends key ' + e.key + ' for atomic acceptance.',
    miss: 'finds no receipt for ' + e.key + ' and plans a charge.',
    hit: 'finds a receipt for ' + e.key + ' and plans to reuse it.',
    charge: 'creates receipt ' + e.receipt + ' for ' + e.purchase + '.',
    reuse: 'reuses receipt ' + e.receipt + ' for key ' + e.key + '.',
    reply: 'receives ' + e.receipt + '.',
    timeout: 'times out. The charge stays in the ledger.',
  }
  return e.attempt + ' ' + msg[e.kind]
}
export function markdown(r) {
  return (
    [
      '# Booking replay · ' + r.fixture.id + ' · ' + r.strategy,
      'Synthetic · ' + r.schema + ' · fixture v' + r.fixture.revision + ' · ' + r.checker,
      'Order ' +
        r.fixture.schedule.join('') +
        ' · ' +
        r.fixture.purchases.map((p) => p.id + ' $' + p.cents / 100).join(', '),
      r.events.map((e) => e.step + '. ' + describe(e)).join('\n'),
      r.ledger.map((l) => l.receipt + ' · ' + l.purchase + ' · $' + l.cents / 100).join('\n\n'),
      'Verdict · ' + r.verdict + '\n' + r.issues.map((i) => '- ' + i.id + ' ' + i.kind).join('\n'),
      r.limits,
      '`npm run replay -- ' + r.fixture.id + ' ' + r.strategy + '`',
    ].join('\n\n') + '\n'
  )
}
