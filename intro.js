// A moving interference pattern. Cache the spectral palette and wave samples
// so the per-pixel loop only needs arithmetic and a color lookup.
function liquid(canvas, motion) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return () => {};
  const n = canvas.width;
  const frame = ctx.createImageData(n, n);
  const pixels = new Uint32Array(frame.data.buffer);
  const palette = new Uint32Array(1024);
  const stops = [
    [0, 18, 19, 27],
    [150, 32, 34, 55],
    [260, 84, 91, 113],
    [385, 199, 210, 229],
    [460, 249, 249, 255],
    [490, 255, 241, 170],
    [506, 255, 137, 33],
    [519, 215, 47, 60],
    [535, 53, 65, 180],
    [549, 84, 188, 255],
    [580, 235, 250, 255],
    [633, 252, 248, 244],
    [675, 255, 198, 126],
    [705, 68, 48, 48],
    [744, 22, 21, 28],
    [850, 52, 61, 76],
    [1024, 233, 238, 255],
  ];
  for (let k = 1; k < stops.length; k++) {
    const [a, r, g, b] = stops[k - 1],
      [z, R, G, B] = stops[k];
    for (let i = a; i < z; i++) {
      const t = (i - a) / (z - a);
      palette[i] =
        0xff000000 |
        ((b + (B - b) * t) << 16) |
        ((g + (G - g) * t) << 8) |
        (r + (R - r) * t);
    }
  }
  const wave = new Float32Array(n);
  let raf = 0,
    last = -100,
    dx = 0,
    dy = 0;
  function draw(now) {
    if (motion.matches) raf = requestAnimationFrame(draw);
    if (now - last < 32) return;
    last = now;
    const t = motion.matches ? now * 0.00155 : 1.8;
    const a = 0.5 + 0.5 * Math.sin(t),
      b = Math.cos(t);
    const offset = 0.34 + 0.18 * b + 0.04 * dx;
    for (let x = 0; x < n; x++) wave[x] = Math.cos((x / n) * 4.9 + t) * 0.12;
    for (let y = 0, i = 0; y < n; y++) {
      const v = y / n;
      const bend = 0.09 * Math.sin(v * 5 - t) + 0.06 * dy;
      for (let x = 0; x < n; x++, i++) {
        const u = x / n;
        const d = v + wave[x] + bend + u * offset - 0.16;
        const e = 1.18 - u + v * 0.8 + wave[x] * 0.65;
        const f =
          0.06 +
          0.32 * d +
          (0.66 * a) / (1 + 8 * (d - 1) * (d - 1)) +
          (0.88 * (1 - a)) / (1 + 8 * e * e);
        pixels[i] = palette[Math.max(0, Math.min(1023, Math.floor(f * 940)))];
      }
    }
    ctx.putImageData(frame, 0, 0);
  }
  const move = (e) => {
    dx = e.clientX / innerWidth - 0.5;
    dy = e.clientY / innerHeight - 0.5;
  };
  const restart = () => {
    cancelAnimationFrame(raf);
    last = -100;
    draw(0);
  };
  addEventListener("pointermove", move);
  motion.addEventListener("change", restart);
  restart();
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("pointermove", move);
    motion.removeEventListener("change", restart);
  };
}

export function startIntro(dialog, motion, enabled, setSound, enter) {
  if (!dialog.open) return;
  const run = dialog.querySelector("#launch");
  const sound = dialog.querySelectorAll(".intro-sound button");
  const card = dialog.querySelector(".launch-card");
  const cleanup = liquid(dialog.querySelector("canvas"), motion);
  function reflect(on) {
    sound.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(on === (i === 0))),
    );
  }
  reflect(enabled);
  sound.forEach(
    (button, i) =>
      (button.onclick = () => {
        reflect(i === 0);
        setSound(i === 0);
      }),
  );
  function finish(skip) {
    if (!dialog.open) return;
    cleanup();
    dialog.close();
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main").focus({ preventScroll: true });
    if (motion.matches && !skip) {
      document.querySelector(".hero-type").animate(
        [
          { opacity: 0, transform: "translateY(12px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 440, easing: "ease-out" },
      );
    }
    enter();
  }
  dialog.oncancel = (e) => {
    e.preventDefault();
    finish(true);
  };
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    finish(false);
  };
  dialog.querySelector("#skip-intro").onclick = () => finish(true);
  dialog.onkeydown = (e) => {
    if (e.key === "Enter" && !e.repeat && e.target === dialog) {
      e.preventDefault();
      run.click();
    }
  };
  run.focus({ preventScroll: true });
  if (motion.matches)
    card.animate(
      [
        { opacity: 0, scale: ".96" },
        { opacity: 1, scale: "1" },
      ],
      { duration: 440, easing: "ease-out" },
    );
}
