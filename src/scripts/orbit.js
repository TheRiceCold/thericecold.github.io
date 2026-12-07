(() => {
  const orbit = $('.orbit')
  const ring = $('.orbit-ring')
  const label = $('.orbit-label')
  const items = [...orbit.querySelectorAll('.orbit-item')]
  if (!items.length) return

  const ITEM_SIZE = 56
  const FRONT = Math.PI / 2 // the angle that faces the visitor (bottom of the ring)
  const step = TAU / items.length
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const mod = (n, m) => ((n % m) + m) % m

  let angle = FRONT       // rotation of the ring; the first icon starts at the front
  let velocity = 0        // radians per frame left over from a flick
  let snapTarget = null   // angle the ring is easing toward
  let radiusX = 0
  let radiusY = 0
  let centerX = 0
  let centerY = 0
  let frameRequest = 0
  let pressed = false     // the pointer is down
  let dragging = false    // it moved far enough to be a drag rather than a tap
  let suppressClick = false
  let startX = 0
  let lastX = 0
  let lastMoveTime = 0
  let shownName = ''

  // The angle that puts the icon nearest the front exactly at the front.
  const nearestSnap = () => FRONT - Math.round((FRONT - angle) / step) * step

  // Size the ring to its container, then place the icons.
  function layout() {
    const width = orbit.clientWidth
    radiusX = Math.max(40, Math.min(width / 2 - ITEM_SIZE / 2 - 6, 130))
    radiusY = radiusX * 0.36
    const height = radiusY * 2 + 76
    orbit.style.height = height + 'px'
    ring.style.width = radiusX * 2 + 'px'
    ring.style.height = radiusY * 2 + 'px'
    centerX = width / 2
    centerY = height / 2
    place()
  }

  // Put every icon on the ellipse: far-side icons are smaller and fainter.
  function place() {
    items.forEach((item, index) => {
      const theta = angle + index * step
      const depth = (Math.sin(theta) + 1) / 2 // 0 on the far side, 1 on the near side
      const x = centerX + Math.cos(theta) * radiusX - ITEM_SIZE / 2
      const y = centerY + Math.sin(theta) * radiusY - ITEM_SIZE / 2
      item.style.transform = `translate(${x}px, ${y}px) scale(${0.62 + 0.48 * depth})`
      item.style.opacity = 0.4 + 0.6 * depth
      item.style.zIndex = Math.round(depth * 10)
    });

    // Show the name of the icon nearest the front.
    const name = items[mod(Math.round((FRONT - angle) / step), items.length)].dataset.label
    if (name !== shownName) {
      label.textContent = name
      shownName = name
    }
  }

  function scheduleFrame() {
    if (!frameRequest)
      frameRequest = requestAnimationFrame(animate)
  }

  // Coast after a flick, then ease until one icon sits at the front.
  function animate() {
    frameRequest = 0;
    if (pressed && dragging) return // the pointer is in control

    if (snapTarget === null) {
      angle += velocity
      velocity *= 0.94
      if (Math.abs(velocity) < 0.002) {
        velocity = 0
        snapTarget = nearestSnap()
      }
    } else {
      angle += (snapTarget - angle) * 0.18
      if (Math.abs(snapTarget - angle) < 0.0005) {
        angle = snapTarget
        snapTarget = null
        place()
        return // settled: nothing runs again until the next touch
      }
    }
    place()
    scheduleFrame()
  }

  // Ease to an angle (or jump there when reduced motion is on).
  function settleAt(target) {
    velocity = 0
    snapTarget = target
    if (reduceMotion) {
      angle = target
      snapTarget = null
      place()
    }
    else scheduleFrame()
  }

  orbit.addEventListener('pointerdown', e => {
    suppressClick = Boolean(frameRequest) // a tap that stops a spinning ring must not open a link
    pressed = true
    dragging = false
    startX = lastX = e.clientX
    velocity = 0
    snapTarget = null
  })

  orbit.addEventListener('pointermove', e => {
    if (!pressed) return
    if (!dragging) {
      if (Math.abs(e.clientX - startX) < 6) return // still a tap
      dragging = true
      suppressClick = true
      lastX = e.clientX
      orbit.setPointerCapture(e.pointerId) // keep receiving moves outside the ring
    }
    const dx = e.clientX - lastX
    lastX = e.clientX
    angle -= dx / radiusX // dragging right moves the near side of the ring right
    velocity = -dx / radiusX
    lastMoveTime = performance.now()
    place()
  })

  function release() {
    if (!pressed) return
    pressed = false
    if (!dragging) return
    if (performance.now() - lastMoveTime > 80) velocity = 0 // held still before letting go: no flick
    if (reduceMotion) settleAt(nearestSnap())
    else scheduleFrame()
  }
  orbit.addEventListener('pointerup', release)
  orbit.addEventListener('pointercancel', release)

  // A drag must not count as a click on the icon under the pointer.
  orbit.addEventListener('click', e => {
    if (suppressClick) e.preventDefault()
    suppressClick = false
  }, true)
  orbit.addEventListener('keydown', () => suppressClick = false)

  // Tabbing to an icon with the keyboard spins it to the front.
  orbit.addEventListener('focusin', e => {
    const item = e.target.closest('.orbit-item')
    if (!item || !item.matches(':focus-visible')) return
    const target = FRONT - items.indexOf(item) * step
    settleAt(target + TAU * Math.round((angle - target) / TAU)) // the closest equivalent angle
  })

  addEventListener('resize', layout)
  cleanupCurrentView = () => {
    cancelAnimationFrame(frameRequest)
    removeEventListener('resize', layout)
  }

  layout()
})()
