import { createInterface } from 'node:readline'
import { desk, tools } from './pilot/tools.mjs'
import { limits } from './pilot/protocol.mjs'
import { stdin } from 'node:process'
const [task, arm] = process.argv.slice(2)
try {
  const session = desk(task, arm)
  if (stdin.isTTY)
    console.error(
      'Type one operation and booking ID per line, e.g. query_status F8. Ctrl-D ends the session.\n' +
        tools.join(', '),
    )
  const lines = createInterface({ input: stdin })
  for await (const line of lines) {
    const [action, purchase, ...extra] = line.trim().split(/\s+/)
    if (extra.length) throw Error('Expected a tool and one purchase.')
    console.log(JSON.stringify(session.call({ action, purchase })))
    if (session.events.length === limits.toolCalls) break
  }
  stdin.pause()
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
