/* Embodied Studio website. Data: window.RC40 (assets/data.js). Works from file://. */
(() => {
  "use strict";
  const D = window.RC40;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // formatting: half-up rounding to 0.1, as in the paper
  const r1 = (x) => Math.round(x * 10 + 1e-7) / 10;
  const pct = (x) => `${r1(x).toFixed(1)}%`;
  const s1 = (x) => r1(x).toFixed(1);
  const tok = (x) => (x >= 1e9 ? `${(x / 1e9).toFixed(2)}B` : x >= 1e6 ? `${(x / 1e6).toFixed(1)}M` : x >= 1e4 ? `${Math.round(x / 1e3)}K` : `${(x / 1e3).toFixed(1)}K`);
  const usd = (x) => `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const clock = (s) => { s = Math.max(0, Math.floor(s + 1e-6)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const intc = (x) => Math.round(x || 0).toLocaleString("en-US");

  const DIM = Object.fromEntries(D.dims.map((d) => [d.key, d]));
  const SHORT = { R: "Reasoning", D: "Dynamic", P: "Precision", C: "Cooperation" };
  const TASK = Object.fromEntries(D.tasks.map((t, i) => [t.id, { ...t, i }]));
  const MODEL = Object.fromEntries(D.models.map((m) => [m.slug, m]));
  // the provider's mark for a configuration (slug or display name), from the page's SVG sprite
  const PROV = (s) => (/^claude/i.test(s) ? "claude" : /^gpt/i.test(s) ? "openai" : /^gemini/i.test(s) ? "gemini" : /^grok/i.test(s) ? "grok" : /^kimi/i.test(s) ? "kimi" : "");
  const pico = (s) => { const p = PROV(s); return p ? `<svg class="pico pc-${p}" aria-hidden="true"><use href="#p-${p}"/></svg>` : ""; };
  // recorded episodes: the episode each configuration is ranked by, on every task. Posters are on the page
  // (assets/episodes/<config>/<task>.webp), videos in the episode dataset (<media>episodes/<config>/<task>.mp4)
  const EPD = D.ep, MEDIA = D.media;
  const runOf = (slug, id) => (EPD.runs[slug] && TASK[id] && EPD.runs[slug][TASK[id].i]) || null;
  const epKey = (slug, id) => `${slug}/${id}`;
  const epHash = (slug, id) => `#episode/${slug}/${id}`;
  // each task's page in the documentation, published with the page
  const docOf = (id) => `docs/robocha-40/${id.toLowerCase()}.html`;
  // the success-rate scale of the leaderboard bars and the trade-off chart: the best rate, rounded up to ten
  const SMAX = D.axes.success;
  const ICON = {
    check: '<svg viewBox="0 0 12 12"><path d="M2.2 6.4 4.8 9 9.8 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 12 14"><path d="M1.5 1.2v11.6L11 7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 14 14"><rect x="2" y="1.5" width="3.6" height="11" rx="1" fill="currentColor"/><rect x="8.4" y="1.5" width="3.6" height="11" rx="1" fill="currentColor"/></svg>',
    close: '<svg viewBox="0 0 16 16"><path d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M4 13v7h7M13 4h7v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prev: '<svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  // ------------------------------------------------------------ hero: the Studio welcome lettering
  const LETTERS = {
    E: [46, "M42 -42 C51 -55 31 -61 21 -48 C11 -37 20 -26 32 -27 C22 -34 3 -23 4 -8 C5 12 27 16 46 0"],
    S: [43, "M40 -43 C50 -63 19 -57 15 -41 C9 -23 39 -23 32 -4 C25 15 3 12 2 0 C1 -7 10 -11 12 -6 M15 10 Q29 13 43 0"],
    e: [33, "M0 0 C16 -2 25 -16 18 -19 C9 -23 -2 -4 4 5 C10 14 24 9 33 0"],
    o: [33, "M0 0 C5 -14 18 -24 23 -16 C29 -7 15 14 7 9 C-2 3 8 -16 20 -17 C18 -9 23 -4 33 0"],
    m: [55, "M0 0 Q10 -15 12 -18 Q16 -18 7 7 C18 -8 24 -20 30 -18 Q35 -17 26 7 C37 -9 44 -20 48 -17 C56 -12 35 11 46 9 Q50 8 55 0"],
    b: [36, "M0 0 C13 -11 28 -38 26 -51 C23 -64 10 -45 5 -22 Q0 -1 4 7 C10 -5 22 -23 28 -16 C34 -8 18 11 9 9 C16 12 28 8 36 0"],
    d: [40, "M0 0 C6 -15 22 -24 24 -16 C17 -19 2 -7 3 4 C5 16 20 6 25 -10 L39 -52 C35 -39 21 -4 25 6 Q29 14 40 0"],
    i: [21, "M0 0 Q6 -9 11 -18 C9 -8 -1 10 9 9 Q15 8 21 0", "M15 -29 l0.5 -1"],
    t: [28, "M0 0 Q11 -13 23 -41 C16 -22 0 8 12 9 Q18 10 28 0", "M4 -23 Q17 -26 30 -26"],
    u: [39, "M0 0 Q6 -9 10 -18 C6 -5 -5 12 6 9 Q17 8 29 -18 C25 -9 16 11 27 9 Q33 7 39 0"],
  };
  const HELLO_PALETTE = ["#5c8fa1", "#678da9", "#7988b0", "#8e83ad", "#a680a2"];
  function hero() {
    // "Embodied Studio" in the welcome script, with heavy strokes and a slowly flowing gradient
    const svg = $("#hello");
    const anims = [], flows = [];
    const word = (value, o) => {
      const g = sv("g", {}, svg);
      const defs = sv("defs", {}, g);
      let x = 0;
      [...value].forEach((ch, index) => {
        if (ch === " ") { x += 22; return; }
        const [width, ...strokes] = LETTERS[ch];
        const id = `hl${flows.length}${index}`;
        const lg = sv("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: o.flow.span, y2: 0, spreadMethod: "reflect" }, defs);
        o.flow.stops.forEach((c, i, a) => sv("stop", { offset: (i / (a.length - 1)).toFixed(4), "stop-color": c }, lg));
        flows.push({ lg, x, flow: o.flow });
        strokes.forEach((d, n) => {
          const p = sv("path", { d, transform: `translate(${x} 0)`, stroke: `url(#${id})`, "stroke-width": o.sw, pathLength: 1, "stroke-dasharray": "1 1",
            "stroke-dashoffset": REDUCED ? 0 : 1, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
          anims.push({ p, t0: o.base + (index + n * 0.79) * o.step, dur: o.step * (n ? 0.38 : 1.13) });
        });
        x += width;
      });
      return g;
    };
    const SW = 6.6;
    const g = word("Embodied Studio", { base: 0.35, step: 0.15, sw: SW, flow: { stops: [...HELLO_PALETTE, HELLO_PALETTE[0]], span: 300, speed: 62 } });
    const bb = g.getBBox(), pad = SW;
    svg.setAttribute("viewBox", `${(bb.x - pad).toFixed(1)} ${(bb.y - pad).toFixed(1)} ${(bb.width + 2 * pad).toFixed(1)} ${(bb.height + 2 * pad).toFixed(1)}`);
    const t0 = performance.now();
    let visible = true, shown = false, raf = 0;
    const tick = (now) => {
      const t = (now - t0) / 1000;
      if (!REDUCED) for (const a of anims) a.p.setAttribute("stroke-dashoffset", (1 - clamp((t - a.t0) / a.dur)).toFixed(4));
      for (const f of flows) { const ph = (t * f.flow.speed) % (2 * f.flow.span); f.lg.setAttribute("gradientTransform", `translate(${(ph - f.x).toFixed(2)} 0)`); }
      if (!shown && (t > 2.5 || REDUCED)) { shown = true; $("#tag").classList.add("in"); setTimeout(() => $("#authors").classList.add("in"), 140); setTimeout(() => $("#ctas").classList.add("in"), 300); }
      raf = visible && !REDUCED ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !REDUCED) raf = requestAnimationFrame(tick); }).observe(svg);
  }

  // ------------------------------------------------------------ nav
  function nav() {
    const gn = $(".gn");
    const onScroll = () => gn.classList.toggle("scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const links = $$(".gn-links a:not(.pill)");
    const spy = new IntersectionObserver((es) => es.forEach((x) => {
      if (x.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${x.target.id}`));
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach((section) => spy.observe(section));
  }

  // ------------------------------------------------------------ demo video: scroll-linked frame, full-screen player
  function demo() {
    const frame = $("#demoframe");
    let ticking = false;
    const upd = () => {
      ticking = false;
      if (REDUCED) return;
      const r = frame.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight * 0.95));
      frame.style.setProperty("--fs", (0.88 + 0.12 * easeOut(p)).toFixed(4));
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    const ov = $("#demoov"), box = $(".fv", ov);
    const open = (e) => {
      e && e.preventDefault();
      box.innerHTML = `<video controls playsinline autoplay preload="auto" poster="assets/demo/poster.jpg" src="assets/demo/Embodied_studio_demo.mp4"></video>`;
      show(ov);
      const v = $("video", box); v.play().catch(() => {});
    };
    $$("[data-demo]").forEach((b) => { b.addEventListener("click", open); b.addEventListener("keydown", (e) => { if (e.key === "Enter") open(e); }); });
    $(".ov-x", ov).addEventListener("click", () => hide(ov));
    $(".ov-back", ov).addEventListener("click", () => hide(ov));
  }

  // ------------------------------------------------------------ pipeline: sticky media, steps cross-fade
  const STAGES = [
    ["Specify", "From a task specification", "Text, visual references, robots and scoring rules, at any level of detail", "specify"],
    ["Authoring agent", "To an executable robotic task", "An authoring agent builds the scene, mechanisms, robot controls and scoring function", "authoring"],
    ["Critics", "Checked by two independent critics", "Revised until both accept its appearance and task quality", "critics"],
    ["Package", "Exported as an editable task package", "Runtime for evaluation, full for editing", "package"],
    ["Evaluate", "Evaluated in a closed loop", "An MLLM policy acts through tool calls, and a rubric-based score measures progress", "evaluate"],
  ];
  function pipeline() {
    const vid = (n, extra = "") => `<video muted playsinline loop preload="metadata" poster="assets/pipeline/${n}.jpg" src="assets/pipeline/${n}.mp4" ${extra}></video>`;
    $("#steps").innerHTML = STAGES.map(([k, t, p, n], i) => `<div class="step${i ? "" : " on"}" data-i="${i}"><div class="k"><b>0${i + 1}</b>  ${k}</div><h3 class="title">${t}</h3><p>${p}</p>${vid(n, 'data-inline')}</div>`).join("");
    $("#frame").innerHTML = STAGES.map(([, , , n], i) => vid(n, `class="${i ? "" : "on"}"`)).join("");
    $("#dots").innerHTML = STAGES.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
    const fv = $$("#frame video"), steps = $$("#steps .step"), dots = $$("#dots i");
    let cur = -1;
    const activate = (i) => {
      if (i === cur) return;
      cur = i;
      steps.forEach((s, k) => s.classList.toggle("on", k === i));
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      fv.forEach((v, k) => {
        if (k === i) { v.classList.add("on"); v.currentTime = 0; v.play().catch(() => {}); }
        else { v.classList.remove("on"); setTimeout(() => { if (k !== cur) v.pause(); }, 900); }
      });
    };
    const desk = matchMedia("(min-width: 835px)");
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting && desk.matches) activate(+x.target.dataset.i); }), { rootMargin: "-46% 0px -46% 0px" });
    steps.forEach((s) => io.observe(s));
    // the whole section: start the active clip when it comes into view, stop all when it leaves
    new IntersectionObserver(([e]) => {
      if (!desk.matches) return;
      if (e.isIntersecting) { if (cur < 0) activate(0); else fv[cur].play().catch(() => {}); } else fv.forEach((v) => v.pause());
    }).observe($(".pipe"));
    // small screens: every step carries its own clip
    const io2 = new IntersectionObserver((es) => es.forEach((x) => { if (desk.matches) return; x.isIntersecting ? x.target.play().catch(() => {}) : x.target.pause(); }), { threshold: 0.5 });
    $$("video[data-inline]").forEach((v) => io2.observe(v));
  }

  // ------------------------------------------------------------ RoboCha-40: numbers, task wall, capabilities
  function robocha() {
    const nT = D.tasks.length, nL = Object.keys(D.levels).length;
    $("#trio").innerHTML = [[nT, "tasks"], [D.dims.length, "capability dimensions"], [nL, "difficulty levels"]].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("");
    $("#wall").innerHTML = D.dims.map((d) => `<div class="wrow"><div class="lbl"><i style="background:${d.color}"></i>${d.name}</div>${D.tasks.filter((t) => t.dim === d.key)
      .map((t) => `<button class="tile" data-id="${t.id}" aria-label="${t.id} ${esc(t.name)}"><img src="assets/tasks/${t.id}.webp" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>`).join("");
    const cap = $("#wcap");
    $$("#wall .tile").forEach((b) => {
      const t = TASK[b.dataset.id];
      const say = () => { cap.innerHTML = `<span class="mono" style="color:${DIM[t.dim].color}">${t.id}</span>${esc(t.name)}<span class="lv">${t.level}</span>`; };
      b.addEventListener("mouseenter", say); b.addEventListener("focus", say);
      b.addEventListener("mouseleave", () => { cap.innerHTML = ""; });
      b.addEventListener("click", () => { location.href = docOf(t.id); });
    });
    $("#dims").innerHTML = D.dims.map((d, i) => `<article class="dim" data-r style="--d:${(i % 2) * 0.12}s"><div class="nm"><i style="background:${d.color}"></i>${d.name}</div>
      <h3>${esc(d.sub)}</h3><div class="art"><img src="assets/dims/${d.key}.webp" alt="" loading="lazy" decoding="async"></div></article>`).join("");
  }

  // ------------------------------------------------------------ leaderboard (three views)
  const VIEWS = [["overall", "Overall"], ["level", "Difficulty"], ["dim", "Capability"]];
  let view = "overall";
  // segmented control: a white knob slides to the picked item; one resize listener re-places every knob
  const SEGS = new Set();
  addEventListener("resize", () => SEGS.forEach((f) => f()));
  function segmented(el, items, active, onPick) {
    el.innerHTML = `<span class="knob"></span>${items.map(([k, l]) => `<button role="tab" data-k="${k}" class="${k === active ? "on" : ""}">${l}</button>`).join("")}`;
    const knob = $(".knob", el);
    const place = () => { const b = $("button.on", el); if (b) { knob.style.left = `${b.offsetLeft}px`; knob.style.width = `${b.offsetWidth}px`; } };
    const set = (k) => { $$("button", el).forEach((x) => x.classList.toggle("on", x.dataset.k === k)); place(); };
    $$("button", el).forEach((b) => b.addEventListener("click", () => { if (b.classList.contains("on")) return; set(b.dataset.k); onPick(b.dataset.k); }));
    SEGS.add(place);
    // the first placement does not slide
    requestAnimationFrame(() => { knob.style.transition = "none"; place(); void knob.offsetWidth; knob.style.transition = ""; });
    document.fonts && document.fonts.ready.then(place);
    return { set };
  }
  function board() {
    const M = D.models;
    const cols = view === "overall" ? null : view === "level" ? ["L1", "L2", "L3"] : ["R", "D", "P", "C"];
    const heading = (label, short) => `<th aria-label="${label}" title="${label}"><span class="lg">${label}</span><span class="sm">${short}</span></th>`;
    const head = view === "overall" ? `<th></th><th>Configuration</th>${heading("Success rate", "Success")}${heading("Mean task score", "Score")}${heading("Tokens per episode", "Tokens")}`
      : `<th></th><th>Configuration</th>${cols.map((k) => `<th>${view === "dim" ? `<i style="background:${DIM[k].color}"></i>${SHORT[k]}` : `Level ${k.slice(1)}`}</th>`).join("")}`;
    const bestS = (k) => Math.max(...M.map((m) => r1(m.agg[k][0]))), bestT = (k) => Math.max(...M.map((m) => r1(m.agg[k][1])));
    const rows = M.map((m, i) => {
      let cells;
      if (view === "overall") {
        const s = m.agg.overall[0], best = r1(s) === bestS("overall");
        cells = `<td class="barc"><div class="bar${best ? " best" : ""}"><i><em style="width:${clamp(s / SMAX) * 100}%"></em></i><b>${pct(s)}</b></div></td>
          <td class="v${r1(m.agg.overall[1]) === bestT("overall") ? " best" : ""}">${s1(m.agg.overall[1])}</td><td class="v">${tok(m.tokens)}</td>`;
      } else {
        cells = cols.map((k) => `<td class="v${r1(m.agg[k][0]) === bestS(k) ? " best" : ""}${r1(m.agg[k][1]) === bestT(k) ? " bests" : ""}">${pct(m.agg[k][0])}<small>${s1(m.agg[k][1])}</small></td>`).join("");
      }
      return `<tr data-slug="${m.slug}" tabindex="0"><td class="rk">${i < 3 ? `<span class="medal m${i + 1}">${i + 1}</span>` : i + 1}</td><td class="nm"><span class="pchip">${pico(m.slug)}</span><b>${esc(m.name)}</b><span class="go">›</span></td>${cells}</tr>`;
    }).join("");
    const tb = $("#lb");
    tb.classList.remove("grow");
    tb.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${rows}</tbody>`;
    $$("tbody tr", tb).forEach((tr) => {
      const go = () => { location.hash = `#model/${tr.dataset.slug}`; };
      tr.addEventListener("click", go); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    });
    // bars grow once the board is in view (and again after each switch of view)
    if (tb.closest(".board").classList.contains("in")) requestAnimationFrame(() => requestAnimationFrame(() => tb.classList.add("grow")));
  }

  // ------------------------------------------------------------ leaderboard summary: success, time and cost per task
  // Three cards above the table: each configuration's success rate, mean wall-clock time and mean estimated API cost
  // per task, sorted best first, bars in the provider's colour. Click a bar: the configuration sheet.
  const PCOLOR = { openai: "#3a3a3c", claude: "#d97757", gemini: "#4f7fe8", grok: "#8e8e93", kimi: "#6f60d8" };
  // a round axis top: about five steps of 1, 2, 2.5 or 5 times a power of ten
  const niceTop = (v) => {
    const e = 10 ** Math.floor(Math.log10(v / 5)), step = [1, 2, 2.5, 5, 10].map((k) => k * e).find((x) => x >= v / 5);
    return { top: Math.ceil(v / step - 1e-9) * step, step };
  };
  function summary() {
    const box = $("#sum");
    const CARDS = [
      { key: "success", title: "Success rate", hint: "Higher is better", color: "var(--g1)", fmt: (v) => `${s1(v)}%`, tick: (v) => `${v}%`, up: true },
      { key: "minutes", title: "Time per task", hint: "Lower is better · minutes", color: "var(--g2)", fmt: s1, tick: String, unit: " min" },
      { key: "cost", title: "Cost per task", hint: "Lower is better · USD", color: "var(--g3)", fmt: (v) => `$${v.toFixed(v >= 10 ? 1 : 2)}`, tick: (v) => `$${v}` },
    ];
    box.innerHTML = CARDS.map((c) => {
      const rows = [...D.tradeoffs].sort((a, b) => (c.up ? b[c.key] - a[c.key] : a[c.key] - b[c.key]) || b.success - a.success);
      const { top, step } = niceTop(Math.max(...rows.map((p) => p[c.key])));
      const ticks = [];
      for (let t = 0; t <= top + 1e-9; t += step) ticks.push(+t.toFixed(4));
      const cols = rows.map((p) => {
        const lab = `${esc(MODEL[p.slug].name)}: ${c.fmt(p[c.key])}${c.unit || ""}`;
        return `<a class="sc-c" href="#model/${p.slug}" title="${lab}" aria-label="${lab}"><span class="sc-v">${c.fmt(p[c.key])}</span><i style="--h:${(p[c.key] / top) * 100}%;background:${PCOLOR[PROV(p.slug)] || "var(--ghost)"}"></i></a>`;
      }).join("");
      const names = rows.map((p) => `<span class="sc-n">${pico(p.slug)}<em>${esc(p.short)}</em></span>`).join("");
      return `<article class="sc"><header><i style="background:${c.color}"></i><div><h3>${c.title}</h3><p>${c.hint}</p></div>
        <button type="button" class="ib sc-expand" aria-haspopup="dialog" aria-controls="chartov" aria-label="Expand ${c.title} chart" title="Expand chart">${ICON.expand}</button></header>
        <div class="sc-plot"><div class="sc-grid">${ticks.map((t) => `<span style="bottom:${(t / top) * 100}%"><b>${c.tick(t)}</b></span>`).join("")}</div>
        <div class="sc-bars">${cols}</div></div><div class="sc-x" aria-hidden="true">${names}</div></article>`;
    }).join("");
    $$(".sc-expand", box).forEach((button) => button.addEventListener("click", () => expandChart(button)));
    chart.addEventListener("click", (e) => { if (e.target === chart || e.target.closest("[data-close]")) closeChart(); });
  }

  // Keep the original card in the horizontal scroller and its model links active in the enlarged view.
  const chart = $("#chartov");
  let chartTrigger = null;
  function expandChart(button) {
    chartTrigger = button;
    const card = button.closest(".sc").cloneNode(true);
    $("h3", card).id = "chart-title";
    $(".sc-expand", card).outerHTML = `<button type="button" class="ib" data-close aria-label="Close chart" title="Close chart">${ICON.close}</button>`;
    chart.replaceChildren(card);
    chart.hidden = false;
    $$(".gn, main, .footer").forEach((el) => { el.inert = true; });
    $("[data-close]", chart).focus({ preventScroll: true });
  }
  function closeChart() {
    chart.hidden = true;
    chart.replaceChildren();
    $$(".gn, main, .footer").forEach((el) => { el.inert = false; });
    chartTrigger.focus({ preventScroll: true });
    chartTrigger = null;
  }

  // ------------------------------------------------------------ recorded episodes: the three camera views as rounded tiles
  // A mask that splits each row of a recording's side-by-side views into three rounded tiles (player stage, sheet rows).
  function tileMask(w, rows, gap, rad) {
    let y = 0, rects = "";
    rows.forEach((rh, ri) => {
      const top = y + (ri ? gap / 2 : 0), bot = y + rh - (ri < rows.length - 1 ? gap / 2 : 0);
      for (let c = 0; c < 3; c++) {
        const x0 = (w / 3) * c + (c ? gap / 2 : 0), x1 = (w / 3) * (c + 1) - (c < 2 ? gap / 2 : 0);
        rects += `<rect x="${x0.toFixed(1)}" y="${top.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(bot - top).toFixed(1)}" rx="${rad}"/>`;
      }
      y += rh;
    });
    // double quotes inside the SVG are percent-encoded, so the url('...') can sit inside a double-quoted style attribute
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${y}" preserveAspectRatio="none">${rects}</svg>`;
    const m = `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
    return `-webkit-mask-image:${m};mask-image:${m}`;
  }

  // ------------------------------------------------------------ analysis 1: cost vs. performance
  // Success rate against the mean estimated API cost per episode (log scale) and the Pareto frontier. Each time the
  // study comes into view the points come in from left to right, then the frontier draws in. Hover or focus: the
  // values; click: the configuration sheet.
  // the axis range and ticks come with the data
  const AX = { ...D.axes.cost, fmt: (v) => `$${v}`, title: "Mean estimated API cost per episode (USD)" };
  // Pareto-optimal: no other configuration is at least as cheap and more successful
  const FRONT = new Set();
  [...D.tradeoffs].sort((a, b) => a.cost - b.cost || b.success - a.success).reduce((best, p) => { if (p.success > best) { FRONT.add(p.slug); return p.success; } return best; }, -1);
  function tradeoffs() {
    const box = $("#to");
    box.innerHTML = `<div class="ch-top"><span>Success rate (%)</span><span class="ch-key"><i></i>Pareto frontier</span></div>
      <div class="ch-box"><svg class="ch" role="group" aria-label="Success rate of ${D.tradeoffs.length} configurations against their mean estimated API cost per episode"></svg><div class="tip" aria-hidden="true"></div></div>
      <div class="ch-foot"><button class="link ch-more" type="button" aria-expanded="false"><span>Show values</span><i>›</i></button></div>
      <div class="ch-vals" aria-hidden="true"><div><table class="vt"><thead><tr><th>Configuration</th><th>Success rate</th><th>API cost</th></tr></thead><tbody>
      ${D.tradeoffs.map((p) => `<tr><td>${pico(p.slug)}${esc(MODEL[p.slug].name)}</td><td>${pct(p.success)}</td><td>${usd(p.cost)}</td></tr>`).join("")}</tbody></table></div></div>`;
    const svg = $("svg", box), tip = $(".tip", box), cbox = $(".ch-box", box);
    const grad = sv("linearGradient", { id: "to-grad", gradientUnits: "userSpaceOnUse", y1: 0, y2: 0 }, sv("defs", {}, svg));
    [[0, "#5c8fa1"], [0.52, "#7988b0"], [1, "#a680a2"]].forEach(([o, c]) => sv("stop", { offset: o, "stop-color": c }, grad));
    const gGrid = sv("g", { class: "grid" }, svg), gX = sv("g", { class: "xt" }, svg), gLine = sv("g", { class: "fl out" }, svg);
    const gPts = sv("g", { class: "pts" }, svg), gLab = sv("g", { class: "labs out" }, svg);
    const pts = D.tradeoffs.map((p) => {
      const m = MODEL[p.slug], front = FRONT.has(p.slug);
      const g = sv("g", { class: `pt${front ? " front" : ""}${REDUCED ? "" : " pre"}`, tabindex: 0, role: "button",
        "aria-label": `${m.name}: ${pct(p.success)} success rate, ${usd(p.cost)} API cost per episode` }, gPts);
      sv("circle", { class: "hit", r: 16 }, g);
      sv("circle", { class: "dot", r: 6 }, g);
      // a label: a white block (lines stop short of it), the provider's mark in its colours and the short name
      const lg = sv("g", { class: `lab${front ? " front" : ""}` }, gLab), bg = sv("rect", { class: "lbg", rx: 3 }, lg);
      const u = sv("use", { href: `#p-${PROV(p.slug)}`, class: `pc-${PROV(p.slug)}` }, lg), t = sv("text", {}, lg);
      t.textContent = p.short;
      return { p, m, g, t, lg, u, bg, front };
    });
    const L = 40, R = 16, T = 12;
    let W = 0, H = 0, B = 58, pos = [], line = [], shown = false, timers = [], tipFor = -1, downOn = -1, lastType = "mouse";
    const X = (v) => L + (Math.log(v / AX.lo) / Math.log(AX.hi / AX.lo)) * (W - L - R);
    const Y = (v) => T + (1 - v / SMAX) * (H - T - B);
    const place = () => {
      const out = pts.map((q) => ({ x: X(q.p.cost), y: Y(q.p.success) }));
      // markers that would touch (the zero-success row) are eased apart along x, as in the paper
      for (let it = 0; it < 6; it++) out.forEach((a, i) => out.forEach((b, j) => {
        if (j <= i || Math.abs(a.y - b.y) > 13 || Math.abs(b.x - a.x) >= 15) return;
        const s = ((15 - Math.abs(b.x - a.x)) / 2) * (b.x >= a.x ? 1 : -1);
        a.x -= s; b.x += s;
      }));
      return out;
    };
    function axes() {
      gGrid.textContent = ""; gX.textContent = "";
      for (let v = 0; v <= SMAX; v += 10) {
        sv("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: v ? "h" : "h base" }, gGrid);
        sv("text", { x: L - 12, y: Y(v) + 4, class: "yt" }, gGrid).textContent = v;
      }
      AX.ticks.forEach((v) => {
        const x = X(v);
        sv("line", { x1: x, x2: x, y1: T, y2: H - B, class: "v" }, gX);
        sv("text", { x, y: H - B + 22, class: "xtk" }, gX).textContent = AX.fmt(v);
      });
      sv("text", { x: (L + W - R) / 2, y: H - 8, class: "xtl" }, gX).textContent = AX.title;
    }
    function frontier(drawIn) {
      gLine.textContent = "";
      const on = pts.map((q, i) => ({ q, s: pos[i] })).filter((o) => o.q.front).sort((a, b) => a.s.x - b.s.x);
      grad.setAttribute("x1", on[0].s.x.toFixed(1)); grad.setAttribute("x2", Math.max(on[0].s.x + 1, on[on.length - 1].s.x).toFixed(1));  // the whole gradient along the line
      const path = sv("path", { class: "front", stroke: "url(#to-grad)", d: on.map((o, n) => `${n ? "L" : "M"}${o.s.x.toFixed(1)} ${o.s.y.toFixed(1)}`).join(" ") }, gLine);
      if (drawIn && !REDUCED) {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len} ${len}`;
        path.style.strokeDashoffset = String(len);
        path.getBoundingClientRect();
        path.style.transition = "stroke-dashoffset 1.2s cubic-bezier(.16, 1, .3, 1)";
        path.style.strokeDashoffset = "0";
      }
      return on;
    }
    const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    function labels() {
      // direct name labels: frontier first, then by success; each takes the first free spot around its point,
      // clear of other points, the frontier line and other labels; a label with no free spot is left to the tooltip
      const fs = W < 600 ? 11.5 : 13;
      gLab.style.fontSize = `${fs}px`;
      const obst = pos.map((s, i) => ({ i, b: [s.x - 9, s.y - 9, s.x + 9, s.y + 9] }));
      for (let n = 1; n < line.length; n++) {
        const a = line[n - 1].s, b = line[n].s, len = Math.hypot(b.x - a.x, b.y - a.y);
        for (let d = 0; d <= len; d += 5) { const x = a.x + ((b.x - a.x) * d) / len, y = a.y + ((b.y - a.y) * d) / len; obst.push({ i: -1, b: [x - 2.5, y - 2.5, x + 2.5, y + 2.5] }); }
      }
      // spots: right, left, above right, above left, below right, below left, above, below
      const spots = [[10, 0.36, "start"], [-10, 0.36, "end"], [7, -0.95, "start"], [-7, -0.95, "end"], [7, 1.55, "start"], [-7, 1.55, "end"], [0, -1.15, "middle"], [0, 1.9, "middle"]];
      const PREF = { none: [0, 1, 2, 3, 4, 5, 6, 7], right: [1, 3, 5, 6, 7, 0, 2, 4], both: [6, 7, 3, 2, 5, 4, 1, 0] };
      const order = pts.map((_, i) => i).sort((a, b) => (pts[b].front - pts[a].front) || pts[b].p.success - pts[a].p.success || pos[a].x - pos[b].x);
      const placed = [];
      order.forEach((i) => {
        const q = pts[i], s = pos[i];
        q.lg.removeAttribute("visibility");
        // the provider's mark, a gap and the name; narrow charts (phones) show the name only, so more labels find a spot
        const ic = W < 600 ? 0 : Math.round(fs * 0.92), gap = ic ? 4 : 0, w = q.t.getComputedTextLength() + ic + gap;
        // a label never sits between its point and a close neighbour in the same row: it goes to the outer side
        const near = (side) => pos.some((o, j) => j !== i && Math.abs(o.y - s.y) < 20 && side * (o.x - s.x) > 0 && Math.abs(o.x - s.x) < 110);
        const pref = near(1) ? (near(-1) ? PREF.both : PREF.right) : PREF.none;
        // a frontier label that finds no free spot may cross the frontier line (small screens); others give way
        for (const crossLine of q.front ? [false, true] : [false]) {
          for (const [dx, dy, anchor] of pref.map((n) => spots[n])) {
            const x = s.x + dx, y = s.y + dy * fs, x0 = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
            const b = [x0 - 3, y - fs * 0.8, x0 + w + 3, y + fs * 0.28];
            if (b[0] < L - 6 || b[2] > W - 2 || b[1] < 0 || b[3] > H - B + 10) continue;
            if (placed.some((p) => overlap(p, b)) || obst.some((o) => o.i !== i && !(crossLine && o.i < 0) && overlap(o.b, b))) continue;
            placed.push(b);
            // (no mark: hidden, since WebKit draws a zero-size use at the full size of the chart)
            q.u.setAttribute("x", x0.toFixed(1)); q.u.setAttribute("y", (y - ic * 0.86).toFixed(1)); q.u.setAttribute("width", ic || 1); q.u.setAttribute("height", ic || 1);
            q.u.style.display = ic ? "" : "none";
            q.t.setAttribute("x", (x0 + ic + gap).toFixed(1)); q.t.setAttribute("y", y.toFixed(1)); q.t.setAttribute("text-anchor", "start");
            q.bg.setAttribute("x", (x0 - 3).toFixed(1)); q.bg.setAttribute("y", (y - fs * 0.78).toFixed(1)); q.bg.setAttribute("width", (w + 6).toFixed(1)); q.bg.setAttribute("height", fs.toFixed(1));
            return;
          }
        }
        q.lg.setAttribute("visibility", "hidden");
      });
    }
    function draw() {
      W = Math.round(cbox.clientWidth);
      H = W >= 980 ? 520 : W >= 640 ? 460 : 430;
      B = W < 600 ? 52 : 58;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
      axes();
      pos = place();
      pts.forEach((q, i) => q.g.setAttribute("transform", `translate(${pos[i].x.toFixed(1)} ${pos[i].y.toFixed(1)})`));
      line = frontier(false);
      labels();
    }
    // the entrance, each time the study is shown: the points from left to right, then the frontier draws in and the
    // labels fade in; once the study is hidden again, everything goes back to its start
    function enter() {
      if (shown) return;
      shown = true;
      if (REDUCED) { gLine.classList.remove("out"); gLab.classList.remove("out"); return; }
      const order = pos.map((s, i) => [s.x, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
      order.forEach((i, n) => timers.push(setTimeout(() => pts[i].g.classList.remove("pre"), 220 + n * 50)));
      timers.push(setTimeout(() => { frontier(true); gLine.classList.remove("out"); gLab.classList.remove("out"); }, 220 + order.length * 50 + 100));
    }
    function leave() {
      shown = false;
      timers.forEach(clearTimeout); timers = [];
      hideTip();
      if (REDUCED) return;
      pts.forEach((q) => q.g.classList.add("pre"));
      gLine.classList.add("out"); gLab.classList.add("out");
    }
    // tooltip: the values of the point
    function showTip(i) {
      const q = pts[i], s = pos[i], p = q.p;
      tipFor = i;
      pts.forEach((o, n) => o.g.classList.toggle("hot", n === i));
      tip.innerHTML = `<b>${pico(q.m.slug)}${esc(q.m.name)}</b><span><em>${pct(p.success)}</em>success rate</span><span><em>${usd(p.cost)}</em>API cost</span>`;
      tip.classList.add("show");
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let x = s.x + 16, y = s.y - th - 14;
      if (x + tw > W - 4) x = s.x - tw - 16;
      if (y < 0) y = s.y + 16;
      tip.style.transform = `translate(${Math.round(Math.max(0, x))}px, ${Math.round(y)}px)`;
    }
    function hideTip() { tipFor = -1; tip.classList.remove("show"); pts.forEach((o) => o.g.classList.remove("hot")); }
    const nearest = (e) => {
      const r = svg.getBoundingClientRect(), k = r.width ? W / r.width : 1, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;   // to drawing units (zoom-safe)
      let bi = -1, bd = 26;
      pos.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; bi = i; } });
      return bi;
    };
    const open = (i) => { location.hash = `#model/${pts[i].p.slug}`; };
    svg.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const i = nearest(e); i < 0 ? hideTip() : showTip(i); svg.style.cursor = i < 0 ? "" : "pointer"; });
    svg.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hideTip(); });
    // touch: the first tap shows the values, a second tap on the same point opens its sheet
    svg.addEventListener("pointerdown", (e) => { lastType = e.pointerType; if (e.pointerType === "mouse") return; downOn = tipFor; const i = nearest(e); i < 0 ? hideTip() : showTip(i); });
    svg.addEventListener("click", (e) => { const i = nearest(e); if (i >= 0 && (lastType === "mouse" || downOn === i)) open(i); });
    pts.forEach((q, i) => {
      q.g.addEventListener("focus", () => showTip(i));
      q.g.addEventListener("blur", hideTip);
      q.g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
    });
    const more = $(".ch-more", box), vals = $(".ch-vals", box);
    more.addEventListener("click", () => {
      const show = !box.classList.contains("vopen");
      box.classList.toggle("vopen", show);
      more.setAttribute("aria-expanded", String(show)); vals.setAttribute("aria-hidden", String(!show));
      $("span", more).textContent = show ? "Hide values" : "Show values";
    });
    draw();
    let rz = 0;
    const redraw = () => { hideTip(); draw(); };
    addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (Math.round(cbox.clientWidth) !== W) redraw(); }); });
    if (document.fonts) document.fonts.ready.then(redraw);   // label widths with the final font
    return { enter, leave };
  }

  // ------------------------------------------------------------ analysis 2: thinking effort (the paper's Table 3)
  const EF_VIEWS = [["success", '<span class="lg">Success rate</span><span class="sm">Success</span>'], ["score", '<span class="lg">Mean task score</span><span class="sm">Score</span>'],
    ["tokens", '<span class="lg">Output tokens</span><span class="sm">Tokens</span>']];
  let efView = "success", efShown = false;
  const PHONE = matchMedia("(max-width: 899px)");   // phones and tablets in portrait: the transposed table
  // the bars grow each time the study is shown, and again after each switch of metric
  const efGrow = () => { const tb = $("#et"); tb.classList.remove("grow"); if (efShown) requestAnimationFrame(() => requestAnimationFrame(() => tb.classList.add("grow"))); };
  function effort() {
    const E = D.effort, tb = $("#et");
    const heads = ["All", "Level 1", "Level 2", "Level 3", "R", "D", "P", "C"];
    const set = (h, c) => (c > 3 ? `<i style="background:${DIM[h].color}"></i>${SHORT[h]}` : h);
    const meter = (i) => `<span class="meter" aria-hidden="true">${E.levels.map((_, k) => `<i${k <= i ? ' class="on"' : ""}></i>`).join("")}</span>`;
    const V = E[efView], fmt = efView === "success" ? pct : efView === "score" ? s1 : (x) => `${s1(x)}k`;
    const scale = { success: 50, score: 100, tokens: 200 }[efView];
    // the highest success rate and mean task score of each task set are bold, as in the paper (not for token use)
    const top = V[0].map((_, c) => Math.max(...V.map((r) => r1(r[c]))));
    const best = (v, c) => efView !== "tokens" && r1(v) === top[c];
    let head, rows;
    if (PHONE.matches) {
      // phones: the same table transposed, task sets down and the four efforts across, so nothing scrolls sideways
      head = `<tr><th>Tasks</th>${E.levels.map((lv) => `<th>${lv}</th>`).join("")}</tr>`;
      rows = heads.map((h, c) => `<tr><td class="set">${set(h, c)}<small>${E.n[c]} tasks</small></td>${E.levels.map((_, i) => `<td class="v${best(V[i][c], c) ? " best" : ""}">${fmt(V[i][c])}</td>`).join("")}</tr>`).join("");
    } else {
      head = `<tr><th>Effort</th>${heads.map((h, c) => `<th>${set(h, c)}<small>${E.n[c]} tasks</small></th>`).join("")}</tr>`;
      rows = E.levels.map((lv, i) => `<tr><td class="ef">${meter(i)}<b>${lv}</b></td>${V[i].map((v, c) => (c
        ? `<td class="v${best(v, c) ? " best" : ""}">${fmt(v)}</td>`
        : `<td class="barc"><div class="bar${best(v, c) ? " best" : ""}"><i><em style="width:${clamp(v / scale) * 100}%"></em></i><b>${fmt(v)}</b></div></td>`)).join("")}</tr>`).join("");
    }
    tb.classList.toggle("tr", PHONE.matches);
    tb.setAttribute("aria-label", `${E.model} at four thinking effort levels: ${{ success: "success rate", score: "mean task score", tokens: "mean output tokens per task" }[efView]}`);
    tb.innerHTML = `<thead>${head}</thead><tbody>${rows}</tbody>`;
    efGrow();
  }

  // ------------------------------------------------------------ analysis 3: task variants
  // Three cards, one per task: its picture, the edited parameter with its value in Base, V1 and V2, then each model's
  // scores under its name (the row maxima bold, as in the paper). Every score opens its recorded episode in the player.
  // A band across the panel's foot holds the mean of the three tasks: no episode of its own, so plain numbers.
  const VAR = D.variants;
  const vf2 = (x) => (Math.round(x * 100 + 1e-7) / 100).toFixed(2);
  const vf = (x) => (Number.isInteger(x) ? String(x) : vf2(x));
  const varHash = (slug, id, v) => `#variant/${slug}/${id}-${v}`;
  function variants() {
    const el = $("#vq");
    const best = (row, x) => Math.round(x * 100) === Math.max(...row.map((y) => Math.round(y * 100)));
    const bar = (x, c) => `<i><em style="width:${clamp(x / 100) * 100}%;transition-delay:${0.15 + c * 0.12}s"></em></i>`;
    const model = (m) => `<span class="vm">${pico(m.slug)}${esc(m.name)}</span>`;
    const head = VAR.variants.map((v) => `<span class="vpv"><small>${v}</small></span>`).join("");
    const card = (t) => {
      const T = TASK[t.id], d = DIM[T.dim];
      const rows = VAR.models.map((m, mi) => { const s = t.runs[mi].map((e) => e.s);
        return model(m) + VAR.variants.map((v, c) => `<button class="vs${best(s, s[c]) ? " best" : ""}" type="button" data-go="${varHash(m.slug, t.id, v)}" aria-label="${t.id} ${v}, ${esc(m.name)}: score ${vf(s[c])}, watch the episode"><b>${vf(s[c])}</b><span class="vpl" aria-hidden="true">${ICON.play}</span>${bar(s[c], c)}</button>`).join(""); }).join("");
      return `<article class="vcard"><header class="vc-h"><div><h3><span class="mono" style="color:${d.color}">${t.id}</span>${esc(T.name)}</h3>
        <p>${esc(d.name)} · <span class="nw">Level ${T.level.slice(1)}</span></p></div><img src="assets/tasks/${t.id}.webp" alt="" loading="lazy" decoding="async"></header>
        <div class="vg"><span class="vp">${esc(t.param)}</span>${VAR.variants.map((v, c) => `<span class="vpv"><small>${v}</small>${esc(t.values[c])}</span>`).join("")}${rows}</div></article>`;
    };
    const mean = VAR.models.map((m, mi) => model(m) + VAR.mean[mi].map((x, c) => `<span class="vs${best(VAR.mean[mi], x) ? " best" : ""}"><b>${vf2(x)}</b>${bar(x, c)}</span>`).join("")).join("");
    el.innerHTML = `<div class="vcards">${VAR.tasks.map(card).join("")}</div>
      <section class="vmean"><div class="vmean-h"><h3>Mean score</h3><p>Average of the three tasks</p></div><div class="vg"><span class="vg-0"></span>${head}${mean}</div></section>`;
    $$("button.vs", el).forEach((b) => b.addEventListener("click", () => { location.hash = b.dataset.go; }));
  }

  // ------------------------------------------------------------ analysis: one panel, three studies
  // The studies' titles above the panel and two arrows at its sides pick the study. A switch glides the knob to the new
  // title, cross-fades the studies (each moves a little in the direction of travel), eases the panel to the new height
  // and replays the new study's entrance: the chart's points and frontier, the table's bars. Arrow keys, Home and End
  // move between the titles; on touch screens a sideways swipe across the panel turns to the next or previous study.
  function analysis() {
    const box = $("#anp"), panes = $$(".an-pane", box), stage = $(".an-stage", box), [prev, next] = $$(".an-arrow", box);
    const vq = $("#vq");
    const STUDIES = [tradeoffs(),
      { enter: () => { efShown = true; efGrow(); }, leave: () => { efShown = false; efGrow(); } },
      { enter: () => requestAnimationFrame(() => requestAnimationFrame(() => vq.classList.add("grow"))), leave: () => vq.classList.remove("grow") }];
    // the full titles, and on phones a short name (each study then shows its title at the top of the panel)
    const TITLES = [["Cost vs. Performance", "Cost"], ["More thinking, more progress", "Thinking"], ["Same goal, harder task", "Variants"]];
    const seg = segmented($("#anseg"), TITLES.map(([lg, sm], i) => [String(i), `<span class="n" aria-hidden="true">0${i + 1}</span><span class="lg">${lg}</span><span class="sm">${sm}</span>`]), "0", (k) => pick(+k));
    const tabs = $$("#anseg button");
    tabs.forEach((t, i) => { t.id = `an-t${i + 1}`; t.type = "button"; t.setAttribute("aria-controls", `an-p${i + 1}`); });
    prev.innerHTML = ICON.prev; next.innerHTML = ICON.next;
    let cur = 0, seen = false, hAnim = null;
    // the arrows stay focusable at the two ends (only dimmed), so a keyboard user's place is kept
    const mark = () => {
      tabs.forEach((t, n) => { t.setAttribute("aria-selected", String(n === cur)); t.tabIndex = n === cur ? 0 : -1; });
      [[prev, cur === 0], [next, cur === panes.length - 1]].forEach(([b, end]) => { b.classList.toggle("end", end); b.setAttribute("aria-disabled", String(end)); });
    };
    const pick = (i, focus) => {
      if (i === cur || i < 0 || i >= panes.length) return;
      const from = panes[cur], to = panes[i], k = cur;
      // the height the panel has now (mid-way through an earlier switch, too), then the height it is going to
      const h0 = stage.offsetHeight;
      if (hAnim) { hAnim.cancel(); hAnim = null; }
      stage.style.setProperty("--dir", i > cur ? 1 : -1);
      clearTimeout(from.t); clearTimeout(to.t);
      from.classList.remove("on", "pre"); from.classList.add("off");
      to.classList.remove("off", "on"); to.classList.add("pre");
      const h1 = stage.offsetHeight;
      cur = i;
      seg.set(String(i)); mark();
      if (focus) tabs[i].focus();
      if (!REDUCED && stage.animate && Math.abs(h1 - h0) > 1) {
        stage.classList.add("moving");
        hAnim = stage.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 760, easing: "cubic-bezier(.16, 1, .3, 1)" });
        hAnim.onfinish = () => { stage.classList.remove("moving"); hAnim = null; };
      } else stage.classList.remove("moving");
      requestAnimationFrame(() => requestAnimationFrame(() => { to.classList.remove("pre"); to.classList.add("on"); }));
      if (seen) STUDIES[i].enter();
      // once the old study has faded out it is put away, with its entrance back at the start
      from.t = setTimeout(() => { from.classList.remove("off"); STUDIES[k].leave(); }, REDUCED ? 0 : 640);
    };
    tabs.forEach((t, i) => t.addEventListener("keydown", (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      pick((n + tabs.length) % tabs.length, true);
    }));
    prev.addEventListener("click", () => pick(cur - 1));
    next.addEventListener("click", () => pick(cur + 1));
    // a swipe: mostly sideways and long enough, and not begun on a table that itself scrolls sideways
    let t0 = null;
    stage.addEventListener("touchstart", (e) => {
      const t = e.touches[0], sc = t && e.target.closest(".eb");
      t0 = e.touches.length === 1 && !(sc && sc.scrollWidth > sc.clientWidth + 1) ? [t.clientX, t.clientY] : null;
    }, { passive: true });
    stage.addEventListener("touchcancel", () => { t0 = null; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      const t = e.changedTouches[0];
      if (!t0 || !t) return;
      const dx = t.clientX - t0[0], dy = t.clientY - t0[1];
      t0 = null;
      if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) pick(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    mark();
    // the studies out of view are folded away, so their lazy images would only load on the switch: once the panel is
    // in view they all load
    box.addEventListener("revealed", () => { seen = true; STUDIES[cur].enter(); $$("img[loading=lazy]", box).forEach((i) => { i.loading = "eager"; }); }, { once: true });
  }

  // ------------------------------------------------------------ theater: synchronised three-view playback
  const theater = $("#theater");
  let speed = 1, raf = 0, backTo = null;   // backTo: the configuration sheet the player was opened from
  const order = D.tasks.map((t) => t.id);
  const sc = (x) => s1(x).replace(/\.0$/, "");
  // one recorded episode: o.e its record, o.id its task (title and camera layout), o.code and o.who the lines around
  // the title, o.poster and o.src its files, o.score its score as shown where it was opened, o.prev and o.next the
  // episodes the arrows step to (each one o.unit)
  function play(o) {
    const e = o.e, t = TASK[o.id], L = EPD.layout[o.id], d = DIM[t.dim];
    const rowsPx = L.rows.map((r) => (r.square ? 640 : 480));
    let y = 0;
    const labels = L.rows.map((r, ri) => {
      const top = ((y + (ri ? 9 : 0) + 14) / L.h) * 100; y += rowsPx[ri];
      return ["Left wrist", "Head", "Right wrist"].map((n, c) => `<span style="left:${(((640 * c + (c ? 9 : 0) + 14) / L.w) * 100).toFixed(2)}%;top:${top.toFixed(2)}%">${r.name ? `${esc(r.name)} · ` : ""}${n}</span>`).join("");
    }).join("");
    // the poster is the video's first frame at full size, so the player starts on the picture it plays from
    const media = `<video muted playsinline preload="auto" poster="${o.poster}" src="${o.src}"></video>`;
    theater.innerHTML = `<div class="ov-back"></div><button class="ov-x" data-close aria-label="Close">${ICON.close}</button>
      <div class="th" role="dialog" aria-modal="true" aria-label="${o.label}">
        <div class="th-top"><span class="mono" style="color:${d.color};filter:brightness(1.5)">${o.code}</span><h3>${esc(t.name)}</h3><span class="who">${o.who}</span></div>
        <div class="th-main"><button class="th-nav" data-go="${o.prev}" aria-label="Previous ${o.unit}">${ICON.prev}</button>
          <div class="stage-wrap"><div class="stage" style="aspect-ratio:${L.w}/${L.h};${tileMask(L.w, rowsPx, 18, 22)}">${media}<div class="vlabels">${labels}</div></div>
            <div class="ctl"><button class="pbtn" aria-label="Play or pause">${ICON.pause}</button><input class="scrub" type="range" min="0" max="1000" value="0" aria-label="Seek">
              <span class="time">0:00 / ${clock(e.d)}</span><div class="speed">${[1, 2, 4].map((s) => `<button data-s="${s}" class="${s === speed ? "on" : ""}">${s}×</button>`).join("")}</div></div></div>
          <button class="th-nav" data-go="${o.next}" aria-label="Next ${o.unit}">${ICON.next}</button></div>
        <div class="th-info">
          <div><div class="k">Task score</div><div class="v">${o.score}<small>/ 100</small>${e.ok ? `<span class="okpill">${ICON.check}Completed</span>` : `<span class="nopill">Not completed</span>`}</div><div class="s">${e.ok ? "Rubric score" : esc(EPD.stops[e.st])}</div></div>
          <div><div class="k">Episode</div><div class="v">${clock(e.d)}</div><div class="s">${intc(e.a)} actions · ${e.wm.toFixed(0)} min wall-clock</div></div>
          <div><div class="k">Tokens</div><div class="v">${tok(e.tk)}</div></div>
        </div></div>`;
    show(theater);
    fitStage();
    $(".ov-back", theater).addEventListener("click", closePlayer);
    $("[data-close]", theater).addEventListener("click", closePlayer);
    $$("[data-go]", theater).forEach((b) => b.addEventListener("click", () => { history.replaceState(null, "", b.dataset.go); route(); }));
    const ve = $("video", theater);
    const pb = $(".pbtn", theater), scrub = $(".scrub", theater), time = $(".time", theater);
    const sync = () => { const p = ve.duration ? ve.currentTime / ve.duration : 0; scrub.value = String(Math.round(p * 1000)); scrub.style.setProperty("--p", `${(p * 100).toFixed(2)}%`); time.textContent = `${clock(ve.currentTime)} / ${clock(e.d)}`; };
    const loop = () => { sync(); if (!ve.paused) raf = requestAnimationFrame(loop); };
    const setIcon = () => { pb.innerHTML = ve.paused ? ICON.play : ICON.pause; };
    ve.playbackRate = speed;
    ve.addEventListener("play", () => { setIcon(); cancelAnimationFrame(raf); loop(); });
    ve.addEventListener("pause", () => { setIcon(); sync(); });
    ve.addEventListener("ended", () => { setIcon(); sync(); });
    ve.addEventListener("loadedmetadata", sync);
    pb.addEventListener("click", () => (ve.paused ? (ve.ended && (ve.currentTime = 0), ve.play()) : ve.pause()));
    scrub.addEventListener("input", () => { if (ve.duration) ve.currentTime = (scrub.value / 1000) * ve.duration; sync(); });
    $$(".speed button", theater).forEach((b) => b.addEventListener("click", () => { speed = +b.dataset.s; ve.playbackRate = speed; $$(".speed button", theater).forEach((x) => x.classList.toggle("on", x === b)); }));
    ve.play().catch(() => setIcon());
  }
  function openEpisode(slug, id) {
    const m = MODEL[slug], t = TASK[id], e = runOf(slug, id);
    if (!m || !t || !e) return closeAll();
    // opened from this configuration's sheet, the player closes back to it; opened from the page, back to the page
    if (opened === sheet && sheet.dataset.slug === slug) backTo = slug;
    else if (opened !== theater) backTo = null;
    const i = order.indexOf(id), pic = epKey(slug, id);
    play({ e, id, code: id, who: `${DIM[t.dim].name} · Level ${t.level.slice(1)} · ${pico(m.slug)}${esc(m.name)}`, label: `${id} ${esc(t.name)}, ${esc(m.name)}`,
      poster: `assets/episodes/${pic}.first.webp`, src: `${MEDIA}episodes/${pic}.mp4`, score: sc(e.s), unit: "task",
      prev: epHash(slug, order[(i + order.length - 1) % order.length]), next: epHash(slug, order[(i + 1) % order.length]) });
  }
  // a task-variant episode closes back to the page; its arrows step through the model's nine episodes, task by task
  function openVariant(slug, id, v) {
    const mi = VAR.models.findIndex((m) => m.slug === slug), ti = VAR.tasks.findIndex((x) => x.id === id), c = VAR.variants.indexOf(v);
    if (mi < 0 || ti < 0 || c < 0) return closeAll();
    backTo = null;
    const m = VAR.models[mi], x = VAR.tasks[ti], e = x.runs[mi][c], t = TASK[id], n = VAR.variants.length, N = VAR.tasks.length * n;
    const at = (k) => { k = (k + N) % N; return varHash(slug, VAR.tasks[Math.floor(k / n)].id, VAR.variants[k % n]); };
    play({ e, id, code: `${id} · ${v}`, who: `${esc(x.param)} ${esc(x.values[c])} · ${pico(m.slug)}${esc(m.name)}`, label: `${id} ${esc(t.name)}, ${v}, ${esc(m.name)}`,
      poster: `assets/variants/${slug}/${id}-${v}.first.webp`, src: `${MEDIA}variants/${slug}/${id}-${v}.mp4`, score: vf(e.s), unit: "episode",
      prev: at(ti * n + c - 1), next: at(ti * n + c + 1) });
  }
  function fitStage() {
    const wrap = $(".stage-wrap", theater), stage = $(".stage", theater);
    if (!wrap || !stage) return;
    const [w, h] = stage.style.aspectRatio.split("/").map(Number);
    const width = Math.max(240, Math.min(wrap.clientWidth, ((wrap.clientHeight - 66 - 8) * w) / h));   // 66: the controls under the stage
    stage.style.width = `${width}px`;
    $(".ctl", theater).style.width = `${width}px`;
  }

  // ------------------------------------------------------------ configuration sheet: 40 tasks, each with its recorded episode
  const sheet = $("#sheet");

  function openSheet(slug) {
    const idx = D.models.findIndex((m) => m.slug === slug);
    if (idx < 0) return closeAll();
    const m = D.models[idx], N = D.models.length;
    const prev = D.models[(idx + N - 1) % N], next = D.models[(idx + 1) % N];
    // every task in the four capability panels; each row shows the recorded episode and opens it in the player
    const mask = tileMask(960, [240], 22, 26);
    const row = (t) => {
      const [s, sr, tk] = m.tasks[TASK[t.id].i], pic = epKey(slug, t.id);
      const sb = sr >= 1 ? `<span class="sb ok">${ICON.check}100</span>` : `<span class="sb">${sc(s)}<small>/100</small></span>`;
      return `<button class="er" data-id="${t.id}" aria-label="${t.id} ${esc(t.name)}: score ${sc(s)}, watch the episode"><span class="th3" style="${mask}"><img src="assets/episodes/${pic}.webp" alt="" loading="lazy" decoding="async"><i class="play">${ICON.play}</i></span>`
        + `<span class="tx"><span class="l1"><span class="mono" style="color:${DIM[t.dim].color}">${t.id}</span>${esc(t.name)}</span><span class="l2">${tok(tk)} tokens</span></span>${sb}</button>`;
    };
    const panels = () => ["R", "D", "P", "C"].map((k) => `<section class="panel"><header class="panel-h"><h3><i style="background:${DIM[k].color}"></i>${DIM[k].name}</h3>
      <span>${pct(m.agg[k][0])} success · ${s1(m.agg[k][1])} mean score</span></header>${D.tasks.filter((t) => t.dim === k).map(row).join("")}</section>`).join("");
    sheet.innerHTML = `<div class="ov-back"></div><div class="sh" role="dialog" aria-modal="true" aria-label="${esc(m.name)}">
      <div class="sh-top"><div class="crumb">Leaderboard <span style="margin:0 6px;color:var(--ghost)">›</span> <b>${esc(m.name)}</b></div>
        <div class="tools"><button class="ib" data-go="#model/${prev.slug}" aria-label="Previous configuration">${ICON.prev}</button><button class="ib" data-go="#model/${next.slug}" aria-label="Next configuration">${ICON.next}</button><button class="ib" data-close aria-label="Close">${ICON.close}</button></div></div>
      <div class="sh-body"><div class="sh-head"><div><div class="rk">Rank ${idx + 1} of ${N}${idx === 0 ? " · Best configuration" : ""}</div><h3><span class="pchip lg">${pico(m.slug)}</span>${esc(m.name)}</h3></div>
        <div class="kp"><div><b>${pct(m.agg.overall[0])}</b><span>success rate</span></div><div><b>${s1(m.agg.overall[1])}</b><span>mean task score</span></div><div><b>${tok(m.tokens)}</b><span>tokens per episode</span></div></div></div>
        <div class="sh-bar"><span>Select a task to watch its episode</span></div>
        <div class="quad"></div></div></div>`;
    sheet.dataset.slug = slug;
    show(sheet);
    const body = $(".sh-body", sheet);
    $(".quad", sheet).innerHTML = panels();
    $$("button.er", sheet).forEach((b) => b.addEventListener("click", () => { sheet.dataset.top = String(body.scrollTop); location.hash = epHash(slug, b.dataset.id); }));
    $(".ov-back", sheet).addEventListener("click", closeAll);
    $("[data-close]", sheet).addEventListener("click", closeAll);
    $$("[data-go]", sheet).forEach((b) => b.addEventListener("click", () => { history.replaceState(null, "", b.dataset.go); route(); }));
    body.scrollTop = 0;
  }

  // ------------------------------------------------------------ overlays and routing
  let opened = null;
  function show(el) {
    [sheet, theater, $("#demoov")].forEach((o) => { if (o !== el && !o.hidden) { o.classList.remove("open"); o.hidden = true; if (o !== sheet) clearMedia(o); } });
    el.hidden = false; document.body.classList.add("locked");
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("open")));
    opened = el;
  }
  function clearMedia(o) { $$("video", o).forEach((v) => v.pause()); if (o === theater) o.innerHTML = ""; else if (o.id === "demoov") $(".fv", o).innerHTML = ""; }
  function hide(o) {
    cancelAnimationFrame(raf);
    $$("video", o).forEach((v) => v.pause());
    o.classList.remove("open");
    setTimeout(() => { if (!o.classList.contains("open")) { o.hidden = true; clearMedia(o); } }, 450);
    document.body.classList.remove("locked");
    opened = null;
  }
  function closeAll() {
    backTo = null;
    [sheet, theater, $("#demoov")].forEach((o) => { if (!o.hidden) hide(o); });
    if (/^#(model|episode|variant)\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  }
  // closing the player returns to the configuration sheet it was opened from, scrolled where the visitor left it
  function closePlayer() {
    const slug = backTo;
    if (!slug || sheet.dataset.slug !== slug) return closeAll();
    backTo = null;
    cancelAnimationFrame(raf);
    history.replaceState(null, "", `#model/${slug}`);
    show(sheet);
    $(".sh-body", sheet).scrollTop = +sheet.dataset.top || 0;
  }
  function route() {
    const h = location.hash;
    let m = h.match(/^#model\/([\w-]+)$/);
    if (m) return openSheet(m[1]);
    // #episode/<configuration>/<task>
    m = h.match(/^#episode\/([\w-]+)\/([RDPC]\d\d)$/);
    if (m) return openEpisode(m[1], m[2]);
    // #variant/<configuration>/<task>-<variant>
    m = h.match(/^#variant\/([\w-]+)\/([RDPC]\d\d)-(\w+)$/);
    if (m) return openVariant(m[1], m[2], m[3]);
    if (opened && opened.id !== "demoov") closeAll();
  }
  addEventListener("hashchange", route);
  addEventListener("resize", fitStage);
  document.addEventListener("keydown", (e) => {
    if (!opened) {
      if (e.key === "Escape" && !chart.hidden) closeChart();
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); opened.id === "demoov" ? hide(opened) : opened === theater ? closePlayer() : closeAll(); return; }
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && opened !== $("#demoov")) {
      const b = $$("[data-go]", opened)[e.key === "ArrowLeft" ? 0 : 1]; if (b) { e.preventDefault(); b.click(); }
    }
    if (e.key === " " && opened === theater) { const v = $("video", theater); if (v) { e.preventDefault(); v.paused ? v.play() : v.pause(); } }
  });

  // ------------------------------------------------------------ citation: copy the BibTeX exactly as shown
  function citation() {
    const btn = $(".cite-copy"), code = $("#bibtex");
    const label = $("span", btn), icon = btn.querySelector("svg").outerHTML;
    // the BibTeX exactly as written in index.html is what gets copied; shown one line per block, so a wrapped
    // author list hangs under its field instead of falling back to the margin
    const bib = code.textContent;
    code.innerHTML = bib.split("\n").map((ln) => `<span class="ln">${esc(ln).replace(/^(@\w+)/, '<span class="k">$1</span>').replace(/^(\s+)(\w+)=/, '$1<span class="f">$2</span>=')}</span>`).join("");
    let timer = 0;
    const say = (text, done) => { label.textContent = text; btn.classList.toggle("done", done); btn.querySelector("svg").outerHTML = done ? ICON.check : icon; };
    btn.addEventListener("click", async () => {
      const text = bib;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        // older browsers and some file:// pages: copy through a hidden text field
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
        ta.remove();
      }
      if (!ok) { const r = document.createRange(); r.selectNodeContents(code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }  // left selected for a manual copy
      say(ok ? "Copied" : "Selected", ok);
      clearTimeout(timer); timer = setTimeout(() => say("Copy", false), 1800);
    });
  }

  // ------------------------------------------------------------ reveal on scroll
  function reveal() {
    const els = $$("[data-r]");
    const shown = (el) => {
      el.classList.add("in");
      const t = el.classList.contains("board") && $("table.lb", el);   // the leaderboard's bars grow once its board is in view
      if (t) setTimeout(() => t.classList.add("grow"), REDUCED ? 0 : 250);
      el.dispatchEvent(new Event("revealed"));
    };
    if (REDUCED) { els.forEach(shown); return; }
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting) return;
      io.unobserve(x.target); shown(x.target);
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((x) => io.observe(x));
  }

  // ------------------------------------------------------------ hero backdrop: the 40 tasks at work
  // One looping video; it comes up slowly once the lettering has begun, drifts a little slower than the page on
  // scroll, and rests while the hero is out of view (behind the bar counts as out of view). With reduced motion the
  // still first frame stays.
  function hwall() {
    const w = $("#hwall"), v = $("video", w);
    if (REDUCED) { w.classList.add("on"); return; }
    let live = false, seen = true, tick = false;
    const run = () => { if (live && seen) v.play().catch(() => {}); else v.pause(); };
    setTimeout(() => { live = true; w.classList.add("on"); run(); }, 900);
    new IntersectionObserver((es) => { seen = es[0].intersectionRatio > 0; run(); }, { rootMargin: "-48px 0px 0px", threshold: [0.001] }).observe(w);
    addEventListener("scroll", () => {
      if (tick) return; tick = true;
      requestAnimationFrame(() => { tick = false; w.style.transform = `translate3d(0, ${(Math.min(scrollY, innerHeight) * 0.22).toFixed(1)}px, 0)`; });
    }, { passive: true });
  }

  // ------------------------------------------------------------ footer: the page's view count
  // Each load of the live page counts once (Abacus counting API); any other copy (local files, a preview) only
  // reads the count. The pill stays hidden until a number arrives.
  function views() {
    const pill = $(".footer .views");
    if (!pill || !window.fetch) return;
    const live = location.hostname === "ys-imtech.github.io" && location.pathname.startsWith("/projects/EmbodiedStudio/");
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    fetch(`https://abacus.jasoncameron.dev/${live ? "hit" : "get"}/ys-imtech.github.io/embodiedstudio-pageviews`, { cache: "no-store", credentials: "omit", signal: ctrl.signal })
      .then((r) => { if (!r.ok) throw new Error("count unavailable"); return r.json(); })
      .then((d) => {
        if (!Number.isSafeInteger(d.value) || d.value < 1) throw new Error("bad count");
        $(".views-n", pill).textContent = d.value.toLocaleString("en-US");
        pill.hidden = false;
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
  }

  // ------------------------------------------------------------ boot
  hero(); hwall(); nav(); demo(); pipeline(); robocha();
  segmented($("#lbseg"), VIEWS, view, (k) => { view = k; board(); });
  board(); summary();
  segmented($("#efseg"), EF_VIEWS, efView, (k) => { efView = k; effort(); });
  if (PHONE.addEventListener) PHONE.addEventListener("change", effort);
  effort(); variants(); analysis(); citation(); reveal(); route(); views();
})();
