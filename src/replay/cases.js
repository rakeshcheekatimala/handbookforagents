// Logical turns. Each attempt advances through open, accept and reply in order.
function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze)
    Object.freeze(value)
  }
  return value
}
const first = { id: 'F8', account: 'C7', cents: 12000 }
const second = { id: 'F9', account: 'C7', cents: 7500 }
const a = { id: 'A', purchase: 'F8' }
const b = { id: 'B', purchase: 'F8' }
function fixture(id, purchases, inputs, turns) {
  return freeze({ id, revision: 1, purchases, inputs, schedule: [...turns] })
}
export const cases = freeze({
  normal: fixture('normal', [first], [a], 'AAA'),
  timeout: fixture('timeout', [first], [{ ...a, lost: true }, b], 'AAABBB'),
  overlap: fixture('overlap', [first], [a, b], 'ABAABB'),
  separate: fixture('separate', [first, second], [a, { ...b, purchase: 'F9' }], 'AAABBB'),
})
export const strategies = Object.freeze(['attempt', 'split', 'atomic', 'customer'])
