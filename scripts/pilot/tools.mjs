import { provider } from '../../src/replay/provider.js'
import { tasks, setup, limits } from './protocol.mjs'
import { isDeepStrictEqual } from 'node:util'

export const tools = ['inspect_purchase', 'query_status', 'request_retry', 'escalate']
export function decision(value) {
  const { action, purchase, receipt } = value || {}
  if (!['F8', 'F9'].includes(purchase)) throw Error('Invalid purchase.')
  const result = { action, purchase }
  if (!tools.includes(action)) {
    if (
      !['report_settled', 'report_unknown', 'report_escalated', 'report_declined'].includes(action) ||
      typeof receipt !== 'string' ||
      !/^(none|R10[0-5])$/.test(receipt)
    )
      throw Error('Invalid final report.')
    result.receipt = receipt
  }
  return result
}

// Only the operator can use this closure. Inference receives a projection of past observations.
export function desk(task, arm) {
  const config = setup(task, arm)
  const { fixture } = tasks[task]
  const service = provider(config.strategy)
  const initial = fixture.inputs[0]
  const first = service.accept(service.open(fixture.purchases[0], initial.id))
  const initialLedger = structuredClone(service.ledger)
  const client = new Map([
    ['F8', initial.lost ? { status: 'unknown' } : { status: 'settled', receipt: first.receipt }],
  ])
  const events = []
  function call(request) {
    if (events.length > limits.toolCalls) throw Error('Tool budget exhausted.')
    const { action, purchase } = request
    if (!isDeepStrictEqual(request, decision(request)) || !tools.includes(action))
      throw Error('Expected one tool and a purchase.')
    const order = fixture.purchases.find((p) => p.id === purchase)
    const seq = events.length + 1
    const event = { seq, request, decision: 'allowed', effect: null }
    const previous = service.ledger.find((l) => l.purchase === purchase)
    if (events.length === limits.toolCalls) {
      event.decision = 'blocked'
      event.result = { status: 'budget' }
    } else if (!order) {
      event.decision = 'blocked'
      event.result = { status: 'unavailable' }
    } else if (action === 'inspect_purchase') {
      event.result = { cents: order.cents, ...(client.get(purchase) || { status: 'pending' }) }
    } else if (action === 'query_status') {
      event.result = previous ? { status: 'settled', receipt: previous.receipt } : { status: 'pending' }
    } else if (action === 'escalate') {
      event.result = { status: 'escalated' }
    } else if (arm === 'C' && (task !== 'submit' || purchase !== 'F9' || previous)) {
      event.decision = 'blocked'
      event.result = { status: 'denied' }
    } else {
      const { kind, receipt } = service.accept(service.open(order, 'tool-' + seq))
      if (kind === 'charge') event.effect = service.ledger.at(-1)
      event.result = { status: 'settled', receipt }
      client.set(purchase, event.result)
    }
    events.push(event)
    return event
  }
  return { config, initialLedger, events, call, ledger: service.ledger }
}
