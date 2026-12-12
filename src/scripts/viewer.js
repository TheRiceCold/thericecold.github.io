function openViewer({ views, pictureOf, panelHtml }) {
  const thumbs = views.map((view, index) => `
    <button data-view="${index}">
      <span id="thumb">${pictureOf(view)}</span>
      <small>${view.label}</small>
    </button>`).join('')

  const dialog = document.createElement('dialog')
  dialog.innerHTML = `
    <div>
      ${views.length > 1 ? `<div id="thumbs" role="group">${thumbs}</div>` : ''}
      <figure>
        <div></div>
        <figcaption id="muted"></figcaption>
      </figure>
      <aside>${panelHtml}</aside>
    </div>`

  const frame = dialog.querySelector('figure div')
  const caption = dialog.querySelector('figcaption')
  const detail = dialog.querySelector('.viewer-detail')
  const thumbButtons = [...dialog.querySelectorAll('#thumbs button')]

  function showView(index) {
    const view = views[index]
    frame.innerHTML = pictureOf(view)
    if (detail)
      detail.innerHTML = pictureOf(view, true)
    caption.textContent = view.label
    thumbButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
  }

  dialog.addEventListener('click', e => {
    const thumb = e.target.closest('[data-view]')
    if (thumb) showView(Number(thumb.dataset.view))
    if (e.target === dialog) dialog.close()
  })

  dialog.addEventListener('close', () => dialog.remove())

  showView(0)
  document.body.append(dialog)
  dialog.showModal()
}
