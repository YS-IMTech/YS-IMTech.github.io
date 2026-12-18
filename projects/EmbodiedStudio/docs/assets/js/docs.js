// Page table of contents, scrollable tables, copy buttons, the narrow-screen menu, screenshot zoom and video
// captions. Works from file://.
(() => {
  const zh = document.documentElement.lang === "zh";
  const toc = document.querySelector(".toc");
  const headings = [...document.querySelectorAll(".content h2[id], .content h3[id]")];
  if (toc && headings.length) {
    const list = document.createElement("ul");
    for (const heading of headings) {
      const item = document.createElement("li");
      if (heading.tagName === "H3") item.className = "sub";
      const link = document.createElement("a");
      link.href = "#" + heading.id;
      link.textContent = heading.textContent;
      item.append(link);
      list.append(item);
    }
    const title = document.createElement("p");
    title.textContent = zh ? "本页内容" : "On this page";
    toc.append(title, list);
  }
  // A wide table scrolls inside its own box instead of running under the page edge.
  for (const table of document.querySelectorAll(".content table")) {
    if (table.parentElement.classList.contains("table")) continue;
    const box = document.createElement("div");
    box.className = "table";
    table.replaceWith(box);
    box.append(table);
  }
  for (const block of document.querySelectorAll("pre")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy";
    button.textContent = zh ? "复制" : "Copy";
    button.addEventListener("click", async () => {
      const text = block.querySelector("code")?.innerText ?? block.innerText;
      try { await navigator.clipboard.writeText(text.replace(/\n$/, "")); button.textContent = zh ? "已复制" : "Copied"; }
      catch { button.textContent = zh ? "请手动复制" : "Select to copy"; }
      setTimeout(() => { button.textContent = zh ? "复制" : "Copy"; }, 1600);
    });
    block.append(button);
  }
  const menu = document.querySelector(".menu");
  const sidebar = document.querySelector(".sidebar");
  const setMenu = (open) => {
    sidebar.classList.toggle("open", open);
    menu?.setAttribute("aria-expanded", String(open));
  };
  menu?.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
  // Following a link closes the narrow-screen menu, including links within this page.
  sidebar?.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
  // Screenshots open at full size; data-full names the whole Studio window a crop was taken from. Images inside a
  // link open the link instead.
  let zoom = null;
  const close = () => { zoom?.remove(); zoom = null; };
  for (const image of document.querySelectorAll(".content figure img")) {
    if (image.closest("a")) continue;
    image.addEventListener("click", () => {
      zoom = document.createElement("div");
      zoom.className = "zoom";
      zoom.setAttribute("role", "dialog");
      zoom.setAttribute("aria-label", image.alt);
      const full = document.createElement("img");
      full.src = image.dataset.full || image.currentSrc || image.src;
      full.alt = image.alt;
      zoom.append(full);
      zoom.addEventListener("click", close);
      document.body.append(zoom);
    });
  }
  // Captions come from a script next to the video, because text tracks cannot be fetched from file:// pages.
  // The English subtitles are burned into the picture, so the tracks start hidden and sit above them when shown.
  const captions = window.EMBODIED_STUDIO_CAPTIONS || {};
  for (const video of document.querySelectorAll("video[data-captions]")) {
    const cues = captions[video.dataset.captions];
    if (!cues || !window.VTTCue) continue;
    for (const [lang, label] of [["en", "English"], ["zh", "中文"]]) {
      if (!cues[lang]) continue;
      const track = video.addTextTrack("subtitles", label, lang);
      for (const [start, end, text] of cues[lang]) {
        const cue = new VTTCue(start, end, text);
        cue.snapToLines = false;
        cue.line = 80;
        cue.lineAlign = "end";
        track.addCue(cue);
      }
      track.mode = "hidden";
    }
  }
  // Chapter buttons seek the video named by their list's data-video.
  for (const button of document.querySelectorAll(".chapters button[data-seek]")) {
    button.addEventListener("click", () => {
      const video = document.getElementById(button.closest(".chapters").dataset.video);
      if (!(video instanceof HTMLVideoElement)) return;
      video.currentTime = Number(button.dataset.seek);
      video.play().catch(() => {});
    });
  }
  addEventListener("keydown", (event) => {
    if (event.key === "Escape") { close(); setMenu(false); }
  });
})();
