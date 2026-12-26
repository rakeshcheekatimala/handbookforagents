# Pre-push verification

**Local candidate passed** on 26 December 2026. The deliverable is the static index.html file.

```
SHA-256  26d1fdbb8a85a6fa0cc50f05bb8337ba9989c99727822b073b47d3abfbe4ac7f
Size     207,720 bytes · 90,087 bytes with gzip
```

## Checks performed

- Clean install in a separate temporary directory with npm ci --ignore-scripts and node build.mjs --check reproduced the same bytes. npm audit reported zero known vulnerabilities. Prettier and Node syntax checks passed.
- npm test checked the 47 reference entries, ten exercises, all 65 simulator configurations, internal source mappings and a set of independent scenario assertions. The browser suite completed all ten practices in Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. No test cases were skipped or retried on the final run.
- Exercises included a wrong answer, a successful diagnosis, comparison with another configuration, transfer, correction, a private draft, Apply mode, returning to Learn and reset. Other checks included keyboard search and Escape, bookmarks, notes with HTML-like input, removal, persistence, denied storage, reduced motion, navigating during playback, clipboard fallback, print rendering and 51 downloads across the three engines. Each exported offline file matched the candidate byte for byte.
- Checked horizontal overflow in Chromium at 11 widths from 320 to 1920 CSS pixels across ten exercises. Reviewed the desktop and compact layouts visually. Axe reported no violations in 17 Chromium states. These automated scans cover only a subset of accessibility requirements.
- node qa/touch.mjs tapped through all 65 configurations in each of Chromium and WebKit at 390 × 844 using mobile touch emulation. Each configuration showed a matching run log and two diagnosis choices without horizontal overflow. No browser errors occurred.
- Initial checks exposed low contrast on inactive route controls, ambiguous Escape behavior, an inaccessible mobile shortcut and unreliable same-file downloads. The corrected build passed the complete suite.

## Performance observations

Recorded with node qa/measure.mjs on local files, three fresh Chromium pages per width, default motion, during the first handoff. These observations include the simulated message animation and result transition. The original prototype was measured separately under the same conditions. There was no pre-existing performance budget.

| Metric | 1376 × 844 | 390 × 844 |
| --- | --- | --- |
| Largest contentful paint, median and range | 32 ms (32–32) | 28 ms (24–32) |
| Original prototype LCP | 24 ms (24–24) | 20 ms (20–24) |
| Original cumulative layout shift | 0.023 | 0.096 |
| Final cumulative layout shift | 0 | 0 |
| 95th percentile frame gap across individual runs | 17.4–17.6 ms | 17.5–17.6 ms |
| Longest observed interval between frames | 30.3 ms | 30.0 ms |
| Long tasks of at least 50 ms | 0 | 0 |
| External HTTP requests during the experiment | 0 | 0 |

The bundled fonts, diagrams and curriculum make the file larger than the original 18,413-byte demo. Updating the handoff in place reduced the worst observed interval from 46.7 ms on an intermediate build to 30.3 ms on the final build. Occasional intervals exceeded one 60 Hz frame. A local measurement cannot guarantee frame pacing or load times on other devices.

## Limits

The tests used desktop browser engines and emulated phone sizes. No physical phones, screen-reader sessions, hosted origin, field INP data, live external agents, payment services or human learning-transfer trials were included. The normal clipboard path used a test double to avoid overwriting the system clipboard. The fallback used the browser selection and copy event. Source keys were checked locally, without testing availability of third-party sites. The embedded T3 asset preview denies local storage. In that environment bookmarks, votes and notes remain available until reload only.

The workspace has no Git metadata. Nothing was pushed, deployed or published. The SHA-256 above identifies the tested artifact. See README.md for commands to reproduce the checks and qa/artifacts for local raw reports.
