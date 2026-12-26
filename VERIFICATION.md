# Release checks · Booking replay

## Candidate

Tested on 26 December 2026 from base fcdd97a. The release adds one static route. Its browser and CLI implementations use the same synthetic provider. The tracked standalone file is 443,159 bytes, 165,235 bytes gzipped. Its SHA-256 is `02a2680400c6d680e4ff37ef55e166b201236e2a970cd046477440c584593d0a`. The build enforces a 460,000-byte limit. A deliberately stale copy in a disposable directory failed the verification command as intended.

The repository homepage is [Handbook for Agents](https://handbookforagents.vercel.app). Before the update, the Vercel commit status for fcdd97a was successful. Its public verification page returned 200 and its portable file matched the baseline SHA-256. The following suite runs against clean local checkouts. A production deployment is a separate check.

## Automated coverage

Both clean runs passed with zero skipped tests or retries. The tested source tree was `d64b74f9e1abbf99ec59bee7746645cd93c9e537` before writing this report. The Mac used Node 24.21.0 and the Playwright Linux container used Node 26.15.1. The two build IDs were `HjOa7k4gOtXO1yYJONuCU` and `Z_s24n-BA7diompfvlhEf`. The offline output matched across platforms. Both npm installs reported zero known vulnerabilities and a warning about the existing esbuild postinstall script. No dependencies changed.

Run `npm ci`, install the three Playwright browsers, then run `npm run verify`. GitHub Actions repeats this on pushes and pull requests with read-only repository permissions. The suite runs deterministic regrading and scripted controls only. Live inference is separate.

| Check | Result per environment |
| --- | --- |
| Model, CLI and pilot | 14 Node tests including all 16 case and policy combinations, hand-built ledger defects, invalid inputs and all six signed observations |
| Production Next.js | 72 prerendered handbook routes, three expected 404s, legacy links, refresh and resume |
| Practice inventory | 10 practices, 47 references, 65 simulator configurations |
| Each edition | All 10 practices and 16 additional replay runs in Chromium, Firefox and WebKit |
| Touch per edition | 65 practice configurations and the split and atomic replays at 390 × 844 in Chromium and WebKit |
| Accessibility and layout per edition | 17 existing and three new automated axe scans in Chromium, no violations. Practice overflow checks across 11 widths and replay checks across 13 widths from 320 through 1920 CSS pixels |
| Downloads per edition | 51 existing downloads and 30 replay exports across the three browsers. JSON and Markdown checked against the common model |

The replay suite covers predicting, stepping forward and backward, resetting, comparing the same schedule, testing a second purchase and looking up the original receipt. It checks keyboard controls, reduced motion, touch stability, light and dark modes, private note exclusion, bookmarks, query and hash navigation, invalid case fallback and returning to Apply.

The first macOS WebKit desktop pass failed while the screen was locked. A blank page reproduced displaced mouse events. A Firefox probe also navigated away during history restoration. The browser test now waits for the restored Apply content. No failed requests are filtered out. The final clean runs used normal desktop pointer input on both platforms.

The first hosted CI run used ubuntu-latest, which selected Ubuntu 26.04. WebKit resolved the first lesson link but timed out waiting for a stable pointer target. The workflow now uses the Playwright 1.66.1 Ubuntu 24.04 image verified locally. The container also needed a Firefox home directory owned by its runtime user. The suite starts WebKit separately and waits for fonts and two animation frames before interaction. Browser targets, assertions and per-click timeouts are unchanged.

## Performance

A direct local Chromium run of the new route at 1376 × 844 and 390 × 844 covered the split/atomic comparison, two separate purchases and the lost reply. Largest contentful paint was 44 and 32 ms respectively. Cumulative layout shift was below 0.0002 in both. The step button held its vertical position and no long tasks of at least 50 ms were observed. The experiment JavaScript loads separately from the opening practice.

Three cold loads per width on macOS gave median opening-practice LCP of 40 ms at 1376 pixels and 32 ms at 390 pixels. The browser reported 218,695 transferred bytes compared with 214,296 at the baseline. No third-party requests or long tasks were recorded. The longest frame gap was 35.1 ms. The Linux opening-practice sample had a maximum layout shift of 0.00499. Local measurements cannot guarantee frame pacing in the field.

## Limits

These are local lab measurements and emulated touch tests. Physical phones, manual screen readers, field INP, the time for an unfamiliar reviewer to reproduce the case and real payment providers remain untested. The [agent pilot](docs/pilot/README.md) used one on-device model and synthetic data. All three diagnosis trials missed the required evidence. The test suite checks that these failures remain visible. Six trials cannot establish comparative effectiveness or financial return.
