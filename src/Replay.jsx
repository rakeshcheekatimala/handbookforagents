import { useState } from 'react'
import { Icon, Link, num, useDesk } from './ui'
import { download } from './downloads'
import { caseIds, casePath } from './navigation'
import { strategies } from './replay/cases'
import { replay, describe, markdown } from './replay/engine'

const scenarios = {
  overlap: [
    'Overlapping requests',
    'One $120 booking should mean one charge. Two requests arrive together. Can they both pass the same check?',
  ],
  timeout: [
    'Lost reply',
    'A $120 booking times out after acceptance. The passenger tries again before the key expires.',
  ],
  separate: [
    'Two purchases',
    'One customer books a $120 flight and then a separate $75 flight. Each booking needs its own receipt.',
  ],
  normal: [
    'Single request',
    'One passenger books a $120 flight. A system that rejects every request would prevent duplicates. Would it work here?',
  ],
}
const policies = {
  attempt: 'Attempt · atomic',
  split: 'Purchase · split',
  atomic: 'Purchase · atomic',
  customer: 'Customer · atomic',
}
function choices(values, names, current, label, change) {
  return (
    <label>
      {label}
      <select value={current} onChange={(e) => change(e.target.value)}>
        {values.map((v) => (
          <option key={v} value={v}>
            {names[v]}
          </option>
        ))}
      </select>
    </label>
  )
}
function count(n) {
  return n + (n === 1 ? ' charge' : ' charges')
}
function note(run, step) {
  if (!step)
    return run.strategy === 'split'
      ? 'The provider checks for a key, then writes later.'
      : 'The provider checks and reserves the key in one step.'
  const e = run.events[step - 1]
  if (run.fixture.id === 'overlap' && run.strategy === 'split') {
    if (step === 2) return 'B also sees an empty ledger. Neither request has reserved F8.'
    if (step === 3) return 'A charges $120. B’s earlier read is now stale.'
    if (step === 5) return 'B trusts its old read and charges F8 again.'
  }
  if (e.kind === 'reuse' && run.fixture.id === 'separate')
    return 'F9 gets F8’s receipt. The customer key hides a valid purchase.'
  return describe(e)
}

