// ─────────────────────────────────────────────────────────────
//  artwork.js — generated exhibition posters
//  Every project gets a deterministic 3:4 print, drawn on a
//  canvas. The same canvas feeds the WebGL room (texture) and
//  the page views (data URL). Nothing is downloaded.
// ─────────────────────────────────────────────────────────────

const DISPLAY = 'Anton, "Arial Narrow", sans-serif';
const SERIF = 'Newsreader, Georgia, serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';

const PAPER = "#ece7da";
const INK = "#16150f";

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function palette(project) {
  if (project.inverted) {
    return {
      bg: "#151410",
      fg: PAPER,
      dim: "rgba(236,231,218,.52)",
      faint: "rgba(236,231,218,.20)",
      accent: mix(project.accent, PAPER, 0.34),
    };
  }
  return {
    bg: PAPER,
    fg: INK,
    dim: "rgba(22,21,15,.54)",
    faint: "rgba(22,21,15,.20)",
    accent: project.accent,
  };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grain(ctx, w, h, rand) {
  ctx.save();
  for (let i = 0; i < 1500; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,.045)" : "rgba(255,255,255,.05)";
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();
}

function mono(ctx, text, x, y, size, color, align = "left", tracking = 0.16) {
  ctx.save();
  ctx.font = `400 ${size}px ${MONO}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${tracking * size}px`;
  ctx.fillText(text, x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.restore();
}

function rules(ctx, x, y, w, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 0.5);
  ctx.lineTo(x + w, y + 0.5);
  ctx.stroke();
  ctx.restore();
}

function splitLines(ctx, text, maxW) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(candidate).width <= maxW) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fitTitle(ctx, text, maxW, maxH) {
  let best = null;
  const start = Math.round(maxW * 0.31);
  for (let fs = start; fs > 22; fs -= 2) {
    ctx.font = `400 ${fs}px ${DISPLAY}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${-0.01 * fs}px`;
    const lines = splitLines(ctx, text, maxW);
    const lineH = fs * 0.98;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (lines.length <= 3 && widest <= maxW && lines.length * lineH <= maxH) {
      best = { fs, lines, lineH };
      break;
    }
    if (lines.length > 4) break;
  }
  if (best) return best;
  const fs = 40;
  ctx.font = `400 ${fs}px ${DISPLAY}`;
  return { fs, lines: [text], lineH: fs };
}

