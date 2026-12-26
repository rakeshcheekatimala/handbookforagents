# Next.js pre-push checks

**Local production candidate passed** on 26 December 2026. Vercel has not been deployed or tested.

| Candidate | Value |
| --- | --- |
| Base revision | 83e2593, plus local changes |
| Runtime | Node 24.21.0, Next.js 16.5.3, React 19.3.1 |
| Local production build ID | mrPw20mLvEP48iPxwie1V |
| Standalone SHA-256 | e1da1cc1de730b0355aa43e5b7fc058493ea1b979b6a628b370f28f3b9f1c6e7 |
| Standalone size | 419,862 bytes, 157,895 bytes with gzip |

## Coverage

The production build ran with npm run build. A second clean copy with no generated assets passed npm ci, node build.mjs --check and npm run build. The audit reported zero known vulnerabilities.

The npm run test:site command served the production build on loopback. It confirmed all 71 page responses contained prerendered content and the build ID. Three unknown routes returned 404. Refresh, resume and legacy practice and reference hash links passed.

The Next.js site and the standalone edition each passed the following checks. The standalone suite used npm test and node qa/touch.mjs in the clean copy.

| Check per edition | Result |
| --- | --- |
| Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2 | All ten practices on each engine |
| Numeric and scenario fixtures | 65 simulator configurations |
| Touch emulation at 390 × 844 | 65 configurations each in Chromium and WebKit |
| Overflow probes in Chromium | Ten lessons at 11 widths from 320 to 1920 CSS pixels |
| Automated axe scans | 17 Chromium states, zero reported violations |
| Downloads | 51 across the three engines, including byte-identical offline exports |

Browser checks covered incorrect answers, retries, comparison cases, alternative causes in Five Whys, independent transfer, private drafts, Learn and Apply navigation, source references, search, history, bookmarks, notes, ratings, theme persistence, blocked storage, copy fallback, prompt and skill files, font export, print layout, reset and interrupted animation. No skipped runs or test retries on the final candidate.

A Chromium screenshot comparison of the initial viewport against revision 83e2593 found zero changed pixels at 390 × 844 and 105 changed pixels out of 1,161,344 at 1376 × 844. This compares the opening practice at rest.

## Performance sample

Three fresh Chromium pages per width used the production server on the same machine with motion enabled. The sample covers startup and the first greeting, including the transition into the result.

| Observation | 1376 × 844 | 390 × 844 |
| --- | --- | --- |
| Largest contentful paint, median and range | 36 ms (36–40) | 32 ms (32–36) |
| Maximum cumulative layout shift | 0.000825 | 0.000034 |
| 95th percentile frame interval across runs | 17.5–17.6 ms | 17.6 ms |
| Longest interval observed | 17.7 ms | 30.2 ms |
| Long tasks of at least 50 ms | 0 | 0 |
| Third-party HTTP requests | 0 | 0 |
| Initial transfer reported by browser | 214,296 bytes | 214,296 bytes |

The shared React runtime increased the portable file size from 207,720 bytes. The website does not load that portable copy during ordinary navigation. Local timings cannot predict deployment latency or every device's frame pacing. Some intervals exceeded a single 60 Hz frame.

## Limits

No physical phones, manual screen-reader sessions, live external agents, payments, human learning trials, hosted Vercel environment or field INP data were tested. The normal clipboard path used a test double and the fallback used a browser selection and copy event. Source keys were checked locally. Availability of external sites was outside the release checks. Browser-local data stays separate across origins.

The workspace contains the uncommitted implementation. Local reports are under qa/artifacts. See README.md for reproduction commands.
