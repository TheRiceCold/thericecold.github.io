const POSTS = [
  {
    slug: 'hello-world',
    title: 'Hello, world',
    date: '2026-01-12',
    tags: ['meta'],
    body: `
      Welcome. This site is one small file: no framework, no trackers, no web fonts.

      ## How it works

      I write short notes and link them with wiki links, like [[low-memory-web]] or [[graph-view]]. Open the graph from the Blog page to see how they connect.
    `,
  },
  {
    slug: 'low-memory-web',
    title: 'Designing for low memory',
    date: '2026-02-03',
    tags: ['perf', 'web'],
    body: `
      Memory goes to DOM nodes, images and framework runtime. Remove those and a page stays tiny.

      ## Rules I follow

      - Render one view at a time and drop it on navigation
      - Use system fonts and inline everything
      - Keep large state in typed arrays

      ### Why typed arrays

      One flat array of numbers costs far less than a thousand small objects.

      ## Where it shows up

      The graph in [[graph-view]] follows the same rules. See also [[tiny-tools]].
    `,
  },
  {
    slug: 'graph-view',
    title: 'How the graph view works',
    date: '2026-03-15',
    tags: ['dev', 'web'],
    body: `
      ## Edges from links

      Every wiki link like [[hello-world]] becomes an edge. Nodes push each other apart and links pull them together.

      \`\`\`js
      // positions live in typed arrays, not objects
      positionX[note] += velocityX[note]
      \`\`\`

      ## Sleeping when settled

      The simulation sleeps once it settles, so an idle graph costs nothing. Background: [[low-memory-web]].
    `,
  },
  {
    slug: 'writing-notes',
    title: 'Notes that link to each other',
    date: '2026-04-09',
    tags: ['writing'],
    body: `
      A note is more useful when it points at others.

      ## Link early

      I link every new note to at least one old one, such as [[hello-world]] or [[tiny-tools]].
    `,
  },
  {
    slug: 'tiny-tools',
    title: 'Small tools, sharp edges',
    date: '2026-05-21',
    tags: ['dev'],
    body: `
      Small programs are easy to finish and easy to keep. Most of my projects start as a weekend script.

      ## Constraints and docs

      See [[low-memory-web]] for the constraints I like and [[writing-notes]] for how I document them.
    `,
  },
]

