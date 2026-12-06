// Round 2 kit: the zoom renderer plus the Workflow interactives.
(() => {
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const win = (x, a, b, c, d) => ss(a, b, x) * (1 - ss(c, d, x));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const root = document.documentElement;

  // Resolve --accent (an hsl() that the grade wheel changes) to rgb numbers for the canvas
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;width:0;height:0;color:var(--accent)";
  document.documentElement.appendChild(probe);
  let ACC = [76, 130, 255];
  const readAccent = () => { const m = getComputedStyle(probe).color.match(/[\d.]+/g); if (m) ACC = m.slice(0, 3).map(Number); };
  const acc = (a = 1) => `rgba(${ACC[0]},${ACC[1]},${ACC[2]},${a})`;
  readAccent();
  addEventListener("gradechange", readAccent);

  /* ---------------- Zoom renderer ----------------
     q in 0..1: 0 is the whole 60s project, 1 is frame one of the reel filling the screen. */
  function zoom(canvas) {
    const ctx = canvas.getContext("2d");
    const FPS = 30, TOTAL_F = 1800;
    const CLIPS = [
      { s: 0, e: 180, n: "Hook_Test.mov" },
      { s: 180, e: 540, n: "Talking_Head.mov" },
      { s: 540, e: 1440, n: "Reel_03.mov", target: true },
      { s: 1440, e: 1800, n: "Outro.mov" },
    ];
    const T = CLIPS[2];
    let W = 0, H = 0;
    function size() {
      const d = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    function draw(q) {
      const baseW = W * 0.88, basePPF = baseW / TOTAL_F, zMax = W / basePPF;
      const z = Math.exp(Math.log(zMax) * ss(0.1, 0.9, q));
      const ppf = basePPF * z;
      const focus = TOTAL_F / 2 + (T.s + 0.5 - TOTAL_F / 2) * ss(0.1, 0.55, q);
      const x0 = W / 2 - focus * ppf;
      const fill = ss(0.72, 0.95, q);
      const bandH = 54 + (H - 54) * fill;
      const y = (H * 0.62 - 27) * (1 - fill);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#16181B"; ctx.fillRect(0, y - 26, W, 26);
      ctx.fillStyle = "#98A0AA"; ctx.font = "500 10px Geist Mono, monospace";
      const stepF = [1, 2, 5, 10, 15, 30, 60, 150, 300, 600].find((s) => s * ppf > 90) || 600;
      for (let f = Math.max(0, Math.floor(-x0 / ppf / stepF) * stepF); f <= TOTAL_F; f += stepF) {
        const x = x0 + f * ppf; if (x > W) break;
        ctx.fillRect(x, y - 26, 1, 26); ctx.fillText(TC.fmt(f / FPS).slice(3), x + 4, y - 9);
      }
      CLIPS.forEach((c) => {
        const a = Math.max(-10, x0 + c.s * ppf), b = Math.min(W + 10, x0 + c.e * ppf);
        if (b < 0 || a > W) return;
        ctx.fillStyle = c.target ? acc(1) : "#34507A"; ctx.fillRect(a + 1, y, b - a - 2, bandH);
        if (b - a > 120 && ppf < 4) { ctx.fillStyle = c.target ? "rgba(5,8,18,.85)" : "#EAF0F8"; ctx.font = "500 11px Geist Mono, monospace"; ctx.fillText(c.n, a + 10, y + 18); }
      });
      if (ppf > 2.5) {
        const f0 = Math.max(0, Math.floor(-x0 / ppf)), f1 = Math.min(TOTAL_F, Math.ceil((W - x0) / ppf));
        for (let f = f0; f <= f1; f++) {
          const x = x0 + f * ppf, inReel = f >= T.s && f < T.e;
          if (inReel && ppf > 90) {
            const k = Math.min(1, (ppf - 90) / 300);
            ctx.fillStyle = `rgba(13,14,16,${0.9 * k})`; ctx.fillRect(x, y, ppf, bandH);
            const fh = bandH * 0.78, fw = Math.min(ppf * 0.8, fh * 9 / 16), fx = x + (ppf - fw) / 2, fy = y + (bandH - fh) / 2;
            const g = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
            g.addColorStop(0, acc(0.6 * k)); g.addColorStop(1, `rgba(30,33,37,${k})`);
            ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
            if (k > 0.5 && fw > 120) { ctx.fillStyle = "rgba(152,160,170,.9)"; ctx.font = "500 11px Geist Mono, monospace"; ctx.fillText("placeholder frame", fx + 10, fy + fh - 12); }
          }
          ctx.fillStyle = "rgba(5,8,18,.55)"; ctx.fillRect(x, y, Math.max(1, Math.min(2, ppf * 0.08)), bandH);
          if (ppf > 46 && inReel) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `600 ${Math.min(14, 10 + ppf / 60)}px Geist Mono, monospace`; ctx.fillText("F" + String(f - T.s + 1).padStart(3, "0"), x + 8, y + bandH - 12); }
        }
      }
      const px = W / 2;
      ctx.fillStyle = acc(1); ctx.fillRect(Math.round(px), y - 34, 2, bandH + 34);
      ctx.beginPath(); ctx.moveTo(px - 6, y - 34); ctx.lineTo(px + 8, y - 34); ctx.lineTo(px + 1, y - 24); ctx.fill();
      return { tc: TC.fmt(Math.max(0, (px - x0) / ppf) / FPS), z: z < 10 ? z.toFixed(1) + "×" : Math.round(z) + "×" };
    }
    size();
    return { size, draw };
  }

  /* ---------------- Grade wheel: one control, every colour ---------------- */
  function grade(wheel, dot, h0, s0) {
    let hue = h0, sat = s0;
    function set(h, s) {
      hue = (h + 360) % 360; sat = clamp(s);
      root.style.setProperty("--h", hue.toFixed(1));
      root.style.setProperty("--s", Math.round(45 + sat * 50) + "%");
      const a = hue * Math.PI / 180, r = sat * 50;
      dot.style.left = 50 + Math.cos(a) * r + "%"; dot.style.top = 50 + Math.sin(a) * r + "%";
      wheel.setAttribute("aria-valuenow", Math.round(hue));
      dispatchEvent(new Event("gradechange"));
    }
    const fromPointer = (e) => { const b = wheel.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; set(Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y) / (b.width / 2)); };
    wheel.addEventListener("pointerdown", (e) => { wheel.setPointerCapture(e.pointerId); fromPointer(e); });
    wheel.addEventListener("pointermove", (e) => { if (wheel.hasPointerCapture(e.pointerId)) fromPointer(e); });
    wheel.addEventListener("keydown", (e) => { const d = { ArrowRight: [8, 0], ArrowLeft: [-8, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (d) { e.preventDefault(); set(hue + d[0], sat + d[1]); } });
    set(h0, s0);
  }

  /* ---------------- Audio meters: follow scroll velocity ---------------- */
  // src: optional () => 0..1 live audio level; the meters show whichever is louder
  function meters(l, r, src) {
    if (TC.reduced) return;
    let last = scrollY, lv = 0.05;
    (function tick() {
      const v = Math.abs(scrollY - last); last = scrollY;
      lv = Math.max(lv * 0.88, Math.min(1, 0.05 + v / 50), src ? src() : 0);
      l.style.setProperty("--lv", lv.toFixed(3)); r.style.setProperty("--lv", Math.max(0.04, lv * 0.9).toFixed(3));
      requestAnimationFrame(tick);
    })();
  }

  /* ---------------- Clip assembly: clips fly into their slots ---------------- */
  function assembly(host, section) {
    const V = [["Hook.mov", 0, 12, true], ["Talk_A.mov", 12, 24], ["Broll_02.mov", 36, 14], ["Talk_B.mov", 50, 24], ["Loop_End.mov", 74, 26]];
    host.innerHTML = '<div class="asm__lane"></div><div class="asm__lane a"></div>';
    const [lv, la] = host.children;
    const clips = V.map(([n, s, d, hero]) => { const c = document.createElement("div"); c.className = "asm__clip" + (hero ? " hero" : ""); c.textContent = n; c.style.left = s + "%"; c.style.width = d - 0.4 + "%"; lv.appendChild(c); return c; });
    const a = document.createElement("div"); a.className = "asm__clip"; a.textContent = "VO_Music_Mix.wav"; a.style.cssText = "left:0;width:100%"; la.appendChild(a);
    return () => {
      const vh = innerHeight, p = clamp((scrollY + vh - section.offsetTop) / (vh * 1.0));
      clips.forEach((c, i) => { const k = clamp(p * 1.7 - i * 0.13), e = 1 - Math.pow(1 - k, 3); c.style.transform = `translateX(${(1 - e) * (140 + i * 40)}%)`; c.style.opacity = k > 0 ? 1 : 0; });
      a.style.transform = `scaleX(${clamp(p * 1.3)})`;
    };
  }

  /* ---------------- Render ending: completes into the contacts ---------------- */
  function render(section, bar, pct, meta, done) {
    let complete = false;
    return () => {
      const vh = innerHeight, rp = clamp((scrollY + vh - section.offsetTop - vh * 0.2) / (vh * 0.6));
      bar.style.setProperty("--rp", rp); pct.textContent = Math.round(rp * 100) + "%";
      const now = rp >= 0.999;
      if (now !== complete) {
        complete = now;
        meta.textContent = now ? "1080×1920 · 30 fps · H.264 · render complete" : "1080×1920 · 30 fps · H.264 · rendering";
        done.classList.toggle("on", now);
      }
    };
  }

  /* ---------------- Razor cuts ---------------- */
  function cuts() {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("seen")), { threshold: 0.25 });
    document.querySelectorAll(".cut").forEach((c) => io.observe(c));
  }
  function flash() { const f = document.querySelector(".flashframe"); if (!f || TC.reduced) return; f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
  function jolt() { if (TC.reduced) return; document.body.classList.remove("jolt"); void document.body.offsetWidth; document.body.classList.add("jolt"); }

  // Smooth programmatic scroll the page can cancel
  function tweenTo(y, ms, done) {
    const y0 = scrollY, t0 = performance.now(), ease = (t) => 1 - Math.pow(1 - t, 3);
    let live = true;
    (function step(now) {
      if (!live) return;
      const k = ms <= 0 ? 1 : clamp((now - t0) / ms);
      scrollTo(0, y0 + (y - y0) * ease(k));
      if (k < 1) requestAnimationFrame(step); else done && done();
    })(t0);
    return () => (live = false);
  }

  window.Kit = { ss, win, clamp, zoom, grade, meters, assembly, render, cuts, flash, jolt, tweenTo };
})();
