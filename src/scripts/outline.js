const outlineFrame = $('body > svg')
const [outlineMask, outlineLine] = outlineFrame.children

function drawPageOutline() {
  const { width, height } = outlineFrame.getBoundingClientRect()
  const rootStyle = getComputedStyle(document.documentElement)
  const safeTop = parseFloat(rootStyle.paddingTop) || 0
  const safeBottom = parseFloat(rootStyle.paddingBottom) || 0

  const margin = 8        // gap between the screen edge and the line
  const corner = 16       // radius of the page corners
  const notchCorner = 12  // radius of the notch corners
  const notchHeight = 44

  const top = safeTop + margin
  const bottom = height - safeBottom - margin
  const right = width - margin
  const notchLeft = $('.nv').getBoundingClientRect().left
  const notchBottom = top + notchHeight

  // Clockwise, starting on the left edge. "a" draws a rounded corner.
  const outline =
    `M${margin} ${top + corner}` +
    `a${corner} ${corner} 0 0 1 ${corner} ${-corner}` +                    // top-left corner
    `H${notchLeft - notchCorner}` +                                         // along the top edge
    `a${notchCorner} ${notchCorner} 0 0 1 ${notchCorner} ${notchCorner}` +  // down into the notch
    `V${notchBottom - notchCorner}` +
    `a${notchCorner} ${notchCorner} 0 0 0 ${notchCorner} ${notchCorner}` +  // along the notch floor
    `H${right - notchCorner}` +
    `a${notchCorner} ${notchCorner} 0 0 1 ${notchCorner} ${notchCorner}` +  // down the right edge
    `V${bottom - corner}` +
    `a${corner} ${corner} 0 0 1 ${-corner} ${corner}` +                     // bottom-right corner
    `H${margin + corner}` +
    `a${corner} ${corner} 0 0 1 ${-corner} ${-corner}` +                    // bottom-left corner
    'Z'

  outlineFrame.setAttribute('viewBox', `0 0 ${width} ${height}`)
  outlineMask.setAttribute('d', `M0 0H${width}V${height}H0Z${outline}`) // whole screen minus the outline
  outlineLine.setAttribute('d', outline)
}

addEventListener('resize', drawPageOutline)
addEventListener('load', drawPageOutline)
