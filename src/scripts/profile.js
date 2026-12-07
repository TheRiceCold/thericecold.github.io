const ABOUT = {
  name: 'ricecold',
  tagline: [
    'Software developer',
    'Your City, UTC+0',
    'Open to freelance work and collaboration'
  ],
  enjoys: [
    'small tools',
    'typography',
    'long walks',
    'note-taking',
    'strong coffee',
    'open source'
  ],
  avoids: [
    'bloated software',
    'dark patterns',
    'endless meetings',
    'unclear requirements',
    'slow builds'
  ],
  goodFit: 'Performance audits, small web tools and prototypes, open source work and technical writing. I work best with a clear goal and room to start small.',
  notFit: 'Unpaid spec work, projects without a clear owner, shifting scope on tight deadlines, or anything built around heavy tracking and ad tech.',
  // primary: true shows a skill in bold, false in a lighter style.
  skills: [
    { name: 'JavaScript', primary: true },
    { name: 'TypeScript', primary: true },
    { name: 'HTML and CSS', primary: true },
    { name: 'Rust', primary: false },
    { name: 'Go', primary: false },
    { name: 'WebAssembly', primary: false },
    { name: 'Technical writing', primary: true },
    { name: 'Performance tuning', primary: true },
  ],
  links: [
    {
      label: 'GitHub',
      url: 'https://github.com/thericecold',
      icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14'
    },
    { label: 'Email',
      url: 'mailto:thericecold@proton.me',
      icon: 'M3 6h18v12H3zM3 7l9 7 9-7' },
    {
      label: 'RSS',
      url: '#blog',
      icon: 'M5 19h.01M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16'
    },
    {
      label: 'Résumé',
      url: 'https://example.com/resume.pdf',
      icon: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6'
    },
  ],
  notes: 'I reply within two business days. When you write, please include the context, the goal and any deadline.',
  quote: '“Small tools, sharp edges.”',
  bigFive: {
    code: 'RCOEI',
    sloan: '[R]/C/oei',
    summary: 'Reserved and calm, with mild leanings toward organization, directness and curiosity. The scores approximate the SLOAN code and are not a test result.',
    traits: [
      {
	trait: 'Conscientiousness', score: 58,
	note: 'Mildly organized: structured when it matters, flexible otherwise.' },
      {
	trait: 'Extraversion', score: 12,
	note: 'Strongly reserved: prefers small groups and time alone.'
      },
      {
	trait: 'Agreeableness', score: 42,
	note: 'Mildly egocentric: direct and independent-minded.'
      },
      {
	trait: 'Neuroticism', score: 25,
	note: 'Calm: steady under pressure.'
      },
      {
	trait: 'Openness', score: 62,
	note: 'Mildly inquisitive: curious about ideas, with a practical streak.'
      },
    ],
  },
  cognitiveFunctions: {
    type: 'INTP',
    summary: 'Builds precise internal models (Ti), explores possibilities to test them (Ne), leans on remembered detail and routine (Si), and is least at ease reading group mood under pressure (Fe).',
    stack: [
      {
	code: 'Ti',
	name: 'Introverted Thinking',
	role: 'Dominant',
	strength: 100,
	note: 'Builds exact, consistent frameworks.'
      },
      {
	code: 'Ne',
	name: 'Extraverted Intuition',
	role: 'Auxiliary',
	strength: 80,
	note: 'Explores patterns and possibilities.'
      },
      {
	code: 'Si',
	name: 'Introverted Sensing',
	role: 'Tertiary',
	strength: 55,
	note: 'Recalls detail and favors familiar routines.'
      },
      {
	code: 'Fe',
	name: 'Extraverted Feeling',
	role: 'Inferior',
	strength: 35,
	note: 'Reads group mood most strained under stress.'
      },
    ],
  },
  enneagram: {
    core: 5,
    wing: 4,
    instinct: 'sp',
    tritype: [5, 3, 1],
    facts: [
      {
	label: 'Type 5',
	text: 'The Investigator: capable, curious and private seeks understanding and conserves energy.'
      },
      {
	label: 'Wing 4',
	text: 'Adds introspection, individuality and creative depth.'
      },
      {
	label: 'Instinct sp',
	text: 'Self-preservation: careful with resources, comfort, boundaries and routine.'
      },
      {
	label: 'Tritype 531',
	text: 'Leads with 5 in the head center, supported by 3 (heart) and 1 (gut).'
      },
    ],
  },
  socionics: {
    type: 'ILI',
    fullName: 'Intuitive-Logical Introvert',
    names: 'Critic or Mentat',
    summary: 'Sees how situations are likely to develop (Ni) and tests those ideas against facts and efficiency (Te). Prefers working things out independently and values precision over small talk.',
    base: {
      code: 'Ni',
      name: 'Introverted Intuition',
      note: 'Sees how situations develop over time.'
    },
    creative: {
      code: 'Te',
      name: 'Extraverted Logic',
      note: 'Uses facts and efficiency to act on what it sees.'
    },
    facts: [
      { label: 'Quadra', text: 'Beta' },
      { label: 'Club', text: 'Researcher' },
      { label: 'Dual', text: 'SEE' },
    ],
  },
}

