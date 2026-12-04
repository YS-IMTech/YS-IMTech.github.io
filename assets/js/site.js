/* Shuai Yang — personal site behaviour.
   1. "Hello, I am Shuai." handwriting opener (once per session; skippable; respects reduced motion)
      and the handwritten name, written after the opener
   2. Scroll reveals, active nav section, mobile menu
   3. Publication previews play only while visible
   4. Visit counter in the footer (the live site's total visits) */
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) document.documentElement.classList.add("reduced");

  // ------------------------------------------------------------ 1. opener
  // Monoline script letters: H, S, e, l, o, i, u, m from the Embodied Studio welcome screen;
  // I, h, a and the punctuation drawn to match (same stroke logic and baseline exit).
  const LETTERS = {
    H: [62, "M0 -31 C-2 -44 23 -62 27 -53 C30 -45 16 -12 10 6 M11 -17 C23 -13 52 -26 58 -46 C65 -70 48 -55 42 -33 C38 -19 31 5 40 8 Q47 13 62 0"],
    I: [30, "M0 -31 C-2 -44 23 -62 27 -53 C30 -45 18 -14 13 1 Q10 9 17 8 Q24 6 30 -1"],
    S: [43, "M40 -43 C50 -63 19 -57 15 -41 C9 -23 39 -23 32 -4 C25 15 3 12 2 0 C1 -7 10 -11 12 -6 M15 10 Q29 13 43 0"],
    e: [33, "M0 0 C16 -2 25 -16 18 -19 C9 -23 -2 -4 4 5 C10 14 24 9 33 0"],
    l: [29, "M0 0 C13 -10 29 -38 26 -50 C23 -64 10 -46 5 -24 C-2 5 7 19 29 0"],
    o: [33, "M0 0 C5 -14 18 -24 23 -16 C29 -7 15 14 7 9 C-2 3 8 -16 20 -17 C18 -9 23 -4 33 0"],
    i: [21, "M0 0 Q6 -9 11 -18 C9 -8 -1 10 9 9 Q15 8 21 0", "M15 -29 l0.5 -1"],
    u: [39, "M0 0 Q6 -9 10 -18 C6 -5 -5 12 6 9 Q17 8 29 -18 C25 -9 16 11 27 9 Q33 7 39 0"],
    m: [55, "M0 0 Q10 -15 12 -18 Q16 -18 7 7 C18 -8 24 -20 30 -18 Q35 -17 26 7 C37 -9 44 -20 48 -17 C56 -12 35 11 46 9 Q50 8 55 0"],
    h: [38, "M0 0 C13 -10 29 -38 26 -50 C23 -64 10 -46 5 -24 Q1 -8 1 7 C6 -6 15 -19 22 -17 C28 -15 18 5 26 8 Q31 9 38 0"],
    a: [37, "M0 0 C6 -15 22 -24 24 -16 C17 -19 2 -7 3 4 C5 16 20 6 25 -10 L27.5 -17.5 C25 -9 21 2 25 6 Q29 10 37 0"],
    ",": [16, "M8 -1.5 Q10.5 2 6 9"],
    ".": [13, "M6 -1 l0.4 -0.4"],
    " ": [24],
  };
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  function hello() {
    let seen = false;
    try { seen = sessionStorage.getItem("hello.seen") === "1"; sessionStorage.setItem("hello.seen", "1"); } catch (e) { /* private mode */ }
    if (reduced || seen || location.hash) { document.documentElement.classList.remove("hello-pending"); return false; }

    const overlay = document.createElement("div");
    overlay.className = "hello"; overlay.setAttribute("role", "img"); overlay.setAttribute("aria-label", "Hello, I am Shuai.");
    const TEXT = "Hello, I am Shuai.";
    const W = [...TEXT].reduce((x, ch) => x + LETTERS[ch][0], 0);      // 589 units
    const PAD = 16, VW = W + 2 * PAD, VH = 104, BASE = 74;             // one line, baseline at y = 74
    const svg = make("svg", {viewBox: `0 0 ${VW} ${VH}`}, overlay);
    const defs = make("defs", {}, svg);
    // Apple-style translucent blue → indigo → purple → red across the whole sentence.
    // One gradient per stroke, expressed in that stroke's local coordinates.
    const STOPS = [["#0a84ff", 0], ["#5e5ce6", .34], ["#bf5af2", .66], ["#ff375f", 1]];
    let gid = 0;
    const gradFor = px => {
      const id = "hg" + (gid++);
      const g = make("linearGradient", {id, gradientUnits: "userSpaceOnUse", x1: -px, y1: 0, x2: W - px, y2: 0}, defs);
      STOPS.forEach(([c, o]) => make("stop", {offset: o, "stop-color": c, "stop-opacity": .9}, g));
      return `url(#${id})`;
    };
    // Glow uses a native SVG blur (Safari ignores CSS filter on SVG groups).
    const blur = make("filter", {id: "hello-blur", x: "-10%", y: "-60%", width: "120%", height: "220%"}, defs);
    make("feGaussianBlur", {stdDeviation: 2.6}, blur);
    const layers = [make("g", {class: "glow", filter: "url(#hello-blur)"}, svg), make("g", {}, svg)];
    // pen timing: "Hello" at the GUI pace (220 ms / letter), the rest a little quicker
    const strokes = [];
    let x = 0, t = 150;
    const groups = layers.map(g => make("g", {transform: `translate(${PAD} ${BASE})`}, g));
    [...TEXT].forEach((ch, index) => {
      const [w, ...ds] = LETTERS[ch];
      const per = index < 5 ? 220 : 128;
      if (ch === " ") { t += 90; x += w; return; }
      ds.forEach((d, n) => {
        const delay = t + n * 0.79 * per, dur = per * (n ? 0.38 : 1.13);
        groups.forEach((grp, li) => {
          const path = make("path", {d, transform: `translate(${x} 0)`, stroke: gradFor(x), "stroke-width": li ? 4.8 : 8.2, pathLength: 1}, grp);
          path.style.strokeDasharray = "1"; path.style.strokeDashoffset = "1"; path.style.opacity = "0";
          strokes.push({path, delay, dur});
        });
      });
      t += per; x += w;
    });
    const skip = document.createElement("button"); skip.type = "button"; skip.textContent = "Skip →";
    overlay.appendChild(skip);
    document.body.appendChild(overlay);
    document.body.classList.add("hello-lock");
    requestAnimationFrame(() => overlay.style.setProperty("--aura", "1"));

    // centre of the "o" counter (5th letter of "Hello") for the exit dive, in viewBox units
    const oCx = PAD + 62 + 33 + 29 + 29 + 15, oCy = BASE - 3;
    const writeEnd = Math.max(...strokes.map(s => s.delay + s.dur));
    const holdEnd = writeEnd + 650, diveEnd = holdEnd + 900;
    let t0 = null, done = false;

    function finish() {
      if (done) return; done = true;
      overlay.classList.add("leave");
      document.body.classList.remove("hello-lock");
      document.documentElement.classList.remove("hello-pending");
      setTimeout(() => document.dispatchEvent(new Event("hello:done")), 260);
      setTimeout(() => overlay.remove(), 600);
      document.removeEventListener("keydown", onKey);
    }
    const onKey = e => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(); };
    skip.addEventListener("click", finish);
    overlay.addEventListener("click", e => { if (e.target !== skip) finish(); });
    document.addEventListener("keydown", onKey);

    function frame(now) {
      if (done) return;
      if (t0 === null) t0 = now;
      const ms = now - t0;
      for (const s of strokes) {
        const k = Math.min(1, Math.max(0, (ms - s.delay) / s.dur));
        s.path.style.strokeDashoffset = (1 - k).toFixed(4);
        s.path.style.opacity = k > 0.002 ? "1" : "0";
      }
      if (ms > holdEnd) { // dive through the "o"
        const p = Math.min(1, (ms - holdEnd) / (diveEnd - holdEnd));
        const e = p * p * p;
        const z = Math.exp(Math.log(28) * e);
        svg.style.setProperty("--ox", `${(oCx / VW) * 100}%`);
        svg.style.setProperty("--oy", `${(oCy / VH) * 100}%`);
        svg.style.transform = `scale(${z.toFixed(3)})`;
        overlay.style.opacity = String(1 - Math.max(0, (p - 0.45) / 0.55));
        if (p >= 1) { finish(); return; }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return true;
  }

  // ------------------------------------------------------------ 1b. handwritten name write-on
  function writeName() {
    const paths = [...document.querySelectorAll(".name-script path")];
    const root = document.documentElement;
    if (!paths.length || reduced) { root.classList.remove("name-wait"); return; }
    // same pen logic as the opener: strokes in order, ~130 ms per letter, i-dot after its stem
    paths.forEach(p => { p.style.strokeDasharray = "1"; p.style.strokeDashoffset = "1"; p.style.opacity = "0"; });
    root.classList.remove("name-wait");
    const lengths = paths.map(p => { try { return p.getTotalLength(); } catch (e) { return 40; } });
    const total = lengths.reduce((a, b) => a + b, 0), span = 1500;
    let acc = 0;
    const plan = paths.map((p, i) => { const start = (acc / total) * span; acc += lengths[i]; return {p, start, dur: Math.max(90, (lengths[i] / total) * span * 1.15)}; });
    let t0 = null;
    function step(now) {
      if (t0 === null) t0 = now;
      const ms = now - t0; let busy = false;
      for (const s of plan) {
        const k = Math.min(1, Math.max(0, (ms - s.start) / s.dur));
        s.p.style.strokeDashoffset = Math.pow(1 - k, 2).toFixed(4); // ease-out
        s.p.style.opacity = k > 0.002 ? "1" : "0";                   // no round-cap dots before the pen arrives
        if (k < 1) busy = true;
      }
      if (busy) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ------------------------------------------------------------ 2. reveal, nav, menu
  function reveals() {
    const items = document.querySelectorAll("[data-reveal]");
    if (reduced || !("IntersectionObserver" in window)) { items.forEach(n => n.classList.add("in")); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const n = en.target;
        // gentle stagger for siblings that enter together
        const sibs = [...n.parentElement.children].filter(c => c.hasAttribute("data-reveal"));
        n.style.transitionDelay = `${Math.min(sibs.indexOf(n), 4) * 70}ms`;
        n.classList.add("in"); io.unobserve(n);
      });
    }, {rootMargin: "0px 0px -8% 0px", threshold: 0.12});
    items.forEach(n => io.observe(n));
  }
  function nav() {
    const navEl = document.getElementById("nav"), btn = navEl.querySelector(".menu");
    btn.addEventListener("click", () => { const open = navEl.classList.toggle("open"); btn.setAttribute("aria-expanded", String(open)); });
    navEl.querySelectorAll("ul a").forEach(a => a.addEventListener("click", () => { navEl.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }));
    const links = new Map([...navEl.querySelectorAll("ul a")].map(a => [a.getAttribute("href").slice(1), a]));
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.remove("active"));
        const a = links.get(en.target.id); if (a) a.classList.add("active");
      });
    }, {rootMargin: "-45% 0px -50% 0px"});
    links.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
  // ------------------------------------------------------------ 3. previews
  function previews() {
    const vids = document.querySelectorAll(".pub video");
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const v = en.target;
        if (en.isIntersecting && !reduced) { if (v.preload === "none") { v.preload = "auto"; } v.play().catch(() => {}); }
        else v.pause();
      });
    }, {threshold: 0.35});
    vids.forEach(v => io.observe(v));
  }

  // ------------------------------------------------------------ 4. visit counter
  // Total visits to the live site, counted by Abacus (a free counting API with no account: jasoncameron.dev/abacus).
  // Only ys-imtech.github.io adds to it, once per browsing session; any other copy (a local preview) reads the same
  // total without adding to it. The pill stays hidden until the count arrives, and for good if it never does.
  function visits() {
    const pill = document.querySelector(".visits"), SITE = "ys-imtech.github.io";
    if (!pill || !window.fetch) return;
    let add = false;
    if (location.hostname === SITE) {
      try { add = sessionStorage.getItem("visit.counted") !== "1"; sessionStorage.setItem("visit.counted", "1"); } catch (e) { add = true; }
    }
    const ctrl = window.AbortController ? new AbortController() : null;
    if (ctrl) setTimeout(() => ctrl.abort(), 8000);
    fetch(`https://abacus.jasoncameron.dev/${add ? "hit" : "get"}/${SITE}/visits`, {cache: "no-store", credentials: "omit", signal: ctrl ? ctrl.signal : undefined})
      .then(r => (r.ok ? r.json() : null))
      .then(d => { const n = d ? Math.floor(Number(d.value)) : 0; if (n > 0) odometer(pill, n); })
      .catch(() => {});
  }
  // the count rolls in like an odometer once the pill is in view: each digit a strip of 0-9, the last two spin longer
  function odometer(pill, n) {
    const text = n.toLocaleString("en-US"), odo = pill.querySelector(".odo"), digits = text.replace(/\D/g, "").length, cols = [];
    for (const ch of text) {
      if (!/\d/.test(ch)) { const sep = document.createElement("span"); sep.textContent = ch; odo.appendChild(sep); continue; }
      const loops = Math.max(0, cols.length - digits + 3);          // units 2 extra turns, tens 1, the rest none
      const col = document.createElement("span"), strip = document.createElement("span");
      col.className = "col"; strip.className = "strip";
      for (let k = 0; k < 10 * (loops + 1); k++) { const d = document.createElement("i"); d.textContent = String(k % 10); strip.appendChild(d); }
      strip.style.transitionDelay = `${cols.length * 70}ms`;
      col.appendChild(strip); odo.appendChild(col);
      cols.push([strip, 10 * loops + Number(ch)]);
    }
    pill.querySelector(".sr-only").textContent = text + " ";
    pill.querySelector(".unit").textContent = n === 1 ? "visit" : "visits";
    pill.hidden = false;
    const roll = () => { pill.classList.add("in"); cols.forEach(([strip, k]) => strip.style.setProperty("--k", k)); };
    if (reduced || !("IntersectionObserver" in window)) { roll(); return; }
    const io = new IntersectionObserver(entries => {
      if (!entries.some(en => en.isIntersecting)) return;
      io.disconnect();
      requestAnimationFrame(() => requestAnimationFrame(roll));      // the pill paints at zero first
    }, {threshold: 0.6});
    io.observe(pill);
  }

  function init() {
    const showing = hello();
    if (showing) document.addEventListener("hello:done", writeName, {once: true});
    else setTimeout(writeName, 380);
    reveals(); nav(); previews(); visits();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once: true}); else init();
})();
