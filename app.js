/* Player: navigation, format switching, autoplay, PNG + video export. */

(function () {
  const FORMATS = {
    web:  { w: 1920, h: 1080, label: "Web 16:9" },
    reel: { w: 1080, h: 1920, label: "Reel 9:16" },
    post: { w: 1080, h: 1440, label: "Post 3:4" },
  };
  const AUTOPLAY_MS = 4500;
  const VIDEO = { holdMs: 3200, wipeMs: 650, fps: 30, bitrate: 12_000_000 };

  const $ = (id) => document.getElementById(id);
  const stage = $("stage"), viewport = $("viewport"), counter = $("counter");
  const params = new URLSearchParams(location.search);

  const state = {
    format: FORMATS[params.get("format")] ? params.get("format") : "web",
    index: Math.max(0, parseInt(location.hash.slice(1), 10) - 1 || 0),
    deck: [],
    playing: false,
    still: params.has("still"), // ?still=1 → no animations (final state)
    timer: null,
  };

  /* ---------- rendering ---------- */
  function slideEl(s, i) {
    const el = document.createElement("section");
    el.className = `slide theme-${s.theme}`;
    el.dataset.key = s.key;
    el.dataset.i = i;
    el.innerHTML = s.html;
    return el;
  }

  function render() {
    const f = FORMATS[state.format];
    state.deck = window.Slides.buildDeck(state.format);
    state.index = Math.min(state.index, state.deck.length - 1);
    stage.dataset.format = state.format;
    stage.classList.toggle("no-anim", state.still);
    stage.style.width = f.w + "px";
    stage.style.height = f.h + "px";
    stage.innerHTML = "";

    const prog = document.createElement("div");
    prog.className = "progress";
    prog.innerHTML = state.deck.map(() => `<span><i></i></span>`).join("");
    stage.appendChild(prog);

    state.deck.forEach((s, i) => stage.appendChild(slideEl(s, i)));
    renderSwitch();
    fit();
    go(state.index, true);
  }

  function renderSwitch() {
    $("format-switch").innerHTML = Object.entries(FORMATS)
      .map(([k, f]) => `<button class="seg ${k === state.format ? "seg--on" : ""}" data-format="${k}" role="tab" aria-selected="${k === state.format}">${f.label}</button>`)
      .join("");
  }

  function fit() {
    const f = FORMATS[state.format];
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const scale = Math.min(vw / f.w, vh / f.h);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  function go(i, instant = false) {
    const n = state.deck.length;
    i = Math.max(0, Math.min(n - 1, i));
    state.index = i;
    stage.querySelectorAll(".slide").forEach((el, k) => {
      el.classList.toggle("is-active", k === i);
      el.classList.toggle("is-past", k < i);
    });
    stage.querySelectorAll(".progress span").forEach((el, k) => {
      el.classList.toggle("done", k < i);
      el.classList.toggle("now", k === i);
    });
    stage.dataset.slide = state.deck[i].key; /* lets CSS restyle shared chrome (progress bar) per slide */
    const active = stage.querySelector(".slide.is-active");
    if (active && !state.still) countUp(active);
    counter.textContent = `${i + 1} / ${n} · ${state.deck[i].label}`;
    history.replaceState(null, "", `?format=${state.format}#${i + 1}`);
    if (state.playing) schedule();
  }

  function countUp(root) {
    root.querySelectorAll("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const t0 = performance.now(), dur = 1200;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e).toLocaleString("en-US");
        if (p < 1 && root.classList.contains("is-active")) requestAnimationFrame(tick);
        else el.textContent = end.toLocaleString("en-US");
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- autoplay ---------- */
  function schedule() {
    clearTimeout(state.timer);
    stage.style.setProperty("--autoplay", AUTOPLAY_MS + "ms");
    state.timer = setTimeout(() => {
      if (state.index < state.deck.length - 1) go(state.index + 1);
      else setPlaying(false);
    }, AUTOPLAY_MS);
  }
  function setPlaying(on) {
    state.playing = on;
    stage.classList.toggle("is-playing", on);
    $("btn-play").textContent = on ? "❚❚ Pause" : "▶ Play";
    if (on) {
      if (state.index === state.deck.length - 1) go(0);
      else go(state.index);
    } else clearTimeout(state.timer);
  }

  /* ---------- snapshots (PNG / video frames) ---------- */
  const host = $("capture-host");

  /* PNG exports render at 2× the stage size (e.g. reel 2160×3840); video stays at 1×. */
  const PNG_SCALE = 2;

  async function snapshot(i, scale = 1) {
    const f = FORMATS[state.format];
    host.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "stage stage--capture";
    wrap.dataset.format = state.format;
    wrap.style.width = f.w + "px";
    wrap.style.height = f.h + "px";
    const el = slideEl(state.deck[i], i);
    el.classList.add("is-active");
    wrap.appendChild(el);
    host.appendChild(wrap);
    await Promise.all([...wrap.querySelectorAll("img")].map((img) => (img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; }))));
    await document.fonts.ready;
    const canvas = await htmlToImage.toCanvas(wrap, { width: f.w, height: f.h, canvasWidth: f.w, canvasHeight: f.h, pixelRatio: scale, backgroundColor: "#000" });
    host.innerHTML = "";
    return canvas;
  }

  const toBlob = (canvas, type = "image/png") => new Promise((r) => canvas.toBlob(r, type));
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  const fileBase = () => `yir-${window.YIR.year}-${state.format}`;

  function busy(title, p, hint) {
    const b = $("busy");
    if (title === false) { b.hidden = true; return; }
    b.hidden = false;
    $("busy-title").textContent = title;
    $("busy-bar").style.width = Math.round((p || 0) * 100) + "%";
    if (hint) $("busy-hint").textContent = hint;
  }

  async function exportCurrentPng() {
    busy("Rendering slide…", 0.5);
    try {
      const c = await snapshot(state.index, PNG_SCALE);
      const s = state.deck[state.index];
      download(await toBlob(c), `${fileBase()}-${String(state.index + 1).padStart(2, "0")}-${s.key}.png`);
    } catch (e) { alert("Export failed: " + e.message); console.error(e); }
    busy(false);
  }

  async function exportAllPngs() {
    const zip = new JSZip();
    try {
      for (let i = 0; i < state.deck.length; i++) {
        busy(`Rendering slide ${i + 1} of ${state.deck.length}…`, i / state.deck.length, "Keep this tab in front while it runs.");
        const c = await snapshot(i, PNG_SCALE);
        zip.file(`${String(i + 1).padStart(2, "0")}-${state.deck[i].key}.png`, await toBlob(c));
      }
      busy("Zipping…", 1);
      download(await zip.generateAsync({ type: "blob" }), `${fileBase()}.zip`);
    } catch (e) { alert("Export failed: " + e.message); console.error(e); }
    busy(false);
  }

  /* Video: snapshot each slide, then play them on a canvas with an orange
     wipe + slow zoom, recorded in real time with MediaRecorder. */
  async function recordVideo() {
    if (!window.MediaRecorder) return alert("This browser can't record video. Try Chrome or Safari.");
    const f = FORMATS[state.format];
    const frames = [];
    try {
      for (let i = 0; i < state.deck.length; i++) {
        busy(`Preparing slide ${i + 1} of ${state.deck.length}…`, (i / state.deck.length) * 0.3, "Keep this tab in front while it runs.");
        frames.push(await snapshot(i));
      }
    } catch (e) { busy(false); alert("Snapshot failed: " + e.message); console.error(e); return; }

    const canvas = document.createElement("canvas");
    canvas.width = f.w; canvas.height = f.h;
    const ctx = canvas.getContext("2d");
    const mime = ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
    const stream = canvas.captureStream(VIDEO.fps);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: VIDEO.bitrate });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    const per = VIDEO.holdMs + VIDEO.wipeMs;
    const totalMs = frames.length * VIDEO.holdMs + (frames.length - 1) * VIDEO.wipeMs;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const drawZoom = (img, t) => {
      const z = 1 + 0.035 * t;
      const w = f.w * z, h = f.h * z;
      ctx.drawImage(img, (f.w - w) / 2, (f.h - h) / 2, w, h);
    };

    function draw(ms) {
      const i = Math.min(frames.length - 1, Math.floor(ms / per));
      const local = ms - i * per;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, f.w, f.h);
      drawZoom(frames[i], Math.min(1, local / per));
      if (local > VIDEO.holdMs && i < frames.length - 1) {
        const p = ease((local - VIDEO.holdMs) / VIDEO.wipeMs);
        const edge = p * (f.w + 160);
        // next slide revealed behind an orange bar sweeping left → right
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, Math.max(0, edge - 160), f.h);
        ctx.clip();
        drawZoom(frames[i + 1], 0);
        ctx.restore();
        ctx.fillStyle = "#FE4A00";
        ctx.fillRect(edge - 160, 0, 160, f.h);
      }
    }

    return new Promise((resolve) => {
      rec.onstop = () => {
        const ext = mime.includes("mp4") ? "mp4" : "webm";
        download(new Blob(chunks, { type: mime.split(";")[0] }), `${fileBase()}.${ext}`);
        busy(false);
        resolve();
      };
      draw(0);
      rec.start(250);
      const t0 = performance.now();
      const loop = (now) => {
        const ms = now - t0;
        draw(Math.min(ms, totalMs));
        busy(`Recording… ${Math.ceil((totalMs - ms) / 1000)}s left`, 0.3 + 0.7 * Math.min(1, ms / totalMs), "Recording in real time. Keep this tab visible.");
        if (ms < totalMs + 300) requestAnimationFrame(loop);
        else rec.stop();
      };
      requestAnimationFrame(loop);
    });
  }

  /* ---------- input ---------- */
  $("prev").onclick = () => go(state.index - 1);
  $("next").onclick = () => go(state.index + 1);
  $("btn-play").onclick = () => setPlaying(!state.playing);
  $("btn-png").onclick = exportCurrentPng;
  $("btn-zip").onclick = exportAllPngs;
  $("btn-rec").onclick = recordVideo;
  $("format-switch").onclick = (e) => {
    const k = e.target.closest("[data-format]")?.dataset.format;
    if (k && k !== state.format) { state.format = k; render(); }
  };

  stage.addEventListener("click", (e) => {
    if (e.target.closest("a,button")) return;
    const r = stage.getBoundingClientRect();
    go(state.index + (e.clientX - r.left < r.width * 0.33 ? -1 : 1));
  });

  let touchX = null;
  viewport.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  viewport.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) go(state.index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea")) return;
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(state.index + 1); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) go(state.index - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(state.deck.length - 1);
    else if (e.key.toLowerCase() === "p") setPlaying(!state.playing);
    else if (e.key.toLowerCase() === "h") document.body.classList.toggle("clean");
    else if (e.key === "1") { state.format = "web"; render(); }
    else if (e.key === "2") { state.format = "reel"; render(); }
    else if (e.key === "3") { state.format = "post"; render(); }
  });

  // handy for the console / automation
  window.YIRPlayer = { go, snapshot, exportAllPngs, recordVideo, get state() { return state; } };

  // cover name colour: live picker, remembered per browser, overridable with ?ink=hex
  const INK_DEFAULT = "#ffd08f";
  const inkPicker = document.getElementById("ink-picker");
  const setInk = (hex, save) => {
    document.documentElement.style.setProperty("--cover-ink", hex);
    inkPicker.value = hex;
    if (save) { try { localStorage.setItem("yir-ink-3", hex); } catch (_) {} }
  };
  let savedInk = null;
  try { savedInk = localStorage.getItem("yir-ink-3"); } catch (_) {}
  const urlInk = params.get("ink");
  setInk(urlInk && /^[0-9a-f]{6}$/i.test(urlInk) ? "#" + urlInk : savedInk || INK_DEFAULT, false);
  inkPicker.addEventListener("input", (e) => setInk(e.target.value, true));
  document.getElementById("btn-ink-reset").addEventListener("click", () => setInk(INK_DEFAULT, true));

  window.addEventListener("resize", fit);
  if (params.get("clean")) document.body.classList.add("clean");
  document.fonts.ready.then(fit);
  render();
})();
