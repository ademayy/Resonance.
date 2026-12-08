(() => {
  'use strict';
  const canvas = document.getElementById('resonance-field');
  const ctx = canvas && canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, dpr = 1, raf = 0, paused = reduced;
  let pointer = { x: -9999, y: -9999 };
  const particles = [];
  const colors = ['169,196,178', '210,154,120', '135,165,145'];

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    width = window.innerWidth; height = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.height = `${height}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function seed() {
    particles.length = 0;
    const n = Math.min(150, Math.max(70, Math.floor(width / 9)));
    for (let i = 0; i < n; i++) particles.push({
      x: Math.random() * width, y: Math.random() * Math.min(height, 1100),
      ox: Math.random() * width, oy: Math.random() * Math.min(height, 1100),
      phase: Math.random() * Math.PI * 2, drift: 12 + Math.random() * 38,
      radius: .5 + Math.random() * 1.3, color: colors[i % colors.length]
    });
  }
  function draw(time = 0) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const t = time * .00018;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const tx = p.ox + Math.sin(t + p.phase) * p.drift;
      const ty = p.oy + Math.cos(t * .72 + p.phase) * p.drift * .7;
      p.x += (tx - p.x) * .018; p.y += (ty - p.y) * .018;
      const dx = p.x - pointer.x, dy = p.y - pointer.y, dist = Math.hypot(dx, dy);
      if (dist < 150 && dist > 0) { const force = (150 - dist) / 150; p.x += dx / dist * force * 1.15; p.y += dy / dist * force * 1.15; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${.2 + (Math.sin(t + p.phase) + 1) * .12})`; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 86) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = `rgba(${p.color},${(1 - d / 86) * .075})`; ctx.lineWidth = .6; ctx.stroke(); }
      }
    }
    if (!paused) raf = requestAnimationFrame(draw);
  }
  function start() { cancelAnimationFrame(raf); if (!paused) raf = requestAnimationFrame(draw); }
  if (canvas && ctx) {
    resize(); seed(); draw(0);
    window.addEventListener('resize', () => { resize(); seed(); if (paused) draw(0); }, { passive: true });
    window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY + window.scrollY; }, { passive: true });
    window.addEventListener('scroll', () => { pointer.y = -9999; }, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? cancelAnimationFrame(raf) : start());
  }
  const toggle = document.getElementById('motion-toggle');
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(!paused));
    toggle.innerHTML = `<span class="toggle-glyph">${paused ? '▶' : 'Ⅱ'}</span> ${paused ? 'Play the motion' : 'Pause the motion'}`;
    toggle.addEventListener('click', () => {
      paused = !paused;
      toggle.setAttribute('aria-pressed', String(!paused));
      toggle.innerHTML = `<span class="toggle-glyph">${paused ? '▶' : 'Ⅱ'}</span> ${paused ? 'Play the motion' : 'Pause the motion'}`;
      if (paused) cancelAnimationFrame(raf); else start();
    });
  }

  const moods = {
    indie: { title: 'Somewhere in-between', copy: "For the nights that don't need a plan. Just a good room and the right sound.", genre: 'indie', hz: '432' },
    electric: { title: 'Out of the ordinary', copy: 'For curious minds, unexpected rhythms and rooms that move differently.', genre: 'electronic', hz: '528' },
    afterdark: { title: 'After the hours', copy: 'For slow-burning sets, warm vocals and the city after dark.', genre: 'r-and-b', hz: '396' },
    loud: { title: 'Feel it all the way', copy: 'For loud guitars, close stages and the kind of night you remember.', genre: 'rock', hz: '639' }
  };
  const moodButtons = [...document.querySelectorAll('.mood-option')];
  function chooseMood(button) {
    const mood = moods[button.dataset.mood]; if (!mood) return;
    moodButtons.forEach(b => { const active = b === button; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
    document.getElementById('mood-index').textContent = `${button.dataset.number} / 04`;
    document.getElementById('mood-result-title').textContent = mood.title;
    document.getElementById('mood-result-copy').textContent = mood.copy;
    document.getElementById('mood-explore').href = `discover.php?genre=${encodeURIComponent(mood.genre)}`;
    document.getElementById('frequency-value').textContent = mood.hz;
  }
  moodButtons.forEach((button, index) => { button.setAttribute('aria-pressed', String(index === 0)); button.addEventListener('click', () => chooseMood(button)); });

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
    revealEls.forEach(el => observer.observe(el));
  } else revealEls.forEach(el => el.classList.add('visible'));
})();
