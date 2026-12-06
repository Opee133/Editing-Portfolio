// Prototype-only: switches the contact block between the three end actions so
// they can be compared in place. Remembers the pick across prototypes.
(() => {
  const KEY = "ydan-proto-cta";
  let pick = "email";
  try { pick = localStorage.getItem(KEY) || "email"; } catch (e) {}

  const apply = (v) => {
    document.querySelectorAll("[data-cta]").forEach((el) => (el.dataset.active = v));
    document.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pick === v)));
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]");
    if (!b) return;
    pick = b.dataset.pick;
    try { localStorage.setItem(KEY, pick); } catch (e) {}
    apply(pick);
  });
  apply(pick);
})();

// Shared helpers for prototypes
window.TC = {
  // seconds -> HH:MM:SS:FF at given fps
  fmt(sec, fps = 30) {
    const f = Math.floor(sec * fps);
    const ff = f % fps, s = Math.floor(f / fps) % 60, m = Math.floor(f / fps / 60) % 60, h = Math.floor(f / fps / 3600);
    const p = (n) => String(n).padStart(2, "0");
    return `${p(h)}:${p(m)}:${p(s)}:${p(ff)}`;
  },
  // deterministic pseudo-random for waveforms, so every load draws the same audio
  rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); },
  wave(svg, { seed = 1, bars = 120, color = "currentColor", gap = 1 } = {}) {
    const r = TC.rng(seed), w = 1000, h = 100, bw = w / bars;
    let d = "";
    for (let i = 0; i < bars; i++) {
      const env = 0.35 + 0.65 * Math.abs(Math.sin(i / bars * Math.PI * 3 + seed));
      const a = Math.max(4, r() * env * h * 0.95);
      d += `<rect x="${(i * bw).toFixed(2)}" y="${((h - a) / 2).toFixed(2)}" width="${Math.max(0.5, bw - gap).toFixed(2)}" height="${a.toFixed(2)}" rx="0.5"/>`;
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("fill", color);
    svg.innerHTML = d;
  },
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
