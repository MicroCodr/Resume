const TAU = Math.PI * 2;
const SPOKES = 27;
const RINGS = 13;

function noise(index) {
  const value = Math.sin(index * 41.731 + 8.17) * 43758.5453;
  return value - Math.floor(value);
}

export function drawWeb(canvas, projectPositions) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0 };
  let width = 0;
  let height = 0;
  let frame;

  function render(time) {
    const shift = reducedMotion.matches ? 0 : Math.sin(time / 3100) * 0.06;
    const centerX = width * 0.49 + pointer.x;
    const centerY = height * 0.5 + pointer.y;
    const radius = Math.min(width * 0.58, height * 0.76);
    ctx.clearRect(0, 0, width, height);

    const stars = 250;
    for (let index = 0; index < stars; index++) {
      const x = noise(index * 3) * width;
      const y = noise(index * 3 + 1) * height;
      const intensity = noise(index * 3 + 2);
      ctx.fillStyle = 'rgba(226,235,210,' + (intensity * 0.28).toFixed(3) + ')';
      ctx.fillRect(x, y, intensity > 0.92 ? 2 : 1, intensity > 0.92 ? 2 : 1);
    }

    const rings = Array.from({ length: RINGS }, (_, ring) => {
      const fraction = (ring + 1) / RINGS;
      return Array.from({ length: SPOKES }, (_, spoke) => {
        const angle = (spoke / SPOKES) * TAU + (noise(spoke) - 0.5) * 0.18 + shift * fraction;
        const uneven = 0.74 + noise(spoke + 82) * 0.23 + noise(ring * 27 + spoke) * 0.09;
        const distance = radius * fraction * uneven;
        return [centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance * 0.79];
      });
    });

    function path(points, color, close = false) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      if (close) ctx.closePath();
      ctx.strokeStyle = color;
      ctx.stroke();
    }

    ctx.lineWidth = 0.8;
    for (const [index, ring] of rings.entries()) {
      path(ring, index % 3 === 0 ? '#82917473' : '#88938240', true);
    }

    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const points = rings.map(ring => ring[spoke]);
      path([[centerX, centerY], ...points], spoke % 4 === 0 ? '#c4d49b79' : '#86938065');
      for (let ring = 1; ring < RINGS; ring += 2) {
        if (noise(spoke + ring * 29) < 0.68) continue;
        ctx.fillStyle = '#c1d2a18f';
        const [x, y] = points[ring];
        ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      }
    }

    for (const [x, y] of projectPositions) {
      path([[centerX, centerY], [width * x / 100, height * y / 100]], '#c1d58c8c');
    }

    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, TAU);
    ctx.fillStyle = '#d7e893';
    ctx.fill();
    ctx.strokeStyle = '#d7e89367';
    ctx.strokeRect(centerX - 8, centerY - 8, 16, 16);
  }

  function animate(time) {
    render(time);
    frame = requestAnimationFrame(animate);
  }

  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    render(0);
  }).observe(canvas);

  const plot = canvas.parentElement;
  plot.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - bounds.left - width / 2) * 0.036;
    pointer.y = (event.clientY - bounds.top - height / 2) * 0.036;
  });
  plot.addEventListener('pointerleave', () => {
    pointer.x = 0;
    pointer.y = 0;
  });

  let visible = false;
  function updateAnimation() {
    cancelAnimationFrame(frame);
    if (visible && !reducedMotion.matches) {
      frame = requestAnimationFrame(animate);
    } else {
      pointer.x = 0;
      pointer.y = 0;
      render(0);
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(canvas);
  reducedMotion.addEventListener('change', updateAnimation);
}
