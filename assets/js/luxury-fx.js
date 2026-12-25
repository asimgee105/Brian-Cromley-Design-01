/* Global Empire Dream Team — Luxury 3D Motion & Interactive FX */
(function () {
  // 1. Subtle 3D Gold & Royal Blue Particle Constellation Canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'luxury-particles';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w, h, particles = [];
  const count = window.innerWidth < 768 ? 28 : 56;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.9 + 0.6,
      color: Math.random() > 0.42 ? 'rgba(247, 226, 156, 0.62)' : 'rgba(96, 213, 255, 0.55)'
    });
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(212, 166, 74, ${(1 - dist / 130) * 0.14})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();

  // 2. Interactive 3D Perspective Tilt on Cards
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiltTargets = document.querySelectorAll('.lux-video-card, .learn-card, .event-card, .testimonial-placeholder, .video-slot, .award-pill, .insight-card, .philosophy-card, .milestone');
  if (!reduce) {
    tiltTargets.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y - rect.height / 2) / rect.height) * -6;
        const ry = ((x - rect.width / 2) / rect.width) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 3. Video Showcase Modal Handler
  const modal = document.getElementById('lux-video-modal');
  const modalTitle = document.getElementById('lux-modal-title');
  const modalDesc = document.getElementById('lux-modal-desc');
  const closeBtn = document.getElementById('lux-modal-close');

  if (modal) {
    document.querySelectorAll('.lux-video-card').forEach(card => {
      card.addEventListener('click', () => {
        const href = card.getAttribute('data-href');
        if (href) {
          window.location.href = href;
          return;
        }
        modalTitle.textContent = card.getAttribute('data-title') || 'Video Showcase';
        modalDesc.textContent = card.getAttribute('data-desc') || 'This featured video slot is ready for your official MP4 or YouTube embed.';
        modal.classList.add('open');
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  }
})();
