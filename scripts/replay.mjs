import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { cases, strategies } from '../src/replay/cases.js'
import { replay, markdown } from '../src/replay/engine.js'

const args = process.argv.slice(2)
const usage =
  'npm run replay -- <' +
  Object.keys(cases).join('|') +
  '> [' +
  strategies.join('|') +
  '] [--json]\nnpm run replay -- --check <trace.json>'
try {
  if (args[0] === '--help') console.log(usage)
  else if (args[0] === '--check' && args.length === 2) {
    const trace = JSON.parse(readFileSync(args[1] === '-' ? 0 : args[1], 'utf8'))
    if (trace?.schema !== 'replay-v1') throw Error('Expected a replay-v1 JSON trace.')
    const actual = replay(trace.fixture?.id, trace.strategy)
    if (!isDeepStrictEqual(trace, actual)) throw Error('Trace differs from the frozen replay.')
    console.log('Reproduced', actual.verdict)
  } else {
    const json = args.at(-1) === '--json'
    if (json) args.pop()
    if (!Object.hasOwn(cases, args[0]) || args.length > 2) throw Error(usage)
    const result = replay(...args)
    console.log(json ? JSON.stringify(result, null, 2) : markdown(result))
  }
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
