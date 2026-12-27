// Both renderers use the same React components and curriculum. Generate the
// portable version without serializing the DOM, which could contain notes.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { build } from 'esbuild'
const read = (p) => readFileSync(p, 'utf8').replaceAll('\r\n', '\n')
const pkg = (p) => read('node_modules/' + p)
const font = (p) => readFileSync('node_modules/' + p + '.woff2').toString('base64')
const notices = [
  '@fontsource-variable/geist',
  '@fontsource/ibm-plex-mono',
  '@primer/primitives',
  'lucide-static',
  'react',
  'react-dom',
  'scheduler',
]
  .map((name) => name + '\n' + pkg(name + '/LICENSE'))
  .join('\n')
const icons = Object.fromEntries(
  read('src/icons.txt')
    .trim()
    .split(/\s+/)
    .map((name) => [
      name,
      pkg('lucide-static/icons/' + name + '.svg')
        .split(/<svg[^>]*>/)[1]
        .split('</svg>')[0]
        .trim(),
    ]),
)
const tokens = ['motion/motion', 'size/size']
  .map((name) => pkg('@primer/primitives/dist/css/base/' + name + '.css'))
  .join('\n')
const fonts = `@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font('@fontsource-variable/geist/files/geist-latin-wght-normal')}) format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:Plex;src:url(data:font/woff2;base64,${font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal')}) format('woff2');font-weight:100 900;font-display:swap}
`
const licenses = '/* Third-party notices\n' + notices.replaceAll('*/', '* /') + '\n*/'
mkdirSync('src/generated', { recursive: true })
await import('./scripts/journal.mjs')
writeFileSync('src/generated/icons.json', JSON.stringify(icons))
writeFileSync('src/generated/base.css', fonts + tokens)
writeFileSync('public/handbook-fonts.css', fonts + licenses)
writeFileSync('public/third-party.txt', notices)
const shell = [
  '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Handbook for Agents</title><style id="theme">',
  '</style></head><body><div id="root"></div><script id="program">',
  '</script></body></html>',
]
const result = await build({
  entryPoints: ['src/offline.jsx'],
  bundle: true,
  write: false,
  minify: true,
  jsx: 'automatic',
  format: 'iife',
  target: 'es2022',
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
})
const html = [
  shell[0],
  fonts,
  tokens,
  read('src/style.css'),
  licenses,
  shell[1],
  'window.handbookShell=',
  JSON.stringify(shell).replaceAll('<', '\\u003c'),
  ';',
  result.outputFiles[0].text,
  shell[2],
].join('')
if (Buffer.byteLength(html) > 460000) throw Error('Offline edition exceeds the 460,000 byte budget')
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) throw Error('Run npm run offline to refresh index.html')
} else writeFileSync('index.html', html)
writeFileSync('public/handbook.html', html)
