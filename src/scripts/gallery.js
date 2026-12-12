const ART_PATTERNS = {
  circles: '<circle cx="50" cy="62" r="36"/><circle cx="50" cy="62" r="24"/><circle id="solid" cx="50" cy="62" r="10"/>',
  grid: '<path d="M20 20h60M20 45h60M20 70h60M20 95h60M20 20v75M40 20v75M60 20v75M80 20v75"/><rect id="solid" x="40" y="45" width="20" height="25"/>',
  waves: '<path d="M0 40q12.5-12 25 0t25 0t25 0t25 0M0 62q12.5-12 25 0t25 0t25 0t25 0M0 84q12.5-12 25 0t25 0t25 0t25 0"/><circle id="solid" cx="72" cy="22" r="8"/>',
  lines: '<path d="M15 100L60 15M30 108L82 18M50 112L92 40M10 78L40 25"/><circle id="solid" cx="72" cy="86" r="9"/>',
  sun: '<path d="M18 80a32 32 0 0 1 64 0z"/><path d="M50 30v-10M22 42l-8-6M78 42l8-6M10 80h80M20 95h60"/><circle id="solid" cx="50" cy="80" r="12"/>',
}

function renderPicture({ image, pattern }, title, crop = false) {
  if (image) return `<img src="${image}" alt="${title}">`
  const fit = crop ? 'slice' : 'meet'
  return `<svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid ${fit}" role="img">${ART_PATTERNS[pattern] || ''}</svg>`
}

function openArtwork(art) {
  openViewer({
    views: [{ label: 'Final piece', image: art.image, pattern: art.pattern }, ...(art.extras || [])],
    pictureOf: (view, crop) => renderPicture(view, art.title, crop),
    panelHtml: `
      <p>${art.series}</p>
      <h2>${art.title}</h2>
      <p id="muted">${art.year} ${art.medium}</p>
      <div class="viewer-detail"></div>
      <p>${art.description}</p>
      <h3>Technique</h3>
      <p>${art.tools}${art.size ? `, ${art.size}` : ''}</p>`,
  });
}

(() => {
  const grid = $('#grid')
  const items = translations.en.artworks

  function showMedium(m) {
    const shown = m === 'all' ? items : items.filter(a => a.medium === m)

    grid.innerHTML = shown.map(art => `
      <button data-art="${items.indexOf(art)}">
        <span id="thumb">${renderPicture(art, art.title)}</span>
        <span>
          <b>${art.title}</b>
          <small>${art.year} ${art.medium}</small>
          <small>${art.tools}</small>
        </span>
      </button>`).join('')
    $('#tabs + p').textContent = `Showing ${shown.length} of ${items.length}`
  }

  $('#tabs').onclick = e => {
    const tab = e.target.closest('[data-medium]')
    if (tab) showMedium(tab.dataset.medium)
  }

  grid.onclick = e => {
    const card = e.target.closest('[data-art]')
    if (card) openArtwork(items[card.dataset.art])
  }

  showMedium('all')
})()
