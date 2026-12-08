// A page cannot read its own exact memory use, so this adds up what it can know:
// canvas pixels and typed arrays are exact, elements are a rule of thumb, and the
// JS heap and font size are measured where the browser exposes them.
const memoryReport = $('#memory');
const sourceBytes = document.documentElement.outerHTML.length; // read before any view is rendered
const BYTES_PER_ELEMENT = 1024; // rule of thumb: one element plus its style data
const BYTES_PER_NOTE = 18;      // four Float32Arrays (16 bytes) plus two Uint8Arrays (2 bytes)

let simulationBytes = 0; // typed-array bytes of the graph view; 0 while it is closed

function formatBytes(bytes) {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

// Decoded size of the web font files from the Resource Timing API (null if unknown).
function measureFontBytes() {
  const fontFiles = performance.getEntriesByType('resource').filter((entry) => entry.name.includes('fonts.gstatic.com'));
  const bytes = fontFiles.reduce((sum, entry) => sum + (entry.decodedBodySize || entry.encodedBodySize || 0), 0);
  return bytes || null;
}

// One entry per line of the report: what it is, how it was worked out, and its bytes (null = unknown).
function measureMemory() {
  const canvases = [...document.querySelectorAll('canvas')];
  const canvasBytes = canvases.reduce((sum, canvas) => sum + canvas.width * canvas.height * 4, 0);
  const elementCount = document.getElementsByTagName('*').length;

  return [
    {
      label: 'JavaScript heap',
      basis: 'measured by the browser (Chromium only)',
      bytes: performance.memory ? performance.memory.usedJSHeapSize : null,
    },
    {
      label: 'Canvas pixels',
      basis: `width × height × 4 bytes, ${canvases.length} on this page`,
      bytes: canvasBytes,
    },
    {
      label: 'Page elements',
      basis: `${elementCount} elements × ${BYTES_PER_ELEMENT} bytes (rule of thumb)`,
      bytes: elementCount * BYTES_PER_ELEMENT,
    },
    {
      label: 'Graph arrays',
      basis: simulationBytes ? `${POSTS.length} notes × ${BYTES_PER_NOTE} bytes` : 'only while the graph is open',
      bytes: simulationBytes,
    },
    {
      label: 'Web font',
      basis: 'measured, decoded file size',
      bytes: measureFontBytes(),
    },
    {
      label: 'Page source',
      basis: 'HTML, CSS and JavaScript text',
      bytes: sourceBytes,
    },
  ];
}

function renderMemoryReport() {
  const items = measureMemory();
  const total = items.reduce((sum, item) => sum + (item.bytes || 0), 0);
  const lines = items.map(i => `
    <div class="line">
      <dt>${i.label}<small>${i.basis}</small></dt>
      <dd>${i.bytes === null ? 'n/a' : formatBytes(i.bytes)}</dd>
    </div>`).join('');

  memoryReport.innerHTML = `
    <summary>Memory ≈ ${formatBytes(total)}</summary>
    <div>
      <dl>
        ${lines}
        <div class="line total">
          <dt>Estimated total</dt>
          <dd>${formatBytes(total)}</dd>
        </div>
      </dl>
      <p class="muted">Calculated from what the page can measure; browsers do not expose exact per-tab memory. Lines marked n/a are left out of the total.</p>
      <button id="pillBtn">Recalculate</button>
    </div>`;
}

addEventListener('load', renderMemoryReport)
