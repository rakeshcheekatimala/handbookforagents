// Compact references for the complete syllabus. The practice index only lists
// runnable experiments, so a reference never counts toward exercise progress.
const chapters = [
  [
    'Working with agents',
    [
      [
        'Handshake',
        'handoff',
        'Check capabilities before assigning a consequential task.',
        'List confirmed worker access, allowed tools and missing prerequisites. Stop before changing anything.',
      ],
      [
        'Handoff',
        'handoff',
        'Transfer responsibility for a specific outcome.',
        'Return a task ID, receiving owner, accepted scope and result. Distinguish assignment from acceptance.',
      ],
      [
        'Context',
        'handoff',
        'Supply the smallest evidence that distinguishes two explanations.',
        'Compare the expected response, actual trace and relevant diff. Name one additional fact that would change the diagnosis.',
      ],
      [
        'Constraints & permissions',
        'subagent',
        'Separate what a worker may do from what its tools allow.',
        'List allowed reads, forbidden writes and actions needing approval. Confirm which limits the environment enforces.',
      ],
      [
        'Structured outputs',
        'subagent',
        'Make a finding usable by another step.',
        'Return file, line, observation and uncertainty as JSON. Use null for missing facts and validate types before passing them on.',
      ],
      [
        'Verification',
        'verify',
        'Define an observation that could disprove a claim.',
        'Run the same case before and after a local fix. Include a negative control that should still fail.',
      ],
      [
        'Recovery',
        'loops',
        'Restore a known state after partial failure.',
        'Identify completed effects, a safe restart point and a rollback check. Stop before undoing anyone else’s work.',
      ],
    ],
  ],
  [
    'Designing reliable execution',
    [
      [
        'First principles',
        'verify',
        'Separate hard requirements from inherited design.',
        'List the minimum user promises. Rebuild a solution from those promises and test it against one counterexample.',
      ],
      [
        'Five Whys',
        'ontology',
        'Trace a symptom through evidence, stopping at unknowns.',
        'For each suspected cause cite an observation and a competing explanation. Branch where needed. Test the cheapest discriminator first.',
      ],
      [
        'Feedback loops',
        'loops',
        'Use a measurement to choose the next action.',
        'Log one hypothesis, intervention and outcome per attempt. Stop if no new evidence appears twice.',
      ],
      [
        'State machines',
        'loops',
        'Specify which transitions are legal.',
        'Draw booking states and allowed transitions. Show how a late payment response behaves after cancellation.',
      ],
      [
        'Invariants',
        'verify',
        'Name a promise that must hold across all allowed transitions.',
        'Write an assertion for one charge per confirmed purchase. Try to break it with two simultaneous requests.',
      ],
      [
        'Idempotency',
        'verify',
        'Make repeat delivery preserve the intended effect.',
        'Trace the same operation twice and a different purchase once. Compare keys and ledger entries.',
      ],
      [
        'Retry & termination',
        'loops',
        'Retry a transient failure only within explicit limits.',
        'Classify each failure as permanent, transient or unknown. Propose an attempt cap, deadline and escalation condition.',
      ],
      [
        'Human intervention',
        'loops',
        'Route uncertainty to someone with decision authority.',
        'Pause before irreversible effects. Report the evidence, remaining options and precise decision needed.',
      ],
    ],
  ],
  [
    'Orchestrating agents',
    [
      [
        'Subagents',
        'subagent',
        'Give one helper a bounded result to return.',
        'Delegate a read-only investigation to one helper. Retain integration responsibility. Verify the returned file and line.',
      ],
      [
        'Fan-out & fan-in',
        'fanout',
        'Split independent reads and reconcile their findings.',
        'Pin one build for all reviewers. Join reports by span ID and flag overlapping evidence.',
      ],
      [
        'Sequential & parallel execution',
        'fanout',
        'Schedule according to input dependencies.',
        'List inputs and outputs of each task. Group independent reads and order tasks that consume earlier work.',
      ],
      [
        'Isolation',
        'fanout',
        'Keep concurrent work from invalidating evidence.',
        'Identify shared files, databases and ports. Plan independent workspaces and one integration owner.',
      ],
      [
        'Execution graphs',
        'fanout',
        'Represent work as steps connected by explicit transitions.',
        'Map each step to its successor on pass, fail and unknown. Give every cycle a termination condition.',
      ],
      [
        'Council review',
        'council',
        'Collect judgments before sharing conclusions.',
        'Request an independent counterexample from each reviewer. Reconcile against one written acceptance rule.',
      ],
      [
        'Independent evaluation',
        'council',
        'Test the claim without inheriting the author’s reasoning.',
        'Give the evaluator requirements and observed output before the proposed explanation. Ask what would falsify the claim.',
      ],
    ],
  ],
  [
    'Engineering knowledge',
    [
      [
        'Memory & context',
        'wiki',
        'Decide which observations deserve to survive this task.',
        'Separate temporary working notes from durable decisions. Include an expiry condition and owner for each retained claim.',
      ],
      [
        'Retrieval',
        'wiki',
        'Choose evidence for the question being asked.',
        'Compare exact symbol search, semantic retrieval and graph neighbours for one question. Check each answer against the original source.',
      ],
      [
        'Graph fundamentals',
        'graph',
        'Name the meaning and direction of every edge.',
        'Draw five components as nodes and explain each arrow in words. Identify a cycle and a safe traversal rule.',
      ],
      [
        'Dependency graphs',
        'graph',
        'Estimate the impact of a proposed change.',
        'Follow both immediate and indirect consumers. Compare the paths with a runtime trace.',
      ],
      [
        'Knowledge graphs',
        'graph',
        'Connect code, decisions, incidents and people.',
        'Link one service to its owner, a decision and a test. Provide a source and timestamp for every relationship.',
      ],
      [
        'Ontology',
        'ontology',
        'Define types and relations that hold across teams.',
        'List the roles in a transaction and cases where they differ. Cite the rule that governs each operation.',
      ],
      [
        'Graphify',
        'graph',
        'Inspect extracted and inferred repository relationships.',
        'Use the approved local graph if available. Report its revision, verify each inferred edge and compare with editor references.',
      ],
      [
        'LLM Wiki',
        'wiki',
        'Maintain linked summaries alongside original sources.',
        'Draft an update with citations, conflicting statements and affected pages. Run a freshness check before human review.',
      ],
      [
        'Knowledge freshness',
        'wiki',
        'Determine whether advice still applies.',
        'Compare the date, scope and authority of two conflicting claims. Identify the owner who can settle the issue.',
      ],
    ],
  ],
  [
    'Engineering judgment',
    [
      [
        'Architectural reasoning',
        'graph',
        'Make a trade-off explicit and reversible.',
        'Compare direct delivery with queued delivery during an outage. List recovery responsibility and rollback conditions.',
      ],
      [
        'Pruning',
        'graph',
        'Remove work while preserving necessary responsibilities.',
        'Identify one costly component. Test a simpler design under load and failure before suggesting removal.',
      ],
      [
        'Cost engineering',
        'loops',
        'Track the cost of the verified outcome.',
        'Compare total token, execution and review costs per accepted fix across equivalent cases, including failed attempts.',
      ],
      [
        'Model routing',
        'fanout',
        'Match uncertainty and risk to capability.',
        'Separate deterministic work from model decisions. Test two model choices on the same cases and define an escalation threshold.',
      ],
      [
        'Build versus buy',
        'graph',
        'Include maintenance and exit costs.',
        'Compare existing search, a managed tool and custom infrastructure on one real task. Include data access and migration costs.',
      ],
      [
        'Observability',
        'loops',
        'Reconstruct what happened from recorded evidence.',
        'Follow one request ID across steps. Report time, tool outcome and the first unexplained transition without exposing sensitive content.',
      ],
      [
        'Evaluations',
        'reflection',
        'Compare behavior on consistent examples.',
        'Freeze a small set of representative cases and a grading rule. Evaluate both versions blind and inspect every regression.',
      ],
      [
        'Failure analysis',
        'verify',
        'Find contributing conditions and a reproducible trigger.',
        'Build an event timeline. Distinguish the initial trigger from missing safeguards. Propose one test for each explanation.',
      ],
    ],
  ],
  [
    'Organisational learning',
    [
      [
        'Shared practices',
        'reflection',
        'Turn a useful habit into a repeatable team exercise.',
        'Write one redacted example, its limits and an observable outcome. Ask another engineer to reproduce it without coaching.',
      ],
      [
        'Architecture decision records',
        'wiki',
        'Preserve why a decision was made.',
        'Draft the context, alternatives, accepted decision, consequences and conditions for revisiting it.',
      ],
      [
        'Team knowledge bases',
        'wiki',
        'Reduce repeated discovery without flattening permissions.',
        'Map one frequent question to an authoritative source, access boundary, owner and review schedule.',
      ],
      [
        'Ownership & governance',
        'ontology',
        'Identify who can decide and correct a claim.',
        'For each shared definition, list the approving role and a process for challenging stale assumptions.',
      ],
      [
        'Shared skill libraries',
        'reflection',
        'Keep reusable instructions testable.',
        'Describe inputs, safe defaults, expected outputs and one failure case for this skill. Assign a version and maintainer.',
      ],
      [
        'Agent operating boundaries',
        'subagent',
        'Constrain authority at the tool boundary.',
        'Inventory worker permissions and approval gates. Identify any write path unnecessary for the requested diagnosis.',
      ],
      [
        'Reflection workflows',
        'reflection',
        'Learn from actual corrections with permission.',
        'Review only supplied redacted examples. Summarise recurring corrections and propose a one-week comparison.',
      ],
      [
        'Continuous improvement',
        'reflection',
        'Keep changes that survive a fair comparison.',
        'Compare like-for-like work before and after one intervention. Report uncertainty, quality and a reason to undo the change.',
      ],
    ],
  ],
]
const topics = chapters.flatMap(([chapter, items]) =>
  items.map(([name, id, idea, prompt]) => ({ chapter, name, id, idea, prompt })),
)
const notes = [
  [
    'A receipt is stronger than a quote',
    'handoff',
    'In the first prototype the greeting was hardcoded. The same sentence appeared in a real Neon task. Looking at the sentence alone gave no way to tell them apart.',
    'Compare a claimed response with a task ID, an owner and an accepted scope.',
    'Prototype review · Astra and Neon',
  ],
  [
    'A checkbox let a bad answer through',
    'verify',
    'The earlier self-check accepted “Edit the checkout files yourself” for a read-only exercise after every box was ticked. The UI measured acknowledgement.',
    'Use a fresh trace to test the decision. Keep free writing for practice without assigning a score.',
    'Prototype test · Astra',
  ],
  [
    'A newer source can be weaker',
    'wiki',
    'In the Flightdesk exercise a recent inferred edge contradicts an approved decision. The graph identifies a question to ask the owner. It cannot supersede the decision on its own.',
    'Record authority and scope alongside the date of each source.',
    'Worked example · Flightdesk',
  ],
]
export { topics, chapters, notes }
