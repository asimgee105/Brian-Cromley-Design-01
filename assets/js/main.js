(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-scroll-motion');

  // A slim reading-progress indicator helps visitors understand the long-form pages.
  const header = document.querySelector('.site-header');
  if (header && !document.querySelector('.scroll-progress')) {
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<span></span>';
    header.appendChild(progress);
  }

  // Assign a motion language to each component so different content blocks
  // enter from directions and styles that complement their layout.
  const groups = [
    '.value-strip', '.mini-feature-grid', '.learn-grid', '.timeline-track',
    '.event-grid', '.testimonial-grid', '.media-grid', '.principle-grid',
    '.achievement-grid', '.gallery-grid', '.platform-grid', '.info-grid',
    '.roadmap-grid', '.prejoin-grid', '.community-gallery', '.media-category-grid',
    '.faq-list', '.tutorial-list', '.contact-actions'
  ].join(',');

  const has = (el, ...names) => names.some(name => el.classList.contains(name));

  function motionFor(el, index = 0) {
    const c = el.classList;
    if (has(el, 'hero-portrait-wrap', 'about-portrait')) return 'portrait-in';
    if (has(el, 'hero-copy', 'inner-hero-copy', 'section-heading')) return 'rise-in';
    if (has(el, 'hero-awards', 'insight-card', 'qr-panel')) return 'glow-in';
    if (has(el, 'value-strip')) return 'flip-in';
    if (has(el, 'intro-media', 'inner-hero-art', 'topic-art', 'media-scene')) return 'drift-left';
    if (has(el, 'intro-text', 'about-copy', 'topic-copy', 'contact-information', 'contact-preview-copy', 'join-intro-copy', 'referral-copy')) return 'drift-right';
    if (has(el, 'philosophy-card', 'principle-card')) return index % 2 ? 'drift-right' : 'tilt-left';
    if (has(el, 'business-feature-card', 'platform-card')) return index % 2 ? 'tilt-right' : 'tilt-left';
    if (has(el, 'learn-card', 'achievement-card', 'info-card', 'roadmap-card', 'prejoin-card')) return index % 2 ? 'tilt-right' : 'tilt-left';
    if (has(el, 'milestone', 'milestone-row')) return 'rise-in';
    if (has(el, 'event-card', 'community-tile', 'gallery-placeholder', 'media-category')) return index % 2 ? 'clip-right' : 'clip-left';
    if (has(el, 'testimonial-placeholder')) return index % 2 ? 'flip-right' : 'flip-left';
    if (has(el, 'video-slot')) return 'zoom-in';
    if (has(el, 'join-banner', 'cta-wide')) return 'zoom-in';
    if (has(el, 'contact-form')) return 'clip-right';
    if (has(el, 'faq-item')) return index % 2 ? 'drift-right' : 'drift-left';
    if (has(el, 'tutorial-row')) return 'drift-right';
    if (has(el, 'contact-actions')) return 'rise-in';
    return ['rise-in', 'drift-left', 'drift-right', 'zoom-in'][index % 4];
  }

  function applySectionLayout(section, index) {
    const classNames = section.classList;
    let layout = 'editorial';
    if (classNames.contains('hero')) layout = 'hero-stage';
    else if (section.querySelector('.intro-grid, .about-story-grid, .topic-layout, .contact-page-grid')) layout = 'split-story';
    else if (section.querySelector('.timeline-track, .milestone-row')) layout = 'timeline';
    else if (section.querySelector('.event-grid, .community-gallery, .gallery-grid')) layout = 'visual-gallery';
    else if (section.querySelector('.testimonial-grid, .testimonial-placeholder')) layout = 'quote-wall';
    else if (section.querySelector('.learn-grid, .principle-grid, .achievement-grid, .roadmap-grid, .prejoin-grid')) layout = 'card-composition';
    else if (section.querySelector('.platform-grid, .business-feature-card')) layout = 'business-showcase';
    else if (section.querySelector('.media-grid, .video-slot, .tutorial-row')) layout = 'media-stage';
    else if (section.querySelector('.join-banner, .qr-panel')) layout = 'conversion-stage';
    else if (section.querySelector('.contact-form, .contact-actions')) layout = 'contact-stage';
    else layout = index % 2 ? 'editorial-offset' : 'editorial';
    section.dataset.scrollLayout = layout;
    section.dataset.sectionIndex = String(index + 1);
    section.classList.add('scroll-section');
  }

  const sections = [...document.querySelectorAll('main > section')];
  sections.forEach(applySectionLayout);

  // Include the footer in the same reveal sequence so the final content
  // animates in and reverses out just like the main page sections.
  document.querySelectorAll('.footer-main > div, .risk-line, .footer-bottom').forEach((el, i) => {
    el.classList.add('reveal');
    if (!el.dataset.motion) el.dataset.motion = i % 2 ? 'drift-right' : 'drift-left';
  });

  document.querySelectorAll('.hero-portrait-wrap, .about-portrait, .inner-hero-art, .hero-copy, .hero-awards').forEach((el) => {
    el.classList.add('reveal', 'visible');
  });
  const revealItems = [...document.querySelectorAll('.reveal')];
  revealItems.forEach((el, i) => {
    if (!el.dataset.motion) el.dataset.motion = motionFor(el, i);
    el.style.setProperty('--motion-delay', '0ms');
    el.setAttribute('data-motion-ready', 'true');
  });

  // Stagger sibling cards as they arrive; every card still occupies its own
  // layout position, so content never overlaps or jumps to an arbitrary spot.
  document.querySelectorAll(groups).forEach(group => {
    const items = [...group.querySelectorAll('.reveal')].filter(el => el.closest(groups) === group);
    items.forEach((el, index) => {
      el.style.setProperty('--motion-delay', `${Math.min(index, 6) * 85}ms`);
      if (!el.dataset.motion) el.dataset.motion = motionFor(el, index);
    });
  });

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(el => el.classList.add('visible'));
    sections.forEach(el => el.classList.add('is-in-view'));
  } else {
    // Keep observing elements permanently: entering the viewport adds
    // .visible; leaving it removes the class. CSS transitions therefore play
    // in reverse when the visitor scrolls back up.
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('visible', entry.isIntersecting);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px'
    });
    revealItems.forEach(el => revealObserver.observe(el));

    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      });
    }, { threshold: 0.08, rootMargin: '-12% 0px -12% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Mobile navigation.
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const expanded = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(expanded));
      menuButton.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    }));
  }

  // Update the year and active link consistently on every page.
  document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());
  const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-links a').forEach(link => {
    const file = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
    const active = file === currentFile;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  // Reading progress and compact sticky-header state.
  const progressBar = document.querySelector('.scroll-progress span');
  let scrollQueued = false;
  function updateScrollUI() {
    const scroller = document.scrollingElement || document.body;
    const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const y = scroller.scrollTop || window.scrollY || 0;
    const progress = Math.min(100, Math.max(0, (y / maxScroll) * 100));
    if (progressBar) progressBar.style.transform = `scaleX(${progress / 100})`;
    if (header) header.classList.toggle('is-scrolled', y > 18);
    scrollQueued = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true, capture: true });
  updateScrollUI();

  // FAQ accordion.
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const open = item.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
    });
  });

  // Demo website assistant. It only displays prewritten answers; no live AI call.
  const chatPanel = document.querySelector('.chat-panel');
  const chatToggle = document.querySelector('.chat-toggle');
  const openChatButtons = document.querySelectorAll('.open-chat');
  const closeChat = document.querySelector('.chat-close');
  const setChat = open => {
    if (!chatPanel) return;
    chatPanel.classList.toggle('open', open);
    chatPanel.setAttribute('aria-hidden', String(!open));
    if (chatToggle) chatToggle.setAttribute('aria-expanded', String(open));
  };
  if (chatToggle) chatToggle.addEventListener('click', () => setChat(!chatPanel.classList.contains('open')));
  openChatButtons.forEach(button => button.addEventListener('click', () => setChat(true)));
  if (closeChat) closeChat.addEventListener('click', () => setChat(false));
  if (chatPanel) chatPanel.querySelectorAll('[data-chat-answer]').forEach(button => {
    button.addEventListener('click', () => {
      const answer = chatPanel.querySelector('.chat-answer');
      if (answer) answer.textContent = button.dataset.chatAnswer;
    });
  });

  // Clearly labelled preview-only enquiry forms.
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const status = form.querySelector('.form-status');
      if (status) status.textContent = 'Design preview only — this form is not connected to email or a database. No information was sent or stored.';
      form.reset();
    });
  });

  // Avoid accidentally playing several demo videos simultaneously if real assets
  // are added later to this static preview.
  document.querySelectorAll('video').forEach(video => {
    video.addEventListener('play', () => {
      document.querySelectorAll('video').forEach(other => {
        if (other !== video) other.pause();
      });
    });
  });
})();
