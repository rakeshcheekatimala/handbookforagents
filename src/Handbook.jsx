import { useState, useRef, useEffect } from 'react'
import { levels, lessons } from './lessons'
import { topics } from './guide'
import { parsePage, findLesson, slug } from './navigation'
import { Icon, IconButton, Link, Desk, useDesk, toggle } from './ui'
import { asset, copy, download, sheet, skill } from './downloads'
import { Practice } from './Practice'
import Journal from './Journal'
import { Reference, FieldNotes, Saved } from './Library'

const storeKey = 'handbook.v1'
const blank = { theme: 'light', last: 'handoff', done: [], saved: [], votes: {}, comments: {} }
function readPrefs() {
  const data = JSON.parse(localStorage.getItem(storeKey) || '{}')
  const filtered = (k) => (Array.isArray(data?.[k]) ? [...new Set(data[k].filter(findLesson))] : [])
  const fields = (k, valid) =>
    Object.fromEntries(lessons.filter((l) => valid(data?.[k]?.[l.id])).map((l) => [l.id, data[k][l.id]]))
  return {
    theme: data?.theme === 'dark' ? 'dark' : 'light',
    last: findLesson(data?.last)?.id || blank.last,
    done: filtered('done'),
    saved: filtered('saved'),
    votes: fields('votes', (v) => v === 0 || v === 1),
    comments: fields('comments', (v) => typeof v === 'string'),
  }
}
function today() {
  const d = new Date()
  return lessons[
    Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % lessons.length
  ]
}
export function Handbook({ path, navigate, Replay, journal, offline = false }) {
  const [prefs, setPrefs] = useState(blank)
  const [ready, setReady] = useState(false)
  const [canStore, setStore] = useState(true)
  const [daily, setDaily] = useState(lessons[0])
  const [dialog, open] = useState(null)
  const [message, setMessage] = useState('')
  const [expanded, expand] = useState([0, 1, 2])
  const timer = useRef()
  const sessions = useRef({})
  const main = useRef()
  const page = parsePage(path)
  const lesson = page.lesson || findLesson(page.section === 'experiments' ? 'verify' : prefs.last)
  const mode = page.section === 'apply' ? 'apply' : 'learn'
  const inLesson = ['apply', 'learn'].includes(page.section)
  const update = (changes) => setPrefs((p) => ({ ...p, ...changes }))
  const go = (target) => {
    open(null)
    if (path === target) {
      main.current.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    } else navigate(target)
  }
  const notice = (str) => {
    clearTimeout(timer.current)
    setMessage(str)
    timer.current = setTimeout(() => setMessage(''), 2600)
  }
  useEffect(() => {
    let restored
    try {
      restored = readPrefs()
      setPrefs(restored)
    } catch {
      setStore(false)
    }
    if (!path && !location.hash && restored && restored.last !== blank.last)
      navigate('learn/' + restored.last)
    setDaily(today())
    setReady(true)
    const refresh = () => setDaily(today())
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  useEffect(() => {
    if (!ready) return
    document.documentElement.dataset.theme = prefs.theme
    if (canStore)
      try {
        localStorage.setItem(storeKey, JSON.stringify(prefs))
      } catch {
        setStore(false)
      }
  }, [ready, prefs, canStore])
  useEffect(() => {
    if (page.lesson) update({ last: lesson.id })
    expand((xs) => (xs.includes(lesson.level) ? xs : [...xs, lesson.level]))
    if (page.topic)
      document.getElementById('ref' + topics.indexOf(page.topic))?.scrollIntoView({ block: 'center' })
    else window.scrollTo(0, 0)
    main.current.focus({ preventScroll: true })
  }, [path])
  useEffect(() => {
    function shortcut(e) {
      if (dialog || e.target.matches('textarea,input')) return
      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k')) {
        e.preventDefault()
        open('search')
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [dialog])
  const state = {
    prefs,
    update,
    open,
    offline,
    go,
    lesson,
    mode,
    page,
    canStore,
    daily,
    expanded,
    expand,
    inLesson,
    notice,
    copy: (text) => copy(text, notice, (text) => open({ manual: text })),
  }
  return (
    <Desk.Provider value={state}>
      <a
        href="#content"
        id="skip"
        onClick={(e) => {
          e.preventDefault()
          main.current.focus()
        }}
      >
        Skip to lesson
      </a>
      <header>
        <div className="bar">
          <button
            className="menu iconbtn"
            data-act="menu"
            aria-label="Open learning path"
            onClick={() => open('menu')}
          >
            <Icon name="menu" size={21} />
          </button>
          <Link to="learn/handoff" className="brand" aria-label="Handbook for Agents home">
            <span className="mark">
              <i />
            </span>
            Handbook for Agents
          </Link>
          <Nav />
          <div className="tools">
            <button
              className="search"
              data-act="search"
              aria-label="Search handbook"
              onClick={() => open('search')}
            >
              <Icon name="search" size={16} />
              <span>Search</span>
              <kbd>/</kbd>
            </button>
            <IconButton
              act="theme"
              name={prefs.theme === 'dark' ? 'sun' : 'moon'}
              label={prefs.theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
              onClick={() => update({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
            />
          </div>
        </div>
      </header>
      <div className="layout" data-ready={ready}>
        <aside id="path" aria-label="Learning path">
          <Path />
        </aside>
        <main ref={main} id="content" tabIndex={-1}>
          {inLesson ? (
            <Practice key={lesson.id} sessions={sessions} />
          ) : page.section === 'experiments' ? (
            <Replay key={page.key} />
          ) : page.section === 'guide' ? (
            <Reference key={path} />
          ) : page.section === 'til' ? (
            <Journal data={journal} />
          ) : page.section === 'notes' ? (
            <FieldNotes />
          ) : (
            <Saved />
          )}
        </main>
      </div>
      {dialog && <Modal dialog={dialog} />}
      <div id="toast" className={message ? 'show' : ''} role="status">
        {message}
      </div>
    </Desk.Provider>
  )
}
function Nav({ mobile }) {
  const { lesson, page, mode, inLesson } = useDesk()
  return (
    <nav className={mobile ? 'mobileNav' : 'topnav'} aria-label="Main navigation">
      {[
        [mode + '/' + lesson.id, 'book-open', 'Practice'],
        ['guide', 'library', 'Reference'],
        ['notes', 'notebook-pen', 'Field notes'],
        ['til', 'lightbulb', 'Today I Learned'],
        ['saved', 'bookmark', 'Saved'],
      ].map(([target, i, name], index) => (
        <Link
          key={name}
          to={target}
          aria-current={(index === 0 ? inLesson : page.section === target) ? 'page' : undefined}
        >
          <Icon name={i} size={16} />
          {name}
        </Link>
      ))}
    </nav>
  )
}
function Path() {
  const { prefs, canStore, mode, lesson, inLesson, expanded, expand, go, offline } = useDesk()
  return (
    <>
      <div className="pathhead">
        <span>Learning path</span>
        <span>
          {prefs.done.length}/{lessons.length}
        </span>
      </div>
      <div className="meter" aria-hidden="true">
        {lessons.map((l, i) => (
          <i key={l.id} className={i < prefs.done.length ? 'filled' : ''} />
        ))}
      </div>
      {levels.map((level, i) => (
        <section key={level} className="group">
          <button
            className="groupbtn"
            data-act="group"
            data-n={i}
            aria-expanded={expanded.includes(i)}
            onClick={() => expand(toggle(expanded, i))}
          >
            <span aria-hidden="true" className={'bars bars' + i}>
              <i />
              <i />
              <i />
            </span>
            {level}
            <Icon name="chevron-down" size={15} />
          </button>
          <div hidden={!expanded.includes(i)}>
            {lessons
              .filter((l) => l.level === i)
              .map((l) => (
                <Link
                  className="pathlink"
                  key={l.id}
                  to={mode + '/' + l.id}
                  aria-current={inLesson && l === lesson ? 'step' : undefined}
                >
                  <Icon name={l.icon} size={16} />
                  {l.name}
                  {prefs.done.includes(l.id) && (
                    <span aria-label="completed">
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </Link>
              ))}
          </div>
        </section>
      ))}
      <div className="utilities">
        <button data-act="today" onClick={() => go('learn/' + today().id)}>
          <Icon name="compass" />
          Today’s practice
          <Icon name="arrow-up-right" size={14} />
        </button>
        <button data-act="offline" onClick={() => asset(offline)}>
          <Icon name="download" />
          Offline handbook
        </button>
      </div>
      {!canStore && <small className="offlineHint">Session only · browser storage blocked</small>}
    </>
  )
}
function Search() {
  const [query, setQuery] = useState('')
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => !['how', 'to', 'the'].includes(t))
  const test = (s) => terms.every((t) => s.toLowerCase().includes(t))
  const hits = lessons.filter((l) => test([l.name, l.lead, l.principle, l.prompt].join(' ')))
  const refs = topics.filter((t) => test(t.name + ' ' + t.idea + ' ' + t.prompt))
  return (
    <>
      <input
        type="search"
        id="query"
        aria-label="Search practices and concepts"
        placeholder="Try “queue”, “ontology” or “how to retry”…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') document.querySelector('#matches a')?.click()
        }}
      />
      <div id="matches">
        {hits.map((l) => (
          <Link key={l.id} to={'learn/' + l.id}>
            <Icon name={l.icon} />
            {l.name}
            <small>Practice</small>
          </Link>
        ))}
        {refs.map((t) => (
          <Link key={t.name} to={'guide/' + slug(t)}>
            <Icon name="book-text" />
            {t.name}
            <small>Reference</small>
          </Link>
        ))}
        {!hits.length && !refs.length && <p>No results. Try a shorter phrase.</p>}
      </div>
    </>
  )
}
function Downloads() {
  const { lesson: l, open, offline } = useDesk()
  function file(act, name, label, ext, action) {
    return (
      <button
        className="file"
        data-act={act}
        onClick={() => {
          open(null)
          action()
        }}
      >
        <Icon name={name} />
        {label}
        {ext && <small>{ext}</small>}
      </button>
    )
  }
  return (
    <>
      <p>{l.name}</p>
      {file('txt', 'file-text', 'Plain text prompt', '.txt', () => download(l.id + '.txt', l.prompt))}
      {file('md', 'book-open', 'Practice sheet', '.md', () => sheet(l))}
      {file('skill', 'terminal', 'Agent skill', 'SKILL.md', () => skill(l))}
      <p>
        For compatible agents, place SKILL.md inside a handbook-
        {l.id === 'reflection' ? 'reflect' : l.id} folder in your skills directory.
      </p>
      {file('print', 'file-down', 'Print lesson / Save PDF', null, () => {
        document.querySelector('dialog')?.close()
        window.print()
      })}
      {file('fonts', 'download', 'Geist & IBM Plex Mono', '.css', () => asset(offline, true))}
    </>
  )
}
function Modal({ dialog }) {
  const { open, lesson, prefs, update, canStore } = useDesk()
  const ref = useRef()
  const id = dialog.remove
  const title =
    { search: 'Search handbook', menu: 'Handbook', downloads: 'Download', comment: 'Private note' }[
      dialog
    ] || (id ? 'Remove saved item?' : 'Copy manually')
  useEffect(() => {
    const el = ref.current
    el.showModal()
    const field = el.querySelector('input,textarea')
    field?.focus()
    if (dialog.manual) field.select()
    return () => el.close()
  }, [])
  function remove() {
    const comments = { ...prefs.comments },
      votes = { ...prefs.votes }
    delete comments[id]
    delete votes[id]
    update({ saved: prefs.saved.filter((v) => v !== id), comments, votes })
    open(null)
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialogTitle"
      onCancel={() => open(null)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          open(null)
        }
      }}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        if (
          e.target === e.currentTarget &&
          (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        )
          open(null)
      }}
    >
      <div className="dialoghead">
        <h2 id="dialogTitle">{title}</h2>
        <IconButton act="close" name="x" label="Close" onClick={() => open(null)} />
      </div>
      {dialog === 'search' && <Search />}
      {dialog === 'menu' && (
        <>
          <Nav mobile />
          <div id="mobilepath">
            <Path />
          </div>
        </>
      )}
      {dialog === 'downloads' && <Downloads />}
      {dialog.manual && <textarea aria-label="Selected prompt" readOnly value={dialog.manual} />}
      {dialog === 'comment' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            update({
              comments: { ...prefs.comments, [lesson.id]: e.currentTarget.elements.note.value.trim() },
            })
            open(null)
          }}
        >
          <label htmlFor="note">What worked? What would you change?</label>
          <textarea
            id="note"
            name="note"
            maxLength={2500}
            rows={5}
            defaultValue={prefs.comments[lesson.id] || ''}
          />
          <p>
            Stored only in this {canStore ? 'browser' : 'tab'}. Omit private project details. Save an
            empty note to remove it.
          </p>
          <button className="primary" data-act="storeNote">
            Save note
          </button>
        </form>
      )}
      {id && (
        <>
          <p>
            Remove the bookmark, feedback and private note for {findLesson(id).name} from this browser?
            Your progress stays.
          </p>
          <button data-act="confirmRemove" className="primary" onClick={remove}>
            Remove item
          </button>
        </>
      )}
    </dialog>
  )
}
