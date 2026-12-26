import { readFileSync, statSync } from 'node:fs'
import { readRecord } from './pilot/grade.mjs'

try {
  const [file, key, ...extra] = process.argv.slice(2)
  if (!file || extra.length) throw Error('npm run regrade -- <record.json> [trusted-public-key.pem]')
  if (statSync(file).size > 65536) throw Error('Pilot records must fit in 64 KiB.')
  const publicKey = readFileSync(key || new URL('../docs/pilot/operator.pem', import.meta.url))
  const result = readRecord(JSON.parse(readFileSync(file, 'utf8')), publicKey)
  console.log(JSON.stringify(result, null, 2))
  if (result.result === 'inconclusive') process.exitCode = 2
} catch (e) {
  console.error('Inconclusive · ' + e.message)
  process.exitCode = 1
}
