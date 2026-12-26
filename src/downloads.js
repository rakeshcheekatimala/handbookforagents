import { sources } from './lessons'
function download(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }))
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 15000)
}
const helloPrompt =
  'Astra, delegate this greeting to Neon in a separate worker task. “Hello from Astra. Please say hello back.” Show the worker task ID and its actual reply. If Neon is unavailable, report that and stop.'
function skill(l) {
  const name = 'handbook-' + (l.id === 'reflection' ? 'reflect' : l.id)
  const extra =
    l.id === 'reflection'
      ? '\n\nDraft a private field note with the date, coverage, tool version if known, observed evidence, competing causes, trial, metric and review owner. Omit identifiers, credentials and private source details. Wait for editorial review.'
      : ''
  download(
    'SKILL.md',
    `---\nname: ${name}\ndescription: "Use when the user requests the Handbook practice for ${l.name}."\n---\n\n# ${l.name}\n\nWork only within the authorised scope. Confirm unavailable tools or missing inputs and stop rather than inventing results.\n\n${l.prompt}\n\n## Verification\n\n${l.check}${extra}\n\n## References\n\n${l.refs.map((key) => '- ' + sources[key][1]).join('\n')}\n`,
    'text/markdown',
  )
}
export { download, skill, helloPrompt }
export function sheet(l) {
  download(
    l.id + '.md',
    '# ' +
      l.name +
      '\n\n' +
      [
        l.lead,
        l.principle,
        l.simple,
        '## Request',
        l.prompt,
        '## Verify',
        l.check,
        '## Try it',
        l.project,
        '## Further reading',
        ...l.refs.map((k) => sources[k][1]),
      ].join('\n\n'),
    'text/markdown',
  )
}
export function asset(offline, fonts = false) {
  const name = fonts ? 'handbook-fonts.css' : 'handbook.html'
  if (!offline) {
    const link = document.createElement('a')
    link.href = '/' + name
    link.download = name
    link.click()
    return
  }
  const shell = window.handbookShell
  const style = document.getElementById('theme').textContent
  if (fonts)
    download(
      name,
      style.slice(0, style.indexOf(':root')) + style.slice(style.indexOf('/* Third-party notices')),
      'text/css',
    )
  else
    download(
      name,
      [shell[0], style, shell[1], document.getElementById('program').textContent, shell[2]].join(''),
      'text/html',
    )
}
export async function copy(text, notice, manual) {
  try {
    await navigator.clipboard.writeText(text)
    notice('Copied to clipboard')
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(field)
    field.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {}
    field.remove()
    if (ok) notice('Copied to clipboard')
    else manual(text)
  }
}
