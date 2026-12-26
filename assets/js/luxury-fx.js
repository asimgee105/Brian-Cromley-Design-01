/* Global Empire Dream Team — Luxury 3D Motion & Interactive FX */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const aurora = document.createElement('div');
  aurora.className = 'scroll-aurora';
  aurora.setAttribute('aria-hidden', 'true');
  document.body.prepend(aurora);

  // Gold and blue constellation that stays behind the page.
  const canvas = document.createElement('canvas');
  canvas.id = 'luxury-particles';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0;
  let h = 0;
  let scrollY = 0;
  const particles = [];
  const count = window.innerWidth < 768 ? 22 : 48;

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
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 2.2 + 0.7,
      depth: 0.25 + Math.random() * 0.75,
      color: Math.random() > 0.45 ? 'rgba(247, 226, 156, 0.85)' : 'rgba(125, 211, 252, 0.75)'
    });
  }

  function paint() {
    const drift = reduce ? 0 : scrollY * 0.18;
    document.documentElement.style.setProperty('--aurora-y', (scrollY * 0.22) + 'px');
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reduce) {
        p.x += p.vx;
        p.y += p.vy;
      }
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const y = ((p.y - drift * p.depth) % h + h) % h;
      ctx.beginPath();
      ctx.arc(p.x, y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const qy = ((q.y - drift * q.depth) % h + h) % h;
        const dx = p.x - q.x;
        const dy = y - qy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(p.x, y);
          ctx.lineTo(q.x, qy);
          ctx.strokeStyle = 'rgba(212, 166, 74, ' + ((1 - dist / 140) * 0.22) + ')';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', () => {
    const scroller = document.scrollingElement || document.body;
    scrollY = scroller.scrollTop || window.scrollY || 0;
  }, { passive: true, capture: true });
  paint();

  // Interactive tilt on cards. Touch devices skip this.
  const tiltTargets = document.querySelectorAll('.lux-video-card, .learn-card, .event-card, .testimonial-placeholder, .video-slot, .award-pill, .insight-card, .philosophy-card, .milestone');
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    tiltTargets.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y - rect.height / 2) / rect.height) * -6;
        const ry = ((x - rect.width / 2) / rect.width) * 6;
        card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    glow.innerHTML = '<i></i>';
    document.body.appendChild(glow);
    const core = glow.querySelector('i');
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    let cx = tx;
    let cy = ty;
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });
    (function follow() {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      cx += (tx - cx) * 0.45;
      cy += (ty - cy) * 0.45;
      glow.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      core.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
      requestAnimationFrame(follow);
    })();
  }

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