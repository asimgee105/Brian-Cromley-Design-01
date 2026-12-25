/* Pieces join while the photo is still on screen, then it stays one clean image. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pieces = [
    { c: 0, r: 0, x: -0.72, y: -0.85, rx: -18, ry: 16 },
    { c: 1, r: 0, x: 0.02, y: -1.05, rx: 16, ry: -4 },
    { c: 2, r: 0, x: 0.74, y: -0.8, rx: -12, ry: -18 },
    { c: 0, r: 1, x: -0.78, y: 0.72, rx: 14, ry: 12 },
    { c: 1, r: 1, x: 0.04, y: 0.95, rx: -10, ry: 6 },
    { c: 2, r: 1, x: 0.8, y: 0.68, rx: 12, ry: -16 }
  ];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const stages = [];

  function contentBox(img) {
    const nw = img.naturalWidth || 1;
    const nh = img.naturalHeight || 1;
    const w = img.clientWidth;
    const h = img.clientHeight;
    const style = getComputedStyle(img);
    const fit = style.objectFit || "contain";
    const scale = fit === "cover" ? Math.max(w / nw, h / nh) : Math.min(w / nw, h / nh);
    const dw = nw * scale;
    const dh = nh * scale;
    const pos = style.objectPosition || "center bottom";
    const left = pos.includes("left") ? 0 : pos.includes("right") ? w - dw : (w - dw) / 2;
    const top = pos.includes("top") ? 0 : pos.includes("bottom") ? h - dh : (h - dh) / 2;
    return {
      left: img.offsetLeft + left,
      top: img.offsetTop + top,
      width: Math.max(1, dw),
      height: Math.max(1, dh)
    };
  }

  function build(img) {
    if (!img.parentElement || img.dataset.assembled) return;
    img.dataset.assembled = "1";
    const stage = document.createElement("div");
    stage.className = "assemble-stage";
    stage.setAttribute("aria-hidden", "true");
    const src = img.currentSrc || img.src;
    pieces.forEach((piece) => {
      const slice = document.createElement("div");
      slice.className = "assemble-piece";
      slice.style.setProperty("--c", piece.c);
      slice.style.setProperty("--r", piece.r);
      slice.style.backgroundImage = "url('" + src + "')";
      stage.appendChild(slice);
    });
    img.parentElement.appendChild(stage);
    img.parentElement.classList.add("assemble-host");
    const pinned = img.classList.contains("hero-portrait") || img.getBoundingClientRect().top < window.innerHeight * 0.95;
    stages.push({
      img,
      stage,
      shown: reduce || pinned ? 1 : 0,
      pinned,
      slices: [...stage.children]
    });
  }

  function goal(stage) {
    if (reduce) return 1;
    const rect = stage.getBoundingClientRect();
    const view = window.innerHeight || 1;
    if (rect.height < 8) return 1;
    // Join while the picture is still in front of the viewer.
    // Apart near the bottom of the screen, locked once it sits in the middle.
    const start = view * 0.9;
    const end = view * 0.46;
    return clamp((start - rect.top) / (start - end), 0, 1);
  }

  function place(item) {
    const box = contentBox(item.img);
    item.stage.style.left = box.left + "px";
    item.stage.style.top = box.top + "px";
    item.stage.style.width = box.width + "px";
    item.stage.style.height = box.height + "px";
  }

  function paint() {
    let moving = false;
    stages.forEach((item) => {
      if (item.pinned) {
        item.shown = 1;
        item.stage.classList.add("is-locked");
        item.img.classList.remove("is-assembling");
        return;
      }
      place(item);
      const target = goal(item.stage);
      item.shown += (target - item.shown) * (reduce ? 1 : 0.14);
      if (Math.abs(target - item.shown) > 0.01) moving = true;
      const p = reduce ? 1 : item.shown;
      const locked = p > 0.97;
      item.stage.classList.toggle("is-locked", locked);
      item.img.classList.toggle("is-assembling", !locked);
      const spread = Math.min(item.stage.offsetWidth || 240, 280);
      item.slices.forEach((slice, i) => {
        const piece = pieces[i];
        const k = 1 - p;
        const x = piece.x * spread * 0.34 * k;
        const y = piece.y * spread * 0.3 * k;
        const z = 80 * k;
        slice.style.transform =
          "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) + "px) " +
          "rotateX(" + (piece.rx * k).toFixed(1) + "deg) rotateY(" + (piece.ry * k).toFixed(1) + "deg)";
      });
    });
    return moving;
  }

  let running = false;
  function loop() {
    const moving = paint();
    if (moving) requestAnimationFrame(loop);
    else running = false;
  }
  function kick() {
    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  }

  function start() {
    document.querySelectorAll("img").forEach((img) => {
      if (/brian-portrait/i.test(img.getAttribute("src") || "")) build(img);
    });
    kick();
  }

  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
