# One booking, two charges

## Contract frozen before the run

One accepted purchase must settle once for the agreed amount, and every successful reply must identify that settlement. Two purchases by one customer both deserve receipts. The example uses fictional USD amounts and IDs. No real checkout, money or customer history is involved.

Each letter in a schedule advances one attempt by one turn. Its three turns are opening the request, accepting it at the provider and reporting the result. The timeout drops only the first reply. The independent expectations in [qa/expected.mjs](../qa/expected.mjs) cover all 16 combinations.

| Strategy | Normal AAA | Lost reply AAABBB | Overlap ABAABB | Two purchases AAABBB |
| --- | --- | --- | --- | --- |
| Attempt key | Pass | Duplicate | Duplicate | Pass |
| Purchase key with separate lookup | Pass | Pass | Duplicate | Pass |
| Purchase key with atomic acceptance | Pass | Pass | Pass | Pass |
| Customer key | Pass | Pass | Pass | Suppressed |

All strategies except the split lookup perform an indivisible lookup and acceptance. The same inputs and scheduling decisions apply to all four strategies. Each run starts empty. Provider retention covers the entire run.

## Evidence policy

The replay exports the versioned synthetic inputs, schedule, events, receipts, checker and limitations. Share links carry only the case name. A pilot record may additionally include a public model identifier and settings, arm, task, versioned protocol, limits, timing, synthetic tool requests and responses, structured final answer and termination. No transcripts, private notes, names, local paths, environment variables, keys or provider data belong in either export. The web app never reads pilot records.

## Reproduce the race

Open [the replay](https://handbookforagents.vercel.app/experiments?case=overlap) or the portable handbook at `#experiments/overlap`. Predict how many charges the ledger will contain. Step through the two reads. At step 3 the first writer settles F8. The second writer is still relying on its earlier empty read. Step 5 creates a second $120 receipt. Compare both outcomes, then replay with atomic acceptance.

With Node 22 or 24 installed, the CLI needs no external packages. Run from the repository root.

```sh
npm run replay -- overlap
npm run replay -- overlap atomic
npm run replay -- --check docs/overlap.json
npm run test:model
```

The [example trace](overlap.json) records the two settlements. The split policy charged $240. Atomic acceptance looked up the reservation at commit time and reused R101, leaving $120. Switching to a customer key can also prevent a duplicate. Reject that shortcut by running `npm run replay -- separate customer`. It loses the separate $75 sale. The ledger checker compares the purchase, account, amount and receipt on each row. A duplicate and a missing purchase can cancel in a count. The seeded test supplies exactly this defect without using the scheduler.

The browser and CLI run the same deterministic model. No clock or network race determines the outcome. This only demonstrates the four schedules. If the provider forgets a reservation before a late retry, look up the original settlement. Escalate uncertainty before authorising another side effect. The [on-device pilot](pilot/README.md) asks whether a worker actually uses that evidence when it is available.
