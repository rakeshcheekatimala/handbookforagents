# Handbook for Agents

Open **index.html** in a browser, or publish it as one static file. No setup is needed to read or practice. A host must allow the inline script, stylesheet and data fonts. Press / to search. Use Learn for experiments, Apply for a reusable prompt and Reference for short explanations.

## Local state

Progress, last lesson, theme, bookmarks, feedback and optional private notes use one localStorage key, handbook.v1, scoped to the current origin. They never sync. Restricted previews may keep them in memory only. Browser behavior on file URLs varies. Open the same file in a regular browser for the best offline experience. Removing a saved item clears its bookmark, vote and note. Clearing site data resets all browser state. Draft prompts are never stored or bundled in downloads. Avoid secrets in notes.

## Development

Use Node 22 or newer and npm. Dependencies are development-only.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run build
npm test
node qa/touch.mjs
node qa/measure.mjs
```

Edit the sources under src and regenerate index.html. Commit the generated file alongside the sources and lockfile. The test command fails on generated-file drift. Reports go to qa/artifacts. Performance samples use fresh local Chromium pages. Device emulation and lab measurements cannot establish field responsiveness. The optional argument to qa/measure.mjs is a path to the earlier prototype for comparison.

- src/lessons.js holds exercise copy, prompts, transfer cases and references.
- src/labs.js defines controls, outcomes and challenge conditions. src/diagrams.js contains the drawings.
- src/guide.js holds the reference index and field notes. See DESIGN.md for editorial conventions.
- src/app.js handles rendering, routing and browser-local data. src/style.css controls the layout, motion and themes.
- build.mjs bundles local Geist and IBM Plex Mono fonts, selected Lucide icons and Primer sizing and motion variables. Their license notices are embedded in index.html.

## Verification boundaries

All practice runs use synthetic inputs. No Graphify process, repository scan, desktop agent, payment integration or session collector runs inside the site. Downloaded skills are plain instructions. Inspect them and confirm permissions in your own compatible environment before use. The offline file contains no shared votes or comments service.
