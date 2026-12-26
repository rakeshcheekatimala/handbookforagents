import { strategies } from './cases.js'

// One instance per simulation or worker session. This is the only writer of receipts.
export function provider(strategy) {
  if (!strategies.includes(strategy)) throw Error('Choose a strategy from ' + strategies.join(', '))
  const accepted = new Map()
  const ledger = []
  function open(purchase, attempt) {
    const key =
      strategy === 'customer'
        ? purchase.account
        : strategy === 'attempt'
          ? purchase.id + '-' + attempt
          : purchase.id
    const prior = strategy === 'split' ? accepted.get(key) : undefined
    return { key, prior, purchase }
  }
  function accept({ key, prior, purchase }) {
    // The split policy trusts a snapshot. Only the atomic policies check at commitment.
    const existing = strategy === 'split' ? prior : accepted.get(key)
    if (existing) return { kind: 'reuse', receipt: existing }
    const receipt = 'R' + (101 + ledger.length)
    ledger.push({ receipt, purchase: purchase.id, account: purchase.account, cents: purchase.cents })
    accepted.set(key, receipt)
    return { kind: 'charge', receipt }
  }
  return { open, accept, ledger }
}
