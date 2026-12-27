# Handbook for Agents · Running design decisions

Through 27 December 2026, commit `43bac8b`. This log covers choices left open by the original brief and follow-up requests. The user supplied the direction, including learning by doing, visible levels, airline examples, developer-friendly controls, reusable prompts, first principles, smooth interaction and Next.js on Vercel.

**Proposed** means the choice came up in discussion before approval of the lesson or plan. **Built** means the implementation supplied the detail. An asterisk marks a retrospective alternative. Other alternatives appeared in discussion, an earlier version, or testing. The reasons describe design intent and observed problems. Reader outcomes remain unmeasured.

## 1 · From the first handoff to the handbook

| # | Choice | Why it matters | Other option |
| --- | --- | --- | --- |
| 01 | Proposed · Start with a greeting and show two identical replies. | The words stay constant. The learner has to find evidence that the worker actually received the task. | Start with a failing login test. That became a later application in the prototype. |
| 02 | Proposed · Reveal the name of the pattern after the first action. | The definition gives the reader a name for something they just saw. | Explain the term before the run. |
| 03 | Proposed · Teach the handshake inside a failed handoff. | A missing acknowledgement gives the reader a reason to look for one. | Give the handshake its own prerequisite lesson. |
| 04 | Proposed · Reuse one fictional airline with independent incidents. | A reader can recognise a booking and still open any exercise cold. | Drop the recurring example or carry state through a continuous story. |
| 05 | Proposed · Put Learn and Apply on the same practice. | A returning engineer can go straight to the task, constraints and checks. | Keep a single lesson flow with the prompt at the end. |
| 06 | Built · Keep 47 concepts searchable and count only 10 practices. | Browsing a definition never changes the meaning of the progress count. | Give every reference a completion tick.* |
| 07 | Built · Require comparison, a failure diagnosis and a fresh case. Leave free writing ungraded. | The prototype checklist could pass a request that contradicted a read-only constraint. Passing now records a completed drill, with retries allowed. | Let the learner certify their own draft. |
| 08 | Built · Ask what evidence would distinguish another cause in Five Whys. | A plausible story can survive five questions and still be wrong. | Present a single definitive chain.* |

## 2 · Visual and interaction craft

| # | Choice | Why it matters | Other option |
| --- | --- | --- | --- |
| 09 | Proposed · Keep the path beside the work on desktop. Put supporting detail in expandable sections and the mobile path in a menu. | The active exercise gets room while the learner can still locate it in the sequence. | Keep a permanent third column for the inspector. |
| 10 | Built · Use Primer foundations with raised buttons and inset controls inspired by TactileCSS. | Depth signals where to press. The surrounding reading surface stays quiet. | Adopt TactileCSS throughout. |
| 11 | Built · Use warm paper, charcoal ink, orange emphasis and green confirmation. | An active choice and a successful result have separate visual cues. Both themes needed stronger contrast on quiet controls. | Use a cool grey and blue developer palette.* |
| 12 | Built · Pair Geist for reading with IBM Plex Mono for technical detail. Bundle fonts and icons locally. | Identifiers are easy to pick out, and the portable edition keeps the same typography. | Use system fonts for a smaller file.* |
| 13 | Built · Move the envelope independently during the handoff. | Timing checks caught frames around 40 ms at the boundaries of the animation. Only the moving part needs that work. | Redraw the scene as the envelope moves. |
| 14 | Built · Keep the replay step button still and show the current turn and acceptance rule nearby. | The reader can watch the second request and advance repeatedly without hunting for the control. | Append each turn below the previous answer.* |

## 3 · Returning, saving and publishing

| # | Choice | Why it matters | Other option |
| --- | --- | --- | --- |
| 15 | Built · Resume the last practice at the root and preserve direct links, including older hash links. | A returning reader and someone opening a shared first lesson have different expectations. | Always open Handoff at the root.* |
| 16 | Built · Keep notes, ratings and progress in the browser. Explain when storage lasts only for the session. | Practice works without an account. The tradeoff is separate histories across downloads, browsers and domains. | Sync through an account.* |
| 17 | Proposed · Rotate existing practices by local date and review new field notes before publishing. | A fresh daily suggestion is possible without publishing private session material. Repeats are possible. | Automatically ingest sessions and publish new material. |
| 18 | Built · Share React components between static Next.js pages and one portable HTML file. | Both editions teach the same lesson. The offline file carries the full replay while the website loads it on demand. | Maintain the original standalone implementation separately.* |
| 19 | Built · Export a clean copy of the release and compare its bytes with the build. | Two browsers sometimes reopened the current page. The clean copy also keeps personal state out of the download. | Download the currently open document. |

## 4 · Booking replay and agent pilot

| # | Choice | Why it matters | Other option |
| --- | --- | --- | --- |
| 20 | Proposed · Use one booking ledger for the race, verification and agent evaluation. | Readers can judge the agent against the same receipts they inspected themselves. | Build separate demos, including a permissions simulator. |
| 21 | Built · Open the replay from Verification without adding another completion. | The follow-up deepens an existing skill and preserves earlier progress. | Add an eleventh scored practice.* |
| 22 | Built · Ask for a prediction, advance a fixed schedule by hand and compare the first differing effect. Provide the same evidence in text. | The second stale read can be inspected repeatedly. Motion never sets the pace. | Race two live requests on a timer.* |
| 23 | Built · Follow the duplicate charge with two legitimate purchases by the same customer. | A customer-wide key appears to fix the first incident. The missing second sale exposes the cost of that shortcut. | End after preventing the duplicate.* |
| 24 | Built · Grade each purchase, account, amount and receipt. | A duplicate and a missing sale can cancel out in the total count. A test reproduces this. | Check the total number of charges alone. |
| 25 | Proposed · Keep an unsuccessful pilot result and turn the missed lookup into a question in the lost-reply case. | In all three diagnosis trials the agent skipped the available lookup. The reader can identify the next useful action. Six trials cannot establish general model performance. | Require a positive improvement before treating the experiment as useful. |
| 26 | Proposed · Start with a reproducible command-line replay. Keep model runs and raw records outside the lesson. | The reader can verify the example without installing an agent service or running a model. | Build an MCP server immediately or start with a general experiment builder. Both were deferred. |

## What would change these decisions?

- **Navigation** · Watch a first-time reader find their level, switch to Apply and return to the same practice. Revisit the switch if they lose their place.
- **Assessment** · Ask a reader to produce a counterexample in their own repository a week later. A correct retry alone gives little evidence of retention.
- **Replay** · Pause before the second charge and ask which observation is stale. If readers only remember the final count, revise the comparison.

For the next entry, record the date, the choice left open, the option considered, what tipped the decision and any observed cost. When a decision changes, keep the earlier entry and link the replacement.

See the [curriculum and original decision log](../DESIGN.md), [replay contract](experiment.md), [pilot protocol and findings](pilot/README.md) and [verification notes](../VERIFICATION.md).
