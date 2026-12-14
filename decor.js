/* Generative decoration: splatters, speed lines, and the monthly line chart.
   Everything is seeded so web view, PNG export and video look identical. */

(function () {
  const ORANGE = "#FE4A00";

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gauss = (r) => (r() + r() + r() + r() - 2) / 2; // ~N(0, .58)

  /* Paint splatter: a dense core that sprays out along a direction. */
  function splatter({ seed = 1, w = 600, h = 600, n = 260, color = ORANGE, angle = -20, spread = 0.9, maxR = 14, opacity = 1 } = {}) {
    const r = rng(seed);
    const cx = w / 2, cy = h / 2;
    const rad = (angle * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    let out = "";
    for (let i = 0; i < n; i++) {
      const along = gauss(r) * w * 0.5 * spread;
      const across = gauss(r) * h * 0.18 * (0.4 + Math.abs(along) / (w * 0.5));
      const x = cx + along * cos - across * sin;
      const y = cy + along * sin + across * cos;
      const dist = Math.hypot(x - cx, y - cy) / (w / 2);
      const rr = Math.max(0.6, maxR * Math.pow(r(), 2.4) * (1.2 - Math.min(dist, 1)));
      const o = (0.55 + r() * 0.45) * opacity;
      if (r() < 0.12) {
        // streak droplet
        const len = rr * (3 + r() * 6);
        out += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + len * cos).toFixed(1)}" y2="${(y + len * sin).toFixed(1)}" stroke="${color}" stroke-width="${(rr * 0.7).toFixed(1)}" stroke-linecap="round" opacity="${o.toFixed(2)}"/>`;
      } else {
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${color}" opacity="${o.toFixed(2)}"/>`;
      }
    }
    return `<svg class="splat" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${out}</svg>`;
  }

  /* Horizontal speed lines that break up into particles (like the site footer). */
  function speedLines({ seed = 2, w = 1200, h = 400, n = 70, color = ORANGE, dir = 1, opacity = 1 } = {}) {
    const r = rng(seed);
    let out = "";
    for (let i = 0; i < n; i++) {
      const y = (i / n) * h + r() * (h / n);
      const len = w * (0.25 + r() * 0.75);
      const x0 = dir > 0 ? w - len : 0;
      const sw = 0.6 + r() * 2.6;
      const o = (0.25 + r() * 0.75) * opacity;
      out += `<line x1="${x0.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x0 + len).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="${sw.toFixed(1)}" opacity="${o.toFixed(2)}" stroke-linecap="round"/>`;
      // particles at the broken end
      const dots = Math.floor(r() * 6);
      for (let d = 0; d < dots; d++) {
        const px = dir > 0 ? x0 - r() * w * 0.25 : x0 + len + r() * w * 0.25;
        out += `<circle cx="${px.toFixed(1)}" cy="${(y + gauss(r) * 6).toFixed(1)}" r="${(0.8 + r() * 2.2).toFixed(1)}" fill="${color}" opacity="${(o * 0.8).toFixed(2)}"/>`;
      }
    }
    return `<svg class="lines" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${out}</svg>`;
  }

  /* Monthly km line chart (SVG, sized in stage pixels). */
  /* Vertical bar chart of monthly km; the biggest month is solid orange. */
  function barChart(data, { w, h, fs = 22, dark = true } = {}) {
    const ink = dark ? "#ffffff" : "#000000";
    const grid = dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.1)";
    const mute = dark ? "rgba(255,255,255,.5)" : "#888";
    const pad = { l: fs * 2.6, r: fs * 0.4, t: fs * 2.2, b: fs * 2.4 };
    const vals = data.map((d) => d.km);
    const peakI = vals.indexOf(Math.max(...vals));
    const step = 50;
    const max = Math.ceil(Math.max(...vals) / step) * step + step;
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const band = iw / data.length;
    const bw = band * 0.62;
    const cx = (i) => pad.l + band * (i + 0.5);
    const y = (v) => pad.t + (1 - v / max) * ih;

    let g = "";
    const ticks = 4;
    for (let k = 0; k <= ticks; k++) {
      const v = Math.round((max / ticks) * k);
      g += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="${grid}" stroke-width="1"/>`;
      g += `<text x="${pad.l - fs * 0.6}" y="${y(v) + fs * 0.35}" text-anchor="end" font-size="${fs * 0.8}" fill="${mute}">${v}</text>`;
    }

    let marks = "";
    const r = Math.min(bw * 0.18, fs * 0.4);
    data.forEach((d, i) => {
      const peak = i === peakI;
      const x0 = cx(i) - bw / 2, top = y(d.km), base = y(0);
      const bh = Math.max(base - top, 0);
      const rr = Math.min(r, bh);
      const path = `M${x0.toFixed(1)},${base.toFixed(1)}V${(top + rr).toFixed(1)}Q${x0.toFixed(1)},${top.toFixed(1)} ${(x0 + rr).toFixed(1)},${top.toFixed(1)}H${(x0 + bw - rr).toFixed(1)}Q${(x0 + bw).toFixed(1)},${top.toFixed(1)} ${(x0 + bw).toFixed(1)},${(top + rr).toFixed(1)}V${base.toFixed(1)}Z`;
      marks += `<path class="bar" style="--i:${i}" d="${path}" fill="${ORANGE}" fill-opacity="${peak ? 1 : 0.45}"/>`;
      marks += `<text x="${cx(i)}" y="${h - pad.b + fs * 1.6}" text-anchor="middle" font-size="${fs * 0.85}" fill="${peak ? ORANGE : mute}" font-weight="${peak ? 600 : 450}">${d.m}${d.partial ? "*" : ""}</text>`;
      marks += `<text class="pt-label" style="--i:${i}" x="${cx(i)}" y="${top - fs * 0.5}" text-anchor="middle" font-size="${fs * (peak ? 1.05 : 0.75)}" font-weight="${peak ? 600 : 450}" fill="${peak ? ink : mute}">${d.km}</text>`;
    });

    return `<svg class="chart" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Geist, system-ui, sans-serif">
      ${g}
      ${marks}
    </svg>`;
  }
  window.Decor = { splatter, speedLines, barChart, rng };
})();
