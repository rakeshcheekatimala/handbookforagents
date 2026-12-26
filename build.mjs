import { readFileSync as read, writeFileSync } from 'node:fs'
const file = (name) => read(name, 'utf8')
const pkg = (name) => 'node_modules/' + name + '/'
const modules = ['lessons', 'guide', 'diagrams', 'labs', 'app']
const js = modules.map((name) => file('src/' + name + '.js')).join('\n')
const iconNames = file('src/icons.txt').trim().split(/\s+/)
const icons = Object.fromEntries(
  iconNames.map((name) => [
    name,
    file(pkg('lucide-static') + 'icons/' + name + '.svg')
      .split('>\n')
      .slice(2)
      .join('>\n')
      .split('</svg>')[0]
      .trim(),
  ]),
)
const licenses = [
  '@fontsource-variable/geist',
  '@fontsource/ibm-plex-mono',
  '@primer/primitives',
  'lucide-static',
]
  .map((n) => n + '\n' + file(pkg(n) + 'LICENSE'))
  .join('\n')
const font = (path) => read('node_modules/' + path + '.woff2').toString('base64')
const tokens = ['motion/motion', 'size/size']
  .map((path) => file(pkg('@primer/primitives') + 'dist/css/base/' + path + '.css'))
  .join('\n')
const css = file('src/style.css')
const before = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Practice engineering with coding agents. Explore handoffs, feedback loops, verification and knowledge graphs through interactive experiments.">
<title>Handbook for Agents</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='3' y='2' width='26' height='28' rx='5' fill='%23ed581e'/%3E%3Cpath d='M10 2v28M15 10h9m-9 5h6' stroke='white' stroke-width='2'/%3E%3C/svg%3E">
<style id="theme">`
const style = `
@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font('@fontsource-variable/geist/files/geist-latin-wght-normal')}) format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:Plex;src:url(data:font/woff2;base64,${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal')}) format('woff2');font-weight:100 900;font-display:swap}
${tokens}
${css}
/* Third-party notices
${licenses.replaceAll('*/', '* /')}
*/
`
const middle = `</style></head>
<body>
<a href="#content" id="skip">Skip to lesson</a>
<header></header>
<div class="layout"><aside id="path" aria-label="Learning path"></aside><main tabindex="-1" id="content"><noscript>Enable JavaScript to run the offline lessons.</noscript></main></div>
<dialog aria-labelledby="dialogTitle"></dialog>
<div id="toast" role="status"></div>
<script id="program">`
const after = '</script>\n</body></html>'
const script = `
'use strict'
const shell=${JSON.stringify([before, middle, after]).replaceAll('<', '\\u003c')}
const icons=${JSON.stringify(icons)}
${js}
`
const html = [before, style, middle, script, after].join('').replaceAll('\r\n', '\n')
if (process.argv.includes('--check')) {
  if (file('index.html') !== html) throw Error('Run npm run build to refresh index.html')
} else writeFileSync('index.html', html)