$('#infoBtn').onclick = openProfile

function openProfile() {
  const tabs = [
    {
      id: 'big-five',
      label: 'Big Five',
      render: renderBigFive
    },
    {
      id: 'functions',
      label: 'Functions',
      render: renderCognitiveFunctions
    },
    {
      id: 'enneagram',
      label: 'Enneagram',
      render: renderEnneagram
    },
    {
      id: 'socionics',
      label: 'Socionics',
      render: renderSocionics
    },
  ]

  const dialog = document.createElement('dialog')
  dialog.innerHTML = `
    <div>
      <h2>Typology</h2>
      <div id="tabs" role="tablist">
        ${tabs.map(t => `<button class="profile-tab" role="tab" data-tab="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div class="profile-panel" role="tabpanel"/>
      <p class="muted profile-note">Self-reported types. Chart scores are rough approximations, not test results, and typology systems describe tendencies, not diagnoses.</p>
    </div>`

  const panel = dialog.querySelector('.profile-panel')
  const tabButtons = [...dialog.querySelectorAll('.profile-tab')]

  function showTab(id) {
    panel.innerHTML = tabs.find(t => t.id === id).render()
  }

  dialog.querySelector('#tabs').addEventListener('click', e => {
    const button = e.target.closest('[data-tab]')
    if (button) showTab(button.dataset.tab)
  })
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => dialog.remove())
  
  showTab(tabs[0].id)
  document.body.append(dialog)
  dialog.showModal()
}

function renderBigFive() {
  const { code, sloan, summary, traits } = ABOUT.bigFive
  const rows = traits.map(i => `
    <div class="trait">
      <dt>${i.trait}</dt>
      <dd><b>${i.score}</b></dd>
      <dd class="trait-note muted">${i.note}</dd>
    </div>`).join('')

  return `
    <p class="type-name">${code}</p>
    <p class="muted">SLOAN code ${sloan}</p>
    ${renderRadar(traits)}
    <p>${summary}</p>
    <dl class="traits">${rows}</dl>`
}

function renderRadar(traits) {
  const CENTER_X = 172
  const CENTER_Y = 135
  const RADIUS = 100

  const pointOn = (index, fraction) => {
    const angle = -Math.PI / 2 + (index / traits.length) * TAU
    return [
      CENTER_X + Math.cos(angle) * RADIUS * fraction,
      CENTER_Y + Math.sin(angle) * RADIUS * fraction,
    ]
  }
  const format = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`

  const rings = [1 / 3, 2 / 3, 1]
    .map((fraction) => `<circle class="radar-ring" cx="${CENTER_X}" cy="${CENTER_Y}" r="${RADIUS * fraction}"/>`).join('')

  const axes = traits.map((item, index) => {
    const [x, y] = pointOn(index, 1)
    return `<line class="radar-axis" x1="${CENTER_X}" y1="${CENTER_Y}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`
  }).join('')

  const shape = traits.map((item, index) => format(pointOn(index, item.score / 100))).join(' ')

  const dots = traits.map((item, index) => {
    const [x, y] = pointOn(index, item.score / 100)
    return `<circle class="radar-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`
  }).join('')

  const labels = traits.map((item, index) => {
    const [x, y] = pointOn(index, 1.12)
    const side = x - CENTER_X
    const anchor = Math.abs(side) < 8 ? 'middle' : side > 0 ? 'start' : 'end'
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dy="0.35em">${item.trait}</text>`
  }).join('')

  return `
    <svg class="radar" viewBox="0 0 360 245" role="img">
      ${rings}${axes}
      <polygon class="radar-shape" points="${shape}"/>
      ${dots}${labels}
    </svg>`
}

function renderCognitiveFunctions() {
  const { type, summary, stack } = ABOUT.cognitiveFunctions
  const rows = stack.map(i => `
    <div class="stack-row">
      <div class="stack-title">
        <span><b>${i.code}</b> ${i.name}</span>
        <span class="muted">${i.role}</span>
      </div>
      <div class="bar"><i style="width:${i.strength}%"></i></div>
      <small>${i.note}</small>
    </div>`).join('')

  return `
    <p class="type-name">${type}</p>
    <p class="muted">Cognitive functions, strongest first</p>
    <div class="stack">${rows}</div>
    <p>${summary}</p>`
}

function renderEnneagram() {
  const { core, wing, instinct, tritype, facts } = ABOUT.enneagram
  const CENTER_X = 150
  const CENTER_Y = 135
  const RADIUS = 105

  const pointOf = (type) => {
    const angle = ((type * 40 - 90) * Math.PI) / 180
    return [
      CENTER_X + Math.cos(angle) * RADIUS, CENTER_Y + Math.sin(angle) * RADIUS
    ]
  }

  const connections = [
    [9, 3], [3, 6], [6, 9],
    [1, 4], [4, 2], [2, 8],
    [8, 5], [5, 7], [7, 1]
  ]

  const lines = connections.map(([from, to]) => {
    const [x1, y1] = pointOf(from)
    const [x2, y2] = pointOf(to)
    return `<line class="enn-line" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`
  }).join('')

  const nodes = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((type) => {
    const [x, y] = pointOf(type)
    let kind = ''
    if (type === core) kind = 'enn-core'
    else if (type === wing) kind = 'enn-wing'
    else if (tritype.includes(type)) kind = 'enn-tritype'
    return `<g class="enn-node ${kind}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy="0.35em">${type}</text></g>`
  }).join('')

  const rows = facts.map(f => `
    <div class="trait">
      <dt>${f.label}</dt>
      <dd class="trait-note muted">${f.text}</dd>
    </div>`).join('')

  const label = `${core}w${wing} ${instinct} ${tritype.join('')}`
  return `
    <p class="type-name">${label}</p>
    <p class="muted">Type, wing, instinct and tritype</p>
    <svg class="enneagram" viewBox="0 0 300 270" role="img">
      <circle class="enn-circle" cx="${CENTER_X}" cy="${CENTER_Y}" r="${RADIUS}"/>
      ${lines}${nodes}
    </svg>
    <p class="caption muted">Filled: core type. Shaded: wing. Outlined: the rest of the tritype.</p>
    <dl class="traits">${rows}</dl>`
}

