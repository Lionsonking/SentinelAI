/* SentinelAI client helpers & offline SVG chart renderers */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function showToast(message, isError = false) {
  const bar = document.getElementById("toast-bar");
  if (!bar) return;
  bar.textContent = message;
  bar.style.borderColor = isError ? "#ef4444" : "#10b981";
  bar.classList.add("show");
  clearTimeout(window.__sentinelToastTimer);
  window.__sentinelToastTimer = setTimeout(() => bar.classList.remove("show"), 3200);
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: options.body instanceof FormData ? undefined : { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err.detail) detail = typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail);
    } catch (_) {}
    throw new Error(detail);
  }
  return res.json();
}

function initShell() {
  const sidebar = document.getElementById("sidebar");
  const toggle = document.getElementById("sidebar-toggle");
  if (sidebar && toggle) {
    toggle.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      const icon = toggle.querySelector("i");
      if (icon) {
        icon.className = sidebar.classList.contains("collapsed")
          ? "fa-solid fa-chevron-right"
          : "fa-solid fa-chevron-left";
      }
    });
  }

  const updateClocks = () => {
    const t = new Date().toLocaleTimeString([], { hour12: false });
    document.querySelectorAll("[data-live-clock]").forEach((el) => {
      el.textContent = el.dataset.suffix ? `${t} ${el.dataset.suffix}` : t;
    });
  };
  updateClocks();
  setInterval(updateClocks, 1000);

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    });
  }
}

