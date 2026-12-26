import { causes } from './causes'
import { useState, useEffect, useRef } from 'react'
import { labs, experiments } from './labs'
import { levels, lessons, sources } from './lessons'
import { findLesson } from './navigation'
import { Icon, IconButton, Link, useDesk, num, toggle } from './ui'
import { download, helloPrompt } from './downloads'

function defaults(lab) {
  return Object.fromEntries(lab.controls.map(([key, , value]) => [key, value]))
}
function initial(lab) {
  return { ...defaults(lab), draft: '', answers: {}, solved: [], lens: 0 }
}
export function Practice({ sessions }) {
  const { prefs, notice, update, lesson: l, mode } = useDesk()
  const i = lessons.indexOf(l)
  const saved = prefs.saved.includes(l.id)
  const [state, setState] = useState(() => sessions.current[l.id] || initial(labs[l.id]))
  function patch(change, replace = false) {
    const next = replace ? change : { ...state, ...change }
    sessions.current[l.id] = next
    setState(next)
  }
  const prev = lessons[i - 1],
    next = lessons[i + 1]
  return (
    <>
      <div className="topline">
        <div className="trail">
          <span>{levels[l.level]}</span>
          <Icon name="chevron-right" size={14} />
          Practice {num(i + 1)}
        </div>
        <div className="mode">
          <div className="switch">
            {['learn', 'apply'].map((m) => (
              <Link key={m} to={m + '/' + l.id} aria-current={mode === m ? 'page' : undefined}>
                <Icon name={m === 'learn' ? 'book-open' : 'terminal'} size={15} />
                {m === 'learn' ? 'Learn' : 'Apply'}
              </Link>
            ))}
          </div>
          <div id="bookmark">
            <IconButton
              act="bookmark"
              name="bookmark"
              label={saved ? 'Remove from saved' : 'Save practice'}
              aria-pressed={saved}
              onClick={() => {
                update({ saved: toggle(prefs.saved, l.id) })
                notice(saved ? 'Bookmark removed' : 'Practice saved')
              }}
            />
          </div>
        </div>
      </div>
      <div className="heading">
        <h1>{l.name}</h1>
        <span>
          <Icon name="clock" size={14} />
          {l.time} min
        </span>
      </div>
      <p className="lead">{l.lead}</p>
      {mode === 'learn' && <Experiment s={state} patch={patch} />}
      {l.id === 'verify' && (
        <div className="start">
          <span>
            <Icon name="git-branch" size={18} />
          </span>
          <div>
            <h2>What if both requests read first?</h2>
            <p>
              This practice handles requests one at a time. It assumes the provider checks and writes in
              one indivisible step.
            </p>
            <Link className="inline" to="experiments?case=overlap">
              Replay the failure <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      )}
      <Prompt />
      {mode === 'apply' && (
        <section className="apply">
          <h2>Verify the result</h2>
          <p>{l.check}</p>
          <h2>Where to start</h2>
          <p>{l.simple}</p>
          <Link className="inline" to={'learn/' + l.id}>
            Practice in the simulator <Icon name="arrow-right" />
          </Link>
        </section>
      )}
      <Support lens={state.lens} change={(lens) => patch({ lens })} />
      <nav className="pager" aria-label="Practice navigation">
        {prev && (
          <Link to={mode + '/' + prev.id}>
            <Icon name="arrow-left" />
            <span>
              <small>Previous</small>
              {prev.name}
            </span>
          </Link>
        )}
        {next ? (
          <Link to={mode + '/' + next.id}>
            <span>
              <small>{next.level !== l.level ? 'Next · ' + levels[next.level] : 'Next practice'}</small>
              {next.name}
            </span>
            <Icon name="arrow-right" />
          </Link>
        ) : (
          <Link to="notes">
            Field notes <Icon name="arrow-right" />
          </Link>
        )}
      </nav>
    </>
  )
}

