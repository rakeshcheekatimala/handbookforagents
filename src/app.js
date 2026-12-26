const $ = (q) => document.querySelector(q)
const $$ = (q) => [...document.querySelectorAll(q)]
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const icon = (name, size = 17) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icons[name]}</svg>`
const num = (n) => String(n).padStart(2, '0')
const labelButton = (act, name, text, extra = '') =>
  `<button type="button" class="iconbtn" data-act="${act}" title="${text}" aria-label="${text}" ${extra}>${icon(name, 18)}</button>`
const storageKey = 'handbook.v1'
let prefs = { done: [], saved: [], votes: {}, theme: 'light', last: 'handoff', comments: {} },
  canStore = true
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem(storageKey) || '{}'))
} catch {
  canStore = false
}
for (const name of ['done', 'saved']) if (!Array.isArray(prefs[name])) prefs[name] = []
for (const name of ['votes', 'comments'])
  if (!prefs[name] || typeof prefs[name] !== 'object') prefs[name] = {}
const byId = (id) => lessons.find((l) => l.id === id)
const root = document.documentElement,
  main = $('main'),
  modal = $('dialog')
let lesson, view, lab, session, mode, noticeTimer, runTimer, focusOrigin
let expanded = new Set([0, 1, 2])
const sessions = {}
let query = ''
function notice(msg) {
  clearTimeout(noticeTimer)
  $('#toast').textContent = msg
  $('#toast').classList.add('show')
  noticeTimer = setTimeout(() => $('#toast').classList.remove('show'), 2600)
}
function save() {
  if (!canStore) return
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs))
  } catch {
    canStore = false
    notice('Storage unavailable. Changes last for this tab only.')
  }
}
function download(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }))
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 15000)
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    notice('Copied to clipboard')
  } catch {
    const input = document.createElement('textarea')
    input.value = text
    input.style.position = 'fixed'
    input.style.top = '0'
    input.style.opacity = 0
    const parent = modal.open ? modal : document.body
    parent.append(input)
    input.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {}
    input.remove()
    if (ok) notice('Copied to clipboard')
    else {
      openDialog(
        'Copy manually',
        `<textarea aria-label="Selected prompt" readonly>${escape(text)}</textarea>`,
      )
      $('dialog textarea').select()
    }
  }
}
const today = () => {
  const d = new Date()
  return lessons[
    Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % lessons.length
  ]
}
const href = (id, type = 'learn') => '#' + type + '/' + id
function header() {
  $('header').innerHTML = `<div class="bar">
 <button class="menu iconbtn" data-act="menu" aria-label="Open learning path">${icon('menu', 21)}</button>
 <a href="#learn/handoff" class="brand" aria-label="Handbook for Agents home"><span class="mark"><i></i></span>Handbook for Agents</a>
 <nav class="topnav" aria-label="Main navigation">${[
   ['learn', 'book-open', 'Practice'],
   ['guide', 'library', 'Reference'],
   ['notes', 'notebook-pen', 'Field notes'],
   ['saved', 'bookmark', 'Saved'],
 ]
   .map(
     ([id, i, text]) =>
       `<a href="${id === 'learn' ? href(lesson.id, mode) : '#' + id}" ${view === id ? 'aria-current="page"' : ''}>${icon(i, 16)}${text}</a>`,
   )
   .join('')}</nav>
 <div class="tools"><button class="search" data-act="search" aria-label="Search handbook">${icon('search', 16)}<span>Search</span><kbd>/</kbd></button>
 ${labelButton('theme', prefs.theme === 'dark' ? 'sun' : 'moon', prefs.theme === 'dark' ? 'Use light theme' : 'Use dark theme')}</div></div>`
}
function pathHTML() {
  const n = prefs.done.filter(byId).length
  return `<div class="pathhead"><span>Learning path</span><span>${n}/${lessons.length}</span></div>
 <div class="meter" aria-hidden="true">${lessons.map((_, i) => `<i class="${i < n ? 'filled' : ''}"></i>`).join('')}</div>
 ${levels
   .map((level, i) => {
     const group = lessons.filter((l) => l.level === i)
     return `<section class="group">
 <button class="groupbtn" data-act="group" data-n="${i}" aria-expanded="${expanded.has(i)}"><span aria-hidden="true" class="bars bars${i}"><i></i><i></i><i></i></span>${level}${icon('chevron-down', 15)}</button>
 <div ${expanded.has(i) ? '' : 'hidden'}>${group.map((l) => `<a class="pathlink" href="${href(l.id, mode)}" ${view === 'learn' && l === lesson ? 'aria-current="step"' : ''}>${icon(l.icon, 16)}${l.name}${prefs.done.includes(l.id) ? '<span aria-label="completed">' + icon('check', 14) + '</span>' : ''}</a>`).join('')}</div></section>`
   })
   .join('')}
 <div class="utilities"><button data-act="today">${icon('compass')}Today’s practice${icon('arrow-up-right', 14)}</button>
 <button data-act="offline">${icon('download')}Offline handbook</button></div>
 ${canStore ? '' : '<small class="offlineHint">Session only · browser storage blocked</small>'}`
}
function sidebar() {
  $('#path').innerHTML = pathHTML()
  if ($('#mobilepath')) $('#mobilepath').innerHTML = pathHTML()
}
function openDialog(title, html) {
  if (!modal.open) focusOrigin = document.activeElement
  modal.innerHTML = `<div class="dialoghead"><h2 id="dialogTitle">${title}</h2>${labelButton('close', 'x', 'Close')}</div>${html}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
