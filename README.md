# Handbook for Agents

A Next.js site and a portable edition of the same interactive handbook. Both use the same React components, exercise logic, SVG drawings and design tokens.

## Run locally

Use Node 22 or 24 with npm. The production build was tested with Node 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The site includes 10 interactive practices with Learn and Apply modes, 47 short references, field notes and browser-local bookmarks. Press / to search.

## Investigate a duplicate charge

Start with [Verification](https://handbookforagents.vercel.app/learn/verify) or open [the overlapping requests](https://handbookforagents.vercel.app/experiments?case=overlap). Predict the charge count, advance one event at a time, then compare the same purchases under another acceptance policy. Use the case selector to test a lost reply, a single request or two legitimate purchases. The standalone edition accepts #experiments/overlap.

```sh
npm run replay -- overlap
npm run replay -- overlap atomic
npm run replay -- --check docs/overlap.json
npm run regrade -- docs/pilot/diagnose-A.json
```

The [experiment write-up](docs/experiment.md) explains the four policies and links to the example trace. The [on-device pilot](docs/pilot/README.md) records six real executions against synthetic tools, including three missed diagnoses. Its signed JSON records use a separate format from deterministic replay downloads. The CLI can regrade them without a model. Only the optional live pilot requires Apple Foundation Models.

## Deploy on Vercel

Import the repository at its root, using the Next.js preset. The project sets the build command to `npm run build`. Leave the output directory at its framework default and allow installation of development dependencies. No API key, environment file, database or provider account is required by the application.

The build generates icons, fonts, offline assets and license notices before Next.js prerenders the pages. Use the package scripts even on a fresh checkout. Only the generated portable index.html is tracked. Other generated assets are recreated on each build.

| URL | Purpose |
| --- | --- |
| / | First practice or resume the last practice |
| /learn/loops | Interactive feedback loop |
| /apply/verify | Copyable verification request |
| /experiments?case=overlap | Booking replay and pilot exercise |
| /guide | All 47 concepts |
| /guide/graphify | Linked reference with the relevant entry expanded |
| /notes | Field notes, rotating practice and reflection skill |
| /saved | This browser’s bookmarks, notes and ratings |
| /handbook.html | Standalone download |

Existing hash links such as /#learn/graph still open the correct practice. Use /learn/handoff for a stable first-lesson link regardless of progress.

## Verify a release

```sh
npx playwright install chromium firefox webkit
npm run verify
```

GitHub Actions installs dependencies with npm ci and runs the same verification on pushes and pull requests. The command checks the tracked portable file, runs the model, pilot and CLI tests, builds both editions and exercises each one. It never calls a live model. After editing shared source, run `npm run offline` before verification.

The site test starts and stops a local production server on a temporary loopback port. It checks static output, deep links, interaction flows, touch emulation and timing. Use `npm start` after building to inspect the production site. Reports are written under qa/artifacts. See VERIFICATION.md for the most recent local run.

## Offline and privacy

Run `npm run offline` to refresh index.html without starting Next.js. Open it directly or select Offline handbook in the website. Offline practice requires no network access. External references open when followed.

Progress, last lesson, theme, bookmarks, ratings and optional private notes use localStorage key handbook.v1. Browser storage is scoped to the origin. A production domain, Vercel preview and local download have separate storage. Restricted browsers use memory until reload. Clearing site data resets progress. Removing a saved item clears its bookmark, vote and note. Ungraded drafts remain in memory. Avoid sensitive information in notes.

The simulations use synthetic data. No live Graphify process, repository scan, desktop agent, payment integration, public comments service or session collector runs in the site. Downloaded skills are instructions for a compatible agent. Review their scope before use.

## Source map

- pages/ contains the statically generated Pages Router entry and document shell.
- src/Handbook.jsx handles navigation, storage, search and dialogs. src/Practice.jsx and src/Library.jsx render exercises and supporting material.
- src/lessons.js, src/causes.js and src/guide.js hold the reviewed examples, alternative hypotheses, references and attribution.
- src/labs.js defines the simulation fixtures. src/diagrams.js contains the illustrations. src/style.css holds both themes and motion rules.
- src/Replay.jsx renders the event trace. src/replay/ contains the case schedules, provider and independent ledger checker. scripts/ holds the CLI and local pilot.
- build.mjs generates shared assets and bundles the portable entry in src/offline.jsx. Third-party notices are embedded in the portable file and available at /third-party.txt.
- DESIGN.md maps the 15 planning sections to working features and documents the editorial process.

## Today I Learned

Open /til or #til offline. Create a draft with `npm run til -- 2026-12-27 short-title`. Edit the new file in content/til and run `npm run offline` before verification. Keep the headings in order, write a single quoted prompt, plain paragraphs and exactly three single-line bullets. Remove private information before publishing. An optional final Markdown table uses Choice, Alternative and Why columns. The inaugural entry also draws on [the decision log](docs/design-decisions.md).

For a diagram, add a self-contained SVG beside the entry with the same filename stem. Explain it in the surrounding text. The build embeds the diagram in that entry. Static pages carry just their own entry or the archive metadata. The standalone edition includes the newest consecutive entries within an 11,500-byte JSON allowance and links to the full online archive.