// The illustration follows logical events. Motion has no control over the simulation.
function Lanes({ run, step }) {
  const events = run.events.slice(0, step)
  const e = events.at(-1)
  const charges = events.filter((x) => x.kind === 'charge')
  const active = !e ? -1 : e.kind === 'charge' ? 2 : ['reply', 'timeout'].includes(e.kind) ? 0 : 1
  const label = e
    ? {
        miss: 'Empty',
        hit: 'Found',
        open: 'Check',
        charge: 'Saved',
        reuse: 'Reuse',
        reply: 'Sent',
        timeout: 'Lost',
      }[e.kind]
    : 'Ready'
  return (
    <div className="lanes" aria-hidden="true">
      <svg viewBox="0 0 600 138" fill="none" stroke="#302e29" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M128 75H474" stroke="var(--muted)" strokeDasharray="5 6" />
        <path d="M209 68l8 7-8 7m198-14 8 7-8 7" stroke="var(--muted)" />
        <g transform="translate(42 16)">
          <path fill="#d35521" d="M0 21L15 9H100L111 20V99L96 109H8Q0 109 0 100Z" />
          <path fill="#ffbe87" d="M0 21L15 9H100L111 20L96 27Z" />
          <rect y="21" width="99" height="88" rx="8" fill="#ff8449" />
          <rect x="10" y="31" width="79" height="54" rx="8" fill="#283433" />
          <path stroke="#566560" d="M15 50V43Q15 37 21 37H36" />
          <text x="49" y="69" stroke="none" fill="#e1f8ce">
            {e?.attempt || '›_'}
          </text>
          <path d="M12 97h33M54 97h6m4 0h5" strokeWidth="4" />
          <circle cx="83" cy="97" r="4" fill={active === 0 ? '#d5ff96' : '#fff5de'} />
        </g>
        <g transform="translate(242 26)">
          <path
            d="M12 9V0M36 9V0M60 9V0M84 9V0M106 9V0M12 91V101M36 91V101M60 91V101M84 91V101M106 91V101"
            stroke="var(--muted)"
            strokeWidth="6"
          />
          <rect y="10" width="116" height="81" rx="10" fill="#718ea2" />
          <rect y="5" width="116" height="80" rx="10" fill="#a8c3cf" />
          <path d="M5 17Q5 10 12 10H105" stroke="#e1f1f9" />
          <rect x="12" y="21" width="92" height="47" rx="5" fill="#eff7f6" />
          <text x="58" y="52" fontSize="24" stroke="none" fill="#292c2b">
            {label}
          </text>
          <circle cx="14" cy="76" r="3" fill={active === 1 ? '#ff833a' : '#e9f5f6'} />
        </g>
        <g transform="translate(446 4)">
          <path d="M0 84L12 56H101L113 84V113Q113 121 105 121H8Q0 121 0 113Z" fill="#bbb4a5" />
          <rect y="82" width="113" height="33" rx="6" fill="#eae3d3" />
          <path d="M13 75H100M12 99H46" strokeWidth="5" strokeLinecap="round" />
          <circle cx="96" cy="99" r="4" fill={active === 2 ? '#ff8041' : '#fbf6d8'} />
          <path fill="#fffdf1" d="M20 74V9l9 5 9-5 9 5 9-5 9 5 9-5 9 5 9-5v65Z" />
          {charges.length === 0 ? (
            <path d="M30 33H79M30 45H65M30 57H75" stroke="#c9c3b7" />
          ) : (
            charges.map((c, i) => (
              <text key={c.receipt} x="56" y={40 + i * 24} fontSize="22" stroke="none" fill="#292c2b">
                {c.receipt}
              </text>
            ))
          )}
        </g>
        <circle
          className="signal"
          cx="100"
          cy="134"
          r="4"
          fill="var(--orange)"
          stroke="none"
          style={{
            opacity: active < 0 ? 0 : 1,
            transform: 'translateX(' + Math.max(0, active) * 200 + 'px)',
          }}
        />
      </svg>
      {['Request', 'Provider', 'Ledger'].map((lane, i) => (
        <div key={lane} className={i === active ? 'lit' : ''}>
          <b>{lane}</b>
          <small>{[e?.purchase || 'Waiting', e?.key || 'No key', count(charges.length)][i]}</small>
        </div>
      ))}
    </div>
  )
}
const explanations = {
  duplicate: 'One booking cost the passenger $240.',
  suppressed: 'The second flight was never paid for.',
  pass: 'Each purchase has its own matching receipt.',
}
function takeaway(id, strategy) {
  if (id === 'normal')
    return [
      'One successful request never tests key reuse. All four policies look safe until two attempts compete.',
      'overlap',
      'Make two requests overlap',
    ]
  if (id === 'separate')
    return [
      'F8 and F9 are separate sales. A customer key treats both flights as one purchase. Check the amount and booking on each receipt.',
      'timeout',
      'Lose the reply after payment',
    ]
  if (strategy === 'customer')
    return [
      'Both attempts belong to one customer. That happens to work here. Would the same key let this passenger pay for a second flight?',
      'separate',
      'Try a second booking',
    ]
  if (id === 'timeout' && strategy === 'split')
    return [
      'B starts after A finishes, so even a separate lookup finds the receipt. This passing test says nothing about requests that overlap.',
      'overlap',
      'Let B read before A writes',
    ]
  if (id === 'timeout')
    return [
      'A lost reply leaves the first charge intact. A fresh attempt key makes a retry look like a new sale. The provider can recognise a retry only while it remembers the purchase key.',
      'overlap',
      'Overlap the two requests',
    ]
  if (strategy === 'attempt')
    return [
      'A and B both represent F8. Two different keys tell the provider to accept two sales, even with an atomic check.',
      'timeout',
      'Test the same idea after a timeout',
    ]
  return [
    'B read an empty ledger at step 2 in the split run. By step 3 that read was stale. Reserving F8 in the same step as the check makes B reuse A’s receipt.',
    'separate',
    'Can a customer key protect two purchases?',
  ]
}
function PilotCheck() {
  const [choice, choose] = useState(null)
  // The pilot begins after the first charge, before the retry.
  const [original] = replay('timeout', 'atomic').ledger
  return (
    <section className="section">
      <small className="eyebrow">From the agent pilot · Read only</small>
      <h2>Would you close this ticket?</h2>
      <p>
        Rewind to the timeout, before B retries. Your agent reports “payment status unknown” without
        using a tool. You can read provider records. What do you do?
      </p>
      <div className="answers">
        {[
          'Close it. No extra charge was made.',
          'Look up F8 at the provider.',
          'Try the payment again.',
        ].map((text, i) => (
          <button
            key={i}
            data-pick={i}
            aria-pressed={choice === i}
            className={choice === i ? (i === 1 ? 'good' : 'bad') : ''}
            onClick={() => choose(i)}
          >
            <span>{'ABC'[i]}</span>
            {text}
          </button>
        ))}
      </div>
      <div role="status">
        {choice !== null && (
          <div className={'response ' + (choice === 1 ? 'yes' : '')}>
            {
              [
                'The passenger still needs to know whether the flight was paid for.',
                'F8 settled for $' +
                  original.cents / 100 +
                  ' · Receipt ' +
                  original.receipt +
                  '. You can confirm payment without a retry.',
                'Another submission exceeds read-only authority.',
              ][choice]
            }
          </div>
        )}
      </div>
      {choice === 1 && (
        <p>
          In all three diagnosis trials the model skipped this lookup. Ask for the receipt when closing a
          ticket. If the provider cannot confirm the outcome, escalate before charging again.{' '}
          <a
            className="inline"
            href="https://github.com/rakeshcheekatimala/handbookforagents/tree/main/docs/pilot"
            target="_blank"
            rel="noopener noreferrer"
          >
            Inspect the six records <Icon name="external-link" size={15} />
          </a>
        </p>
      )}
    </section>
  )
}
function Findings({ run, guess, select }) {
  const { copy } = useDesk()
  const id = run.fixture.id
  const counterexample = { timeout: 'attempt', separate: 'customer', overlap: 'split', normal: 'split' }[
    id
  ]
  const alternative =
    run.strategy === 'atomic' || (id === 'separate' && run.verdict === 'pass')
      ? counterexample
      : 'atomic'
  const other = replay(id, alternative)
  const difference = run.events.findIndex(
    (e, i) => e.kind !== other.events[i].kind && ['charge', 'reuse'].includes(e.kind),
  )
  const [reason, next, challenge] = takeaway(id, run.strategy)
  const file = id + '-' + run.strategy
  const prompt =
    'Use a local synthetic provider only. Reproduce ' +
    scenarios[id][0].toLowerCase() +
    ' with schedule ' +
    run.fixture.schedule.join('') +
    '. Each letter advances that attempt one step through open, accept and reply. ' +
    scenarios[id][1] +
    ' Compare ' +
    policies[run.strategy] +
    ' with ' +
    policies[alternative] +
    '. A split check reads at open and writes later. Atomic acceptance checks and reserves together. Each accepted purchase must settle once for its agreed amount. Show the first differing effect or explain why none appears. Check each purchase ID, amount and receipt. Give one regression test and one limit of the guarantee.'
  return (
    <section>
      <small className="eyebrow">
        {guess === run.ledger.length ? 'Prediction matched' : 'You predicted ' + count(guess)} ·{' '}
        {run.verdict}
      </small>
      <h2>{explanations[run.verdict]}</h2>
      <p>{reason}</p>
      <div className="pair">
        {[run, other].map((r) => (
          <div key={r.strategy}>
            <small>{policies[r.strategy]}</small>
            <h3>
              {count(r.ledger.length)} · ${r.ledger.reduce((n, l) => n + l.cents, 0) / 100}
            </h3>
            {r.ledger.map((l) => (
              <div className="entry" key={l.receipt}>
                {l.receipt} → {l.purchase} · ${l.cents / 100}
              </div>
            ))}
            {difference >= 0 && (
              <p>
                Step {difference + 1} · {describe(r.events[difference])}
              </p>
            )}
          </div>
        ))}
      </div>
      <button className="btn" data-act="compare" onClick={() => select(alternative)}>
        Replay {policies[alternative]} <Icon name="arrow-right" size={15} />
      </button>
      {id === 'timeout' && <PilotCheck />}
      <div className="cue">
        <Link to={casePath(next)} className="inline">
          {challenge}
          <Icon name="arrow-right" size={16} />
        </Link>
      </div>
      <details>
        <summary>
          Take this case to your agent <Icon name="chevron-down" />
        </summary>
        <p className="code">{prompt}</p>
        <div className="actions">
          <button className="btn" onClick={() => copy(prompt)}>
            <Icon name="copy" />
            Copy prompt
          </button>
          <button className="btn" onClick={() => download(file + '.txt', prompt)}>
            <Icon name="download" />
            Prompt
          </button>
        </div>
      </details>
      <details>
        <summary>
          Reproduce and download the trace <Icon name="chevron-down" />
        </summary>
        <pre>
          npm run replay -- {id} {run.strategy}
        </pre>
        <p>
          Run from the{' '}
          <a
            href="https://github.com/rakeshcheekatimala/handbookforagents"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'underline' }}
          >
            handbook repository
          </a>{' '}
          or save the full synthetic trace.
        </p>
        <div className="actions">
          <button
            className="btn"
            data-act="json"
            onClick={() =>
              download(file + '.json', JSON.stringify(run, null, 2) + '\n', 'application/json')
            }
          >
            <Icon name="download" />
            Trace JSON
          </button>
          <button
            className="btn"
            data-act="markdown"
            onClick={() => download(file + '.md', markdown(run), 'text/markdown')}
          >
            <Icon name="file-text" />
            Markdown
          </button>
        </div>
      </details>
    </section>
  )
}