modal.addEventListener('close', () => {
  if (modal.open) return
  if (focusOrigin?.isConnected) focusOrigin.focus({ preventScroll: true })
  modal.innerHTML = ''
})
modal.addEventListener('click', (e) => {
  if (e.target === modal && e.target.closest('dialog')) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close()
  }
})
function showSearch() {
  openDialog(
    'Search handbook',
    '<input type="search" id="query" aria-label="Search practices and concepts" placeholder="Try “queue”, “ontology” or “how to retry”…"><div id="matches"></div>',
  )
  $('#query').value = query
  $('#query').oninput = (e) => {
    query = e.target.value
    matches()
  }
  $('#query').focus()
  $('#query').select()
  matches()
}
function matches() {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => !['how', 'to', 'the'].includes(t))
  const test = (s) => terms.every((t) => s.toLowerCase().includes(t))
  const hits = lessons
    .filter((l) => test([l.name, l.lead, l.principle, l.prompt].join(' ')))
    .map((l) => `<a href="${href(l.id)}">${icon(l.icon)}${l.name}<small>Practice</small></a>`)
  const refs = topics.flatMap((t, i) =>
    test(t.name + ' ' + t.idea + ' ' + t.prompt)
      ? [`<a href="#guide/${i}">${icon('book-text')}${t.name}<small>Reference</small></a>`]
      : [],
  )
  $('#matches').innerHTML = hits.concat(refs).join('') || '<p>No results. Try a shorter phrase.</p>'
}
function newSession() {
  const defaults = Object.fromEntries(lab.controls.map(([k, , v]) => [k, v]))
  return { ...defaults, seen: [], ran: false, answers: {}, draft: '', lens: 0 }
}
function route() {
  clearTimeout(runTimer)
  if (modal.open) modal.close()
  const [v, id] = location.hash.slice(1).split('/')
  view = ['notes', 'saved', 'guide'].includes(v) ? v : 'learn'
  mode = v === 'apply' ? 'apply' : 'learn'
  lesson = (view === 'learn' && byId(id)) || byId(prefs.last) || lessons[0]
  lab = labs[lesson.id]
  session = sessions[lesson.id] ??= newSession()
  expanded.add(lesson.level)
  if (view === 'learn' && lesson.id !== prefs.last) {
    prefs.last = lesson.id
    save()
  }
  root.dataset.theme = prefs.theme === 'dark' ? 'dark' : 'light'
  header()
  sidebar()
  if (view === 'learn') practice()
  else if (view === 'guide') guide(id)
  else if (view === 'notes') fieldNotes()
  else saved()
  document.title = $('h1').textContent + ' · Handbook for Agents'
  if (view === 'guide' && /^\d+$/.test(id) && $('#ref' + id))
    $('#ref' + id).scrollIntoView({ block: 'center' })
  else window.scrollTo(0, 0)
  main.focus({ preventScroll: true })
}
function bookmark() {
  const selected = prefs.saved.includes(lesson.id)
  return labelButton(
    'bookmark',
    'bookmark',
    selected ? 'Remove from saved' : 'Save practice',
    `aria-pressed="${selected}"`,
  )
}
function practice() {
  const idx = lessons.indexOf(lesson),
    prev = lessons[idx - 1],
    next = lessons[idx + 1]
  main.innerHTML = `<div class="topline"><div class="trail"><span>${levels[lesson.level]}</span>${icon('chevron-right', 14)}Practice ${num(idx + 1)}</div>
 <div class="mode"><div class="switch">${['learn', 'apply'].map((m) => `<a href="${href(lesson.id, m)}" ${m === mode ? 'aria-current="page"' : ''}>${icon(m === 'learn' ? 'book-open' : 'terminal', 15)}${m === 'learn' ? 'Learn' : 'Apply'}</a>`).join('')}</div><div id="bookmark">${bookmark()}</div></div></div>
 <div class="heading"><h1>${lesson.name}</h1><span>${icon('clock', 14)}${lesson.time} min</span></div>
 <p class="lead">${lesson.lead}</p>
 ${
   mode === 'learn'
     ? `<section id="lab" aria-label="Interactive simulation"></section>
 <div id="outcome" aria-live="polite"></div>
 <div id="insight"></div>
 <section id="transfer"></section>
 <section id="promptArea"></section>`
     : `<section id="promptArea"></section><section class="apply"><h2>Verify the result</h2><p>${lesson.check}</p>
 <h2>Where to start</h2><p>${lesson.simple}</p><a class="inline" href="${href(lesson.id)}">Practice in the simulator ${icon('arrow-right')}</a></section>`
 }
 <div id="support"></div>
 <div class="feedback" id="feedback"></div>
 <nav class="pager" aria-label="Practice navigation">${prev ? `<a href="${href(prev.id, mode)}">${icon('arrow-left')}<span><small>Previous</small>${prev.name}</span></a>` : ''}
 ${next ? `<a href="${href(next.id, mode)}"><span><small>${lesson.level !== next.level ? 'Next · ' + levels[next.level] : 'Next practice'}</small>${next.name}</span>${icon('arrow-right')}</a>` : '<a href="#notes">Field notes ' + icon('arrow-right') + '</a>'}</nav>`
  if (mode === 'learn') {
    drawLab()
    outcome()
    insight()
    transfer()
  }
  promptArea()
  support()
  feedback()
}
const caseKey = () => lab.controls.map(([k]) => session[k]).join(' / ')
function drawLab() {
  const result = session.ran ? lab.run(session) : null
  session.figure = lab.draw(session)
  $('#lab').innerHTML = `<div class="board">
 <div class="instrument"><span><i></i>Simulation</span>
 <button data-act="reset" title="Reset experiment">${icon('rotate-ccw', 14)}Reset</button></div>
 <div class="drawing">${session.figure}</div>
 <div class="settings">${lab.controls.map(([key, name, ...values]) => `<div class="ctrl" role="group" aria-label="${name}"><span>${name}</span><div>${values.map((val) => `<button data-act="option" data-key="${key}" data-val="${val}" aria-pressed="${val === session[key]}">${val}</button>`).join('')}</div></div>`).join('')}</div></div>
 <div class="runbar"><div role="status" id="status">${icon('terminal', 18)}<span>${result ? result[0] : lesson.ready}</span></div>
 <button data-act="run" class="primary" id="run">${icon('play', 16)}${lesson.action}</button></div>`
}
function finishDisplay() {
  const result = lab.run(session)
  if (lesson.id === 'handoff') {
    const sent = session.route === 'Connected'
    $('.envelope').classList.toggle('sent', sent)
    const message = $('.message')
    message.setAttribute('y', sent ? 122 : 79)
    message.textContent = sent ? 'Delivered' : session.route
  } else {
    const drawing = lab.draw(session)
    if (session.figure !== drawing) {
      $('.drawing').innerHTML = drawing
      session.figure = drawing
    }
  }
  $('#status span').textContent = result[0]
  $('#run').removeAttribute('aria-disabled')
  $('#lab').classList.remove('running')
}
function run() {
  if (runTimer) clearTimeout(runTimer)
  if (lesson.id === 'handoff') {
    $('.envelope').classList.remove('sent')
    $('.message').setAttribute('y', 79)
    $('.message').textContent = 'Hello!'
  }
  const btn = $('#run')
  btn.setAttribute('aria-disabled', 'true')
  $('#status span').textContent = 'Running simulation…'
  $('#lab').classList.add('running')
  runTimer = setTimeout(
    () => {
      session.ran = true
      session.previous = session.latest
      session.latest = { key: caseKey(), result: lab.run(session)[0] }
      if (!session.seen.includes(caseKey())) session.seen.push(caseKey())
      finishDisplay()
      outcome()
      if (!$('#insight .section')) insight()
      // Let the result paint before moving the viewport. Never steal focus from
      // someone who has already moved on to another control.
      const question = $('#diagnosis')
      requestAnimationFrame(() => {
        if (
          btn.isConnected &&
          question.isConnected &&
          document.activeElement === btn &&
          question.getBoundingClientRect().bottom > innerHeight
        )
          question.scrollIntoView({ block: 'nearest', behavior: motion() })
      })
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 410,
  )
}
const motion = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
function outcome() {
  if (!session.ran) {
    $('#outcome').innerHTML = ''
    return
  }
  const [, rows, q, choices, key, explanation, experiment] = lab.run(session)
  const picked = session.answers[caseKey()]
  const correct = picked === key
  const [challenge] = experiments[lesson.id]
  const comparison =
    session.previous && session.previous.key !== caseKey()
      ? `<p class="try">Previous · ${session.previous.key} · ${session.previous.result}</p>`
      : ''
  const cue =
    correct && !session.unlocked
      ? `<div class="cue"><span>${session.encountered ? 'Compare a different setting and diagnose its result.' : challenge}</span><button class="btn" data-act="break">Try another run ${icon('arrow-right', 15)}</button></div>`
      : ''
  $('#outcome').innerHTML =
    `<section id="diagnosis"><div class="row"><h2>Run log</h2><small>${caseKey()}</small></div><pre>${rows.join('\n')}</pre>${comparison}
 <h3>${q}</h3>${buttons('diagnose', choices, picked, key)}
 ${picked === undefined ? '' : `<div class="response ${correct ? 'yes' : ''}">${correct ? 'Correct. ' + explanation : 'Check the log again. ' + (lesson.id === 'handoff' ? 'Look for an acceptance tied to a worker task.' : 'Separate the observation from what it cannot establish.')}</div>`}
 ${cue}<p class="try">${icon('flask-conical')}${experiment}</p></section>`
}
function buttons(action, choices, picked, key) {
  return `<div class="answers">${choices.map((c, i) => `<button data-act="${action}" data-n="${i}" ${picked === i ? 'class="' + (picked === key ? 'good' : 'bad') + '"' : ''}><span>${String.fromCharCode(65 + i)}</span>${c}</button>`).join('')}</div>`
}
function insight() {
  const tried = session.seen.length > 0
  $('#insight').innerHTML = tried
    ? `<section class="section"><small class="eyebrow">First principles</small><h2>${lesson.model}</h2><p>${lesson.principle}</p><h3>When to simplify</h3><p>${lesson.simple}</p>
 <details><summary>Five Whys · ${lesson.why[0]}${icon('chevron-down')}</summary><p>A possible cause chain in this example. Which link would you test first?</p><ol>${lesson.why
   .slice(1)
   .map((c) => '<li>' + c + '</li>')
   .join(
     '',
   )}</ol><p>Check each link against evidence. If a second explanation fits, branch there. Stop at the first unsupported claim.</p></details></section>`
    : `<div class="start"><span>${icon('flask-conical', 18)}</span><div><h2>Try it yourself</h2><p>Run the simulation, then change ${lesson.id === 'handoff' ? 'the route' : 'one setting'} and compare the evidence. Everything runs locally.</p></div></div>`
}
function transfer() {
  const box = $('#transfer')
  if (!session.unlocked) {
    box.innerHTML = ''
    return
  }
  const pick = session.pick,
    correct = pick === lesson.key
  box.innerHTML = `<div class="section"><small class="eyebrow">Your turn · New case</small><h2>${lesson.transfer}</h2>
 <pre>${lesson.evidence}</pre>
 ${buttons('prove', lesson.choices, pick, lesson.key)}
 <div role="status">${pick === undefined ? '' : correct ? `<div class="response yes"><b>Case solved.</b> ${lesson.proof}</div>` : `<div class="response">Try again. ${lesson.hint}</div>`}</div>
 ${
   correct
     ? `<label for="draft">${lesson.project}</label><textarea id="draft" placeholder="Write your own request…" rows="3">${escape(session.draft)}</textarea>
 <div class="row"><small>Private to this tab · ungraded</small><button class="btn" data-act="copyDraft" ${session.draft.trim() ? '' : 'disabled'}>${icon('copy')}Copy draft</button></div>`
     : ''
 }</div>`
  if ($('#draft'))
    $('#draft').oninput = (e) => {
      session.draft = e.target.value
      $('[data-act="copyDraft"]').disabled = !session.draft.trim()
    }
}
const helloPrompt =
  'Astra, delegate this greeting to Neon in a separate worker task. “Hello from Astra. Please say hello back.” Show the worker task ID and its actual reply. If Neon is unavailable, report that and stop.'
function promptArea() {
  $('#promptArea').innerHTML =
    `<div class="prompt"><div class="row"><h2>${icon('square-terminal', 19)}Try in your agent</h2><div class="actions"><button class="btn" data-act="copy">${icon('copy', 15)}Copy prompt</button>${labelButton('downloads', 'download', 'Download prompt or skill')}</div></div>
 <p class="code">${lesson.prompt}</p>
 ${lesson.id === 'handoff' ? `<details><summary>Try a simple greeting first ${icon('chevron-down', 16)}</summary><p class="code">${helloPrompt}</p><div class="actions"><button class="btn" data-act="helloCopy">${icon('copy', 15)}Copy greeting</button><button class="btn" data-act="helloFile">${icon('download', 15)}Download</button></div></details>` : ''}</div>`
}
function support() {
  $('#support').innerHTML = `<section class="section"><h2>Use it at work</h2>
 <div class="switch lens">${['Individual', 'Team', 'Organisation'].map((v, i) => `<button data-act="lens" data-n="${i}" aria-pressed="${session.lens === i}">${v}</button>`).join('')}</div>
 <p id="lens" role="status">${lesson.scale[session.lens]}</p>
 <details><summary>Related practices & sources${icon('chevron-down')}</summary>
 ${lesson.related.map((id) => `<a class="source" href="${href(id)}">${byId(id).name}${icon('arrow-right')}</a>`).join('')}
 <p>Original simulated examples. Further reading and influences</p>
 ${lesson.refs.map((key) => `<a class="source" target="_blank" rel="noopener noreferrer" href="${sources[key][1]}">${sources[key][0]}${icon('external-link')}</a>`).join('')}
 </details></section>`
}
function feedback() {
  const v = prefs.votes[lesson.id]
  $('#feedback').innerHTML =
    `<div class="row"><span>Was this useful?</span><div class="actions">${['thumbs-up', 'thumbs-down'].map((ic, n) => labelButton('rate', ic, n ? 'Not useful' : 'Useful', `data-n="${n}" aria-pressed="${v === n}"`)).join('')}<button class="btn" data-act="comment">${icon('pencil', 15)}${prefs.comments[lesson.id] ? 'Edit' : 'Add'} note</button></div></div><small>Feedback stays in this ${canStore ? 'browser' : 'tab only'}.</small>`
}
function fieldNotes() {
  main.innerHTML = `<h1>Field notes</h1><p class="lead">What changed our practice, and what to try next.</p>
 <a class="today" href="${href(today().id)}"><small>Today’s practice · Daily rotation</small><h2>${today().name}${icon('arrow-right')}</h2>${today().lead}</a>
 ${notes.map(([title, id, obs, idea, credit]) => `<section class="section"><small>${credit} · 26 Dec 2026</small><h2>${title}</h2><p>${obs}</p><p>${idea}</p><a class="inline" href="${href(id)}">Practice ${byId(id).name.toLowerCase()}${icon('arrow-right')}</a></section>`).join('')}
 <section class="section"><h2>Reflect on your own week</h2><p>Use the reflection skill with excerpts you choose. Review the redacted draft before sharing it.</p><button class="btn" data-act="reflection">${icon('download')}Download reflection skill</button></section>`
}
function saved() {
  const rows = lessons.filter(
    (l) => prefs.saved.includes(l.id) || prefs.comments[l.id] || prefs.votes[l.id] !== undefined,
  )
  main.innerHTML = `<h1>Saved</h1><p class="lead">Bookmarks, feedback and notes ${canStore ? 'in this browser' : 'in this tab only'}.</p>
 ${rows.map((l) => `<section class="section"><small>${[prefs.saved.includes(l.id) ? 'Bookmarked' : '', ['Useful', 'Not useful'][prefs.votes[l.id]], prefs.comments[l.id] ? 'Private note' : ''].filter(Boolean).join(' · ')}</small><h2>${l.name}</h2><p class="private">${escape(prefs.comments[l.id] || l.lead)}</p><div class="actions"><a class="btn" href="${href(l.id)}">Practice</a><a class="btn" href="${href(l.id, 'apply')}">Apply</a><button class="btn" data-act="remove" data-id="${l.id}">Remove</button></div></section>`).join('') || '<p>Use the bookmark beside Learn and Apply to save your first practice.</p>'}
 <div class="section"><a class="inline" href="${href(lesson.id)}">Return to ${lesson.name}${icon('arrow-right')}</a></div>`
}
function guide(id) {
  main.innerHTML = `<h1>Reference</h1><p class="lead">${topics.length} concepts in six chapters. Pick a question, copy a request or try a related exercise.</p>
 ${chapters.map(([name]) => `<section class="section"><h2>${name}</h2>${topics.map((t, i) => (t.chapter !== name ? '' : `<details id="ref${i}" ${String(i) === id ? 'open' : ''}><summary>${t.name}${icon('chevron-down', 16)}</summary><p>${t.idea}</p><p class="code">${t.prompt}</p><div class="actions"><button class="btn" data-act="quick" data-n="${i}">${icon('copy', 15)}Copy</button><button class="btn" data-act="quickFile" data-n="${i}">${icon('download', 15)}Download</button><a class="inline" href="${href(t.id)}">${byId(t.id).name}${icon('arrow-right', 15)}</a></div></details>`)).join('')}</section>`).join('')}`
}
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
function toggle(list, id) {
  if (list.includes(id)) list.splice(list.indexOf(id), 1)
  else list.push(id)
}
function restoreFocus(act, n) {
  $(`[data-act="${act}"][data-n="${n}"]`)?.focus({ preventScroll: true })
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('a')
  if (link) {
    if (link.id === 'skip') {
      e.preventDefault()
      main.focus()
      return
    }
    if (modal.open) modal.close()
    if (!link.download && link.hash === location.hash && link.origin === location.origin) {
      e.preventDefault()
      route()
    }
    return
  }
  const b = e.target.closest('[data-act]')
  if (!b || b.getAttribute('aria-disabled') === 'true') return
  const { act, key, val, id } = b.dataset,
    n = Number(b.dataset.n)
  switch (act) {
    case 'theme':
      prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'
      root.dataset.theme = prefs.theme
      save()
      header()
      $('[data-act="theme"]').focus({ preventScroll: true })
      break
    case 'menu':
      openDialog(
        'Handbook',
        `<nav class="mobileNav">${$('.topnav').innerHTML}</nav><div id="mobilepath">${pathHTML()}</div>`,
      )
      break
    case 'group':
      if (expanded.has(n)) expanded.delete(n)
      else expanded.add(n)
      $$('[data-act="group"][data-n="' + n + '"]').forEach((el) => {
        el.setAttribute('aria-expanded', expanded.has(n))
        el.nextElementSibling.hidden = !expanded.has(n)
      })
      break
    case 'close':
      modal.close()
      break
    case 'search':
      showSearch()
      break
    case 'today':
      if (modal.open) modal.close()
      if (location.hash === href(today().id)) route()
      else location.hash = href(today().id)
      break
    case 'offline':
      // Only static source is exported. Never serialize the rendered DOM or stored data.
      download(
        'handbook.html',
        [shell[0], $('#theme').textContent, shell[1], $('#program').textContent, shell[2]].join(''),
        'text/html',
      )
      break
    case 'bookmark':
      toggle(prefs.saved, lesson.id)
      save()
      $('#bookmark').innerHTML = bookmark()
      $('#bookmark button').focus({ preventScroll: true })
      notice(prefs.saved.includes(lesson.id) ? 'Practice saved' : 'Bookmark removed')
      break
    case 'option':
    case 'reset':
      clearTimeout(runTimer)
      $('#lab').classList.remove('running')
      if (act === 'reset') {
        const draft = session.draft
        sessions[lesson.id] = session = newSession()
        session.draft = draft
      } else {
        session[key] = val
        session.ran = false
      }
      drawLab()
      outcome()
      insight()
      transfer()
      $(act === 'reset' ? '[data-act="reset"]' : `[data-key="${key}"][data-val="${val}"]`).focus({
        preventScroll: true,
      })
      break
    case 'break': {
      const defaults = newSession()
      if (!session.encountered) Object.assign(session, experiments[lesson.id][1])
      else {
        for (const [k] of lab.controls) session[k] = defaults[k]
        if (session.solved.has(caseKey())) {
          const [k, , , alt] = lab.controls[0]
          session[k] = alt
        }
      }
      session.ran = false
      drawLab()
      outcome()
      $('#run').focus({ preventScroll: true })
      $('#lab').scrollIntoView({ block: 'nearest', behavior: motion() })
      run()
      break
    }
    case 'run':
      run()
      break
    case 'diagnose':
      session.answers[caseKey()] = n
      if (n === lab.run(session)[4]) {
        if (Object.entries(experiments[lesson.id][1]).every(([k, v]) => session[k] === v))
          session.encountered = true
        session.solved ??= new Set()
        session.solved.add(caseKey())
        if (session.encountered && session.solved.size >= 2) session.unlocked = true
      }
      outcome()
      transfer()
      restoreFocus(act, n)
      break
    case 'prove':
      session.pick = n
      if (n === lesson.key && !prefs.done.includes(lesson.id)) {
        prefs.done.push(lesson.id)
        save()
        sidebar()
      }
      transfer()
      restoreFocus(act, n)
      break
    case 'copy':
      copy(lesson.prompt)
      break
    case 'helloCopy':
      copy(helloPrompt)
      break
    case 'helloFile':
      download('greeting.txt', helloPrompt)
      break
    case 'fonts': {
      const style = $('#theme').textContent
      const css =
        style.slice(0, style.indexOf(':root')) + style.slice(style.indexOf('/* Third-party notices'))
      download('handbook-fonts.css', css, 'text/css')
      modal.close()
      break
    }
    case 'copyDraft':
      copy(session.draft)
      break
    case 'quick':
      copy(topics[n].prompt)
      break
    case 'quickFile':
      download('practice-' + num(n + 1) + '.txt', topics[n].prompt)
      break
    case 'downloads':
      openDialog(
        'Download',
        `<p>${lesson.name}</p><button class="file" data-act="txt">${icon('file-text')}Plain text prompt <small>.txt</small></button><button class="file" data-act="md">${icon('book-open')}Practice sheet <small>.md</small></button><button class="file" data-act="skill">${icon('terminal')}Agent skill <small>SKILL.md</small></button><p>For compatible agents, place SKILL.md inside a handbook-${lesson.id === 'reflection' ? 'reflect' : lesson.id} folder in your skills directory.</p><button class="file" data-act="print">${icon('file-down')}Print lesson / Save PDF</button><button class="file" data-act="fonts">${icon('download')}Geist & IBM Plex Mono <small>.css</small></button>`,
      )
      break
    case 'print':
      modal.close()
      window.print()
      break
    case 'txt':
      download(lesson.id + '.txt', lesson.prompt)
      modal.close()
      break
    case 'md':
      download(
        lesson.id + '.md',
        '# ' +
          lesson.name +
          '\n\n' +
          [
            lesson.lead,
            lesson.principle,
            lesson.simple,
            '## Request',
            lesson.prompt,
            '## Verify',
            lesson.check,
            '## Try it',
            lesson.project,
            '## Further reading',
            ...lesson.refs.map((k) => sources[k][1]),
          ].join('\n\n'),
        'text/markdown',
      )
      modal.close()
      break
    case 'skill':
      skill(lesson)
      modal.close()
      break
    case 'reflection':
      skill(byId('reflection'))
      break
    case 'lens':
      session.lens = n
      $$('.lens button').forEach((el) => el.setAttribute('aria-pressed', el === b))
      $('#lens').textContent = lesson.scale[n]
      break
    case 'rate':
      if (prefs.votes[lesson.id] === n) delete prefs.votes[lesson.id]
      else prefs.votes[lesson.id] = n
      save()
      feedback()
      restoreFocus(act, n)
      break
    case 'comment':
      openDialog(
        'Private note',
        `<label for="note">What worked? What would you change?</label><textarea id="note" maxlength="2500" rows="5">${escape(prefs.comments[lesson.id] || '')}</textarea><p>Stored only in this ${canStore ? 'browser' : 'tab'}. Omit private project details. Save an empty note to remove it.</p><button class="primary" data-act="storeNote">Save note</button>`,
      )
      $('#note').focus()
      break
    case 'storeNote':
      if ($('#note').value.trim()) prefs.comments[lesson.id] = $('#note').value.trim()
      else delete prefs.comments[lesson.id]
      save()
      modal.close()
      feedback()
      $('[data-act="comment"]').focus({ preventScroll: true })
      break
    case 'remove':
      openDialog(
        'Remove saved item?',
        `<p>Remove the bookmark, feedback and private note for ${byId(id).name} from this browser? Your progress stays.</p><button data-act="confirmRemove" data-id="${id}" class="primary">Remove item</button>`,
      )
      break
    case 'confirmRemove':
      prefs.saved = prefs.saved.filter((v) => v !== id)
      delete prefs.comments[id]
      delete prefs.votes[id]
      save()
      modal.close()
      saved()
      main.focus()
      break
  }
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.open) {
    e.preventDefault()
    modal.close()
    return
  }
  if (e.key === 'Enter' && e.target.id === 'query') $('#matches a')?.click()
  if (e.target.matches('textarea,input') || modal.open) return
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
    e.preventDefault()
    showSearch()
  }
})
window.addEventListener('hashchange', route)
route()
