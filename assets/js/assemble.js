/* The introduction portrait splits into six pieces, then locks back into one photo. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pieces = [
    { c: 0, r: 0, x: -1.1, y: -1.15, rx: -16, ry: 14 },
    { c: 1, r: 0, x: 0.05, y: -1.35, rx: 14, ry: -6 },
    { c: 2, r: 0, x: 1.15, y: -1.05, rx: -10, ry: -16 },
    { c: 0, r: 1, x: -1.2, y: 1.05, rx: 12, ry: 10 },
    { c: 1, r: 1, x: 0.08, y: 1.25, rx: -8, ry: 4 },
    { c: 2, r: 1, x: 1.15, y: 1.0, rx: 10, ry: -14 }
  ];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function build(img) {
    const scene = img.closest(".media-scene");
    if (!scene || img.dataset.joined) return;
    img.dataset.joined = "1";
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
    scene.appendChild(stage);
    return { img, scene, stage, slices: [...stage.children], shown: reduce ? 1 : 0 };
  }

  function place(item) {
    const scene = item.scene.getBoundingClientRect();
    const box = item.img.getBoundingClientRect();
    item.stage.style.left = (box.left - scene.left) + "px";
    item.stage.style.top = (box.top - scene.top) + "px";
    item.stage.style.width = Math.max(1, box.width) + "px";
    item.stage.style.height = Math.max(1, box.height) + "px";
  }

  function goal(scene) {
    if (reduce) return 1;
    const rect = scene.getBoundingClientRect();
    const view = window.innerHeight || 1;
    const start = view * 0.96;
    const end = view * 0.42;
    return clamp((start - rect.top) / (start - end), 0, 1);
  }

  const jobs = [];
  function start() {
    document.querySelectorAll(".media-scene img").forEach((img) => {
      const job = build(img);
      if (job) jobs.push(job);
    });
    paint();
  }

  function paint() {
    jobs.forEach((item) => {
      if (!item.img.clientWidth) return;
      place(item);
      const target = goal(item.scene);
      item.shown += (target - item.shown) * (reduce ? 1 : 0.16);
      const p = reduce ? 1 : item.shown;
      const locked = p > 0.985;
      item.stage.classList.toggle("is-locked", locked);
      item.img.classList.toggle("is-assembling", !locked);
      const spread = Math.min(item.stage.offsetWidth || 180, 220);
      item.slices.forEach((slice, i) => {
        const piece = pieces[i];
        const k = locked ? 0 : 1 - p;
        const x = piece.x * spread * 0.42 * k;
        const y = piece.y * spread * 0.36 * k;
        slice.style.transform =
          "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) " +
          "rotate(" + (piece.ry * k * 0.35).toFixed(2) + "deg)";
        slice.style.opacity = locked ? "0" : "1";
      });
    });
    requestAnimationFrame(paint);
  }

  const scroller = document.scrollingElement || window;
  scroller.addEventListener("scroll", () => {}, { passive: true });
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