// ── motifs ──────────────────────────────────────────────────
function motif(ctx, kind, w, h, c, rand) {
  const { fg, accent, dim, faint } = c;
  ctx.save();
  ctx.lineWidth = 1.2;

  if (kind === "rings") {
    const cx = w * 0.58;
    const cy = h * 0.46;
    const r0 = Math.min(w, h) * 0.44;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.strokeStyle = i === 0 ? faint : dim;
      ctx.arc(cx, cy, r0 * (1 - i * 0.115), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, r0 * 0.115, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.46);
    ctx.lineTo(cx - r0 * 0.115, h * 0.46);
    ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i === 2 ? accent : dim;
      ctx.fillRect(w * 0.08 + i * 10, h * 0.83, 4, 4);
    }
  }

  if (kind === "delta") {
    // Two revisions side by side: matching rows linked across the gap,
    // one row removed (dashed link to nothing), one added (accent bar).
    const docW = w * 0.36;
    const docH = h * 0.84;
    const y0 = h * 0.08;
    const xs = [w * 0.08, w * 0.56];
    const rows = [0.18, 0.34, 0.5, 0.66, 0.82];
    xs.forEach((x, side) => {
      ctx.strokeStyle = dim;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y0, docW, docH);
      rows.forEach((ry, i) => {
        if (side === 1 && i === 1) return;
        const added = side === 1 && i === 3;
        ctx.strokeStyle = added ? accent : faint;
        ctx.lineWidth = added ? 3.5 : 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 10, y0 + docH * ry);
        ctx.lineTo(x + docW * (0.55 + ((i * 37 + side * 13) % 30) / 100), y0 + docH * ry);
        ctx.stroke();
        ctx.lineWidth = 1.2;
      });
    });
    rows.forEach((ry, i) => {
      const removed = i === 1;
      ctx.strokeStyle = i === 3 ? accent : removed ? faint : dim;
      ctx.setLineDash(removed ? [2, 5] : []);
      ctx.beginPath();
      ctx.moveTo(xs[0] + docW, y0 + docH * ry);
      ctx.lineTo(xs[1], y0 + docH * ry);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(xs[1] + docW * 0.78, y0 + docH * 0.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (kind === "lines") {
    const y0 = h * 0.16;
    for (let i = 0; i < 6; i += 1) {
      const y = y0 + i * h * 0.115;
      const lineW = w * (0.55 + rand() * 0.4);
      ctx.strokeStyle = i === 2 ? accent : faint;
      ctx.lineWidth = i === 2 ? 4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(lineW, y);
      ctx.stroke();
      if (i === 2) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(lineW, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = dim;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.4, 0);
    ctx.lineTo(w * 0.4, h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = accent;
    ctx.fillRect(w * 0.86, h * 0.05, 2, h * 0.62);
  }

  if (kind === "bars") {
    const base = h * 0.82;
    const n = 9;
    const bw = w / (n * 1.7);
    for (let i = 0; i < n; i += 1) {
      const bh = h * (0.14 + rand() * 0.52);
      ctx.fillStyle = i === 4 || i === 7 ? accent : faint;
      ctx.fillRect(i * bw * 1.7, base - bh, bw, bh);
    }
    ctx.strokeStyle = dim;
    ctx.beginPath();
    ctx.moveTo(0, base);
    ctx.lineTo(w, base);
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = `300 ${Math.round(h * 0.13)}px ${SERIF}`;
    ctx.fillText("100", w * 0.72, h * 0.2);
    mono(ctx, "REQ/S", w * 0.72, h * 0.25, Math.round(h * 0.022), dim);
  }

  if (kind === "graph") {
    const pts = [
      [0.14, 0.3],
      [0.38, 0.12],
      [0.4, 0.55],
      [0.68, 0.34],
      [0.64, 0.76],
      [0.9, 0.56],
      [0.86, 0.16],
    ].map(([x, y]) => [x * w, y * h]);
    ctx.strokeStyle = faint;
    ctx.lineWidth = 1.2;
    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [1, 6],
      [3, 6],
    ];
    for (const [a, b] of edges) {
      ctx.beginPath();
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    }
    pts.forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.fillStyle = i === 2 || i === 5 ? accent : c.bg;
      ctx.strokeStyle = i === 2 || i === 5 ? accent : dim;
      ctx.lineWidth = 2;
      ctx.arc(x, y, i === 2 ? 11 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.strokeStyle = dim;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.9);
    ctx.lineTo(w * 0.92, h * 0.9);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (kind === "roc") {
    const pad = 6;
    ctx.strokeStyle = faint;
    ctx.beginPath();
    ctx.moveTo(pad, pad);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.stroke();
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(pad, h - pad);
    ctx.lineTo(w - pad, pad);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(pad, h - pad);
    ctx.bezierCurveTo(w * 0.12, h * 0.24, w * 0.42, pad + 4, w - pad, pad);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w * 0.62, h * 0.115, 6, 0, Math.PI * 2);
    ctx.fill();
    mono(ctx, "TRUE POSITIVE", pad + 8, pad + 18, Math.round(h * 0.02), dim);
    mono(ctx, "FALSE POSITIVE", w - 8, h - 10, Math.round(h * 0.02), dim, "right");
  }

  if (kind === "grid") {
    const cols = 5;
    const rows = 4;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let k = 0; k < cols; k += 1) {
        const x = k * cw + cw * 0.14;
        const y = r * ch + ch * 0.14;
        const s = Math.min(cw, ch) * 0.6;
        const mode = (r * cols + k) % 7;
        if (mode === 2) {
          ctx.fillStyle = accent;
          ctx.fillRect(x, y, s, s);
        } else if (mode === 4) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, s, s);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + s, y + s);
          ctx.moveTo(x + s, y);
          ctx.lineTo(x, y + s);
          ctx.stroke();
        } else {
          ctx.strokeStyle = faint;
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, s, s);
        }
      }
    }
  }

  if (kind === "queue") {
    for (let i = 0; i < 4; i += 1) {
      const y = i * h * 0.19 + h * 0.06;
      const x = i % 2 === 0 ? 0 : w * 0.12;
      const rw = w * 0.82;
      const rh = h * 0.12;
      ctx.fillStyle = i === 0 ? accent : "transparent";
      ctx.strokeStyle = i === 0 ? accent : dim;
      ctx.lineWidth = i === 0 ? 0 : 1.4;
      ctx.beginPath();
      ctx.roundRect(x, y, rw, rh, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === 0 ? c.bg : faint;
      ctx.fillRect(x + 14, y + rh * 0.28, rw * 0.44, rh * 0.12);
      ctx.fillRect(x + 14, y + rh * 0.56, rw * 0.28, rh * 0.1);
      if (i < 3) {
        ctx.strokeStyle = dim;
        ctx.beginPath();
        ctx.moveTo(w * 0.92, y + rh);
        ctx.lineTo(w * 0.92, y + h * 0.19);
        ctx.stroke();
      }
    }
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(w * 0.92, h * 0.9, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (kind === "segments") {
    const rows = 3;
    for (let r = 0; r < rows; r += 1) {
      const y = h * 0.12 + r * h * 0.26;
      const total = w * (0.92 - r * 0.1);
      ctx.fillStyle = faint;
      ctx.fillRect(0, y, total, h * 0.13);
      const split = r === 0 ? 0.76 : r === 1 ? 0.52 : 0.31;
      ctx.fillStyle = r === 1 ? accent : dim;
      ctx.fillRect(0, y, total * split, h * 0.13);
      for (let k = 1; k < 5; k += 1) {
        const x = (total / 5) * k;
        ctx.strokeStyle = c.bg;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + h * 0.13);
        ctx.stroke();
      }
      mono(
        ctx,
        r === 0 ? "93,358" : r === 1 ? "22,000" : "97%",
        total + 10,
        y + h * 0.1,
        Math.round(h * 0.022),
        dim,
      );
    }
  }

  if (kind === "wave") {
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.strokeStyle = i === 2 ? accent : faint;
      ctx.lineWidth = i === 2 ? 3 : 1.2;
      for (let x = 0; x <= w; x += 4) {
        const t = x / w;
        const y =
          h * (0.16 + i * 0.13) +
          Math.sin(t * Math.PI * 2 + i * 0.7) * h * 0.055 +
          Math.sin(t * Math.PI * 5 + i) * h * 0.016;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 7; i += 1) {
      ctx.fillStyle = i === 3 ? accent : dim;
      ctx.fillRect((w / 7) * i + w * 0.03, h * 0.9, 3, 3);
    }
  }

  if (kind === "kanban") {
    const cols = 3;
    const gap = w * 0.04;
    const cw = (w - gap * (cols - 1)) / cols;
    for (let k = 0; k < cols; k += 1) {
      const x = k * (cw + gap);
      ctx.strokeStyle = faint;
      ctx.strokeRect(x, 0, cw, h);
      ctx.fillStyle = dim;
      ctx.fillRect(x + 8, 10, cw * 0.36, 5);
      const cards = 3 - (k === 2 ? 1 : 0);
      for (let i = 0; i < cards; i += 1) {
        const y = 0.2 * h + i * h * 0.2;
        ctx.fillStyle = k === 1 && i === 0 ? accent : "transparent";
        ctx.strokeStyle = k === 1 && i === 0 ? accent : dim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(x + 8, y, cw - 16, h * 0.13, 3);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  if (kind === "arcs") {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(w, h) * 0.4;
    const parts = [0.42, 0.26, 0.17, 0.15];
    let start = -Math.PI / 2;
    parts.forEach((part, i) => {
      const end = start + part * Math.PI * 2;
      ctx.beginPath();
      ctx.fillStyle = i === 0 ? accent : i === 3 ? fg : faint;
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fill();
      start = end;
    });
    ctx.fillStyle = c.bg;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dim;
    ctx.stroke();
    mono(ctx, "SPEND", cx, cy + 6, Math.round(h * 0.024), dim, "center");
  }

  if (kind === "rows") {
    for (let i = 0; i < 6; i += 1) {
      const y = i * h * 0.155;
      ctx.strokeStyle = faint;
      ctx.beginPath();
      ctx.moveTo(0, y + h * 0.13);
      ctx.lineTo(w, y + h * 0.13);
      ctx.stroke();
      ctx.fillStyle = i === 1 ? accent : faint;
      ctx.beginPath();
      ctx.arc(w * 0.035, y + h * 0.065, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i === 1 ? accent : dim;
      ctx.fillRect(w * 0.1, y + h * 0.045, w * (0.3 + rand() * 0.2), 6);
      ctx.fillStyle = faint;
      ctx.fillRect(w * 0.1, y + h * 0.075, w * (0.14 + rand() * 0.14), 4);
      if (i === 1) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(w * 0.88, y + h * 0.035, w * 0.08, h * 0.05);
      }
    }
  }

  ctx.restore();
}

// ── poster ──────────────────────────────────────────────────
export function drawPoster(project, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const c = palette(project);
  const rand = mulberry32(project.no.charCodeAt(0) * 977 + project.title.length * 31);
  const pad = w * 0.082;

  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, w, h);
  grain(ctx, w, h, rand);

  // registration marks
  ctx.strokeStyle = c.faint;
  ctx.lineWidth = 1;
  const m = w * 0.032;
  [
    [m, m],
    [w - m, m],
    [m, h - m],
    [w - m, h - m],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + 4, y);
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x, y + 4);
    ctx.stroke();
  });

  mono(ctx, `№ ${project.no}`, pad, pad + h * 0.012, Math.round(w * 0.0165), c.fg, "left", 0.14);
  mono(
    ctx,
    project.category.toUpperCase(),
    w - pad,
    pad + h * 0.012,
    Math.round(w * 0.0148),
    c.dim,
    "right",
    0.18,
  );
  rules(ctx, pad, pad + h * 0.026, w - pad * 2, c.faint);

  // motif field
  const motifY = h * 0.135;
  const motifH = h * 0.365;
  ctx.save();
  ctx.translate(pad, motifY);
  motif(ctx, project.motif, w - pad * 2, motifH, c, rand);
  ctx.restore();

  // title
  const titleTop = h * 0.57;
  const titleMaxW = w - pad * 2;
  const fitted = fitTitle(ctx, project.short.toUpperCase(), titleMaxW, h * 0.205);
  ctx.save();
  ctx.fillStyle = c.fg;
  ctx.font = `400 ${fitted.fs}px ${DISPLAY}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${-0.012 * fitted.fs}px`;
  ctx.textBaseline = "top";
  fitted.lines.forEach((line, i) => {
    ctx.fillText(line, pad, titleTop + i * fitted.lineH);
  });
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.restore();

  // meta rule
  const ruleY = h * 0.805;
  rules(ctx, pad, ruleY, w - pad * 2, c.faint);

  const primary = project.metrics[0];
  ctx.save();
  ctx.fillStyle = c.accent;
  ctx.font = `italic 300 ${Math.round(w * 0.072)}px ${SERIF}`;
  ctx.textBaseline = "top";
  ctx.fillText(primary.value, pad, ruleY + h * 0.018);
  ctx.restore();
  mono(
    ctx,
    primary.label.toUpperCase(),
    pad,
    ruleY + h * 0.105,
    Math.round(w * 0.0145),
    c.dim,
    "left",
    0.2,
  );
  mono(ctx, project.year, w - pad, ruleY + h * 0.037, Math.round(w * 0.0155), c.dim, "right", 0.18);

  // footer
  const footY = h - pad;
  mono(ctx, "PRIYANSH ARORA", pad, footY, Math.round(w * 0.0132), c.dim, "left", 0.2);
  mono(ctx, "SELECTED WORK", w - pad, footY, Math.round(w * 0.0132), c.dim, "right", 0.2);

  return canvas;
}

