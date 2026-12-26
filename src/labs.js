import {
  greeting,
  loopDiagram,
  paymentDiagram,
  roleDiagram,
  chain,
  split,
  schematic,
} from './diagrams.js'
// Deterministic, isolated fixtures. A run returns a trace and diagnostic
// question. Transfer uses a different dataset from the practice run.
const labs = {
  handoff: {
    controls: [['route', 'Route', 'Connected', 'Offline', 'Echo']],
    draw: greeting,
    run: ({ route }) =>
      ({
        Connected: [
          'Neon replied “Hello, Astra!”',
          [
            '01   Astra sent “Hello!” → task 17',
            '02   Neon accepted task 17',
            '03   Neon returned “Hello, Astra!”',
          ],
          'Which line shows Neon took the task?',
          ['Astra sent the message', 'Neon accepted task 17'],
          1,
          'An assignment can go unanswered. An acceptance linked to the same ID establishes who took it.',
          'Try the Echo route. Can you get the greeting without a worker?',
        ],
        Offline: [
          'Neon is unavailable.',
          ['01   Astra checked the worker list', '02   Neon unavailable · 0 tasks created'],
          'What should Astra do?',
          ['Report the missing worker', 'Invent a sample reply'],
          0,
          'This capability check is the handshake. Check worker access, tools and allowed actions before relying on a handoff.',
          'Switch to Connected to see what a successful handoff records.',
        ],
        Echo: [
          'Astra reported a reply.',
          ['01   Astra wrote “Neon replied Hello, Astra!”', '02   Worker history · 0 tasks created'],
          'Did Neon participate?',
          ['Yes, the message names Neon', 'No, only Astra ran'],
          1,
          'The sentence looks convincing. The complete worker history contains no request or result.',
          'Compare the worker history with Connected.',
        ],
      })[route],
  },
  loops: {
    controls: [
      ['failure', 'Failure', 'Missing key', 'Outage'],
      ['limit', 'Budget', '2', '3', '5'],
      ['guard', 'Early stop', 'Off', 'On'],
    ],
    draw: (s) => loopDiagram(s, s.ran ? labs.loops.run(s)[0] : ''),
    run: (s) => {
      const log = []
      let reason = 'Budget reached'
      for (let i = 1; i <= Number(s.limit); i++) {
        const result =
          s.failure === 'Missing key' ? 'Missing sandbox key' : i >= 3 ? 'Passed' : '503 unavailable'
        log.push('Attempt ' + i + '   ' + result)
        if (result === 'Passed') {
          reason = 'Passed'
          break
        }
        if (s.guard === 'On' && i === 2) {
          reason = 'Repeated failure'
          break
        }
      }
      const missing = s.failure === 'Missing key'
      return [
        reason + ' · ' + log.length + ' attempts',
        log,
        missing ? 'What could change the next result?' : 'What is the trade-off of stopping at two?',
        missing
          ? ['Provision the sandbox through its owner', 'Raise the budget to 50']
          : ['It guarantees success', 'It may abandon a temporary outage'],
        missing ? 0 : 1,
        missing
          ? 'The error is permanent for this worker. A prerequisite check would save every retry.'
          : 'The stub recovers on the third attempt. A fingerprint alone cannot tell a permanent failure from a transient one.',
        'Change the early stop setting and the failure. Compare total work with useful outcomes.',
      ]
    },
  },
  verify: {
    controls: [
      ['event', 'Event', 'Normal', 'Timeout', 'Double click', 'Concurrent'],
      ['policy', 'Key per', 'Attempt', 'Booking'],
    ],
    draw: paymentDiagram,
    run: (s) => {
      const count = s.event === 'Normal' ? 1 : 2,
        ledger = new Map(),
        log = ['5 baseline tests passed · synthetic provider']
      for (let i = 1; i <= count; i++) {
        const key = s.policy === 'Booking' ? 'F8' : 'F8-' + i
        if (!ledger.has(key)) ledger.set(key, ledger.size + 1)
        log.push(
          'Request ' +
            i +
            '   key ' +
            key +
            ' → charge ' +
            ledger.get(key) +
            (s.event === 'Timeout' && i === 1 ? ' · response lost' : ''),
        )
      }
      const failed = ledger.size > 1
      return [
        ledger.size + ' charge' + (failed ? 's' : '') + ' for one booking',
        log,
        'What does this ledger establish?',
        failed
          ? ['Tests prove checkout works', 'One booking was charged twice']
          : ['This scenario produced one charge', 'Every possible retry is safe'],
        failed ? 1 : 0,
        'This stub atomically deduplicates by operation key. Real providers need a verified concurrency guarantee. A successful response alone cannot prove the ledger is correct.',
        'Compare Timeout with a key per attempt and per booking. Concurrent models two arrivals processed sequentially at the atomic stub.',
      ]
    },
  },
  subagent: {
    controls: [
      ['scope', 'Assignment', 'Find line', 'Rewrite'],
      ['access', 'Access', 'Read only', 'Write'],
    ],
    draw: (s) => chain('Astra', s.scope, 'Scout'),
    run: (s) => {
      const narrow = s.scope === 'Find line'
      const outcome = narrow
        ? 'fare.ts:18 · floor(12.99) = 12'
        : s.access === 'Write'
          ? 'Rewrote 8 files · no reproduction'
          : 'Edit blocked · read-only workspace'
      return [
        narrow ? 'Finding returned' : 'Scope conflict',
        ['Astra owns the repair', 'Scout · ' + outcome],
        'Can Astra use this as a diagnosis?',
        ['Yes, there is a reproducible input', 'No, there is no failing example'],
        narrow ? 0 : 1,
        'Only the narrow assignment returns a symbol and input. Giving write access does not supply the missing evidence.',
        'Try pairing a rewrite with read-only access. What belongs to the parent?',
      ]
    },
  },
  fanout: {
    controls: [
      ['mode', 'Schedule', 'Parallel', 'Sequential'],
      ['job', 'Second task', 'Render', 'Repeat DB', 'Test patch'],
    ],
    draw: (s) =>
      s.mode === 'Parallel'
        ? split('Trace F8', ['Database', s.job], 'Combine', s.ran ? 1 : -1)
        : chain('Database', s.job, 'Combine'),
    run: (s) => {
      const parallel = s.mode === 'Parallel',
        blocked = s.job === 'Test patch',
        dup = s.job === 'Repeat DB',
        t = dup ? 5 : 3
      return [
        blocked
          ? 'Blocked · patch missing'
          : (parallel ? Math.max(5, t) + 1 : 5 + t + 1) + 's elapsed · ' + (5 + t + 1) + 's total work',
        [
          'DB reader · 5s · F8 / sql 4.2s',
          blocked
            ? 'Verifier · no patch supplied'
            : dup
              ? 'DB reader · 5s · same sql span'
              : 'Browser reader · 3s · F8 / paint 0.8s',
          blocked ? 'No join until a patch exists' : 'Reconcile · 1s · illustrative task durations',
        ],
        'Can these readers give two distinct findings now?',
        ['Yes, both inputs exist', 'No, a finding repeats or lacks an input'],
        blocked || dup ? 1 : 0,
        'Two readers can use trace F8 immediately. A second identical read adds no coverage. Testing a future fix first requires a patch.',
        'Compare elapsed time with total work. Look at the span identifiers before combining timings.',
      ]
    },
  },
  graph: {
    controls: [
      ['part', 'Inspect', 'Booking', 'Queue', 'Receipt'],
      ['route', 'Delivery', 'Queue', 'Direct'],
      ['event', 'Receiver', 'Online', 'Outage'],
    ],
    draw: (s) => {
      const q = s.route === 'Queue'
      const nodes = [
        [86, 115, 'Booking'],
        [315, 55, 'Queue'],
        [550, 55, 'Receipt'],
        [315, 175, 'Ledger'],
        [550, 175, 'Archive'],
      ]
      const edges = q
        ? [
            [0, 1],
            [1, 2],
            [0, 3],
            [3, 4, true],
          ]
        : [
            [0, 2],
            [0, 3],
            [3, 4, true],
          ]
      if (!q) nodes[1][2] = 'Removed'
      if (!q) {
        nodes[2][1] = 65
        nodes[1][1] = 30
      }
      const reachable = new Set([s.part])
      if (s.ran) for (const [a, b] of edges) if (reachable.has(nodes[a][2])) reachable.add(nodes[b][2])
      return schematic(
        nodes.map((n) => [...n, reachable.has(n[2]) ? 'tint' : '']),
        edges,
        'Booking feeds ' +
          (q ? 'the queue, then receipts' : 'receipts directly') +
          ' and the ledger. Ledger to archive is inferred.',
      )
    },
    run: (s) => {
      const lost = s.event === 'Outage' && s.route === 'Direct'
      const paths =
        s.part === 'Booking'
          ? (s.route === 'Queue' ? 'Booking → Queue → Receipt' : 'Booking → Receipt') +
            ' · Booking → Ledger ⇢ Archive'
          : s.part === 'Queue'
            ? s.route === 'Queue'
              ? 'Queue → Receipt'
              : 'Queue removed · no consumers here'
            : 'Receipt · no outgoing edges'
      return [
        lost ? '1 undelivered receipt' : '1 receipt delivered',
        [
          paths,
          'Dashed edge · inferred archive link, unconfirmed',
          s.event === 'Online'
            ? 'Event 71 · acknowledged'
            : lost
              ? 'Event 71 · receiver offline, no retry'
              : 'Event 71 · queued, delivered on recovery',
        ],
        'Can an online test alone justify removing the queue?',
        ['Yes, the request completed', 'No, compare recovery after an outage'],
        1,
        'Here the queue owns retry. Direct delivery loses an event during downtime. Another architecture could move retry to a durable outbox.',
        'Run Direct during an outage, then restore Queue. Inspect Booking to trace both branches.',
      ]
    },
  },
  ontology: {
    controls: [
      ['case', 'Booking', 'Third party', 'Self'],
      ['target', 'Refund via', 'Passenger', 'Booker', 'Original card'],
    ],
    draw: roleDiagram,
    run: (s) => {
      const right = s.target === 'Original card',
        same = s.case === 'Self'
      const person = s.target === 'Passenger' && !same ? 'Ali' : 'Mia'
      return [
        right ? 'Original instrument found' : same ? 'Same person, uncertain card' : 'Wrong recipient',
        [
          'Fictional policy R4 · refund only to original card',
          'Payment 24 · ' + (same ? 'Mia' : 'Orion') + ' / card 1842',
          'Destination · ' + (right ? 'card 1842' : person + ' / default account'),
        ],
        'Does the destination satisfy R4?',
        ['The original card is confirmed', 'The payment instrument is unverified'],
        right ? 0 : 1,
        'Booker, passenger and payer are roles. Even when the same person fills all three, a default account need not be the original card.',
        'Try Self with Passenger, then change only the destination.',
      ]
    },
  },
  council: {
    controls: [
      ['info', 'Review', 'Independent', 'Shared verdict'],
      ['rule', 'Decision', 'Majority', 'Evidence'],
    ],
    draw: (s) =>
      split('Diff 27', ['Astra', 'Neon', 'Gemini'], 'Opus', s.info === 'Independent' ? 2 : -1),
    run: (s) => {
      const shared = s.info === 'Shared verdict',
        hold = s.rule === 'Evidence'
      return [
        hold ? 'Opus holds release' : 'Opus approves release',
        [
          'Astra · passes normal checkout',
          'Neon · passes normal checkout',
          shared ? 'Gemini · repeated Astra’s approval' : 'Gemini · retry produced 2 charges',
          'Independent ledger replay · 2 charges for F8',
        ],
        'What decides this release?',
        ['Count approvals', 'Reproduce the duplicate charge'],
        1,
        'The independent ledger violates the one-charge rule even if all reviewers approve. The shared-verdict outcome is one possible example of anchoring.',
        'Compare independent and shared reports under the same decision rule.',
      ]
    },
  },
  wiki: {
    controls: [
      ['artifact', 'Source', 'Graphify', 'Incident', 'Decision'],
      ['update', 'Wiki', 'Existing', 'Draft'],
    ],
    draw: (s) =>
      chain(s.artifact, 'Evidence', s.update === 'Existing' ? 'Old wiki' : 'New draft', s.ran ? 2 : 0),
    run: (s) => {
      const docs = {
        Graphify: 'Build 9 · Booking → Queue [extracted] · Queue → Mail [inferred]',
        Incident: 'INC-7 · March · queue recovered 12 receipts after an outage',
        Decision: 'ADR-8 · April · approved · retain queue for recovery · owner Ops',
      }
      return [
        'Source inspected · ' + s.artifact,
        [
          docs[s.artifact],
          s.update === 'Existing'
            ? 'January wiki · “Queue scheduled for deletion.”'
            : 'Proposed note · ' +
              {
                Graphify: 'Verify inferred delivery with Ops.',
                Incident: 'Recovery observed in INC-7. Check current policy.',
                Decision: 'ADR-8 supersedes January. Retain queue. Owner Ops.',
              }[s.artifact],
        ],
        'Which record establishes the approved policy?',
        ['The newest graph', 'The accepted decision record'],
        1,
        'The graph maps candidates. The incident explains the failure. The decision record identifies who agreed to keep the queue and why. A proposed update still needs review.',
        'Inspect all three sources. Switch to Draft and compare the claim each source can support.',
      ]
    },
  },
  reflection: {
    controls: [
      ['sample', 'Tasks', 'Mixed', 'Matched'],
      ['metric', 'Measure', 'Turns', 'Verified fixes'],
    ],
    draw: (s) => chain('5 sessions', s.sample, s.metric === 'Turns' ? 'Turns' : 'Fixes'),
    run: (s) => {
      const turn = s.metric === 'Turns',
        mixed = s.sample === 'Mixed'
      return [
        mixed ? 'Different task mix' : 'Comparable tasks',
        [
          'Week A · 5 bug fixes · ' + (turn ? '15 clarification turns' : '4 verified fixes'),
          'Week B · 5 ' +
            (mixed ? 'typo edits' : 'bug fixes') +
            ' · ' +
            (turn ? (mixed ? 5 : 10) + ' clarification turns' : (mixed ? 5 : 3) + ' verified fixes'),
          'Two days missing · synthetic sample',
        ],
        'Do these numbers establish an improvement?',
        ['No, inspect both task mix and quality', 'Yes, week B was faster'],
        0,
        'For matched tasks the turns fall, but verified fixes fall too. A small sample is a lead for an experiment.',
        'Compare both measures on the matched sample.',
      ]
    },
  },
}

