/* Immersive 9:16 scroll version of the Year in Running.
   One continuous track line runs through every scene and draws itself as you scroll.

   How the line works:
   - Any element with [data-tp] is a waypoint. The line passes through waypoints in DOM order.
     data-tp="" → element centre, "l"/"r"/"t"/"b" → that edge's midpoint.
   - Each scene sets data-line (orange | black | white) so the line stays visible on its background:
     one copy of the path is drawn per colour, clipped to the scenes that use it.
   - The drawn length follows the scroll: the head sits at HEAD × viewport height. */

(function () {
  const D = window.YIR;
  const { splatter, speedLines } = window.Decor;
  const Q = new URLSearchParams(location.search);
  const STILL = Q.has("still") && Q.get("still") !== "0";
  const HEAD = 0.62;

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n, d = 0) => Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pad2 = (n) => String(n).padStart(2, "0");
  const accent = (s) => esc(s).replace(/\*([^*]+)\*/g, '<span class="hi">$1</span>');
  const img = (src, cls, alt = "") => src
    ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" onerror="this.classList.add('is-missing')"/>`
    : `<span class="${cls} is-missing"></span>`;
  const kicker = (n, label) => `<p class="kicker" data-r><span class="kicker__n">${pad2(n)}</span><span class="kicker__c">:</span>${esc(label)}</p>`;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parseDay = (s) => { // "Feb 08" → day of year
    const [m, d] = s.split(" ");
    return MONTHS.indexOf(m) * 30.5 + Number(d);
  };

  /* ---------------------------------------------------------------- scenes */
  const S = {};

  S.cover = () => `
    <section class="scene scene--cover" data-line="orange" data-hud="Start line">
      <div class="cover__bg"><img src="assets/img/footer-bg.jpg" alt=""/></div>
      <div class="cover__in">
        <p class="pill" data-r>${esc(D.runner.handle)}</p>
        <p class="cover__name display" data-r style="--d:1">${esc(D.runner.firstName)}</p>
        <h1 class="cover__year display" data-r style="--d:2"><span>${String(D.year).slice(0, 2)}</span><span>${String(D.year).slice(2)}</span></h1>
        <p class="cover__sub display" data-r style="--d:3">Year in <span class="hi">Running</span></p>
      </div>
      <div class="startline" data-r style="--d:4">
        <div class="startline__bar" data-tp></div>
        <p class="startline__txt display">Start</p>
      </div>
      <p class="scroll-hint" data-r style="--d:5">Scroll to run <span>↓</span></p>
    </section>`;

  S.distance = () => {
    const s = D.summary;
    const laps = Math.round(s.distanceKm * 1000 / 400);
    const mini = (label, v, cls = "") => `<div class="mini ${cls}" data-r><p class="mini__v display" data-count="${v}">${fmt(v)}</p><p class="mini__l">${esc(label)}</p></div>`;
    return `
    <section class="scene scene--distance" data-tone="light" data-line="orange" data-hud="The distance">
      <i class="tp" data-tp style="left:3.5%;top:14cqw"></i>
      ${kicker(1, "The distance")}
      <h2 class="big-km display" data-r style="--d:1"><span data-count="${s.distanceKm}">${fmt(s.distanceKm)}</span><small>km</small></h2>
            <div class="oval" data-r style="--d:2">
        <svg viewBox="0 0 400 220" class="oval__svg">
          <rect x="10" y="10" width="380" height="200" rx="100" class="oval__lane"/>
          <rect x="26" y="26" width="348" height="168" rx="84" class="oval__lane oval__lane--in"/>
          <rect x="18" y="18" width="364" height="184" rx="92" pathLength="100" class="oval__run"/>
        </svg>
        <div class="oval__mid">
          <p class="oval__n display"><span data-count="${laps}">${fmt(laps)}</span></p>
          <p class="oval__l">laps of a 400&nbsp;m track</p>
        </div>
      </div>
      
      <div class="minis">
        ${mini("runs", s.runs)}
        ${mini("hours on feet", s.hours)}
        ${mini("training load", s.trainingLoad)}
        ${mini("races", s.races)}
        ${mini("podiums", s.podiums, "mini--blue")}
      </div>
      <i class="tp" data-tp style="left:3.5%;top:calc(100% - 10cqw)"></i>
    </section>`;
  };

  S.monthly = () => {
    const max = Math.max(...D.monthly.map((m) => m.km));
    const total = D.monthly.reduce((a, b) => a + b.km, 0);
    const peak = D.monthly.reduce((a, b) => (b.km > a.km ? b : a));
    return `
    <section class="scene scene--monthly" data-line="orange" data-hud="Month by month">
      <i class="tp" data-tp style="left:96.5%;top:14cqw"></i>
      <div class="monthly__head">
        ${kicker(2, "Month by month")}
        <h2 class="h1 display" data-r style="--d:1">The line<br/>is the <span class="hi">log.</span></h2>
        <p class="lede" data-r style="--d:2">Every swing to the right is a bigger month. ${fmt(total)} km in total, peaking in ${esc(peak.m)}.</p>
      </div>
      <ol class="months">
        ${D.monthly.map((m, i) => {
          const k = m.km / max;
          const isPeak = m === peak;
          return `<li class="month ${isPeak ? "month--peak" : ""}" style="--k:${k.toFixed(3)}" data-r>
            <span class="month__m">${esc(m.m)}</span>
            <span class="month__bar"></span>
            <i class="month__pt" data-tp></i>
            <span class="month__km display">${fmt(m.km)}${isPeak ? `<em>Peak</em>` : ""}</span>
          </li>`;
        }).join("")}
      </ol>
    </section>`;
  };

  S.prs = () => `
    <section class="scene scene--prs" data-line="white" data-hud="Personal records">
      <div class="deco deco--prs">${splatter({ seed: 31, w: 700, h: 600, n: 220, color: "#FE4A00", angle: 30 })}</div>
      <i class="tp" data-tp style="left:3.5%;top:14cqw"></i>
      ${kicker(3, "Personal records")}
      <h2 class="h1 display" data-r style="--d:1">Faster<br/>at every<br/><span class="hi">distance.</span></h2>
      <ol class="prs">
        ${D.prs.map((p, i) => `
          <li class="pr ${i % 2 ? "pr--r" : "pr--l"}" data-r>
            <i class="pr__cp" data-tp><b>${esc(p.distance)}</b></i>
            <div class="pr__body">
              <p class="pr__dist">${esc(p.distance)}</p>
              <p class="pr__time display">${esc(p.time)}</p>
              <p class="pr__meta">${esc(p.where)} · ${esc(p.date)}</p>
            </div>
          </li>`).join("")}
      </ol>
      <i class="tp" data-tp style="left:3.5%;top:calc(100% - 8cqw)"></i>
      <p class="source" data-r>Sources: ${[...new Set(D.prs.map((p) => p.source))].map(esc).join(" · ")}</p>
    </section>`;

  S.races = () => {
    const tag = { podium: "Podium", pacer: "Pacer", pr: "PR" };
    // vertical position by date, pushed apart so cards on the same side never overlap
    const first = parseDay(D.races[0].date), last = parseDay(D.races[D.races.length - 1].date);
    let prev = [-99, -99];
    const pos = D.races.map((r, i) => {
      const side = i % 2;
      let y = 4 + (parseDay(r.date) - first) / (last - first) * 88;
      y = Math.max(y, prev[side] + 16, prev[1 - side] + 5);
      prev[side] = y;
      return y;
    });
    const scale = Math.min(1, 92 / pos[pos.length - 1]);
    const gapAt = D.races.findIndex((r, i) => i && parseDay(r.date) - parseDay(D.races[i - 1].date) > 90);
    return `
    <section class="scene scene--races" data-tone="light" data-line="orange" data-hud="Race calendar">
      <i class="tp" data-tp style="left:96.5%;top:14cqw"></i>
      <div class="races__head">
        ${kicker(4, "Race calendar")}
        <h2 class="races__n display" data-r style="--d:1"><span data-count="${D.races.length}">${D.races.length}</span></h2>
        <p class="h1 display" data-r style="--d:2">start<br/>lines.</p>
      </div>
      <div class="timeline">
        <i class="tp" data-tp style="left:calc(100% + 3.5cqw);top:-6cqw"></i>
        ${D.races.map((r, i) => {
          const y = (pos[i] * scale).toFixed(1);
          const tags = [].concat(r.result || []).map((t) => `<i class="tag tag--${t}">${tag[t]}</i>`).join("");
          return `<div class="race ${i % 2 ? "race--r" : "race--l"}" style="top:${y}%" data-r>
            <i class="race__pin" data-tp></i>
            <div class="race__card">
              <p class="race__date">${esc(r.date)}</p>
              <p class="race__name">${esc(r.name)}</p>
              <p class="race__meta"><span>${esc(r.distance)}${r.short ? "*" : ""}</span><b>${esc(r.time)}</b></p>
              ${tags ? `<p class="race__tags">${tags}</p>` : ""}
            </div>
          </div>`;
        }).join("")}
        ${gapAt > 0 ? `<p class="timeline__gap" style="top:${(((pos[gapAt - 1] + pos[gapAt]) / 2) * scale).toFixed(1)}%" data-r>${Math.round((parseDay(D.races[gapAt].date) - parseDay(D.races[gapAt - 1].date)) / 30.5)} months, zero races.<br/><span>Busy pacing other people →</span></p>` : ""}
      </div>
      ${D.races.some((r) => r.short) ? `<p class="source source--dark" data-r>* Short course</p>` : ""}
    </section>`;
  };

  S.highlights = () => `
    <section class="scene scene--hls" data-line="white" data-hud="Highlights">
      <i class="tp" data-tp style="left:9%;top:0"></i>
      ${D.highlights.map((h, i) => `
        <article class="hl" style="--i:${i}">
          <div class="hl__photo">${img(h.photo, "hl__img", h.race)}</div>
          <div class="hl__shade"></div>
          <div class="hl__in">
            <p class="hl__count display"><span>${pad2(i + 1)}</span>/${pad2(D.highlights.length)}</p>
            <div class="hl__body">
              <p class="hl__date" data-r>${esc(h.date)} · ${esc(h.race)}</p>
              <h3 class="hl__tag display ${h.tagline.length > 24 ? "hl__tag--long" : ""}" data-r style="--d:1">${accent(h.tagline.replace(/^(\S+\s\S+)/, "*$1*"))}</h3>
              <div class="hl__stats">
                ${h.stats.map((s, j) => `<div class="hl__stat" data-r style="--d:${j + 2}"><p>${esc(s.label)}</p><p class="display">${esc(s.value)}</p></div>`).join("")}
              </div>
            </div>
          </div>
        </article>`).join("")}
      <i class="tp" data-tp style="left:9%;top:100%"></i>
    </section>`;

  S.pacer = () => {
    const shot = D.pacer.find((p) => p.photo);
    return `
    <section class="scene scene--pacer" data-tone="light" data-line="black" data-hud="New role unlocked">
      <div class="deco deco--pacer">${speedLines({ seed: 61, w: 1400, h: 300, n: 60, dir: -1, color: "#000", opacity: 0.35 })}</div>
      <i class="tp" data-tp style="left:3.5%;top:14cqw"></i>
      ${kicker(5, "New role unlocked")}
      <div class="pacer__head">
        <p class="pacer__x display" data-r style="--d:1">×${D.pacer.length}</p>
        <h2 class="h1 display" data-r style="--d:2">Ran as<br/>a pacer.</h2>
      </div>
      <div class="pacer__mid">
        <p class="lede pacer__lede" data-r>Not my race, but everyone else's. Holding the flag and someone else's goal was a whole new kind of run.</p>
        ${shot ? `<figure class="pacer__photo" data-r style="--d:3">${img(shot.photo, "pacer__img", shot.race)}<figcaption>${esc(shot.race)} · ${esc(shot.target)} bus</figcaption></figure>` : ""}
      </div>
      <div class="flags">
        <i class="tp" data-tp style="left:-3.5cqw;top:34cqw"></i>
        ${D.pacer.map((p, i) => `
          <div class="flag" data-r style="--d:${i}">
            <i class="flag__pole" data-tp="b"></i>
            <div class="flag__cloth">
              <p class="flag__t display">${esc(p.target)}</p>
              <p class="flag__p">${esc(p.pace)}/km</p>
            </div>
            <p class="flag__race">${esc(p.race)}</p>
            <p class="flag__meta">${esc(p.distance)} · ${esc(p.date)}</p>
          </div>`).join("")}
        <i class="tp" data-tp style="left:calc(100% + 3.5cqw);top:34cqw"></i>
      </div>
      <i class="tp" data-tp style="left:96.5%;top:calc(100% - 8cqw)"></i>
    </section>`;
  };

  S.shoes = () => {
    const L = D.shoes.list;
    const max = Math.max(...L.map((x) => x.km));
    const sum = L.reduce((a, x) => a + x.km, 0);
    return `
    <section class="scene scene--shoes" data-line="orange" data-hud="Shoe rotation">
      <i class="tp" data-tp style="left:96.5%;top:14cqw"></i>
      ${kicker(6, "Shoe rotation")}
      <h2 class="h1 display" data-r style="--d:1">Ten lanes.<br/><span class="hi">Ten shoes.</span></h2>
      <p class="lede" data-r style="--d:2">Each shoe runs its own lane, as far as I ran in it.</p>
      <div class="lanes" data-r>
        <i class="lanes__finish" data-tp="t"></i>
        ${L.map((x, i) => `
          <div class="lane" style="--k:${(x.km / max).toFixed(3)};--i:${i}">
            <span class="lane__n display">${i + 1}</span>
            <span class="lane__name">${esc(x.name)}</span>
            <span class="lane__km">${fmt(x.km, 1)} km</span>
            <span class="lane__shoe">${img(x.photo, "lane__img", x.name)}</span>
          </div>`).join("")}
        <i class="lanes__finish lanes__finish--b" data-tp="b"></i>
      </div>
      <i class="tp" data-tp style="left:96.5%;top:calc(100% - 8cqw)"></i>
      <p class="fact" data-r><b>Fun fact:</b> these ${L.length} pairs carried ${fmt(sum)} of my ${fmt(D.shoes.yearKm)} km this year, about ${Math.round(sum / D.shoes.yearKm * 100)}%.</p>
    </section>`;
  };

  S.brands = () => {
    const B = D.brands;
    const top = B.list.slice(0, B.show);
    const rest = B.totalKm - top.reduce((a, x) => a + x.km, 0);
    const segs = [...top.map((x) => ({ ...x })), ...(rest > 0.5 ? [{ name: "Others", km: rest, other: true }] : [])];
    // Chinese brands first (blue) then the rest (orange), biggest first in each group
    segs.sort((a, b) => (!!b.cn - !!a.cn) || (!!a.other - !!b.other) || b.km - a.km);
    const cnShare = B.list.filter((x) => x.cn).reduce((a, x) => a + x.km, 0) / B.totalKm * 100;
    let at = 0;
    const GAP = 0.6;
    const arcs = segs.map((x, i) => {
      const len = x.km / B.totalKm * 100;
      const a = `<rect x="18" y="18" width="364" height="184" rx="92" pathLength="100" class="ring ${x.cn ? "ring--cn" : x.other ? "ring--other" : ""}" style="--len:${Math.max(len - GAP, 0.2).toFixed(2)};--at:${(-at).toFixed(2)};--d:${i}"/>`;
      at += len;
      return a;
    }).join("");
    return `
    <section class="scene scene--brands" data-tone="light" data-line="orange" data-hud="Shoe brands">
      <i class="tp" data-tp style="left:3.5%;top:14cqw"></i>
      ${kicker(7, "Shoe brands")}
      <h2 class="h1 display" data-r style="--d:1">One lap,<br/>split by <span class="hi">brand.</span></h2>
      <div class="oval oval--brands" data-r style="--d:2">
        <svg viewBox="0 0 400 220" class="oval__svg">${arcs}</svg>
        <div class="oval__mid">
          <p class="oval__n display"><span data-count="${Math.round(cnShare)}">${Math.round(cnShare)}</span><small>%</small></p>
          <p class="oval__l">from <b class="blue">Chinese brands</b></p>
        </div>
      </div>
      <ol class="brands">
        ${segs.map((x) => `<li class="brand ${x.cn ? "brand--cn" : x.other ? "brand--other" : ""}" data-r>
          <i></i><span class="brand__name">${esc(x.name)}</span><span class="brand__pct">${(x.km / B.totalKm * 100).toFixed(1)}%</span>
        </li>`).join("")}
      </ol>
      ${B.fact ? `<p class="fact" data-r>${esc(B.fact)}</p>` : ""}
      <i class="tp" data-tp style="left:3.5%;top:calc(100% - 8cqw)"></i>
    </section>`;
  };

  S.medals = () => {
    const rows = [];
    for (let i = 0; i < D.medals.length; i += 3) rows.push(D.medals.slice(i, i + 3));
    return `
    <section class="scene scene--medals" data-line="orange" data-hud="Hardware">
      <i class="tp" data-tp style="left:3.5%;top:14cqw"></i>
      ${kicker(8, "Hardware")}
      <h2 class="h1 display" data-r style="--d:1"><span data-count="${D.medals.length}">${D.medals.length}</span> medals,<br/>hung on <span class="hi">one line.</span></h2>
      <div class="hangers">
        ${rows.map((row, r) => `
          <div class="hanger ${r % 2 ? "hanger--rtl" : ""}">
            <i class="tp" data-tp style="left:${r % 2 ? 104 : -4}%;top:0"></i>
            ${row.map((m, j) => `
              <figure class="medal" data-r style="--d:${j};--sw:${(j % 2 ? -1 : 1) * (2 + j)}deg">
                <i class="medal__hook" data-tp="t"></i>
                ${img(m.photo, "medal__img", m.name)}
                <figcaption>${esc(m.name)}</figcaption>
              </figure>`).join("")}
            <i class="tp" data-tp style="left:${r % 2 ? -4 : 104}%;top:0"></i>
          </div>`).join("")}
      </div>
      <i class="tp" data-tp style="left:96.5%;top:calc(100% - 8cqw)"></i>
    </section>`;
  };

  S.thanks = () => {
    const T = D.thanks;
    return `
    <section class="scene scene--thanks" data-line="orange" data-hud="Finish">
      <div class="finish" data-r>
        <div class="finish__checker"></div>
        <p class="finish__txt display">Finish</p>
        <i class="tp" data-tp style="left:50%;top:3cqw"></i>
      </div>
      <div class="thanks__in">
        <h2 class="h1 display" data-r>${[].concat(T.title).map(accent).join("<br/>")}</h2>
        <p class="lede" data-r style="--d:1">${esc(T.message)}</p>
        ${(T.friends || []).length ? `<ul class="chips">${T.friends.map((f) => `<li class="pill">${esc(f)}</li>`).join("")}</ul>` : ""}
      </div>
      ${T.photo ? `<div class="thanks__photo" data-r style="--d:2">${img(T.photo, "thanks__img", "Group photo")}</div>` : ""}
      <p class="thanks__next display" data-r style="--d:3">See you at the start line<span class="hi">:</span> ${D.year + 1}</p>
    </section>`;
  };

  /* ---------------------------------------------------------------- build */
  const reel = document.getElementById("reel");
  const host = document.getElementById("scenes");
  const svg = document.getElementById("track");
  host.innerHTML = [S.cover, S.distance, S.monthly, S.prs, S.races, S.highlights, S.pacer, S.shoes, S.brands, S.medals, S.thanks].map((f) => f()).join("");
  if (STILL) document.body.classList.add("still");
  const inkParam = Q.get("ink");
  if (inkParam && /^[0-9a-f]{3,8}$/i.test(inkParam)) document.documentElement.style.setProperty("--cover-ink", "#" + inkParam);

  /* ---------------------------------------------------------------- track geometry */
  const NS = "http://www.w3.org/2000/svg";
  let geo = null; // { len, anchors: [{ len, y }], path }

  // Layout position relative to the reel, ignoring CSS transforms. Reveal offsets
  // ([data-r] translateY) and medal swings must not shift the waypoints, or the line
  // misses the pins once the elements settle.
  function layoutBox(el) {
    let x = 0, y = 0, n = el;
    while (n && n !== reel) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight, width: el.offsetWidth, height: el.offsetHeight };
  }

  function waypoints() {
    return [...host.querySelectorAll("[data-tp]")].map((el) => {
      const r = layoutBox(el);
      const m = el.dataset.tp;
      let x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (m === "l") x = r.left; else if (m === "r") x = r.right;
      else if (m === "t") y = r.top; else if (m === "b") y = r.bottom;
      return [x, y];
    }).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 2);
  }

  // Catmull-Rom through the points, as cubic Béziers. Returns per-segment "C" commands.
  // Control points are clamped so the line never doubles back up the page (no loops)
  // and never leaves the column.
  function smooth(pts, W, t = 0.5) {
    const segs = [];
    const cx = (v) => Math.min(W * 0.98, Math.max(W * 0.02, v));
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
      const cy = (v) => Math.min(hi, Math.max(lo, v));
      const c1 = [cx(p1[0] + (p2[0] - p0[0]) * t / 3), cy(p1[1] + (p2[1] - p0[1]) * t / 3)];
      const c2 = [cx(p2[0] - (p3[0] - p1[0]) * t / 3), cy(p2[1] - (p3[1] - p1[1]) * t / 3)];
      segs.push(`C${c1.map((v) => v.toFixed(1))} ${c2.map((v) => v.toFixed(1))} ${p2.map((v) => v.toFixed(1))}`);
    }
    return segs;
  }

  function layoutTrack() {
    const W = reel.clientWidth, H = reel.scrollHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.height = H + "px";
    const pts = waypoints();
    if (pts.length < 2) return;
    const segs = smooth(pts, W);
    const d = `M${pts[0].map((v) => v.toFixed(1))} ${segs.join(" ")}`;

    // per-anchor length along the path, measured with a scratch path
    const scratch = document.createElementNS(NS, "path");
    svg.innerHTML = "";
    svg.appendChild(scratch);
    const anchors = [{ len: 0, y: pts[0][1] }];
    let acc = `M${pts[0].map((v) => v.toFixed(1))}`;
    segs.forEach((s, i) => {
      acc += " " + s;
      scratch.setAttribute("d", acc);
      anchors.push({ len: scratch.getTotalLength(), y: pts[i + 1][1] });
    });
    const len = anchors[anchors.length - 1].len;
    // scroll triggers must increase down the page
    for (let i = 1; i < anchors.length; i++) anchors[i].y = Math.max(anchors[i].y, anchors[i - 1].y + 1);

    // clip regions: one per line colour, made of the scenes that use it
    const groups = {};
    const base = reel.getBoundingClientRect();
    host.querySelectorAll(".scene").forEach((sc) => {
      const r = sc.getBoundingClientRect();
      (groups[sc.dataset.line || "orange"] ||= []).push(`<rect x="0" y="${(r.top - base.top).toFixed(1)}" width="${W}" height="${r.height.toFixed(1)}"/>`);
    });
    svg.innerHTML = `
      <defs>
        <path id="tk" d="${d}"/>
        ${Object.entries(groups).map(([c, rects]) => `<clipPath id="clip-${c}">${rects.join("")}</clipPath>`).join("")}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      ${Object.keys(groups).map((c) => `
        <g class="tk tk--${c}" clip-path="url(#clip-${c})">
          <use href="#tk" class="tk__ghost"/>
          <use href="#tk" class="tk__line"/>
        </g>`).join("")}
      <g class="runner" id="runner">
        <circle r="22" class="runner__halo" filter="url(#glow)"/>
        <circle r="11" class="runner__dot"/>
      </g>`;
    svg.style.setProperty("--len", len.toFixed(1));
    geo = { len, anchors, path: svg.querySelector("#tk") };
    tick();
  }

  /* ---------------------------------------------------------------- scroll */
  const hudFill = document.getElementById("hud-fill");
  const hudKm = document.getElementById("hud-km");
  const hudLabel = document.getElementById("hud-label");
  const scenes = [...host.querySelectorAll(".scene")];
  const hls = [...host.querySelectorAll(".hl")];
  const ovalRun = host.querySelector(".scene--distance .oval");

  function drawnLength(target) {
    const A = geo.anchors;
    if (STILL) return geo.len;
    if (target <= A[0].y) return 0;
    for (let i = 1; i < A.length; i++) {
      if (target < A[i].y) {
        const f = (target - A[i - 1].y) / (A[i].y - A[i - 1].y);
        return A[i - 1].len + f * (A[i].len - A[i - 1].len);
      }
    }
    return geo.len;
  }

  let raf = 0;
  function tick() {
    raf = 0;
    if (!geo) return;
    const vh = window.innerHeight;
    const top = reel.getBoundingClientRect().top; // reel scrolls with the page
    const target = -top + vh * HEAD;
    const L = drawnLength(target);
    svg.style.setProperty("--drawn", L.toFixed(1));
    const p = geo.path.getPointAtLength(Math.max(L, 0.01));
    svg.querySelector("#runner")?.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);

    // HUD: overall progress mapped onto the year's km, plus the scene under the head
    const prog = Math.min(1, Math.max(0, L / geo.len));
    hudFill.style.width = (prog * 100).toFixed(2) + "%";
    hudKm.textContent = fmt(Math.round(prog * D.summary.distanceKm));
    const cur = scenes.find((s) => { const r = s.getBoundingClientRect(); return r.top <= vh * HEAD && r.bottom > vh * HEAD; });
    if (cur && hudLabel.textContent !== cur.dataset.hud) hudLabel.textContent = cur.dataset.hud;
    reel.dataset.tone = cur?.dataset.tone || "dark";

    // per-element scroll progress for parallax: --p goes 0 → 1 while the element crosses the viewport
    hls.forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--p", Math.min(1, Math.max(0, 1 - r.top / vh)).toFixed(3));
    });
    if (ovalRun && !STILL) {
      const r = ovalRun.getBoundingClientRect();
      ovalRun.style.setProperty("--p", Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.6))).toFixed(3));
    }
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };
  window.addEventListener("scroll", schedule, { passive: true });

  let relayoutT = 0;
  const relayout = () => { clearTimeout(relayoutT); relayoutT = setTimeout(layoutTrack, 80); };
  window.addEventListener("resize", relayout);
  new ResizeObserver(relayout).observe(host);

  /* ---------------------------------------------------------------- reveals + count-up */
  function countUp(el) {
    const end = Number(el.dataset.count);
    if (!isFinite(end) || STILL) return;
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const f = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - f, 3))));
      if (f < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (STILL) {
    host.querySelectorAll("[data-r]").forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -4% 0px", threshold: 0.05 });
    host.querySelectorAll("[data-r]").forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------------- go */
  (document.fonts?.ready || Promise.resolve()).then(layoutTrack);
  host.querySelectorAll("img").forEach((im) => im.complete || im.addEventListener("load", relayout, { once: true }));
  window.addEventListener("load", layoutTrack);

  window.YIRImmersive = { relayout: layoutTrack, jump: (i) => scenes[i]?.scrollIntoView({ behavior: "smooth" }) };
})();
