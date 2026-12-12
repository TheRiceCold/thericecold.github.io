const SCREEN_FRAME = '<rect class="panel" x="6" y="6" width="148" height="88" rx="8"/><path d="M6 22h148"/><circle cx="16" cy="14" r="2"/><circle cx="24" cy="14" r="2"/><circle cx="32" cy="14" r="2"/>'
const SCREEN_LAYOUTS = {
  window: '<path d="M44 22v72M14 34h22M14 44h18M14 54h22"/><rect x="52" y="30" width="94" height="22" rx="4"/><path d="M52 62h70M52 72h54M52 82h62"/>',
  graph: '<circle cx="50" cy="62" r="6"/><circle cx="84" cy="42" r="6"/><circle id="solid" cx="112" cy="66" r="8"/><circle cx="78" cy="80" r="5"/><path d="M55 59l24-14M89 45l16 14M83 78l21-9M54 66l20 12"/>',
  terminal: '<path d="M14 34h30M14 44h54M14 54h38M14 64h62M14 78l5 3-5 3M24 84h20"/><rect id="solid" x="50" y="78" width="6" height="10"/>',
  list: '<circle cx="18" cy="36" r="3"/><circle cx="18" cy="52" r="3"/><circle id="solid" cx="18" cy="68" r="3"/><path d="M26 36h36M26 52h30M26 68h34M74 22v72M84 36h50M84 50h58M84 60h40M84 70h54"/>',
  chart: '<path d="M14 90h132"/><rect x="20" y="62" width="14" height="28"/><rect x="42" y="46" width="14" height="44"/><rect x="64" y="54" width="14" height="36"/><rect id="solid" x="86" y="36" width="14" height="54"/><rect x="108" y="50" width="14" height="40"/>',
  editor: '<path d="M14 34h6M26 34h42M14 44h6M30 44h50M14 54h6M30 54h30M14 64h6M26 64h56M14 74h6M26 74h24"/><rect id="solid" x="56" y="70" width="6" height="8"/>',
}

function renderProject({ image, layout }, title, crop = false) {
  if (image) return `<img src="${image}" alt="${title}">`
  const fit = crop ? 'slice' : 'meet'
  return `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid ${fit}" role="img">${SCREEN_FRAME}${SCREEN_LAYOUTS[layout] || ''}</svg>`
}

function openProject(project) {
  const algorithms = project.algorithms.map(a => `
    <div class="trait">
      <dt>${a.name}</dt>
      <dd id="muted">${a.complexity}</dd>
      <dd id="note">${a.note}</dd>
    </div>`).join('')

  // One bar per part of the memory use, scaled to the largest part.
  const parts = project.memory.rows
  const total = parts.reduce((sum, part) => sum + part.bytes, 0)
  const largest = Math.max(...parts.map(p => p.bytes))
  const memoryRows = parts.map(p => `
    <div class="stack-row">
      <div id="title">
        <span>${p.label}</span>
        <span id="muted">${formatBytes(p.bytes)}</span>
      </div>
      <div class="bar">
        <i style="width:${Math.max(2, (p.bytes / largest) * 100).toFixed(1)}%"></i>
      </div>
      <small>${p.note}</small>
    </div>`).join('');

  openViewer({
    views: project.screens,
    pictureOf: (view, crop) => renderProject(view, project.name, crop),
    landscape: true,
    panelHtml: `
      <p>${project.type}</p>
      <h2>${project.name}</h2>
      <p id="muted">${project.year} ${project.status}</p>
      <p id="tags">${project.stack.map(t => `<span>${t}</span>`).join('')}</p>
      <p>${project.description}</p>
      <a href="${project.url}" target="_blank" rel="noopener">View source</a>
      <h3>Features</h3>
      <ul>${project.features.map(f => `<li>${f}</li>`).join('')}</ul>
      <h3>Algorithms</h3>
      <dl class="traits">${algorithms}</dl>
      <h3>Memory usage</h3>
      <p id="muted">About ${formatBytes(total)} at ${project.memory.at}</p>
      <div class="stack">${memoryRows}</div>`,
  })
}

(() => {
  const grid = $('#grid')
  const items = translations.en.projects

  function showFilter(filter) {
    const shown = filter === 'all' ? items : items.filter(i => i.type === filter)
    grid.innerHTML = shown.map(p => `
      <button data-project="${items.indexOf(p)}">
        <span id="thumb">${renderProject(p.screens[0], p.name)}</span>
        <span>
          <b>${p.name}</b>
          <small>${p.year} ${p.type}</small>
          <small>${p.summary}</small>
        </span>
      </button>`).join('')
    $('#tabs + p').textContent = `Showing ${shown.length} of ${items.length}`
  }

  $('#tabs').onclick = e => {
    const tab = e.target.closest('[data-filter]')
    if (tab) showFilter(tab.dataset.filter)
  }

  grid.onclick = e => {
    const card = e.target.closest('[data-project]')
    if (card) openProject(items[card.dataset.project])
  }

  showFilter('all')
})()
