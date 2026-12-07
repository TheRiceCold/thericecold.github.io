function startJellyfish() {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const pixelRatio = Math.min(devicePixelRatio || 1, 2);
  const box = canvas.getBoundingClientRect();

  // The scene is drawn on a fixed 270 x 300 grid and scaled to the real size.
  const SCENE_WIDTH = 270;
  const SCENE_HEIGHT = 300;
  const scale = box.width / SCENE_WIDTH;
  canvas.width = box.width * pixelRatio;
  canvas.height = box.height * pixelRatio;

  let seconds = 1.2;
  let frameRequest = 0;
  let lastFrameTime = 0;

  function drawFrame() {
    const styles = getComputedStyle(document.documentElement);
    const ink = styles.getPropertyValue('--txt').trim();
    const glow = styles.getPropertyValue('--highlight').trim();

    // The bell pulses about every 2.6 seconds and bobs a little.
    const phase = seconds * 2.4;
    const pulse = ((1 + Math.sin(phase)) / 2) ** 2; // 0 = relaxed, 1 = fully contracted
    const centerX = 135;
    const centerY = 112 + Math.sin(phase - 0.5) * 9;
    const radiusX = 60 * (1 - 0.15 * pulse);
    const radiusY = 50 * (1 + 0.12 * pulse);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale, 0, 0);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Tentacles: thin lines that fan out from the rim and ripple downward.
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 9; i++) {
      const across = i / 8; // 0 = left edge, 1 = right edge
      const startX = centerX + radiusX * (across * 2 - 1) * 0.92;
      const length = 105 + (i % 3) * 18;
      ctx.beginPath();
      for (let step = 0; step <= 20; step++) {
        const down = step / 20; // 0 = rim, 1 = tip
        const ripple = Math.sin(down * 7 - phase + i * 0.8) * down * 9 * (1 + pulse * 0.3);
        const fanOut = (across * 2 - 1) * down * 8;
        ctx.lineTo(startX + ripple + fanOut, centerY + 5 + down * length);
      }
      ctx.stroke();
    }

    // Oral arms: three thicker, slower ribbons in the middle.
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let step = 0; step <= 16; step++) {
        const down = step / 16;
        const sway = Math.sin(down * 5 - phase * 1.1 + i * 2) * down * 13;
        ctx.lineTo(centerX + (i - 1) * 16 + sway, centerY + 8 + down * 80);
      }
      ctx.stroke();
    }

    // Bell: a dome on top and a scalloped, fluttering rim underneath.
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, Math.PI, 0); // left to right over the top
    for (let step = 0; step <= 40; step++) {
      const along = step / 40; // 0 = right end of the rim, 1 = left end
      const scallop = 7 * Math.abs(Math.sin(along * Math.PI * 7)) * (1 - 0.3 * pulse);
      const flutter = Math.sin(phase * 2.5 + along * 14) * 1.5;
      ctx.lineTo(centerX + radiusX - along * 2 * radiusX, centerY + scallop + flutter);
    }
    ctx.closePath();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Two thin inner arcs inside the dome.
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    for (const size of [0.72, 0.46]) {
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 2, radiusX * size, radiusY * size, 0, Math.PI, 0);
      ctx.stroke();
    }

    // A row of small dots along the dome.
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = ink;
    for (let i = 0; i < 7; i++) {
      const angle = Math.PI + ((i + 0.5) / 7) * Math.PI;
      ctx.beginPath();
      ctx.arc(
        centerX + Math.cos(angle) * radiusX * 0.58,
        centerY + Math.sin(angle) * radiusY * 0.58 + 2,
        1.8, 0, TAU,
      );
      ctx.fill();
    }

    // Drifting specks: mostly dots, every fourth one a small ring.
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 14; i++) {
      const x = (i * 97 + Math.sin(seconds + i) * 6) % SCENE_WIDTH;
      const y = SCENE_HEIGHT - ((seconds * 9 + i * 43) % SCENE_HEIGHT);
      const isRing = i % 4 === 0;
      ctx.beginPath();
      ctx.arc(x, y, isRing ? 3 : 1.2, 0, TAU);
      if (isRing) ctx.stroke();
      else ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  // Runs on every display frame but only draws about 30 times a second.
  function animate(now) {
    frameRequest = requestAnimationFrame(animate);
    if (now - lastFrameTime > 29) {
      lastFrameTime = now;
      seconds += 1 / 30;
      drawFrame();
    }
  }

  drawFrame();
  redrawCurrentView = drawFrame; // lets the theme toggle recolor it

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // keep the still frame

  // Animate only while the canvas is on screen.
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!frameRequest) frameRequest = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
    }
  });
  visibility.observe(canvas);

  cleanupCurrentView = () => {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    visibility.disconnect();
    canvas.width = canvas.height = 0; // releases the canvas memory right away
  };
}
startJellyfish()
