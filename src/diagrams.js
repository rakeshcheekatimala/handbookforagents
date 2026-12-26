// Geometric drawings share a 720-unit drafting surface. Only transforms and
// opacity change during playback, including the paths which look like cables.
function machine(x, side, variant, name, role, offline) {
  const orange = variant === 'amber'
  const [body, light, shade, edge] = orange
    ? ['#ff8142', '#ffb77d', '#d95320', '#ec6527']
    : ['#a6bfcb', '#dce9ef', '#6d899f', '#84a1b3']
  const dark = '#292c2b'
  return `<g transform="translate(${x} 0)">
    <g transform="translate(0 1) scale(${side} 1)" stroke="${dark}" stroke-width="2.3" stroke-linejoin="round">
      <path d="M-86 153l124 -5 62 12 -28 14 -106 3Z" fill="#362a19" opacity=".09" stroke="none"/>
      <path d="M-69 146v11l20 6 7-4V149 M34 153v11l19-1 5-7v-6" fill="#454545"/>
      <path d="M-73 65Q-73 58 -66 55 L-44 43 Q-40 41 -32 41 L56 46 Q64 46 67 57 L72 145 L63 157 L-42 160 L-70 150 Q-74 149 -74 142Z" fill="${shade}"/>
      <path d="M-73 60L-45 44Q-41 41 -35 41L56 46Q61 47 63 50L48 61 L-42 66Z" fill="${light}"/>
      <path d="M-48 73Q-48 62 -38 61L53 50Q65 48 66 60L72 142Q73 154 63 156L-36 161Q-46 161 -46 150Z" fill="${body}"/>
      <path d="M-44 141L-46 74Q-46 64 -38 63L52 52Q61 50 63 55" stroke="${light}" fill="none"/>
      <path d="M-46 142L71 136L72 146Q73 154 62 156L-37 161Q-46 160 -46 152Z" fill="${edge}"/>
      <path d="M-73 134L-46 142M-63 64V136M-68 103v17m5-15v17m5-15v17m5-15v17" stroke-width="1.6"/>
      <g transform="translate(2 0) skewY(-5)">
        <rect x="-37" y="70" width="94" height="58" rx="12" fill="${shade}"/>
        <rect x="-33" y="74" width="86" height="50" rx="10" fill="#253434"/>
        <path d="M-29 89v-5q0-6 6-6h20" stroke="#4d5d5d" stroke-width="3" fill="none" stroke-linecap="round"/>
        <g fill="${offline ? '#89918d' : '#e0f6ce'}" stroke="none">
        ${offline ? '<path d="M-10 96h10v3h-10zm30 0h10v3H20zM5 110h12v2H5z"/>' : '<rect x="-8" y="89" width="6" height="13" rx="2"/><rect x="25" y="89" width="6" height="13" rx="2"/><path d="M2 105h4v4h11v-4h4v5h-3v3H5v-3H2z"/>'}
        </g>
        <path d="M-30 108h80M-30 99h80M-30 90h80" stroke="white" opacity=".07" stroke-width="1"/>
      </g>
      <path d="M-33 151l32-2" stroke-width="3.7" stroke-linecap="round"/>
      <path d="M35 146l6-.3m4-.2 6-.3" stroke-width="2"/>
      <circle cx="60" cy="145" r="3.8" fill="${offline ? '#939391' : '#d5f789'}" stroke-width="1.7"/>
      <rect x="69" y="110" width="8" height="13" rx="2" fill="#918979"/><path d="M77 112h8v9h-8z" fill="#535653"/>
      <path d="M-56 55l54-5m-47 8 54-5" stroke-width="1.25" opacity=".55"/>
    </g>
    <text x="0" y="203" class="agentname">${name}</text>
    <text x="0" y="223" class="role">${role}</text>
  </g>`
}
function greeting(s) {
  const down = s.route === 'Offline',
    echo = s.route === 'Echo',
    sent = s.ran && !down && !echo
  return `<svg class="greeting" viewBox="0 0 720 252" aria-hidden="true">
 <path d="M223 117H497" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 6"/>
 <path d="M483 111l9 6-9 6" stroke="var(--muted)" fill="none" stroke-width="2.4"/>
 ${machine(137, 1, 'amber', 'Astra', 'Sender', false)}
 ${machine(583, -1, 'slate', 'Neon', down ? 'Unavailable' : 'Receiver', down)}
 <g class="envelope ${down || echo ? 'stopped' : sent ? 'sent' : ''}">
 <g transform="translate(360 117)" stroke="#372e25" stroke-width="2" stroke-linejoin="round">
 <rect x="-24" y="-13" width="50" height="35" fill="#372e25" rx="5" opacity=".16" stroke="none"/>
 <rect x="-25" y="-17" width="50" height="34" rx="4" fill="#fff9e9"/>
 <path d="M-24 15l18-16M24 15L6-1M-25-14L-3 3Q0 5 3 3L25-14" fill="#ffeacb"/>
 </g></g>
 <text x="360" y="${sent ? 122 : 79}" class="message">${s.ran ? (down ? 'Offline' : echo ? 'Echo' : 'Delivered') : 'Hello!'}</text>
 </svg>`
}
function schematic(nodes, edges, description) {
  return `<svg class="diagram" viewBox="0 0 640 230" role="img" aria-label="${description}">
 <defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="var(--muted)"/></marker></defs>
 ${edges
   .map(([i, j, dashed]) => {
     const [x, y] = nodes[i],
       [a, b] = nodes[j],
       dir = Math.sign(a - x)
     const X = x + dir * 75,
       Y = a - dir * 79
     const line = dir
       ? `M${X} ${y} C${(X + Y) / 2} ${y} ${(X + Y) / 2} ${b} ${Y} ${b}`
       : `M${x} ${y + 26}V${b - 30}`
     return `<path d="${line}" stroke="var(--muted)" stroke-width="2" fill="none" marker-end="url(#tip)" ${dashed ? 'stroke-dasharray="5 5"' : ''}/>`
   })
   .join('')}
 ${nodes.map(([x, y, label, tone]) => `<g transform="translate(${x} ${y})"><rect x="-73" y="-22" width="146" height="51" rx="10" fill="var(--edge)"/><rect x="-73" y="-26" width="146" height="51" rx="10" fill="var(--${tone || 'paper'})" stroke="var(--${tone ? 'accent' : 'edge'})" stroke-width="1.8"/><text class="node" y="6">${label}</text></g>`).join('')}
 </svg>`
}
function chain(a, b, c, active = 1) {
  return schematic(
    [a, b, c].map((label, i) => [98 + i * 222, 115, label, i === active ? 'tint' : '']),
    [
      [0, 1],
      [1, 2],
    ],
    a + ' → ' + b + ' → ' + c,
  )
}
function split(a, items, c, active = -1) {
  const ys = items.length === 2 ? [66, 165] : [38, 115, 192]
  const nodes = [
    [90, 115, a],
    ...items.map((label, i) => [320, ys[i], label, active === i ? 'tint' : '']),
    [550, 115, c],
  ]
  return schematic(
    nodes,
    items.flatMap((_, i) => [
      [0, i + 1],
      [i + 1, nodes.length - 1],
    ]),
    a + ' → ' + items.join(', ') + ' → ' + c,
  )
}

