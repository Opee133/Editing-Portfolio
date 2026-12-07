// Smoothness layer: inertial scrolling (Lenis), line reveals for headings, and the reading emphasis
// (word brightening + marker sweeps), scrubbed by scroll inside pinned sections.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const expoOut = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const span = (x, a, b) => clamp((x - a) / (b - a));

  /* ---------- Inertial scroll ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, easing: expoOut, smoothWheel: true, syncTouch: false, wheelMultiplier: 1, touchMultiplier: 1.5 });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function scrollToY(y, { duration = 0.8, easing = expoOut, onComplete } = {}) {
    if (lenis) {
      let done = false;
      lenis.scrollTo(y, { duration, easing, force: true, onComplete: () => { done = true; onComplete && onComplete(); } });
      return () => { if (!done) lenis.scrollTo(lenis.scroll, { immediate: true, force: true }); };
    }
    scrollTo(0, y); onComplete && onComplete(); return () => {};
  }

  /* ---------- Tokenising text while keeping <mark> and <br> ---------- */
  // Returns [{w, mk}] where mk is true for words inside a marker, plus {br:true} for line breaks.
  function tokens(el) {
    const out = [];
    el.childNodes.forEach((n) => {
      if (n.nodeName === "BR") out.push({ br: true });
      else if (n.nodeName === "MARK") n.textContent.trim().split(/\s+/).forEach((w) => out.push({ w, mk: true, id: n.id }));
      else n.textContent.split(/\s+/).forEach((w) => w && out.push({ w, mk: false }));
    });
    return out;
  }
  // Render tokens, wrapping each consecutive run of marked words in one <mark>
  function render(list, wordHtml) {
    const parts = []; let run = null;
    const flush = () => { if (run) { parts.push(`<mark class="mk"${run.id ? ` id="${run.id}"` : ""}>${run.items.join(" ")}</mark>`); run = null; } };
    list.forEach((t) => {
      if (t.br) { flush(); parts.push("<br>"); return; }
      const h = wordHtml(t);
      if (t.mk) { if (!run) run = { id: t.id, items: [] }; run.items.push(h); }
      else { flush(); parts.push(h); }
    });
    flush();
    return parts.join(" ").replace(/ ?<br> ?/g, "<br>");
  }

  /* ---------- Heading line reveals (markers survive the split) ---------- */
  function splitLines(el) {
    if (!el.dataset.src) el.dataset.src = el.innerHTML;
    el.innerHTML = el.dataset.src;
    const label = el.textContent.replace(/\s+/g, " ").trim();
    const tk = tokens(el);
    el.innerHTML = render(tk, (t) => `<span class="w">${t.w}</span>`);
    const lines = []; let top = null;
    el.querySelectorAll(".w").forEach((w, i) => {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(tk.filter((t) => !t.br)[i]);
    });
    el.setAttribute("aria-label", label);
    el.innerHTML = lines.map((ln, i) => `<span class="ln" aria-hidden="true" style="--i:${i}"><span>${render(ln, (t) => t.w)}</span></span>`).join("");
    el.classList.add("split");
  }
  function prepareHeadings() { document.querySelectorAll(".cut h2.in").forEach((h) => { h.classList.remove("in"); splitLines(h); }); }
  let lastW = innerWidth;
  addEventListener("resize", () => {
    if (Math.abs(innerWidth - lastW) < 40) return; lastW = innerWidth;
    document.querySelectorAll("h2.split").forEach((h) => splitLines(h));
    collect(); update();
  });

  /* ---------- Reading emphasis ---------- */
  // Inside a pinned section, its scroll-through (0..1) drives, in order:
  //   heading marker (if any) -> word brightening of the paragraph -> paragraph markers as the reading reaches them.
  // Outside pins, the same runs from the element's position on screen.
  function prepParagraphs() {
    if (reduced) return;
    document.querySelectorAll("[data-hl]").forEach((p) => {
      if (p.dataset.src) return;
      p.dataset.src = p.innerHTML;
      p.innerHTML = render(tokens(p), (t) => `<span class="hw">${t.w}</span>`);
    });
  }
  let units = [];
  function collect() {
    units = [];
    // pinned sections
    document.querySelectorAll(".cut.pin").forEach((sec) => {
      const headMk = [...sec.querySelectorAll("h2 .mk")];
      const para = sec.querySelector("[data-hl]");
      const loose = [...sec.querySelectorAll(".mk")].filter((m) => !m.closest("h2") && !m.closest("[data-hl]"));
      units.push({ type: "pin", sec, headMk, para, words: para ? [...para.querySelectorAll(".hw")] : [], loose });
    });
    // markers outside pins that scroll with the page (e.g. the contact heading)
    document.querySelectorAll("main .cut:not(.pin) h2 .mk, main .cut:not(.pin) .deliver__sub .mk").forEach((m) => units.push({ type: "flow", el: m }));
  }
  let hlAcc = 0, hlQueued = false;
  function emitHl(v) {
    hlAcc += v;
    if (hlQueued) return; hlQueued = true;
    requestAnimationFrame(() => { hlQueued = false; const s = hlAcc; hlAcc = 0; if (s > 0.3) dispatchEvent(new CustomEvent("hlmove", { detail: Math.min(60, s) })); });
  }
  // any scrubbed emphasis (marker, underline) reports how far it moved this frame
  function moved(el, p) { const prev = el._hp; el._hp = p; if (prev !== undefined) emitHl(Math.abs(p - prev) * 500); }
  function setUl(el, p) { el.style.setProperty("--p", p.toFixed(3)); moved(el, p); }
  function setMk(m, p) {
    moved(m, p);
    m.style.setProperty("--p", p.toFixed(3));
    m.classList.toggle("on", p > 0.5);
  }
  function update() {
    if (reduced) return;
    const H = innerHeight;
    for (const u of units) {
      if (u.type === "pin") {
        const r = u.sec.getBoundingClientRect();
        if (r.bottom < -H || r.top > 2 * H) continue;
        const dist = u.sec.offsetHeight - H;
        // before the pin: the paragraph starts brightening as the section rises in; the pin holds the rest
        const pre = span(H - r.top, 0, H) * 0.12;
        const prog = r.top > 0 ? pre : 0.12 + 0.88 * clamp(-r.top / dist);
        const hasHead = u.headMk.length > 0;
        u.headMk.forEach((m) => setMk(m, span(prog, 0.12, hasHead ? 0.42 : 0.3)));
        if (u.words.length) {
          const lit = span(prog, hasHead ? 0.38 : 0.08, 0.86) * (u.words.length + 1.5);
          u.words.forEach((w, i) => w.style.setProperty("--hl", clamp(lit - i).toFixed(3)));
          if (u.prevLit !== undefined) emitHl(Math.abs(lit - u.prevLit) * 30);
          u.prevLit = lit;
          // each paragraph marker sweeps as the brightening passes over its words
          u.para.querySelectorAll(".mk").forEach((m) => {
            const ws = [...m.querySelectorAll(".hw")], a = u.words.indexOf(ws[0]), n = ws.length;
            setMk(m, clamp((lit - a) / (n + 0.5)));
          });
        }
        u.loose.forEach((m) => setMk(m, span(prog, 0.25, 0.8)));
      } else {
        const r = u.el.getBoundingClientRect();
        setMk(u.el, span(H * 0.85 - r.top, 0, H * 0.45));
      }
    }
  }
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  addEventListener("scroll", onScroll, { passive: true });

  function init() { prepareHeadings(); prepParagraphs(); collect(); update(); }
  if (document.fonts) document.fonts.ready.then(init); else init();

  window.Smooth = { get lenis() { return lenis; }, scrollToY, expoOut, reduced, setMk, setUl, refresh: () => { collect(); update(); } };
})();
