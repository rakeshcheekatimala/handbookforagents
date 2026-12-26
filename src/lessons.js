// Each exercise pairs a reproducible scenario with an independent transfer test.
// The correct explanation is shown only after submitting an answer.
const levels = ['Beginner', 'Intermediate', 'Advanced']
const sources = {
  addy: ['Addy Osmani · Agentic Skill Decay', 'https://addyosmani.com/blog/agentic-skill-decay/'],
  boris: ['Boris Cherny · Claude Code workflow', 'https://x.com/bcherny/status/2007179861115511237'],
  lauren: ['Lauren Tan · pstack', 'https://github.com/cursor/plugins/tree/main/pstack'],
  loops: [
    'Anthropic · Building effective agents',
    'https://www.anthropic.com/research/building-effective-agents',
  ],
  tests: [
    'Simon Willison · Agentic manual testing',
    'https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/',
  ],
  owl: ['W3C · OWL Web Ontology Language Guide', 'https://www.w3.org/TR/owl-guide/'],
  graph: ['Graphify Labs · Graphify', 'https://github.com/Graphify-Labs/graphify'],
  wiki: [
    'Andrej Karpathy · LLM Wiki',
    'https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f',
  ],
  outer: ['Addy Osmani · Own the Outer Loop', 'https://addyosmani.com/blog/own-the-outer-loop/'],
}
const lessons = [
  {
    id: 'handoff',
    name: 'Agent handoff',
    icon: 'send',
    level: 0,
    time: 3,
    lead: 'Send a message from Astra to Neon. How can you tell who actually replied?',
    action: 'Send hello',
    ready: 'Waiting for Astra to send a greeting.',
    model: 'The message and the messenger',
    principle:
      'A greeting is a cheap way to check that the route works. A handoff goes further. The receiving agent accepts a specific responsibility, gets the necessary context and knows what it owes you. A quoted reply alone proves none of those things.',
    simple:
      'If you only need a second explanation, stay in one session. Use a separate worker when it needs its own evidence, permissions or context.',
    why: [
      'The login investigation stalled.',
      'Astra waited for a report.',
      'Neon never accepted the task.',
      'Routing failed before a worker started.',
      'The desktop had no Neon provider.',
      'The workflow assumed availability without checking it.',
    ],
    prompt:
      'Astra, check whether Neon is available and can read the login test output. If not, stop and tell me what is missing.\n\nHand the investigation to Neon. Ask it to reproduce the failing login test in an isolated workspace without editing files. Return the task reference, the exact failure and one supported hypothesis. Keep the fix out of scope.',
    check:
      'Find the worker task in your desktop. Match its ID, assignee and returned failure. Compare the workspace before and after. A read-only instruction alone cannot enforce permissions.',
    scale: [
      'Count clarification turns before a useful diagnosis.',
      'Agree on the sender, the receiving owner, the evidence due and the escalation contact. Track unaccepted requests.',
      'Define which teams may delegate across repositories. Audit missing task receipts and ownership gaps.',
    ],
    transfer: 'A build failed after a currency change. Did Vega take responsibility for diagnosing it?',
    evidence:
      '09:21  Astra requested task 48 → Vega\n09:22  Vega accepted 48 · scope: reproduce only\n09:23  Vega returned 48 · expected EUR, got USD\n09:24  Astra wrote “Vega fixed it.”',
    choices: [
      'Yes, and the build is fixed.',
      'Vega reproduced the failure. The repair is unverified.',
      'Only Astra ran.',
    ],
    key: 1,
    hint: 'Compare the accepted scope with the last claim.',
    proof:
      'Task 48 connects the assignment, acceptance and test result. No event records a repair or passing rerun.',
    project:
      'Write a read-only request for a real failing test. Decide what the receiving agent must return before you trust its diagnosis.',
    refs: ['addy', 'loops'],
    related: ['subagent', 'verify'],
  },
  {
    id: 'loops',
    name: 'Feedback loops',
    level: 0,
    icon: 'repeat-2',
    time: 5,
    lead: 'A payment test keeps failing. When should the agent try again, and when should it stop?',
    action: 'Run loop',
    ready: 'The payment test is ready for its first attempt.',
    model: 'A retry needs a reason',
    principle:
      'A loop observes state, chooses one action, measures the result and decides whether to continue. A retry can outlast a transient outage. No number of retries grants a missing permission. Track a failure fingerprint and stop when the evidence repeats.',
    simple:
      'For a reproducible missing configuration, check prerequisites once. Use a loop only when another observation or action could change the result.',
    why: [
      'The repair ran for an hour.',
      'Every attempt returned the same denial.',
      'The worker retried a permanent failure.',
      'The evaluator saw only pass or fail.',
      'No one compared failure fingerprints.',
      'The task specified success but omitted a stop rule.',
    ],
    prompt:
      'Reproduce the failure in a local sandbox. State the goal and capture a baseline. For each iteration record the hypothesis, one change, the test result and what changed in the evidence.\n\nStop on success, missing permissions, two identical failures, three attempts or five minutes, whichever comes first. Never weaken the test. Ask for help with the smallest missing prerequisite.',
    check:
      'Read the attempt log. Check the stop reason against the budget, then rerun the original test independently. For hard limits, enforce timeouts in the runner.',
    scale: [
      'Compare the number of attempts with the number of distinct observations.',
      'Standardise failure fingerprints and escalation owners. Count repeated failures per run.',
      'Set execution budgets per workflow and track cost per verified fix alongside unresolved failures.',
    ],
    transfer: 'The test is still red. What should the agent do next?',
    evidence:
      'Limit 4 attempts · stop after 2 identical failures\n1  expected 201, got 503\n2  sandbox key missing\n3  sandbox key missing',
    choices: [
      'Run the final allowed attempt.',
      'Remove the failing assertion.',
      'Stop and report the missing sandbox configuration.',
    ],
    key: 2,
    hint: 'A maximum is a ceiling. Which earlier stop condition was reached?',
    proof:
      'The second identical failure ends the loop. More iterations cannot supply the missing configuration.',
    project:
      'Pick a repetitive debugging task. Write a measurable success condition, one reason to retry and two early exits.',
    refs: ['loops', 'lauren'],
    related: ['verify', 'reflection'],
  },
  {
    id: 'verify',
    name: 'Verification',
    level: 0,
    icon: 'shield-check',
    time: 5,
    lead: 'Five tests pass. Could a passenger still be charged twice for one booking?',
    action: 'Run checkout',
    ready: 'Local checkout stub · one booking, no charges.',
    model: 'Test the promise the user depends on',
    principle:
      'A business invariant is something that must stay true across events. Here, one confirmed booking permits one charge. A timeout can hide a successful payment. Retrying safely requires a stable operation key and a provider that enforces it, including concurrent requests.',
    simple:
      'Use a deterministic test for a deterministic rule. An agent can help find missing cases, but a ledger assertion should decide whether the invariant held.',
    why: [
      'A booking was charged twice.',
      'The same payment ran twice.',
      'The client retried after a timeout.',
      'The first payment succeeded before the response was lost.',
      'The second request carried a new operation key.',
      'The application tracked attempts instead of the underlying purchase.',
    ],
    prompt:
      'In a local payment stub using synthetic data, first prove one booking can be charged twice after a timeout following acceptance. Repeat with two concurrent requests.\n\nRecord operation keys, provider receipts and booking counts. Propose the smallest fix. Re-run the same cases and a separate legitimate purchase. Report gaps in provider guarantees. Never call a live payment service.',
    check:
      'Inspect the stub ledger. Each independent purchase must have one charge, including after retries. Show the failing baseline and the passing rerun under identical conditions.',
    scale: [
      'Write one failing assertion before changing the implementation.',
      'Keep a shared regression fixture for timeouts, concurrent submits and separate purchases.',
      'Reconcile unique purchase IDs with receipts. Track duplicate charges and missing legitimate purchases together.',
    ],
    transfer: 'Two invoices are submitted. Can you release this fix?',
    evidence:
      'Invoice A · attempt 1 · key=customer-7 · receipt=31\nInvoice A · retry     · key=customer-7 · receipt=31\nInvoice B · attempt 1 · key=customer-7 · receipt=31\nLedger · 1 charge',
    choices: [
      'No. A valid second purchase was suppressed.',
      'Yes. Every request returned a receipt.',
      'Yes. There are no duplicate charges.',
    ],
    key: 0,
    hint: 'Count distinct purchases, then distinct receipts.',
    proof:
      'A key scoped to the customer joins unrelated purchases. Reuse a key across retries of one purchase only.',
    project:
      'Find an operation in your app that can run twice. Design a test for duplicate execution and a second test for two legitimate operations.',
    refs: ['boris', 'tests', 'lauren'],
    related: ['loops', 'council'],
  },
  {
    id: 'subagent',
    name: 'Subagents',
    level: 1,
    icon: 'git-branch',
    time: 4,
    lead: 'A fare changed after a refactor. How little work can a helper do to unblock you?',
    action: 'Dispatch scout',
    ready: 'Astra owns the fix. Scout is available.',
    model: 'Keep the decision with the parent',
    principle:
      'A subagent can isolate a noisy investigation and return one small result. The parent still owns integration. A handoff transfers responsibility for a defined task. Subagents are one mechanism for doing that.',
    simple:
      'If you know the symbol and only need a reference, use editor search. Delegation adds setup, context and review costs.',
    why: [
      'A merge failed.',
      'Two agents rewrote the same fixture.',
      'Both believed they owned the repair.',
      'The assignment asked for a diagnosis and a patch.',
      'No writer was named.',
      'The team never agreed how findings return to the parent.',
    ],
    prompt:
      'Start a read-only scout. Trace where the displayed fare is rounded. Return the file, symbol, one input that exposes the issue and the observed output. Do not edit files or propose a broad rewrite. I retain the repair decision.',
    check:
      'Open the cited symbol and reproduce the example. Compare file changes against the agreed write boundary.',
    scale: [
      'Measure time from delegation to a reproducible example.',
      'Name a single writer for shared files. Count conflicting edits.',
      'Document delegated access boundaries and audit whether child workers inherit more authority than needed.',
    ],
    transfer: 'Which finding is usable for a narrow rounding investigation?',
    evidence:
      'Scope · read-only, identify first loss of precision\nA · “Probably floats.”\nB · “Replaced pricing library.”\nC · “fare.ts:18, floor(12.99) gives 12.”',
    choices: ['Report A', 'Report B', 'Report C'],
    key: 2,
    hint: 'Check both the requested evidence and edit permissions.',
    proof:
      'C gives an inspectable location and example. Confirm the expected rounding policy before editing.',
    project:
      'Write a scout request for a bug you own. Name what stays with you and what a useful return value looks like.',
    refs: ['loops', 'lauren'],
    related: ['handoff', 'fanout'],
  },
  {
    id: 'fanout',
    name: 'Fan-out & fan-in',
    level: 1,
    icon: 'git-fork',
    time: 5,
    lead: 'Flight search takes eight seconds. Which investigations can start together?',
    action: 'Start workers',
    ready: 'Trace F8 is available to every reader.',
    model: 'Parallel work needs a join',
    principle:
      'Fan-out distributes independent questions over the same snapshot. Fan-in joins the evidence before a decision. Two workers that need each other’s output belong in sequence. Parallel work saves time only when it offsets coordination and review.',
    simple:
      'A single trace may already locate the slow span. Inspect it before paying for multiple investigations.',
    why: [
      'The reports disagreed.',
      'One reader saw a different response time.',
      'The readers queried different builds.',
      'Each used the latest available release.',
      'The task omitted a snapshot ID.',
      'There was no agreement about how to combine findings.',
    ],
    prompt:
      'Pin the slow flight-search trace and build ID. Run independent read-only investigations of database time and browser rendering. Each should return a span ID, timing, uncertainty and a likely next check. Wait for both. Reconcile overlapping spans and disagreements before recommending a change.',
    check:
      'Compare build IDs, inspect the critical path and avoid adding nested timings. Measure elapsed time and total work against a single-reader baseline.',
    scale: [
      'Separate independent reads from actions that consume another result.',
      'Use the same trace and output format. Assign one person to reconcile findings.',
      'Limit concurrency and track elapsed time, total compute and review effort per investigation.',
    ],
    transfer: 'Which operations can safely start together?',
    evidence:
      'Build 79 · frozen trace F8\nA  Inspect F8 database spans\nB  Inspect F8 rendering spans\nC  Validate a patch based on A and B',
    choices: ['A and C', 'A and B', 'All three'],
    key: 1,
    hint: 'What inputs does each task need at the start?',
    proof: 'A and B read the same frozen trace. C needs a patch that does not exist yet.',
    project:
      'Draw the dependencies of your next investigation. Parallelise only tasks whose inputs already exist.',
    refs: ['loops', 'lauren'],
    related: ['graph', 'council'],
  },
  {
    id: 'graph',
    name: 'Dependency graphs',
    level: 1,
    icon: 'network',
    time: 7,
    lead: 'A queue looks redundant. Trace the dependencies before you remove it.',
    action: 'Trace impact',
    ready: 'Select a component to inspect its downstream effects.',
    model: 'An arrow is a claim',
    principle:
      'A node represents a component. In this graph A → B means A supplies events to B. Following arrows shows downstream impact. A one-hop neighbour is direct. Following multiple hops reveals indirect effects. A visited set prevents cycles from trapping traversal. Static references alone cannot guarantee runtime delivery.',
    simple:
      'Start with editor references and one runtime trace. Use a graph for repeated questions involving several hops. Verify inferred edges against code, configuration and observed events.',
    why: [
      'Receipt delivery failed.',
      'The notification service was offline.',
      'An event disappeared before the service recovered.',
      'The direct call had no durable retry.',
      'A queue was removed after a happy-path benchmark.',
      'The benchmark omitted outage recovery.',
    ],
    prompt:
      'Trace booking events to receipt delivery using editor references or an existing Graphify graph. Label each link with its source, direction and whether it is extracted or inferred. Check the graph revision.\n\nCompare keeping the queue with direct delivery under a receiver outage. Include retry ownership, possible duplicates, a reversible local experiment and rollback criteria. Make no changes.',
    check:
      'Follow one event ID in a local trace through failure and recovery. Verify every inferred route. Compare delivery count, delay and maintenance cost before proposing removal.',
    scale: [
      'Compare graph findings with a text search and record one missed dependency.',
      'Have each service owner validate the edges at their boundary.',
      'Assign ownership for graph refreshes. Record stale relationships found during change reviews.',
    ],
    transfer: 'Which link should block a claim that deleting the export job is safe?',
    evidence:
      'Producer → Export · extracted, build 9\nExport → Archive · inferred from old notes\nBuild 12 · job runs at midnight, no daytime traffic',
    choices: [
      'Daytime silence proves removal is safe.',
      'The inferred archive link proves a live dependency.',
      'Inspect the current job and trace a nightly export first.',
    ],
    key: 2,
    hint: 'What is the age of the graph and when does the job run?',
    proof:
      'Neither a stale edge nor a quiet daytime trace settles the question. Check the current schedule and one complete runtime cycle.',
    project:
      'Map one real dependency chain. State the direction of every arrow and design a reversible removal test.',
    refs: ['graph', 'outer'],
    related: ['ontology', 'wiki'],
  },
  {
    id: 'ontology',
    name: 'Domain ontology',
    level: 1,
    icon: 'boxes',
    time: 6,
    lead: 'A parent books a flight for a child using a company card. Who gets the refund?',
    action: 'Route refund',
    ready: 'The booking record contains three distinct roles.',
    model: 'Roles are relationships',
    principle:
      'A graph connects things. An ontology defines which kinds of things exist and what the links mean. A person can play different roles on different bookings. “Payer” describes a relationship to a payment. The business rule for refunds must come from an approved policy.',
    simple:
      'Start with a glossary and counterexamples. Introduce formal types and relations when teams exchange data and different interpretations cause defects.',
    why: [
      'The refund went to the wrong account.',
      'Code used the passenger account.',
      'The API returned one customer field.',
      'The field combined payer and passenger.',
      'Two teams used different definitions.',
      'No one owned a shared example of third-party payment.',
    ],
    prompt:
      'Model the booking, booker, passenger, payment and payer from approved examples. Name each relationship and its direction. Identify overloaded terms and write a counterexample where roles differ. Cite the refund rule and its owner. If policy or payment evidence is missing, stop for clarification. Use synthetic records only.',
    check:
      'Test a self-booking and a third-party booking. Ask the policy owner to confirm the destination and the exception path. Keep model definitions separate from payment policy.',
    scale: [
      'Replace one ambiguous noun with a precise relationship.',
      'Maintain shared examples in contract tests. Count conflicting interpretations found in review.',
      'Give each business definition a steward, version and change process across systems.',
    ],
    transfer: 'Where should the credit go under this fictional policy?',
    evidence:
      'Rule R4 · refund only to the original instrument\nBooker Mia · passenger Ali · payer Orion\nOriginal instrument missing from the record',
    choices: [
      'Pause and retrieve the original payment record.',
      'Credit Orion’s newest card.',
      'Credit Mia because she booked.',
    ],
    key: 0,
    hint: 'Which specific entity does R4 require?',
    proof: 'Knowing the payer identifies a role. It cannot identify which instrument was charged.',
    project:
      'Find an overloaded noun in an API. Draw two cases where one person has different roles and ask who owns the definition.',
    refs: ['owl'],
    related: ['graph', 'wiki'],
  },
  {
    id: 'council',
    name: 'Council review',
    level: 2,
    icon: 'users',
    time: 6,
    lead: 'Two reviewers say ship. One has a failing trace. How should Opus decide?',
    action: 'Collect reviews',
    ready: 'Reviewers have the same checkout diff and release rule.',
    model: 'A verdict needs a decision rule',
    principle:
      'Independent reviewers can expose different failure modes. Sharing conclusions early can anchor everyone on the same mistake. The decision owner compares evidence against a stated release rule. Multiple opinions can still share one blind spot.',
    simple:
      'One exact regression test settles many disputes. Use a council when a decision is consequential, spans disciplines and still has unresolved uncertainty.',
    why: [
      'A duplicate-charge fix shipped broken.',
      'Two reviewers approved it.',
      'They trusted the same passing test.',
      'The test covered successful responses only.',
      'Reviewers reused the author’s happy path.',
      'The review asked for votes without independent counterexamples.',
    ],
    prompt:
      'Give Neon, Gemini and Astra the same diff and acceptance rule independently. Ask each for one counterexample, evidence, uncertainty and verdict. Do not share prior verdicts. Report unavailable reviewers.\n\nAsk Opus to reproduce the highest-impact objection locally and recommend ship, hold or gather evidence. Explain remaining risk. No release actions.',
    check:
      'Open the cited artifacts, reproduce objections in isolation and record who owns the release decision. Repeated copies of one report count as one source.',
    scale: [
      'Ask what evidence would change your mind.',
      'Record one dissenting case and how it was resolved before merging.',
      'Define release authority, acceptable residual risk and how exceptions expire.',
    ],
    transfer: 'Should the decision owner approve this migration?',
    evidence:
      'Rule · every legacy identifier must round-trip\nTwo approvals · tested IDs 1–100\nOne objection · ID 001 becomes 1 in the new reader',
    choices: [
      'Ship by majority.',
      'Hold and reproduce the lost leading zeros.',
      'Ask three additional reviewers for a vote.',
    ],
    key: 1,
    hint: 'Which report addresses the release rule directly?',
    proof:
      'A single confirmed counterexample defeats a universal requirement. Reproduce it and add a regression case.',
    project:
      'Choose one contentious change. State the decision rule before collecting opinions, then document the strongest objection.',
    refs: ['outer', 'loops'],
    related: ['verify', 'fanout'],
  },
  {
    id: 'wiki',
    name: 'Graphify & LLM Wiki',
    level: 2,
    icon: 'library',
    time: 8,
    lead: 'Code tells you where a retry lives. Can you recover why the team added it?',
    action: 'Inspect source',
    ready: 'Three records describe the same booking queue.',
    model: 'Separate the map from the memory',
    principle:
      'Graphify can reveal relationships in a repository. Its extracted edges come from source material. Inferred links need confirmation. A maintained LLM Wiki keeps original sources, linked summaries and a schema for updates. Ingest evidence, query with citations and periodically check for stale or contradictory claims.',
    simple:
      'Start with a decision record and a link to the relevant test. Adopt graph extraction for repeated impact analysis and a wiki when people repeatedly reconstruct the same reasoning.',
    why: [
      'An engineer removed an essential worker.',
      'The wiki called it obsolete.',
      'The page reflected a proposal.',
      'A later incident reversed the proposal.',
      'The summary never incorporated that incident.',
      'No owner or freshness check existed.',
    ],
    prompt:
      'Within the approved source set, inspect the graph revision and follow booking-to-receipt links back to source. Find the incident and current decision record explaining retry ownership.\n\nDraft a linked Markdown wiki update. Preserve raw sources. Label extracted facts, inferences, conflicts, owners and review dates. Flag outdated pages and unanswered questions. Never publish automatically.',
    check:
      'Open every citation. Verify the current owner and decision status. Compare a runtime trace with the graph. Revisit one stale claim after a source changes.',
    scale: [
      'Measure how long it takes to recover a design decision with its evidence.',
      'Assign a reviewer and connect the decision to its regression test.',
      'Respect source access boundaries. Review stale pages, unresolved conflicts and time to answer onboarding questions.',
    ],
    transfer: 'Which statement belongs in the current runbook?',
    evidence:
      'January · proposal to delete reconciliation\nMarch · incident 42, reconciliation recovered 13 records\nApril · approved ADR 8 retains nightly reconciliation\nJune · inferred graph edge suggests replacement',
    choices: [
      'Reconciliation was deleted in January.',
      'The June inference supersedes ADR 8.',
      'ADR 8 retains it. Confirm the inferred replacement with the owner.',
    ],
    key: 2,
    hint: 'Compare dates, authority and whether the claim is observed or inferred.',
    proof:
      'An approved decision outweighs a proposal. A newer inference is a reason to investigate, not evidence of a policy change.',
    project:
      'Draft one source-linked decision note. State the decision, its evidence, the owner and what would invalidate it.',
    refs: ['graph', 'wiki'],
    related: ['graph', 'reflection'],
  },
  {
    id: 'reflection',
    name: 'Weekly reflection',
    level: 2,
    icon: 'notebook-pen',
    time: 5,
    lead: 'Seven days of corrections can reveal a habit worth changing. Which one?',
    action: 'Review sample',
    ready: 'Synthetic week · five sessions, two days without records.',
    model: 'Make one change you can evaluate',
    principle:
      'A correction is an observation. Repeated corrections suggest a hypothesis. Keep the task mix comparable, change one practice and measure both speed and quality. A small sample can guide an experiment without establishing causation.',
    simple:
      'A private note after each task is enough to start. Keep sessions out of shared material until the author approves a redacted draft.',
    why: [
      'Three sessions needed extra turns.',
      'The agent stopped too early.',
      'It reported implementation as completion.',
      'No verification step was specified.',
      'The request only described the edit.',
      'The prompt template omitted acceptance criteria.',
    ],
    prompt:
      'Review only the last seven days of redacted session excerpts I explicitly provide. State coverage and missing dates. Find repeated corrections, show two short redacted examples and offer competing explanations.\n\nDraft one revised request and a measurable experiment for five comparable tasks. Include a quality check. Do not access other sessions or publish the draft.',
    check:
      'Confirm the examples match approved excerpts. Compare clarification turns and escaped defects on similar tasks. Review for private details before sharing.',
    scale: [
      'Keep one private habit experiment for next week.',
      'Turn a repeated correction into a team-reviewed example without naming individuals.',
      'Track time to verified outcomes and failure rates by workflow. Avoid rankings of individual employees.',
    ],
    transfer: 'Has the new template improved delivery?',
    evidence:
      'Before · 5 complex fixes, 3 clarification turns each\nAfter · 5 typo fixes, 1 turn each\nNo verification outcomes recorded',
    choices: [
      'Yes, it saved two turns per task.',
      'Unknown. Compare similar tasks and check quality.',
      'No, all templates slow delivery.',
    ],
    key: 1,
    hint: 'What changed besides the template?',
    proof:
      'Different task difficulty confounds the comparison. Fewer turns may also hide skipped verification.',
    project:
      'Write a redacted field note from a recent task. Include what happened, another possible cause and a concrete test for next week.',
    refs: ['addy', 'wiki'],
    related: ['loops', 'wiki'],
  },
]
export { lessons, levels, sources }