/* Line / Area SVG Chart */
function renderLineChart(containerId, labels, seriesList, opts = {}) {
  const box = document.getElementById(containerId);
  if (!box || !labels.length) return;
  box.innerHTML = "";
  const w = opts.width || 620;
  const h = opts.height || 220;
  const pad = { top: 18, right: 20, bottom: 28, left: 42 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  let minY = opts.minY;
  let maxY = opts.maxY;
  if (minY === undefined || maxY === undefined) {
    const vals = seriesList.flatMap((s) => s.values.map(Number));
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const spread = Math.max(1, hi - lo);
    if (minY === undefined) minY = Math.max(0, Math.floor(lo - spread * 0.15));
    if (maxY === undefined) maxY = Math.ceil(hi + spread * 0.15);
  }
  if (maxY === minY) maxY = minY + 1;

  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}` });
  const defs = svgEl("defs");
  svg.appendChild(defs);

  // Grid lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (innerH * i) / 4;
    svg.appendChild(svgEl("line", { x1: pad.left, x2: w - pad.right, y1: y, y2: y, stroke: "#1f2937", "stroke-dasharray": "3 3" }));
    const val = maxY - ((maxY - minY) * i) / 4;
    const lbl = svgEl("text", { x: pad.left - 8, y: y + 4, fill: "#6b7280", "font-size": 10, "text-anchor": "end" });
    lbl.textContent = Number.isInteger(val) ? String(val) : val.toFixed(1);
    svg.appendChild(lbl);
  }

  const xStep = labels.length > 1 ? innerW / (labels.length - 1) : innerW;
  const labelStride = Math.max(1, Math.ceil(labels.length / 8));
  labels.forEach((lblText, i) => {
    if (i % labelStride !== 0 && i !== labels.length - 1) return;
    const x = pad.left + i * xStep;
    const t = svgEl("text", { x, y: h - 8, fill: "#6b7280", "font-size": 10, "text-anchor": "middle" });
    t.textContent = lblText;
    svg.appendChild(t);
  });

  seriesList.forEach((s, idx) => {
    const pts = s.values.map((v, i) => {
      const x = pad.left + i * xStep;
      const y = pad.top + innerH - ((Number(v) - minY) / (maxY - minY)) * innerH;
      return [x, y];
    });
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

    if (s.area) {
      const gradId = `grad-${containerId}-${idx}`;
      const grad = svgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
      grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": s.color, "stop-opacity": "0.32" }));
      grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": s.color, "stop-opacity": "0" }));
      defs.appendChild(grad);
      const areaD = `${d} L ${pts[pts.length - 1][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${pts[0][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;
      svg.appendChild(svgEl("path", { d: areaD, fill: `url(#${gradId})` }));
    }

    svg.appendChild(svgEl("path", { d, fill: "none", stroke: s.color, "stroke-width": 2.2 }));
    if (s.dots !== false && pts.length <= 14) {
      pts.forEach(([x, y], i) => {
        const dot = svgEl("circle", { cx: x, cy: y, r: 3, fill: s.color });
        const title = svgEl("title");
        title.textContent = `${s.name} (${labels[i]}): ${s.values[i]}`;
        dot.appendChild(title);
        svg.appendChild(dot);
      });
    }
  });

  box.appendChild(svg);
}

/* Grouped Bar Chart */
function renderBarChart(containerId, labels, seriesList, opts = {}) {
  const box = document.getElementById(containerId);
  if (!box || !labels.length) return;
  box.innerHTML = "";
  const w = opts.width || 420;
  const h = opts.height || 210;
  const pad = { top: 14, right: 16, bottom: 28, left: 32 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxY = Math.max(1, ...seriesList.flatMap((s) => s.values.map(Number)));

  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}` });
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (innerH * i) / 4;
    svg.appendChild(svgEl("line", { x1: pad.left, x2: w - pad.right, y1: y, y2: y, stroke: "#1f2937", "stroke-dasharray": "3 3" }));
    const val = Math.round(maxY - (maxY * i) / 4);
    const lbl = svgEl("text", { x: pad.left - 6, y: y + 4, fill: "#6b7280", "font-size": 10, "text-anchor": "end" });
    lbl.textContent = String(val);
    svg.appendChild(lbl);
  }

  const groupW = innerW / labels.length;
  const barW = Math.min(20, (groupW * 0.72) / seriesList.length);
  labels.forEach((lblText, gi) => {
    const startX = pad.left + gi * groupW + (groupW - barW * seriesList.length) / 2;
    seriesList.forEach((s, si) => {
      const val = Number(s.values[gi] || 0);
      const bh = (val / maxY) * innerH;
      const rect = svgEl("rect", {
        x: startX + si * barW,
        y: pad.top + innerH - bh,
        width: Math.max(4, barW - 2),
        height: Math.max(0, bh),
        rx: 2,
        fill: s.color,
      });
      const title = svgEl("title");
      title.textContent = `${s.name} (${lblText}): ${val}`;
      rect.appendChild(title);
      svg.appendChild(rect);
    });
    const t = svgEl("text", { x: pad.left + gi * groupW + groupW / 2, y: h - 8, fill: "#6b7280", "font-size": 10, "text-anchor": "middle" });
    t.textContent = lblText;
    svg.appendChild(t);
  });

  box.appendChild(svg);
}

/* Donut Chart */
function renderDonutChart(containerId, items) {
  const box = document.getElementById(containerId);
  if (!box || !items.length) return;
  box.innerHTML = "";
  const total = items.reduce((acc, i) => acc + Number(i.value), 0) || 1;
  const size = 190;
  const r = 64;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const svg = svgEl("svg", { viewBox: `0 0 ${size} ${size}`, style: "max-width: 190px; margin: 0 auto;" });

  let offset = 0;
  items.forEach((item) => {
    const frac = Number(item.value) / total;
    const dash = Math.max(0, frac * circ - 2);
    const circle = svgEl("circle", {
      cx, cy, r,
      fill: "none",
      stroke: item.color,
      "stroke-width": 22,
      "stroke-dasharray": `${dash} ${circ}`,
      "stroke-dashoffset": -offset,
      transform: `rotate(-90 ${cx} ${cy})`,
    });
    const title = svgEl("title");
    title.textContent = `${item.name}: ${item.value}%`;
    circle.appendChild(title);
    svg.appendChild(circle);
    offset += frac * circ;
  });

  const center = svgEl("text", { x: cx, y: cy + 5, fill: "#fff", "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
  center.textContent = "100%";
  svg.appendChild(center);
  box.appendChild(svg);
}

/* Radar Chart */
function renderRadarChart(containerId, items) {
  const box = document.getElementById(containerId);
  if (!box || !items.length) return;
  box.innerHTML = "";
  const w = 360;
  const h = 230;
  const cx = w / 2;
  const cy = h / 2 + 4;
  const maxR = 78;
  const n = items.length;
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}` });

  const point = (idx, pct) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  [25, 50, 75, 100].forEach((lvl) => {
    const pts = items.map((_, i) => point(i, lvl).join(",")).join(" ");
    svg.appendChild(svgEl("polygon", { points: pts, fill: "none", stroke: "#374151", "stroke-width": 0.8 }));
  });

  items.forEach((item, i) => {
    const [x, y] = point(i, 100);
    svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: "#374151", "stroke-width": 0.8 }));
    const [lx, ly] = point(i, 122);
    const t = svgEl("text", { x: lx, y: ly + 3, fill: "#9ca3af", "font-size": 9.5, "text-anchor": "middle" });
    t.textContent = item.metric;
    svg.appendChild(t);
  });

  const targetPts = items.map((d, i) => point(i, d.target).join(",")).join(" ");
  svg.appendChild(svgEl("polygon", { points: targetPts, fill: "rgba(139,92,246,0.12)", stroke: "#8b5cf6", "stroke-width": 1.8, "stroke-dasharray": "4 4" }));
  const curPts = items.map((d, i) => point(i, d.current).join(",")).join(" ");
  svg.appendChild(svgEl("polygon", { points: curPts, fill: "rgba(59,130,246,0.22)", stroke: "#3b82f6", "stroke-width": 2 }));

  box.appendChild(svg);
}

document.addEventListener("DOMContentLoaded", initShell);
