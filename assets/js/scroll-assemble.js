/* Items are offset until you scroll. They ease in from above, below and the sides, then line up. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dirs = [
    { x: "0px", y: "-120px", r: "-7deg" },
    { x: "0px", y: "130px", r: "7deg" },
    { x: "-150px", y: "18px", r: "-8deg" },
    { x: "150px", y: "18px", r: "8deg" }
  ];
  const groups = [
    ".value-strip",
    ".timeline-track",
    ".hero-qualities",
    ".event-grid",
    ".learn-grid",
    ".testimonial-grid",
    ".media-grid",
    ".lux-video-grid",
    ".mini-feature-grid",
    ".join-benefits",
    ".hero-grid",
    ".intro-grid",
    ".split-feature-grid",
    ".contact-preview-grid",
    ".contact-actions"
  ];
  const rows = [];

  function kids(group) {
    return [...group.children].filter((el) => {
      if (el.classList.contains("timeline-line")) return false;
      const tag = el.tagName;
      return tag !== "STYLE" && tag !== "SCRIPT";
    });
  }

  document.querySelectorAll(groups.join(",")).forEach((group) => {
    const items = kids(group);
    if (items.length < 2) return;
    group.classList.add("scroll-hold");
    items.forEach((el, index) => {
      const dir = dirs[index % dirs.length];
      el.classList.add("scroll-set");
      el.style.setProperty("--from-x", dir.x);
      el.style.setProperty("--from-y", dir.y);
      el.style.setProperty("--from-r", dir.r);
      el.style.setProperty("--p", reduce ? "1" : "0");
    });
    const home = group.getBoundingClientRect().top < window.innerHeight * 0.92;
    rows.push({ group, items, home });
  });

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function rawFor(row) {
    const view = window.innerHeight || 1;
    if (row.home) {
      return clamp(window.scrollY / (view * 0.38), 0, 1);
    }
    const top = row.group.getBoundingClientRect().top;
    const start = view * 0.96;
    const end = view * 0.4;
    return clamp((start - top) / (start - end), 0, 1);
  }

  function paint() {
    if (reduce) return;
    rows.forEach((row) => {
      const raw = rawFor(row);
      row.items.forEach((el, index) => {
        const stagger = index * 0.08;
        const p = ease(clamp((raw - stagger) / 0.7, 0, 1));
        el.style.setProperty("--p", p.toFixed(3));
      });
    });
  }

  let queued = false;
  function requestPaint() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      paint();
    });
  }

  window.addEventListener("scroll", requestPaint, { passive: true });
  window.addEventListener("resize", requestPaint);
  paint();
})();
