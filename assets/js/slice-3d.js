/* Scroll-driven 3D: Brian's portrait splits into six pieces, then locks into one sharp image. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pieces = [
    { c: 0, r: 0, x: -1.15, y: -1.35, z: 140, rx: -32, ry: 28 },
    { c: 1, r: 0, x: 0.05, y: -1.7, z: 90, rx: 26, ry: -6 },
    { c: 2, r: 0, x: 1.2, y: -1.2, z: 150, rx: -18, ry: -30 },
    { c: 0, r: 1, x: -1.25, y: 1.15, z: 110, rx: 22, ry: 24 },
    { c: 1, r: 1, x: 0.08, y: 1.55, z: 70, rx: -14, ry: 8 },
    { c: 2, r: 1, x: 1.28, y: 1.05, z: 130, rx: 20, ry: -26 }
  ];

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const stages = [];

  function build(img, mode) {
    const parent = img.parentElement;
    if (!parent || parent.querySelector(".slice-stage")) return;
    parent.classList.add("slice-host");
    const stage = document.createElement("div");
    stage.className = "slice-stage";
    stage.setAttribute("aria-hidden", "true");
    pieces.forEach((piece) => {
      const slice = document.createElement("div");
      slice.className = "slice-piece";
      slice.style.setProperty("--c", piece.c);
      slice.style.setProperty("--r", piece.r);
      const copy = document.createElement("img");
      copy.src = img.currentSrc || img.src;
      copy.alt = "";
      copy.draggable = false;
      slice.appendChild(copy);
      stage.appendChild(slice);
    });
    parent.appendChild(stage);
    img.classList.add("is-sliced");
    stages.push({ img, stage, mode, slices: [...stage.children] });
  }

  const images = [...document.querySelectorAll("img")].filter((img) =>
    /brian-portrait/i.test(img.getAttribute("src") || "")
  );
  images.forEach((img, index) => build(img, index === 0 ? "top" : "enter"));

  function place(item) {
    const img = item.img;
    item.stage.style.width = img.offsetWidth + "px";
    item.stage.style.height = img.offsetHeight + "px";
    item.stage.style.left = img.offsetLeft + "px";
    item.stage.style.top = img.offsetTop + "px";
  }

  function progress(item) {
    if (reduce) return 1;
    if (item.mode === "top") {
      const range = Math.max(340, window.innerHeight * 0.7);
      return clamp(window.scrollY / range, 0, 1);
    }
    const rect = item.stage.getBoundingClientRect();
    const start = window.innerHeight * 0.92;
    const end = window.innerHeight * 0.46;
    return clamp((start - rect.top) / (start - end), 0, 1);
  }

  function paint() {
    const view = window.innerHeight || 1;
    stages.forEach((item) => {
      place(item);
      const p = progress(item);
      const spread = item.stage.offsetWidth || 280;
      item.stage.classList.toggle("is-locked", p > 0.985);
      item.slices.forEach((slice, i) => {
        const piece = pieces[i];
        const k = 1 - p;
        const x = piece.x * spread * 0.42 * k;
        const y = piece.y * spread * 0.34 * k;
        const z = piece.z * k;
        slice.style.transform =
          "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px," + z.toFixed(2) + "px)" +
          " rotateX(" + (piece.rx * k).toFixed(2) + "deg)" +
          " rotateY(" + (piece.ry * k).toFixed(2) + "deg)";
        slice.style.opacity = String(0.55 + 0.45 * p);
      });
      if (item.mode === "top" && !reduce) {
        const range = Math.max(340, view * 0.7);
        const extra = Math.max(0, window.scrollY - range);
        const lift = Math.min(90, extra * 0.22);
        item.stage.style.translate = "0 " + (-lift).toFixed(2) + "px";
      } else {
        item.stage.style.translate = "0 0";
      }
    });

    if (!reduce) {
      document.querySelectorAll("main > section").forEach((section) => {
        if (section.classList.contains("hero")) {
          section.style.translate = "";
          section.style.rotate = "";
          return;
        }
        const rect = section.getBoundingClientRect();
        const delta = (rect.top + rect.height * 0.35) / view - 0.5;
        const shift = clamp(delta, -1.2, 1.2);
        section.style.translate = "0 " + (shift * -34).toFixed(2) + "px 0";
        section.style.rotate = "x " + (shift * 4).toFixed(2) + "deg";
      });
    }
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
  if (document.readyState === "complete") requestPaint();
  else window.addEventListener("load", requestPaint);
  requestPaint();
})();