function renderSocionics() {
  const {
    type, fullName, names,
    summary, base, creative, facts
  } = ABOUT.socionics

  const functionRows = [
    [base, 'Base'], [creative, 'Creative']
  ].map(([i, role]) => `
    <div class="trait">
      <dt><b>${i.code}</b> ${i.name}</dt>
      <dd class="muted">${role}</dd>
      <dd class="trait-note muted">${i.note}</dd>
    </div>`).join('')

  const factRows = facts.map(f => `
    <div class="trait">
      <dt>${f.label}</dt>
      <dd><b>${f.text}</b></dd>
    </div>`).join('')

  return `
    <p class="type-name">${type}</p>
    <small>${fullName}, also called ${names}</small>
    <svg class="pair" viewBox="0 0 300 130" role="img">
      <text id="label" x="90" y="14">Base</text>
      <text id="label" x="210" y="14">Creative</text>
      <circle id="base" cx="90" cy="70" r="40"/>
      <circle id="creative" cx="210" cy="70" r="40"/>
      <path d="M138 70h24m-7-6 7 6-7 6"/>
      <text class="pair-code pair-code-base" x="90" y="70" dy="0.35em">
        ${base.code}
      </text>
      <text class="pair-code" x="210" y="70" dy="0.35em">${creative.code}</text>
    </svg>
    <dl class="traits">${functionRows}${factRows}</dl>
    <p>${summary}</p>`
}