// Each trigger is the counterexample the learner should encounter. Asking
// for a comparison prevents a happy-path-only run from counting as practice.
const experiments = {
  handoff: ['Choose Echo and send hello again.', { route: 'Echo' }],
  loops: ['Try a missing key with early stop off.', { failure: 'Missing key', guard: 'Off' }],
  verify: ['Simulate a timeout with a key per attempt.', { event: 'Timeout', policy: 'Attempt' }],
  subagent: ['Request a rewrite from a read-only helper.', { scope: 'Rewrite', access: 'Read only' }],
  fanout: ['Try testing the missing patch.', { job: 'Test patch' }],
  graph: ['Switch to direct delivery during an outage.', { event: 'Outage', route: 'Direct' }],
  ontology: [
    'Try a third-party booking with a passenger refund.',
    { case: 'Third party', target: 'Passenger' },
  ],
  council: [
    'Let the majority decide after independent reviews.',
    { info: 'Independent', rule: 'Majority' },
  ],
  wiki: [
    'Compare the approved decision with the existing wiki.',
    { artifact: 'Decision', update: 'Existing' },
  ],
  reflection: [
    'Inspect verified fixes on matched tasks.',
    { sample: 'Matched', metric: 'Verified fixes' },
  ],
}
export { labs, experiments }
