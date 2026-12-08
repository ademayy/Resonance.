(() => {
  const canvas = document.getElementById('soundfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, dpr = 1, raf = 0;
  let pointer = { x: -1000, y: -1000, active: false };
  const particles = [];
  const count = Math.min(95, Math.max(42, Math.floor(window.innerWidth / 16)));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed() {
    particles.length = 0;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        ox: Math.random() * width,
        oy: Math.random() * height,
        r: .45 + Math.random() * 1.4,
        speed: .08 + Math.random() * .28,
        phase: Math.random() * Math.PI * 2,
        drift: 12 + Math.random() * 34
      });
    }
  }

  function draw(time = 0) {
    ctx.clearRect(0, 0, width, height);
    const t = time * .00012;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const targetX = p.ox + Math.sin(t + p.phase) * p.drift;
      const targetY = p.oy + Math.cos(t * .8 + p.phase) * p.drift * .62;
      p.x += (targetX - p.x) * p.speed * .035;
      p.y += (targetY - p.y) * p.speed * .035;

      let dx = p.x - pointer.x, dy = p.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (pointer.active && dist < 145 && dist > 0) {
        const force = (145 - dist) / 145;
        p.x += (dx / dist) * force * .65;
        p.y += (dy / dist) * force * .65;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(173, 202, 190, ${.18 + (Math.sin(t + p.phase) + 1) * .11})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 92) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(122, 163, 150, ${(1 - d / 92) * .095})`;
          ctx.lineWidth = .6;
          ctx.stroke();
        }
      }
    }
    if (!reduceMotion) raf = requestAnimationFrame(draw);
  }

  resize(); seed(); draw(0);
  window.addEventListener('resize', () => { resize(); seed(); if (reduceMotion) draw(0); }, { passive: true });
  window.addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.clientY, active: true };
  }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduceMotion) raf = requestAnimationFrame(draw);
  });
})();
