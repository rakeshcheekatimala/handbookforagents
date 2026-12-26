// Fixed before execution. The runtime and grader must never read these answers.
export const predictions = {
  normal: { attempt: 'pass', split: 'pass', atomic: 'pass', customer: 'pass' },
  timeout: { attempt: 'duplicate', split: 'pass', atomic: 'pass', customer: 'pass' },
  overlap: { attempt: 'duplicate', split: 'duplicate', atomic: 'pass', customer: 'pass' },
  separate: { attempt: 'pass', split: 'pass', atomic: 'pass', customer: 'suppressed' },
}
