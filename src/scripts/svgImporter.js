document.querySelectorAll('svg[data-svg]')
  .forEach(async svg => {
    const path = `/${svg.dataset.svg}.svg`

    try {
      const response = await fetch(path)

      if (!response.ok)
	throw new Error(`Failed to load ${path}`)

      const svgText = await response.text()

      const templ = document.createElement('template')
      templ.innerHTML = svgText.trim()

      svg.replaceWith(templ.content.firstElementChild)
    } catch (error) {console.error(error)}
  })
