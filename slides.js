/* Slide templates. Each builder returns { key, theme, html }.
   Layout differences between formats live in styles.css ([data-format=...]). */

(function () {
  const D = window.YIR;
  const { splatter, speedLines, barChart } = window.Decor;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const total = (D.monthly || []).reduce((a, b) => a + b.km, 0);

  /* medal cutout: the img sits in a wrap that shrinks to its size, so the wrap's ::after shine can be masked by the same PNG */
  const medalImg = (src, label) => src
    ? `<div class="photo medal__img"><span class="medal__wrap" style="--m:url('${esc(src)}')"><img src="${esc(src)}" alt="" onerror="this.closest('.photo').classList.add('photo--missing');this.parentNode.remove()"/></span><span class="photo__ph">${esc(label)}</span></div>`
    : `<div class="photo photo--missing medal__img"><span class="photo__ph">${esc(label)}</span></div>`;
  const kicker = (n, label) => `<p class="kicker anim"><span class="kicker__n">${String(n).padStart(2, "0")}</span><span class="kicker__c">:</span>${esc(label)}</p>`;

  const photo = (src, label, cls = "") =>
    src
      ? `<div class="photo ${cls}"><img src="${esc(src)}" alt="" onerror="this.parentNode.classList.add('photo--missing');this.remove()"/><span class="photo__ph">${esc(label)}</span></div>`
      : `<div class="photo photo--missing ${cls}"><span class="photo__ph">${esc(label)}</span></div>`;

  /* chart size per format (stage px) */
  const CHART = {
    web: { w: 1728, h: 600, fs: 24 },
    reel: { w: 920, h: 860, fs: 26 },
    post: { w: 920, h: 720, fs: 24 },
  };

  /* "COROS (1K, 5K) · Race results (10K, Half, Marathon)", grouped in data order */
  const prSources = () => {
    const groups = new Map();
    D.prs.forEach((p) => groups.set(p.source, [...(groups.get(p.source) || []), p.distance]));
    return [...groups].map(([src, ds]) => `${esc(src)} (${ds.map(esc).join(", ")})`).join(" · ");
  };

  const builders = {
    cover: () => ({
      theme: "image",
      html: `
        <div class="bg bg--cover"><img src="assets/img/footer-bg.jpg" alt=""/></div>
        <div class="frame">
          <p class="kicker anim"><span class="kicker__n">${esc(D.runner.handle)}</span></p>
          <div class="cover__title">
            <p class="display cover__sub cover__name anim" style="--d:1">${esc(D.runner.firstName)}</p>
            <h1 class="display cover__year anim" style="--d:2">${D.year}</h1>
            <p class="display cover__sub anim" style="--d:3">Year in Running</p>
          </div>
        </div>`,
    }),

    summary: () => {
      const s = D.summary;
      const stat = (label, value, unit, cls = "", i = 0) => `
        <div class="stat ${cls} anim" style="--d:${i + 1}">
          <p class="stat__label">${label}</p>
          <p class="stat__value display"><span data-count="${value}">${fmt(value)}</span>${unit ? `<small>${unit}</small>` : ""}</p>
        </div>`;
      return {
        theme: "light",
        html: `
          <div class="deco deco--tr">${splatter({ seed: 11, w: 700, h: 500, n: 220, angle: -25 })}</div>
          <div class="frame">
            ${kicker(1, "The year in numbers")}
            <h2 class="h1 anim" style="--d:1">You kept<br/>showing up.</h2>
            <div class="stats">
              ${stat("Distance", s.distanceKm, "km", "", 0)}
              ${stat("Training load", s.trainingLoad, "", "", 1)}
              ${stat("Races", s.races, "", "", 2)}
              ${stat("Podiums", s.podiums, "", "stat--accent", 3)}
            </div>
            <p class="footnote anim" style="--d:6">${fmt(s.runs)} runs · ${fmt(s.hours)} hours on feet</p>
          </div>`,
      };
    },

    monthly: (fmtName) => {
      const peak = D.monthly.reduce((a, b) => (b.km > a.km ? b : a));
      // average over complete months only: a partial month (still in progress) would drag it down
      const full = D.monthly.filter((m) => !m.partial);
      const avg = full.reduce((a, m) => a + m.km, 0) / full.length;
      const c = CHART[fmtName];
      return {
        theme: "dark",
        html: `
          <div class="deco deco--lines-b">${speedLines({ seed: 21, w: 1400, h: 260, n: 50, opacity: 0.35 })}</div>
          <div class="frame">
            ${kicker(2, "Month by month")}
            <div class="chart-head anim" style="--d:1">
              <h2 class="h1">${fmt(total)}<small>km</small></h2>
              <p class="chart-head__note">Biggest month: <b>${esc(peak.m)}</b> with ${fmt(peak.km)} km<br/>Monthly average: ${fmt(avg.toFixed(1))} km</p>
            </div>
            <div class="chart-wrap anim" style="--d:2">${barChart(D.monthly, { ...c, dark: true })}</div>
            ${D.monthlyAsOf && D.monthly.some((m) => m.partial) ? `<p class="footnote race-note anim" style="--d:3">* As of ${esc(D.monthlyAsOf)}</p>` : ""}
          </div>`,
      };
    },

    prs: () => ({
      theme: "orange",
      html: `
        <div class="deco deco--br">${splatter({ seed: 31, w: 700, h: 600, n: 260, color: "#000", angle: 30, opacity: 0.85 })}</div>
        <div class="frame">
          ${kicker(3, "PR")}
          <h2 class="h1 anim" style="--d:1">Personal <br/>Records</h2>
          <ol class="pr-list">
            ${D.prs.map((p, i) => `
              <li class="pr anim" style="--d:${i + 2}">
                <span class="pr__dist">${esc(p.distance)}</span>
                <span class="pr__time display">${esc(p.time)}</span>
                <span class="pr__meta">${esc(p.where)}<br/>${esc(p.date)}</span>
              </li>`).join("")}
          </ol>
          <p class="badge anim" style="--d:8">Source: ${prSources()}</p>
        </div>`,
    }),

    races: () => {
      const tag = { podium: "Podium", pacer: "Pacer", pr: "PR" };
      return {
        theme: "light",
        html: `
          <div class="frame">
            ${kicker(4, "Race calendar")}
            <h2 class="h1 anim" style="--d:1">${D.races.length}<br/>start<br/>lines.</h2>
            <ul class="race-list ${D.races.length > 8 ? "race-list--dense" : ""}" style="--rows:${Math.ceil(D.races.length / 2)}">
              ${D.races.map((r, i) => `
                <li class="race anim" style="--d:${Math.min(i + 2, 14)}">
                  <span class="race__date">${esc(r.date)}</span>
                  <span class="race__name"><span class="race__title">${esc(r.name)}</span>${[].concat(r.result || []).map((t) => `<i class="tag tag--${t}">${tag[t]}</i>`).join("")}</span>
                  <span class="race__dist">${esc(r.distance)}${r.short ? "*" : ""}</span>
                  <span class="race__time">${esc(r.time)}</span>
                </li>`).join("")}
            </ul>
            ${D.races.some((r) => r.short) ? `<p class="footnote race-note anim" style="--d:14">* Short course</p>` : ""}
          </div>`,
      };
    },

    highlight: (_f, h, idx) => ({
      theme: "dark",
      html: `
        <div class="hl">
          ${photo(h.photo, `photo · ${h.race}`, "hl__photo")}
          <div class="hl__shade"></div>
          <div class="deco deco--hl">${splatter({ seed: 40 + idx, w: 800, h: 500, n: 240, angle: -15 })}</div>
        </div>
        <div class="frame">
          ${kicker(5, `Highlight ${idx + 1} of ${D.highlights.length}`)}
          <div class="hl__body">
            <p class="hl__date anim" style="--d:1">${esc(h.date)}</p>
            <h2 class="h1 anim" style="--d:2">${esc(h.race)}</h2>
            <p class="hl__tagline anim" style="--d:3">${esc(h.tagline)}</p>
            <div class="hl__stats">
              ${h.stats.map((s, i) => `<div class="hl__stat anim" style="--d:${i + 4}"><p class="stat__label">${esc(s.label)}</p><p class="display">${esc(s.value)}</p></div>`).join("")}
            </div>
          </div>
        </div>`,
    }),

    pacer: () => {
      const shot = D.pacer.find((p) => p.photo);
      return {
      theme: "dark",
      html: `
        ${shot ? `<div class="pacer-bg">
          ${photo(shot.photo, `photo · ${shot.race}`, "pacer-photo")}
          <div class="pacer-shade"></div>
          <p class="pacer-cap">${esc(shot.race)} · ${esc(shot.target)} bus</p>
        </div>` : ""}
        <div class="deco deco--lines-t">${speedLines({ seed: 61, w: 1400, h: 300, n: 60, dir: -1, opacity: 0.5 })}</div>
        <div class="frame${shot ? " frame--pacer-photo" : ""}">
          ${kicker(6, "New role unlocked")}
          <div class="pacer-head anim" style="--d:1">
            <p class="display pacer-x">×${D.pacer.length}</p>
            <h2 class="h1">Ran as<br/>a <span class="accent">pacer.</span></h2>
          </div>
          <p class="lede anim" style="--d:2">Not my race, but everyone else's. Holding the flag and someone else's goal was a completely new kind of run.</p>
          <div class="pacer-cards">
            ${D.pacer.map((p, i) => `
              <article class="pcard anim" style="--d:${i + 3}">
                <p class="pcard__pace display">${esc(p.pace)}<small>/km</small></p>
                <p class="pcard__race">${esc(p.race)}</p>
                <p class="pcard__meta">${esc(p.distance)} · target ${esc(p.target)}</p>
                <p class="pcard__note">${esc(p.date)}</p>
              </article>`).join("")}
          </div>
        </div>`,
      };
    },

    shoes: () => {
      const S = D.shoes;
      const max = Math.max(...S.list.map((x) => x.km));
      const sum = S.list.reduce((a, x) => a + x.km, 0);
      const km = (n, d = 1) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
      return {
        theme: "light",
        html: `
          <div class="frame shoes">
            <div class="shoes__body">
              ${kicker(7, "Shoe model")}
              <h2 class="h1 anim" style="--d:1">Most used <br/>shoes.</h2>
              <ol class="shoe-list">
                ${S.list.map((x, i) => `
                  <li class="shoe anim" style="--d:${Math.min(i + 2, 12)};--k:${(x.km / max).toFixed(3)}">
                    ${photo(x.photo, "", "shoe__img")}
                    <span class="shoe__name">${esc(x.name)}</span>
                    <span class="shoe__km">${km(x.km)}<small>km</small></span>
                  </li>`).join("")}
              </ol>
              <p class="shoes__fact anim" style="--d:13"><b>Fun fact:</b> these ${S.list.length} pairs carried me ${km(sum, 0)} km of my ${km(S.yearKm)} km this year, roughly ${Math.round(sum / S.yearKm * 100)}%.</p>
            </div>
          </div>`,
      };
    },

    brands: () => {
      const B = D.brands;
      const top = B.list.slice(0, B.show);
      const max = Math.max(...top.map((x) => x.km));
      const km = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      return {
        theme: "dark",
        html: `
          <div class="deco deco--lines-t">${speedLines({ seed: 83, w: 1400, h: 300, n: 60, dir: 1, opacity: 0.5 })}</div>
          <div class="frame brands">
            ${kicker(8, "Shoe brand")}
            <h2 class="h1 anim" style="--d:1">Most used <br/><span class="accent">brands.</span></h2>
            <ol class="brand-list">
              ${top.map((x, i) => `
                <li class="brand anim" style="--d:${Math.min(i + 2, 12)};--k:${(x.km / max).toFixed(3)}">
                  <span class="brand__name">${esc(x.name)}</span>
                  <span class="brand__meta">${x.pairs} ${x.pairs === 1 ? "pair" : "pairs"} · ${km(x.km)} km</span>
                  <span class="brand__share display">${(x.km / B.totalKm * 100).toFixed(1)}<small>%</small></span>
                </li>`).join("")}
            </ol>
            ${B.fact ? `<p class="footnote brands__note anim" style="--d:13">${esc(B.fact)}</p>` : ""}
          </div>`,
      };
    },

    medals: () => ({
      theme: "light",
      html: `
        <div class="deco deco--bl">${splatter({ seed: 71, w: 700, h: 500, n: 200, angle: 15 })}</div>
        <div class="frame">
          ${kicker(9, "Hardware")}
          <h2 class="h1 anim" style="--d:1">Medals <br/>earned.</h2>
          <div class="medals" style="--n:${D.medals.length}">
            ${D.medals.map((m, i) => `
              <figure class="medal anim" style="--d:${i + 2}">
                ${medalImg(m.photo, String(i + 1).padStart(2, "0"))}
                <figcaption>${esc(m.name)}</figcaption>
              </figure>`).join("")}
          </div>
        </div>`,
    }),

    thanks: () => ({
      theme: "dark",
      html: `
        ${D.thanks.photo ? `<div class="bg bg--band"><img src="${esc(D.thanks.photo)}" alt=""/></div>` : ""}
        <div class="frame">
          <div class="thanks thanks--center">
            <h2 class="h1 anim" style="--d:2">${[].concat(D.thanks.title).map((l) => esc(l).replace(/\*([^*]+)\*/g, '<span class="accent">$1</span>')).join(" <br/>")}</h2>
            <p class="lede anim" style="--d:3">${esc(D.thanks.message)}</p>
            ${(D.thanks.friends || []).length ? `<ul class="chips">
              ${D.thanks.friends.map((f, i) => `<li class="chip anim" style="--d:${i + 4}">${esc(f)}</li>`).join("")}
            </ul>` : ""}
          </div>
          ${D.thanks.signoff ? `<p class="display signoff anim" style="--d:9">${esc(D.thanks.signoff).replace(":", '<span class="accent">:</span>')}</p>` : ""}
        </div>`,
    }),
  };

  /* Ordered deck. Highlights expand into one slide each. */
  function buildDeck(formatName) {
    const deck = [];
    const push = (key, label, b) => deck.push({ key, label, ...b });
    push("cover", "Cover", builders.cover(formatName));
    push("summary", "Summary", builders.summary(formatName));
    push("monthly", "Monthly", builders.monthly(formatName));
    push("prs", "PRs", builders.prs(formatName));
    push("races", "Races", builders.races(formatName));
    D.highlights.forEach((h, i) => push(`highlight-${i + 1}`, `Highlight ${i + 1}`, builders.highlight(formatName, h, i)));
    push("pacer", "Pacer", builders.pacer(formatName));
    push("shoes", "Shoes", builders.shoes(formatName));
    push("brands", "Brands", builders.brands(formatName));
    push("medals", "Medals", builders.medals(formatName));
    push("thanks", "Thanks", builders.thanks(formatName));
    return deck;
  }

  window.Slides = { buildDeck };
})();
