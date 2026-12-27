# Handbook for Agents

The Next.js site and the self-contained index.html share one curriculum. The website loads assets and prerendered route data from its own origin. The offline edition needs no network connection. The airline, traces and payment records are fictional.

## Coverage of the 15 planning sections

| Section | Where to try it | Scope |
| --- | --- | --- |
| 1. Knowledge architecture | Reference and learning path | Six chapters connect interaction, control, orchestration, knowledge, judgment and organisational learning. |
| 2. First principles | Learn after a run, Apply | Each practice explains the mechanism, simpler alternative, evidence and limits. |
| 3. Loops | /learn/loops | Compare repeated failure, transient outage, attempt budgets and early exits. Other loop types appear across the curriculum. |
| 4. Graphs | /learn/graph and /learn/fanout | Trace direct and indirect dependencies and execution order. |
| 5. Ontology | /learn/ontology | Distinguish roles, instruments and business rules using third-party bookings. |
| 6. Graphify | /guide/graphify and /learn/graph | Explore extracted and inferred edges. The supplied graph is a fixture. |
| 7. LLM Wiki | /learn/wiki | Inspect a graph, incident and approved decision to assess a draft update. |
| 8. Connections | Related practices and sources | Follow relationships between a service map, business concepts, historical decisions and evidence. |
| 9. Five Whys | Each exercise after a run | Inspect a cause chain and choose a check that distinguishes another plausible cause. |
| 10. Additional concepts | /guide | Short entries include observability, recovery, invariants, cost and permissions. |
| 11. Curriculum | /guide and the left navigation | 47 short references and 10 scored practices. References do not count toward practice completion. |
| 12. Three perspectives | Use it at work | Switch between individual, team and organisation in each practice. |
| 13. Handbook features | Learn, Apply, Field notes and Saved | Local feedback, prompt and skill downloads, source credits, daily rotation and reflection. |
| 14. Flagship sequence | Handoff, Feedback loops, Verification, Dependency graphs, Domain ontology, Graphify & LLM Wiki | All six have experiments and transfer cases. Subagents, fan-out, council and reflection provide four additional labs. |
| 15. Product decisions | Shared content and editorial process | Tools follow concrete problems. Source-linked material is maintained through review. No live ingestion or autonomous publication. |

## Learning model

A learner can enter at any level. Learn mode starts with an action and reveals the underlying principle after a run. Compare two configurations, diagnose a specific failure and solve a different case without seeing the answer first. Passing the transfer case marks the practice complete. A correct choice after retries demonstrates completion of a drill only. An optional written draft stays in memory and receives no score.

Apply mode offers the task, limits, a verification procedure, when to simplify, related practices and source credits. The Reference section groups 47 reusable concepts into six chapters. Each links to an exercise. A concept entry alone never advances progress.

## Decision log

See the [running design decisions](docs/design-decisions.md) for alternatives, tradeoffs and questions to test with readers.

- 2026-12-26 · Keep a two-column desktop with visible levels and a small Learn/Apply switch. Mobile uses a menu and the same direct links. Revisit after testing wayfinding with first-time readers.
- 2026-12-26 · A self-report checklist accepted an instruction that contradicted the read-only request. Require a separate observable task before awarding practice progress.
- 2026-12-26 · Reuse a fictional airline domain with independent examples. No prior lesson or shared simulation state is required.
- 2026-12-26 · Preserve offline use. Keep structured source files and assemble one HTML file using Node. The Vercel deployment uses Next.js with static generation. React components are shared with the offline bundle to prevent divergence.
- 2026-12-26 · Rotate existing practices by local calendar day. New field notes require evidence, attribution and review. No automatic session ingestion.

## Booking replay

Verification introduces key reuse at an atomic provider. Its follow-up opens a separate experiment, keeping the existing path and progress count. A reader chooses the final charge count, steps through a fixed order and inspects the first differing effect of a second policy. The illustrations and progress bar derive from event indices. Advancing does not wait for motion or a timer. The live text and trace carry the same information without the drawing. The acceptance rule, case and current turn are available without scrolling back through prior answers.

The Next.js site loads the replay component on demand. The offline edition includes it in the same portable file with a 460,000-byte build limit. The default path first tests whether a stale read permits a duplicate, then whether the same customer can pay twice for different purchases. Only the lost-reply case asks the reader to resolve the pilot’s missed diagnosis. This keeps each question tied to a specific decision. Only an editorial summary ships in the interface. Source records, grading and model execution stay outside the web build. The new case does not earn a second completion for Verification.

## Content maintenance

The sources table in src/lessons.js links to original published material. Treat original sources as read-only. Link to the exact artifact, record scope and date for new evidence, and keep private input outside this public build. The content in src/guide.js and src/lessons.js provides linked summaries and cases. The conventions here serve as the maintenance schema.

1. Ingest an approved source or redacted observation. Name the owner, tool version where relevant, date and what could disprove it. Check for private data before including any excerpt.
2. Answer a real engineering question. Offer the simplest alternative, an evidence check, a worked failure, an unrelated transfer case and implications for individuals, teams and organisations. Five Whys entries are hypotheses. Stop or branch when evidence runs out.
3. Link the relevant lesson IDs and reference keys. Use a field note to explain what changed, the next experiment and any limits. Preserve conflicting advice with its context until the decision owner resolves it.
4. Check source currency, links, contradictions, obsolete instructions and missing test cases. The automated build checks internal mappings. Verify external claims independently before publishing.
5. Review the draft and update this log. Publish only approved material. All shipped content is public to anyone with the HTML file.

## What to test with readers

Can a new reader distinguish a worker's acceptance from a parent's claim within a minute? Can they identify what a passing test missed and propose one counterexample in their own repo? Can a team identify the authority behind a business rule? Check whether developers reuse a request during real work over the following week. These are research questions and have not been measured by the browser suite.