const posterCache = new Map();
const urlCache = new Map();

export function getPosterCanvas(project) {
  if (!posterCache.has(project.id)) {
    posterCache.set(project.id, drawPoster(project, 900, 1200));
  }
  return posterCache.get(project.id);
}

export function getPosterURL(project) {
  if (!urlCache.has(project.id)) {
    urlCache.set(project.id, getPosterCanvas(project).toDataURL("image/jpeg", 0.9));
  }
  return urlCache.get(project.id);
}

// small gallery plaque texture
export function getPlaqueCanvas(project) {
  const w = 1024;
  const h = 240;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#e9e4d7";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = project.accent;
  ctx.fillRect(0, 0, 10, h);
  ctx.strokeStyle = "rgba(22,21,15,.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  mono(ctx, `№ ${project.no}`, 44, 58, 26, "rgba(22,21,15,.55)", "left", 0.18);

  const title = project.title.toUpperCase();
  let fs = 76;
  ctx.font = `400 ${fs}px ${DISPLAY}`;
  while (ctx.measureText(title).width > w - 300 && fs > 36) {
    fs -= 2;
    ctx.font = `400 ${fs}px ${DISPLAY}`;
  }
  ctx.fillStyle = "#16150f";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(title, 44, 136);

  mono(ctx, project.category.toUpperCase(), 44, 196, 24, "rgba(22,21,15,.55)", "left", 0.16);
  mono(ctx, project.year, w - 44, 196, 24, "rgba(22,21,15,.55)", "right", 0.16);
  return canvas;
}

export function getGlowCanvas() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,244,222,.95)");
  g.addColorStop(0.35, "rgba(255,241,215,.42)");
  g.addColorStop(0.7, "rgba(255,238,208,.10)");
  g.addColorStop(1, "rgba(255,238,208,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export async function waitForArtworkFonts() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load(`400 100px Anton`),
      document.fonts.load(`300 100px Newsreader`),
      document.fonts.load(`400 40px "IBM Plex Mono"`),
      document.fonts.load(`italic 300 100px Newsreader`),
    ]);
    await document.fonts.ready;
  } catch {
    // Fall back to the serif/mono stacks if a face fails to load.
  }
}
