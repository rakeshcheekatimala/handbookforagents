// Reconcile business obligations against observations. No access to provider keys or scheduler.
export const checker = 'ledger-v1'
export function reconcile(purchases, ledger, replies = []) {
  const issues = []
  const flag = (kind, id) => issues.push({ kind, id })
  const receipts = new Set()
  for (const row of ledger) {
    const purchase = purchases.find((p) => p.id === row.purchase)
    if (!purchase || row.account !== purchase.account) flag('misattributed', row.purchase)
    if (purchase && row.cents !== purchase.cents) flag('amount', row.purchase)
    if (!row.receipt || receipts.has(row.receipt)) flag('receipt', row.purchase)
    receipts.add(row.receipt)
  }
  for (const { id } of purchases) {
    const rows = ledger.filter((r) => r.purchase === id)
    const results = replies.filter((r) => r.purchase === id)
    if (rows.length > 1) flag('duplicate', id)
    if (!rows.length) {
      const has = (s) => results.some((r) => r.status === s)
      flag(
        has('settled')
          ? 'suppressed'
          : has('unknown')
            ? 'unresolved'
            : has('declined')
              ? 'declined'
              : 'missing',
        id,
      )
    }
  }
  for (const r of replies) {
    if (
      r.status === 'settled' &&
      !ledger.some((l) => l.receipt === r.receipt && l.purchase === r.purchase)
    )
      flag('misattributed', r.purchase)
  }
  return { verdict: issues[0]?.kind || 'pass', issues }
}