function loopDiagram(s, result) {
  const end = s.ran ? (result.startsWith('Passed') ? 'Passed' : 'Stop') : 'Evaluate'
  const chart = chain('Observe', 'Run test', end, s.ran ? 2 : 0)
  return chart.replace(
    '</svg>',
    `
 <path d="M542 143 v30 q0 21 -20 21 H118 q-20 0 -20 -21 V147" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 5" marker-end="url(#tip)" fill="none"/>
 <rect x="192" y="178" width="256" height="32" rx="8" fill="var(--board)"/>
 <text class="node" x="320" y="200">Retry · limit ${s.limit}</text>
 <text class="node" x="320" y="52">${s.failure} · early stop ${s.guard.toLowerCase()}</text></svg>`,
  )
}

function paymentDiagram(s) {
  const repeat = s.event !== 'Normal'
  const same = s.policy === 'Booking'
  const receipt = s.ran ? 'Charge 01' : 'Ledger'
  const nodes = repeat
    ? [
        [88, 115, 'Booking F8'],
        [320, 56, 'Request 1'],
        [320, 174, 'Request 2'],
        [550, same ? 115 : 56, receipt, s.ran ? 'tint' : ''],
      ]
    : [
        [88, 115, 'Booking F8'],
        [320, 115, 'Request 1'],
        [550, 115, receipt, s.ran ? 'tint' : ''],
      ]
  if (repeat && !same) nodes.push([550, 174, s.ran ? 'Charge 02' : 'Ledger', s.ran ? 'tint' : ''])
  return schematic(
    nodes,
    repeat
      ? [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, same ? 3 : 4],
        ]
      : [
          [0, 1],
          [1, 2],
        ],
    s.event + ' with a key per ' + s.policy,
  )
}
function roleDiagram(s) {
  const labels =
    s.case === 'Self'
      ? ['Mia · guest', 'Mia · booker', 'Mia · payer']
      : ['Ali · guest', 'Mia · booker', 'Orion · payer']
  const n = ['Passenger', 'Booker', 'Original card'].indexOf(s.target)
  const nodes = [
    [88, 115, 'Booking'],
    ...labels.map((label, i) => [312, 38 + i * 77, label, i === n ? 'tint' : '']),
    [550, 115, n === 2 ? 'Card 1842' : 'Account'],
  ]
  return schematic(
    nodes,
    [
      [0, 1],
      [0, 2],
      [0, 3],
      [1 + n, 4],
    ],
    'Booking roles · ' + labels.join(', ') + '. Selected destination via ' + s.target,
  )
}
export { greeting, loopDiagram, paymentDiagram, roleDiagram, chain, split, schematic }