function Choices({ action, choices, pick, answer, choose }) {
  return (
    <div className="answers">
      {choices.map((c, i) => (
        <button
          key={i}
          data-act={action}
          data-n={i}
          className={pick === i ? (i === answer ? 'good' : 'bad') : ''}
          onClick={() => choose(i)}
        >
          <span>{String.fromCharCode(65 + i)}</span>
          {c}
        </button>
      ))}
    </div>
  )
}
const motion = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
function Experiment({ s, patch }) {
  const { lesson: l } = useDesk()
  const lab = labs[l.id]
  const [challenge, target] = experiments[l.id]
  const [running, setRunning] = useState(false)
  const timer = useRef()
  const button = useRef()
  const caseKey = (data) => lab.controls.map(([k]) => data[k]).join(' / ')
  const key = caseKey(s)
  const picked = s.answers[key]
  const [result, rows, question, choices, answer, explanation, experiment] = lab.run(s)
  const correct = picked === answer
  const unlocked = s.encountered && s.solved.length >= 2
  useEffect(() => () => clearTimeout(timer.current), [])
  function change(part) {
    clearTimeout(timer.current)
    setRunning(false)
    if (part) patch({ ...part, ran: false })
    else patch({ ...initial(lab), draft: s.draft }, true)
  }
  function run(compare = false) {
    if (running) return
    let next = { ...s, ran: false }
    if (compare) {
      Object.assign(next, s.encountered ? defaults(lab) : target)
      if (s.solved.includes(caseKey(next))) {
        const [k, , , alt] = lab.controls[0]
        next[k] = alt
      }
      document.querySelector('#lab').scrollIntoView({ block: 'nearest', behavior: motion() })
      button.current.focus({ preventScroll: true })
    }
    patch(next)
    setRunning(true)
    timer.current = setTimeout(
      () => {
        patch({
          ...next,
          ran: true,
          previous: s.latest,
          latest: { key: caseKey(next), result: lab.run(next)[0] },
        })
        setRunning(false)
        requestAnimationFrame(() => {
          const q = document.getElementById('diagnosis')
          if (
            q &&
            button.current &&
            document.activeElement === button.current &&
            q.getBoundingClientRect().bottom > innerHeight
          )
            q.scrollIntoView({ block: 'nearest', behavior: motion() })
        })
      },
      motion() === 'instant' ? 0 : 410,
    )
  }
  function diagnose(n) {
    const solved = n === answer
    patch({
      answers: { ...s.answers, [key]: n },
      encountered: s.encountered || (solved && Object.entries(target).every(([k, v]) => s[k] === v)),
      solved: solved && !s.solved.includes(key) ? [...s.solved, key] : s.solved,
    })
  }
  return (
    <>
      <section id="lab" className={running ? 'running' : ''} aria-label="Interactive simulation">
        <div className="board">
          <div className="instrument">
            <span>
              <i />
              Simulation
            </span>
            <button data-act="reset" title="Reset experiment" onClick={() => change()}>
              <Icon name="rotate-ccw" size={14} />
              Reset
            </button>
          </div>
          {/* Drawings receive only enumerated local simulation values. */}
          <div className="drawing" dangerouslySetInnerHTML={{ __html: lab.draw(s) }} />
          <div className="settings">
            {lab.controls.map(([k, name, ...values]) => (
              <div key={k} className="ctrl" role="group" aria-label={name}>
                <span>{name}</span>
                <div>
                  {values.map((v) => (
                    <button
                      key={v}
                      data-act="option"
                      data-key={k}
                      data-val={v}
                      aria-pressed={v === s[k]}
                      onClick={() => change({ [k]: v })}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="runbar">
          <div role="status" id="status">
            <Icon name="terminal" size={18} />
            <span>{running ? 'Running simulation…' : s.ran ? result : l.ready}</span>
          </div>
          <button
            ref={button}
            data-act="run"
            className="primary"
            id="run"
            aria-disabled={running || undefined}
            onClick={() => run()}
          >
            <Icon name="play" size={16} />
            {l.action}
          </button>
        </div>
      </section>
      <div id="outcome" aria-live="polite">
        {s.ran && (
          <section id="diagnosis">
            <div className="row">
              <h2>Run log</h2>
              <small>{key}</small>
            </div>
            <pre>{rows.join('\n')}</pre>
            {s.previous && s.previous.key !== key && (
              <p className="try">
                Previous · {s.previous.key} · {s.previous.result}
              </p>
            )}
            <h3>{question}</h3>
            <Choices
              action="diagnose"
              choices={choices}
              pick={picked}
              answer={answer}
              choose={diagnose}
            />
            {picked !== undefined && (
              <div className={'response ' + (correct ? 'yes' : '')}>
                {correct
                  ? 'Correct. ' + explanation
                  : 'Check the log again. ' +
                    (l.id === 'handoff'
                      ? 'Look for an acceptance tied to a worker task.'
                      : 'Separate the observation from what it cannot establish.')}
              </div>
            )}
            {correct && !unlocked && (
              <div className="cue">
                <span>
                  {s.encountered ? 'Compare a different setting and diagnose its result.' : challenge}
                </span>
                <button className="btn" data-act="break" onClick={() => run(true)}>
                  Try another run <Icon name="arrow-right" size={15} />
                </button>
              </div>
            )}
            <p className="try">
              <Icon name="flask-conical" />
              {experiment}
            </p>
          </section>
        )}
      </div>
      <div id="insight">
        {s.latest ? (
          <section className="section">
            <small className="eyebrow">First principles</small>
            <h2>{l.model}</h2>
            <p>{l.principle}</p>
            <h3>When to simplify</h3>
            <p>{l.simple}</p>
            <details>
              <summary>
                Five Whys · {l.why[0]}
                <Icon name="chevron-down" />
              </summary>
              <p>One possible explanation for this incident. Each step needs evidence.</p>
              <ol>
                {l.why.slice(1).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
              <CauseCheck lesson={l} pick={s.cause} choose={(cause) => patch({ cause })} />
            </details>
          </section>
        ) : (
          <div className="start">
            <span>
              <Icon name="flask-conical" size={18} />
            </span>
            <div>
              <h2>Try it yourself</h2>
              <p>
                Run the simulation, then change {l.id === 'handoff' ? 'the route' : 'one setting'} and
                compare the evidence. Everything runs locally.
              </p>
            </div>
          </div>
        )}
      </div>
      <section id="transfer">{unlocked && <Transfer s={s} patch={patch} />}</section>
    </>
  )
}

function Transfer({ s, patch }) {
  const { lesson: l, prefs, update, copy } = useDesk()
  const correct = s.pick === l.key
  function choose(pick) {
    patch({ pick })
    if (pick === l.key && !prefs.done.includes(l.id)) update({ done: [...prefs.done, l.id] })
  }
  return (
    <div className="section">
      <small className="eyebrow">Your turn · New case</small>
      <h2>{l.transfer}</h2>
      <pre>{l.evidence}</pre>
      <Choices action="prove" choices={l.choices} pick={s.pick} answer={l.key} choose={choose} />
      <div role="status">
        {s.pick !== undefined &&
          (correct ? (
            <div className="response yes">
              <b>Case solved.</b> {l.proof}
            </div>
          ) : (
            <div className="response">Try again. {l.hint}</div>
          ))}
      </div>
      {correct && (
        <>
          <label htmlFor="draft">{l.project}</label>
          <textarea
            id="draft"
            placeholder="Write your own request…"
            rows="3"
            value={s.draft}
            onChange={(e) => patch({ draft: e.target.value })}
          />
          <div className="row">
            <small>Private to this tab · ungraded</small>
            <button
              className="btn"
              data-act="copyDraft"
              disabled={!s.draft.trim()}
              onClick={() => copy(s.draft)}
            >
              <Icon name="copy" />
              Copy draft
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function Prompt() {
  const { lesson: l, copy, open } = useDesk()
  return (
    <section id="promptArea">
      <div className="prompt">
        <div className="row">
          <h2>
            <Icon name="square-terminal" size={19} />
            Try in your agent
          </h2>
          <div className="actions">
            <button className="btn" data-act="copy" onClick={() => copy(l.prompt)}>
              <Icon name="copy" size={15} />
              Copy prompt
            </button>
            <IconButton
              act="downloads"
              name="download"
              label="Download prompt or skill"
              onClick={() => open('downloads')}
            />
          </div>
        </div>
        <p className="code">{l.prompt}</p>
        {l.id === 'handoff' && (
          <details>
            <summary>
              Try a simple greeting first <Icon name="chevron-down" size={16} />
            </summary>
            <p className="code">{helloPrompt}</p>
            <div className="actions">
              <button className="btn" data-act="helloCopy" onClick={() => copy(helloPrompt)}>
                <Icon name="copy" size={15} />
                Copy greeting
              </button>
              <button
                className="btn"
                data-act="helloFile"
                onClick={() => download('greeting.txt', helloPrompt)}
              >
                <Icon name="download" size={15} />
                Download
              </button>
            </div>
          </details>
        )}
      </div>
    </section>
  )
}
function Support({ lens, change }) {
  const { lesson: l, prefs, update, canStore, open } = useDesk()
  const vote = prefs.votes[l.id]
  return (
    <>
      <div id="support">
        <section className="section">
          <h2>Use it at work</h2>
          <div className="switch lens">
            {['Individual', 'Team', 'Organisation'].map((v, i) => (
              <button
                key={v}
                data-act="lens"
                data-n={i}
                aria-pressed={lens === i}
                onClick={() => change(i)}
              >
                {v}
              </button>
            ))}
          </div>
          <p id="lens" role="status">
            {l.scale[lens]}
          </p>
          <details>
            <summary>
              Related practices & sources
              <Icon name="chevron-down" />
            </summary>
            {l.related.map((id) => (
              <Link key={id} className="source" to={'learn/' + id}>
                {findLesson(id).name}
                <Icon name="arrow-right" />
              </Link>
            ))}
            <p>Original simulated examples. Further reading and influences</p>
            {l.refs.map((k) => (
              <a
                className="source"
                key={k}
                target="_blank"
                rel="noopener noreferrer"
                href={sources[k][1]}
              >
                {sources[k][0]}
                <Icon name="external-link" />
              </a>
            ))}
          </details>
        </section>
      </div>
      <div className="feedback" id="feedback">
        <div className="row">
          <span>Was this useful?</span>
          <div className="actions">
            {['thumbs-up', 'thumbs-down'].map((name, n) => (
              <IconButton
                key={name}
                act="rate"
                name={name}
                data-n={n}
                label={n ? 'Not useful' : 'Useful'}
                aria-pressed={vote === n}
                onClick={() => update({ votes: { ...prefs.votes, [l.id]: vote === n ? undefined : n } })}
              />
            ))}
            <button className="btn" data-act="comment" onClick={() => open('comment')}>
              <Icon name="pencil" size={15} />
              {prefs.comments[l.id] ? 'Edit' : 'Add'} note
            </button>
          </div>
        </div>
        <small>Feedback stays in this {canStore ? 'browser' : 'tab only'}.</small>
      </div>
    </>
  )
}

function CauseCheck({ lesson, pick, choose }) {
  const [alternative, a, b, answer, reason] = causes[lesson.id]
  return (
    <div className="cause">
      <h3>Test a competing explanation</h3>
      <p>{alternative} Which check would distinguish the two explanations?</p>
      <Choices action="cause" choices={[a, b]} answer={answer} pick={pick} choose={choose} />
      <div role="status">
        {pick !== undefined && (
          <div className={'response ' + (pick === answer ? 'yes' : '')}>
            {pick === answer
              ? reason
              : 'Both explanations could give that result. Choose evidence that could rule one out.'}
          </div>
        )}
      </div>
    </div>
  )
}