function openGraph() {
  const dialog = document.createElement('dialog')
  dialog.innerHTML = `
    <div>
      <h2>Graph View</h2>
      <p id="muted">Drag to pan or move a note, pinch or scroll to zoom, tap a note to open it.</p>
      <canvas/>
    </div>`
  document.body.append(dialog)
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close() // a click on the dimmed backdrop
  })
  dialog.showModal() // the canvas has to be on screen before it can be measured

  const canvas = $('canvas')
  const ctx = canvas.getContext('2d')
  const pixelRatio = Math.min(devicePixelRatio || 1, 2)
  const noteCount = POSTS.length

  // --- Graph data: one node per post, one edge per [[wiki link]] ---
  const indexBySlug = new Map(POSTS.map((post, index) => [post.slug, index]))
  const links = [] // flat list of note indexes: [from, to, from, to, ...]
  const degree = new Uint8Array(noteCount) // how many links touch each note

  POSTS.forEach((post, from) => {
    for (const match of post.body.matchAll(/\[\[([^\]]+)\]\]/g)) {
      const to = indexBySlug.get(match[1])
      if (to !== undefined && to !== from) {
        links.push(from, to)
        degree[from]++
        degree[to]++
      }
    }
  })

  // --- Simulation state (typed arrays keep memory small) ---
  const positionX = new Float32Array(noteCount)
  const positionY = new Float32Array(noteCount)
  const velocityX = new Float32Array(noteCount)
  const velocityY = new Float32Array(noteCount)

  // Start on a circle with a little jitter so the layout can untangle itself.
  for (let note = 0; note < noteCount; note++) {
    const angle = (note / noteCount) * TAU
    positionX[note] = Math.cos(angle) * 90 + Math.random() * 10
    positionY[note] = Math.sin(angle) * 90 + Math.random() * 10
  }

  // --- View state ---
  let width, height        // canvas size in CSS pixels
  let zoomLevel            // camera: screen position = world position * zoomLevel + pan
  let panX, panY
  let heat = 1             // simulation temperature: forces fade as it cools down
  let frameRequest = 0
  let hoveredNote = -1     // -1 means none
  let draggedNote = -1
  let dragDistance = 0     // how far the pointer moved, to tell a tap from a drag
  let pinchDistance = 1
  const isNeighborOfHovered = new Uint8Array(noteCount)
  const pointers = new Map() // active pointers: id -> [clientX, clientY]

  function resizeCanvas() {
    const box = canvas.getBoundingClientRect()
    width = box.width
    height = box.height
    canvas.width = width * pixelRatio
    canvas.height = height * pixelRatio
  }

  function drawGraph() {
    const styles = getComputedStyle(document.documentElement)
    const textColor = styles.getPropertyValue('--txt').trim()
    const backgroundColor = styles.getPropertyValue('--bg').trim()
    const highlightColor = styles.getPropertyValue('--highlight').trim()

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(
      pixelRatio * zoomLevel, 0, 0,
      pixelRatio * zoomLevel,
      pixelRatio * panX,
      pixelRatio * panY)

    // Links: faded unless nothing is hovered or the link touches the hovered note.
    ctx.lineWidth = 1 / zoomLevel
    ctx.strokeStyle = textColor
    for (let i = 0; i < links.length; i += 2) {
      const from = links[i]
      const to = links[i + 1]
      const touchesHovered = hoveredNote < 0 || from === hoveredNote || to === hoveredNote;
      ctx.globalAlpha = touchesHovered ? 0.7 : 0.1
      ctx.beginPath()
      ctx.moveTo(positionX[from], positionY[from])
      ctx.lineTo(positionX[to], positionY[to])
      ctx.stroke()
    }

    // Notes: a circle sized by link count, plus a label once zoomed in enough.
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    for (let note = 0; note < noteCount; note++) {
      const inFocus = hoveredNote < 0 || note === hoveredNote || isNeighborOfHovered[note];
      const radius = 5 + degree[note] * 2;
      // Hubs (3+ links) and the hovered neighborhood get the highlight fill.
      const filled = inFocus && (hoveredNote >= 0 || degree[note] > 2)

      ctx.globalAlpha = inFocus ? 1 : 0.2
      ctx.fillStyle = filled ? highlightColor : backgroundColor
      ctx.beginPath()
      ctx.arc(positionX[note], positionY[note], radius, 0, TAU)
      ctx.fill()
      ctx.stroke()

      if (zoomLevel > 0.5) {
        ctx.fillStyle = textColor
        ctx.fillText(
	  POSTS[note].title,
	  positionX[note],
	  positionY[note] + radius + 14
	);
      }
    }
    ctx.globalAlpha = 1
  }

  // One physics step: notes repel each other, links act as springs, and a
  // weak pull toward the center keeps everything on screen.
  function simulateStep() {
    for (let a = 0; a < noteCount; a++) {
      for (let b = a + 1; b < noteCount; b++) {
        const dx = positionX[a] - positionX[b]
        const dy = positionY[a] - positionY[b]
        const push = (500 * heat) / (dx * dx + dy * dy + 1)
        velocityX[a] += dx * push
        velocityY[a] += dy * push
        velocityX[b] -= dx * push
        velocityY[b] -= dy * push
      }
      velocityX[a] -= positionX[a] * 0.01 * heat
      velocityY[a] -= positionY[a] * 0.01 * heat
    }

    const RESTING_LENGTH = 70
    for (let i = 0; i < links.length; i += 2) {
      const from = links[i]
      const to = links[i + 1]
      const dx = positionX[to] - positionX[from]
      const dy = positionY[to] - positionY[from]
      const distance = Math.hypot(dx, dy) || 1
      const pull = ((distance - RESTING_LENGTH) * 0.08 * heat) / distance
      velocityX[from] += dx * pull
      velocityY[from] += dy * pull
      velocityX[to] -= dx * pull
      velocityY[to] -= dy * pull
    }

    for (let note = 0; note < noteCount; note++) {
      if (note === draggedNote) {
	// the dragged note follows the pointer
        velocityX[note] = velocityY[note] = 0
        continue
      }
      velocityX[note] *= 0.8 // damping
      velocityY[note] *= 0.8
      positionX[note] += velocityX[note]
      positionY[note] += velocityY[note]
    }

    heat *= 0.985 // cool down
  }

  function animate() {
    frameRequest = 0;
    if (heat > 0.02 || draggedNote >= 0) {
      simulateStep()
      scheduleFrame()
    }
    drawGraph()
  }

  function scheduleFrame() {
    if (!frameRequest)
      frameRequest = requestAnimationFrame(animate)
  }

  function wakeUp() {
    heat = Math.max(heat, 0.3)
    scheduleFrame()
  }

  function toWorld(e) {
    const box = canvas.getBoundingClientRect()
    return [(e.clientX - box.left - panX) / zoomLevel, (e.clientY - box.top - panY) / zoomLevel]
  }

  function noteAt(event) {
    const [x, y] = toWorld(event)
    let closest = -1
    let closestDistance = Infinity
    for (let note = 0; note < noteCount; note++) {
      const distance = Math.hypot(positionX[note] - x, positionY[note] - y)
      const reach = 5 + degree[note] * 2 + 8 / zoomLevel
      if (distance < reach && distance < closestDistance) {
        closestDistance = distance
        closest = note
      }
    }
    return closest
  }

  function setHovered(note) {
    if (note === hoveredNote) return
    hoveredNote = note
    isNeighborOfHovered.fill(0)

    if (note >= 0) {
      for (let i = 0; i < links.length; i += 2) {
        if (links[i] === note) isNeighborOfHovered[links[i + 1]] = 1
        if (links[i + 1] === note) isNeighborOfHovered[links[i]] = 1
      }
    }
    drawGraph()
  }

  function zoomAround(factor, clientX, clientY) {
    const box = canvas.getBoundingClientRect()
    const screenX = clientX - box.left
    const screenY = clientY - box.top
    const newZoom = Math.max(0.3, Math.min(4, zoomLevel * factor))
    const applied = newZoom / zoomLevel
    panX = screenX - (screenX - panX) * applied
    panY = screenY - (screenY - panY) * applied
    zoomLevel = newZoom
    drawGraph()
  }

  function onWheel(event) {
    event.preventDefault()
    zoomAround(event.deltaY < 0 ? 1.1 : 0.9, event.clientX, event.clientY)
  }

  function onPointerDown(event) {
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, [event.clientX, event.clientY])
    dragDistance = 0

    if (pointers.size === 1) {
      draggedNote = noteAt(event)
      if (draggedNote >= 0) {
        setHovered(draggedNote)
        wakeUp()
      }
    } else {
      draggedNote = -1
      const [first, second] = [...pointers.values()]
      pinchDistance = Math.hypot(first[0] - second[0], first[1] - second[1]) || 1
    }
  }

  function onPointerMove(event) {
    const previous = pointers.get(event.pointerId)
    if (!previous) {
      if (event.pointerType === 'mouse') setHovered(noteAt(event))
      return
    }

    const dx = event.clientX - previous[0]
    const dy = event.clientY - previous[1]
    dragDistance += Math.abs(dx) + Math.abs(dy)
    previous[0] = event.clientX
    previous[1] = event.clientY

    if (pointers.size === 2) {
      const [first, second] = [...pointers.values()]
      const distance = Math.hypot(first[0] - second[0], first[1] - second[1]) || 1
      zoomAround(distance / pinchDistance, (first[0] + second[0]) / 2, (first[1] + second[1]) / 2)
      pinchDistance = distance
    } else if (draggedNote >= 0) {
      [positionX[draggedNote], positionY[draggedNote]] = toWorld(event)
      heat = Math.max(heat, 0.3)
    } else {
      panX += dx
      panY += dy
      drawGraph()
    }
  }

  function onPointerUp(event) {
    pointers.delete(event.pointerId)

    const wasTap = event.type === 'pointerup' && draggedNote >= 0 && dragDistance < 8 && !pointers.size
    if (wasTap) {
      dialog.close()
      location.hash = POSTS[draggedNote].slug
      return
    }

    draggedNote = -1
    if (event.pointerType !== 'mouse') setHovered(-1)
    scheduleFrame()
  }

  function onResize() {
    resizeCanvas()
    drawGraph()
  }

  simulationBytes = positionX.byteLength + positionY.byteLength + velocityX.byteLength + velocityY.byteLength + degree.byteLength + isNeighborOfHovered.byteLength


  resizeCanvas()
  panX = width / 2
  panY = height / 2
  zoomLevel = Math.min(1.4, Math.min(width, height) / 380)

  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
  addEventListener('resize', onResize)

  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frameRequest)
    removeEventListener('resize', onResize)
    simulationBytes = 0
    canvas.width = canvas.height = 0
    dialog.remove()
    renderMemoryReport()
  })

  scheduleFrame()
  renderMemoryReport()
}

$('.graph-open').onclick = openGraph
