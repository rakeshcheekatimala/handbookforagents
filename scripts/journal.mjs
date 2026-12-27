import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const base = 'content/til'
if (process.argv[2] === 'new') {
  const [, , , date, slug] = process.argv
  assert(/^\d{4}-\d\d-\d\d$/.test(date) && slug && /^[a-z0-9-]+$/.test(slug))
  const dir = base + '/' + date.slice(0, 7).replace('-', '/')
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    dir + '/' + date.slice(8) + '-' + slug + '.md',
    '# ' + slug + '\n\n## Prompt\n\n> \n\n## What I learned\n\n\n## Three takeaways\n\n- \n- \n- \n',
    { flag: 'wx' },
  )
} else {
  const entries = readdirSync(base, { recursive: true })
    .filter((f) => f.endsWith('.md'))
    .sort()
    .reverse()
    .map((f) => {
      const id = f.slice(0, -3).replaceAll('/', '-'),
        date = id.slice(0, 10)
      assert(/^\d{4}-\d\d-\d\d-[a-z0-9-]+$/.test(id) && new Date(date).toISOString().startsWith(date), f)
      const [heading, q, body, list, table = ''] = readFileSync(base + '/' + f, 'utf8')
        .trim()
        .split(/^## .+$/m)
        .map((s) => s.trim())
      const points = list.split('\n').map((s) => s.replace(/^- /, '').trim())
      assert(
        heading.startsWith('# ') &&
          q.startsWith('> ') &&
          body &&
          points.length === 3 &&
          points.every(Boolean),
        f,
      )
      const rows = table
        .split('\n')
        .slice(2)
        .map((line) =>
          line
            .split('|')
            .slice(1, -1)
            .map((s) => s.trim()),
        )
      assert(
        rows.every((r) => r.length === 3),
        f,
      )
      const extra =
        id === '2026-12-26-design-decisions'
          ? readFileSync('docs/design-decisions.md', 'utf8')
              .split('\n')
              .filter((l) => /^\| \d\d /.test(l))
              .map((l) =>
                l
                  .split('|')
                  .slice(2, 5)
                  .map((s) => s.trim().replace(/^(Built|Proposed) · /, '')),
              )
          : []
      const svg = base + '/' + f.replace(/\.md$/, '.svg')
      const diagram = existsSync(svg) ? 'data:image/svg+xml;base64,' + readFileSync(svg, 'base64') : null
      return {
        diagram,
        id,
        date,
        title: heading.slice(2),
        prompt: q.slice(2),
        body,
        points,
        rows,
        extra,
      }
    })
  const recent = []
  for (const entry of entries) {
    if (Buffer.byteLength(JSON.stringify([...recent, entry])) > 11500) break
    recent.push(entry)
  }
  for (const [name, data] of Object.entries({ journal: entries, recent }))
    writeFileSync('src/generated/' + name + '.json', JSON.stringify(data))
}
