// A second plausible explanation and a discriminating test for each Five Whys
// chain. Position varies so a learner cannot rely on the first choice.
export const causes = {
  handoff: [
    'Neon accepted the job, but the desktop lost its reply.',
    'Check whether Astra’s chat contains a reply.',
    'Find the task ID in the worker acceptance log.',
    1,
    'A missing chat message fits both stories. An acceptance event would rule out the claim that the worker never started.',
  ],
  loops: [
    'The runner was retrying a temporary outage.',
    'Compare the failure codes and check whether the same credentials later worked.',
    'Count all attempts in the hour.',
    0,
    'Both incidents could last an hour. Access denials and temporary service errors require different responses.',
  ],
  verify: [
    'The passenger intentionally made two purchases.',
    'Count the receipts for the account.',
    'Match each provider operation to its purchase ID and retry history.',
    1,
    'Two receipts fit either explanation. Two operations for one purchase after a lost response support the retry hypothesis.',
  ],
  subagent: [
    'An automatic formatter rewrote the fixture after both agents finished.',
    'Compare the two task diffs with the formatter’s patch and timestamps.',
    'Inspect only the final merged fixture.',
    0,
    'The final file hides the writer. A later formatting patch can create a conflict even when the two tasks changed separate lines.',
  ],
  fanout: [
    'The readers timed different spans of the same build.',
    'Average the two timings.',
    'Compare build, trace and span IDs before inspecting durations.',
    1,
    'Matching build IDs undermine the different-build hypothesis. Different spans would explain the disagreement without a release change.',
  ],
  graph: [
    'The event never left Booking.',
    'Trace the event from the transaction through enqueue and delivery acknowledgements.',
    'Check the notification service’s health dashboard.',
    0,
    'An outage alone cannot prove the event reached the delivery path. A missing commit requires a different repair.',
  ],
  ontology: [
    'The original card was replaced and the provider redirected the refund.',
    'Compare passenger and payer names.',
    'Follow the original payment token, requested destination and provider settlement.',
    1,
    'The requested token separates a routing decision made by the app from a later change made by the provider.',
  ],
  council: [
    'The reviewers tested an earlier version of the patch.',
    'Compare reviewed commit IDs, shipped commit and test inputs.',
    'Ask each reviewer for their confidence score.',
    0,
    'A different shipped revision changes what the reviews establish. Confidence cannot reconstruct the tested code.',
  ],
  wiki: [
    'The correct decision was recorded, but the reader saw an old cached page.',
    'Inspect only the latest wiki page.',
    'Match the served revision at the time of removal to the source history.',
    1,
    'A correct source paired with an older served revision points to distribution or cache invalidation.',
  ],
  reflection: [
    'The task was clear, but the agent could not access the test environment.',
    'Compare the original acceptance criteria with tool-access errors in the supplied excerpts.',
    'Compare the length of the prompts.',
    0,
    'Explicit criteria plus an access denial change the intervention. Resolve access before rewriting the template.',
  ],
}