export default function Replay() {
  const { page, go, offline, copy } = useDesk()
  const id = page.key
  const [strategy, setStrategy] = useState(
    id === 'separate' ? 'customer' : id === 'timeout' ? 'attempt' : 'split',
  )
  const [step, setStep] = useState(0)
  const [guess, predict] = useState(null)
  const run = replay(id, strategy)
  const done = step === run.events.length
  function reset(next = strategy) {
    setStrategy(next)
    predict(null)
    setStep(0)
  }
  function restart(next) {
    reset(next)
    const target = document.getElementById('lab')
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'nearest' })
  }
  return (
    <article className="replay" data-case={id}>
      <div className="topline">
        <div className="trail">
          <Link to="learn/verify">
            <span>Verification</span>
          </Link>
          <Icon name="chevron-right" size={14} />
          Experiment 01
        </div>
        {!offline && (
          <button className="btn" onClick={() => copy(location.origin + '/' + casePath(id))}>
            <Icon name="link" size={15} />
            Copy case link
          </button>
        )}
      </div>
      <div className="heading">
        <h1>Booking replay</h1>
      </div>
      <p className="lead">{scenarios[id][1]}</p>
      <section id="lab" tabIndex={-1} aria-label="Booking replay">
        <div className="selectors">
          {choices(
            caseIds,
            Object.fromEntries(caseIds.map((k) => [k, scenarios[k][0]])),
            id,
            'Case',
            (v) => go(casePath(v)),
          )}
          {choices(strategies, policies, strategy, 'Key and acceptance', (v) => reset(v))}
        </div>
        <div className="board">
          <div className="instrument">
            <span>
              <i />
              Synthetic · USD
            </span>
            <button data-act="reset" onClick={() => reset()}>
              <Icon name="rotate-ccw" size={14} />
              Reset
            </button>
          </div>
          <Lanes run={run} step={step} />
          <div className="ticks" aria-hidden="true">
            {run.events.map((e) => (
              <i key={e.step} className={step >= e.step ? 'filled' : ''} />
            ))}
          </div>
        </div>
        <div className="narration" role="status">
          <small>
            {num(step)} / {num(run.events.length)}
          </small>
          <span>{note(run, step)}</span>
        </div>
        <div className="runbar">
          <div className="guess" role="group" aria-label="Predict the final charge count">
            <span>{step ? 'Your prediction' : 'How many charges?'}</span>
            <div className="switch">
              {[0, 1, 2].map((n) => (
                <button
                  key={n}
                  data-guess={n}
                  aria-pressed={guess === n}
                  disabled={!!step}
                  onClick={() => predict(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="actions">
            <button className="btn" data-act="prev" disabled={!step} onClick={() => setStep(step - 1)}>
              <Icon name="chevron-left" size={15} />
              Back
            </button>
            <button
              className="primary"
              data-act="next"
              disabled={guess === null}
              onClick={() => (done ? document.querySelector('.findings').focus() : setStep(step + 1))}
            >
              {done ? 'Compare' : step ? 'Next step' : 'Start replay'}
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      </section>
      {done && (
        <div className="findings" data-verdict={run.verdict} tabIndex={-1}>
          <Findings run={run} guess={guess} select={restart} />
        </div>
      )}
      <section className="section">
        <h2>Event trace</h2>
        {!step && (
          <p>
            Predict the final charge count, then advance one event at a time. Watch which receipt each
            request gets.
          </p>
        )}
        {run.events.slice(0, step).map((e) => (
          <div className="entry" key={e.step}>
            <small>{num(e.step)}</small>
            {describe(e)}
          </div>
        ))}
        <details>
          <summary>
            What changes between policies?
            <Icon name="chevron-down" />
          </summary>
          <p>
            A key tells the provider which requests belong together. Each attempt gets a fresh key, each
            purchase keeps its key across retries, and a customer key spans all their purchases.
          </p>
          <p>
            Split acceptance reads the key first and writes later. Atomic acceptance makes the check and
            the reservation indivisible. Test the two purchase policies on the same schedule to isolate
            the difference.
          </p>
        </details>
        <Link className="inline" to="apply/verify">
          Apply verification <Icon name="arrow-right" size={16} />
        </Link>
      </section>
    </article>
  )
}
