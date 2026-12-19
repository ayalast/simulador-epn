// Publication-grade TikZ / GeoGebra-style Scientific SVG Library (Batch 1+)
// Coordinate-computed, zero-overlap, unique-defs-ID SVG generators for EPN Physics & Math.

const FONT_MATH = "'Cambria Math', 'STIX Two Math', Georgia, serif";
const FONT_UI = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const C = {
  ink: '#0f172a',
  slate: '#475569',
  muted: '#64748b',
  grid: '#f1f5f9',
  border: '#cbd5e1',
  blue: '#1d4ed8',
  blueFill: 'rgba(37, 99, 235, 0.11)',
  blueFillStrong: 'rgba(37, 99, 235, 0.22)',
  red: '#dc2626',
  redFill: 'rgba(220, 38, 38, 0.12)',
  emerald: '#059669',
  emeraldFill: 'rgba(5, 150, 105, 0.13)',
  amber: '#d97706',
  amberFill: 'rgba(217, 119, 6, 0.14)',
  purple: '#7c3aed',
  bg: '#ffffff'
};

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function fmt(n, dec = 1) {
  return Number(n).toFixed(dec);
}

export function wrapSvg(uid, ariaLabel, body, extraDefs = '') {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid meet" style="max-width:460px;width:100%;height:auto;display:block;margin:10px auto" aria-label="${esc(ariaLabel)}">` +
    `<defs>` +
    markerDef(`arr-ink-${p}`, C.ink) +
    markerDef(`arr-blue-${p}`, C.blue) +
    markerDef(`arr-red-${p}`, C.red) +
    markerDef(`arr-em-${p}`, C.emerald) +
    markerDef(`arr-amb-${p}`, C.amber) +
    markerDef(`arr-mut-${p}`, C.muted) +
    `<pattern id="hatch-${p}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" stroke-width="1.4"/></pattern>` +
    `<pattern id="shade-blue-${p}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<line x1="0" y1="0" x2="0" y2="7" stroke="rgba(37,99,235,0.28)" stroke-width="2"/></pattern>` +
    extraDefs +
    `</defs>` +
    `<rect x="1" y="1" width="398" height="298" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1.2"/>` +
    body +
    `</svg>`;
}

function markerDef(id, color) {
  return `<marker id="${id}" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">` +
    `<path d="M 1 1.6 L 8.8 5 L 1 8.4 z" fill="${color}"/></marker>`;
}

const SUB_MAP = {
  '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
  'ₐ':'a','ₑ':'e','ₕ':'h','ᵢ':'i','ⱼ':'j','ₖ':'k','ₗ':'l','ₘ':'m','ₙ':'n','ₒ':'o',
  'ₚ':'p','ᵣ':'r','ₛ':'s','ₜ':'t','ᵤ':'u','ᵥ':'v','ₓ':'x','ᵧ':'y'
};
const SUB_RE = new RegExp('([' + Object.keys(SUB_MAP).join('') + ']+)', 'g');

function normalizeText(text) {
  // Strip any combining arrow/diacritic (e.g. U+20D7) that renders as tofu boxes on Windows,
  // and convert Unicode subscripts to _{sub} for universal crisp SVG <tspan> rendering.
  return String(text)
    .replace(/[\u0300-\u036F\u20D0-\u20FF]/g, '')
    .replace(SUB_RE, m => '_{' + [...m].map(c => SUB_MAP[c] || c).join('') + '}');
}

function richText(text) {
  // Convert _{sub} and _x into crisp SVG <tspan> subscripts while escaping XML safely
  const raw = normalizeText(text);
  let out = '';
  let i = 0;
  while (i < raw.length) {
    if (raw[i] === '_' && raw[i + 1] === '{') {
      const end = raw.indexOf('}', i + 2);
      if (end > i + 2) {
        out += `<tspan baseline-shift="sub" font-size="74%">${esc(raw.slice(i + 2, end))}</tspan>`;
        i = end + 1;
        continue;
      }
    } else if (raw[i] === '_' && i + 1 < raw.length && /[a-zA-Z0-9]/.test(raw[i + 1])) {
      out += `<tspan baseline-shift="sub" font-size="74%">${esc(raw[i + 1])}</tspan>`;
      i += 2;
      continue;
    }
    out += esc(raw[i]);
    i++;
  }
  return out;
}

function visibleLen(text) {
  return normalizeText(text).replace(/_\{([^}]+)\}/g, '$1').replace(/_([a-zA-Z0-9])/g, '$1').length;
}

export function txt(x, y, text, opts = {}) {
  const {
    size = 12.5, fill = C.ink, anchor = 'middle', weight = '600',
    italic = false, math = false, halo = true, dy = 0
  } = opts;
  const family = math ? FONT_MATH : FONT_UI;
  const styleAttr = italic ? ' font-style="italic"' : '';
  const haloAttr = halo ? ' paint-order="stroke" stroke="#ffffff" stroke-width="3.6" stroke-linejoin="round"' : '';
  return `<text x="${fmt(x)}" y="${fmt(y + dy)}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" font-family="${family}" fill="${fill}"${styleAttr}${haloAttr}>${richText(text)}</text>`;
}

export function badge(x, y, text, bg = '#f8fafc', border = '#cbd5e1', fill = C.ink, anchor = 'start') {
  const vlen = visibleLen(text);
  const fSize = vlen > 48 ? 10 : 11;
  const charW = vlen > 48 ? 6.0 : 6.5;
  const w = Math.min(376, Math.max(58, vlen * charW + 18));
  let rx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  rx = Math.max(12, Math.min(388 - w, rx));
  return `<g><rect x="${fmt(rx)}" y="${fmt(y - 14)}" width="${fmt(w)}" height="21" rx="6" fill="${bg}" stroke="${border}" stroke-width="1"/>` +
    `<text x="${fmt(rx + w / 2)}" y="${fmt(y)}" text-anchor="middle" font-size="${fSize}" font-weight="600" font-family="${FONT_UI}" fill="${fill}">${richText(text)}</text></g>`;
}

export function rightAngle(vx, vy, ux1, uy1, ux2, uy2, size = 12, color = C.ink) {
  const p1x = vx + ux1 * size, p1y = vy + uy1 * size;
  const p2x = vx + (ux1 + ux2) * size, p2y = vy + (uy1 + uy2) * size;
  const p3x = vx + ux2 * size, p3y = vy + uy2 * size;
  return `<polyline points="${fmt(p1x)},${fmt(p1y)} ${fmt(p2x)},${fmt(p2y)} ${fmt(p3x)},${fmt(p3y)}" fill="none" stroke="${color}" stroke-width="1.5"/>`;
}

export function angleArc(cx, cy, r, degStart, degEnd, color = C.red, fill = null) {
  // Angles in standard math degrees (0=right, 90=up, CCW positive) -> SVG y is down!
  const a1 = (degStart * Math.PI) / 180;
  const a2 = (degEnd * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a1), y1 = cy - r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2), y2 = cy - r * Math.sin(a2);
  let diff = ((degEnd - degStart) % 360 + 360) % 360;
  const largeArc = diff > 180 ? 1 : 0;
  const sweep = 0; // CCW in math coords = sweep 0 in SVG y-down coords
  let out = '';
  if (fill) {
    out += `<path d="M ${fmt(cx)} ${fmt(cy)} L ${fmt(x1)} ${fmt(y1)} A ${fmt(r)} ${fmt(r)} 0 ${largeArc} ${sweep} ${fmt(x2)} ${fmt(y2)} Z" fill="${fill}" stroke="none"/>`;
  }
  out += `<path d="M ${fmt(x1)} ${fmt(y1)} A ${fmt(r)} ${fmt(r)} 0 ${largeArc} ${sweep} ${fmt(x2)} ${fmt(y2)}" fill="none" stroke="${color}" stroke-width="1.8"/>`;
  return out;
}

export function tickMark(x1, y1, x2, y2, count = 1, color = C.blue) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len, ty = dy / len;
  const nx = -ty, ny = tx;
  let out = '';
  const gap = 4.5;
  const start = -((count - 1) * gap) / 2;
  for (let i = 0; i < count; i++) {
    const ox = mx + tx * (start + i * gap);
    const oy = my + ty * (start + i * gap);
    out += `<line x1="${fmt(ox - nx * 5)}" y1="${fmt(oy - ny * 5)}" x2="${fmt(ox + nx * 5)}" y2="${fmt(oy + ny * 5)}" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  return out;
}

export function chevron(x, y, ux, uy, color = C.blue) {
  const nx = -uy, ny = ux;
  const s = 5.5;
  return `<polyline points="${fmt(x - ux * s + nx * s)},${fmt(y - uy * s + ny * s)} ${fmt(x + ux * 2)},${fmt(y + uy * 2)} ${fmt(x - ux * s - nx * s)},${fmt(y - uy * s - ny * s)}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// ======================= PHYSICS GENERATORS =======================

export function svgVector2D(uid, vx, vy) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const ox = vx < 0 ? 220 : 76;
  const oy = vy < 0 ? 110 : 240;
  const maxVal = Math.max(Math.abs(vx), Math.abs(vy), 4);
  const availX = vx < 0 ? 150 : 250;
  const availY = vy < 0 ? 120 : 175;
  const scale = Math.min(availX / (maxVal + 1), availY / (maxVal + 1));
  const px = ox + vx * scale;
  const py = oy - vy * scale;
  const sxDir = vx >= 0 ? 1 : -1;
  const syDir = vy >= 0 ? 1 : -1;
  let grid = '';
  for (let i = 1; i <= Math.ceil(maxVal) + 1; i++) {
    const gx = ox + sxDir * i * scale;
    const gy = oy - syDir * i * scale;
    if (gx > 38 && gx < 365) grid += `<line x1="${fmt(gx)}" y1="36" x2="${fmt(gx)}" y2="256" stroke="${C.grid}" stroke-width="1"/>`;
    if (gy > 36 && gy < 256) grid += `<line x1="42" y1="${fmt(gy)}" x2="365" y2="${fmt(gy)}" stroke="${C.grid}" stroke-width="1"/>`;
  }
  const thetaDeg = Math.atan2(vy, vx) * 180 / Math.PI;
  const body =
    grid +
    `<line x1="42" y1="${oy}" x2="372" y2="${oy}" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="${ox}" y1="268" x2="${ox}" y2="28" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#arr-ink-${p})"/>` +
    txt(376, oy + 4, 'x', { math: true, italic: true, anchor: 'start', size: 13 }) +
    txt(ox - 12, 32, 'y', { math: true, italic: true, size: 13 }) +
    txt(ox - 12 * sxDir, oy + 14 * syDir, 'O', { math: true, size: 11, fill: C.muted }) +
    `<line x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(px)}" y2="${oy}" stroke="${C.emerald}" stroke-width="1.5" stroke-dasharray="5,4"/>` +
    `<line x1="${fmt(px)}" y1="${fmt(py)}" x2="${ox}" y2="${fmt(py)}" stroke="${C.emerald}" stroke-width="1.5" stroke-dasharray="5,4"/>` +
    rightAngle(px, oy, -sxDir, 0, 0, -syDir, 10, C.slate) +
    `<line x1="${ox}" y1="${oy}" x2="${fmt(px)}" y2="${oy}" stroke="${C.blue}" stroke-width="2.6"/>` +
    `<line x1="${ox}" y1="${oy}" x2="${ox}" y2="${fmt(py)}" stroke="${C.emerald}" stroke-width="2.6"/>` +
    (vx > 0 && vy > 0 ? angleArc(ox, oy, 30, 0, thetaDeg, C.amber, C.amberFill) : '') +
    `<line x1="${ox}" y1="${oy}" x2="${fmt(px)}" y2="${fmt(py)}" stroke="${C.red}" stroke-width="3" stroke-linecap="round" marker-end="url(#arr-red-${p})"/>` +
    `<circle cx="${ox}" cy="${oy}" r="3.2" fill="${C.ink}"/>` +
    txt((ox + px) / 2, oy + (vy >= 0 ? 20 : -10), `vₓ = ${vx}`, { fill: C.blue, size: 12.5 }) +
    txt(ox + (vx >= 0 ? -10 : 10), (oy + py) / 2 + 4, `vᵧ = ${vy}`, { fill: C.emerald, size: 12.5, anchor: vx >= 0 ? 'end' : 'start' }) +
    txt((ox + px) / 2 - 14 * sxDir, (oy + py) / 2 - 14 * syDir, '|v| = ?', { fill: C.red, size: 13, weight: '700' }) +
    badge(262, 42, `v = (${vx}, ${vy})`, '#fef2f2', '#fecaca', C.red);
  return wrapSvg(uid, `Vector de componentes vx=${vx} y vy=${vy}`, body);
}

export function svgEquilibriumTrafficLight(uid, weightN = 100, thetaDeg = 30) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const nx = 200, ny = 152;
  const ceilY = 44;
  const rad = (thetaDeg * Math.PI) / 180;
  const dy = ny - ceilY;
  const dx = Math.min(138, dy * Math.tan(rad));
  const lx = nx - dx, rx = nx + dx;
  const tVecLen = 78;
  const uxL = (lx - nx) / Math.hypot(lx - nx, ceilY - ny);
  const uyL = (ceilY - ny) / Math.hypot(lx - nx, ceilY - ny);
  const uxR = -uxL, uyR = uyL;
  const angFromVert = Math.atan2(dx, dy) * 180 / Math.PI;
  const body =
    // Ceiling + hatch
    `<rect x="42" y="28" width="316" height="16" fill="url(#hatch-${p})" stroke="none"/>` +
    `<line x1="42" y1="${ceilY}" x2="358" y2="${ceilY}" stroke="${C.ink}" stroke-width="2.4"/>` +
    // Vertical reference dashed line
    `<line x1="${nx}" y1="${ceilY}" x2="${nx}" y2="255" stroke="${C.muted}" stroke-width="1.3" stroke-dasharray="5,4"/>` +
    // Cables
    `<line x1="${nx}" y1="${ny}" x2="${fmt(lx)}" y2="${ceilY}" stroke="${C.slate}" stroke-width="2.2"/>` +
    `<line x1="${nx}" y1="${ny}" x2="${fmt(rx)}" y2="${ceilY}" stroke="${C.slate}" stroke-width="2.2"/>` +
    // Tension vectors along cables
    `<line x1="${nx}" y1="${ny}" x2="${fmt(nx + uxL * tVecLen)}" y2="${fmt(ny + uyL * tVecLen)}" stroke="${C.blue}" stroke-width="3" marker-end="url(#arr-blue-${p})"/>` +
    `<line x1="${nx}" y1="${ny}" x2="${fmt(nx + uxR * tVecLen)}" y2="${fmt(ny + uyR * tVecLen)}" stroke="${C.blue}" stroke-width="3" marker-end="url(#arr-blue-${p})"/>` +
    // Angle arcs relative to vertical (90 deg is straight up)
    angleArc(nx, ny, 38, 90, 90 + angFromVert, C.amber, C.amberFill) +
    angleArc(nx, ny, 38, 90 - angFromVert, 90, C.amber, C.amberFill) +
    // Weight vector downward
    `<line x1="${nx}" y1="${ny}" x2="${nx}" y2="252" stroke="${C.red}" stroke-width="3" marker-end="url(#arr-red-${p})"/>` +
    // Traffic light housing + node
    `<rect x="${nx - 15}" y="${ny + 14}" width="30" height="52" rx="6" fill="#1e293b" stroke="${C.ink}" stroke-width="1.6"/>` +
    `<circle cx="${nx}" cy="${ny + 26}" r="5" fill="#ef4444"/>` +
    `<circle cx="${nx}" cy="${ny + 40}" r="5" fill="#f59e0b"/>` +
    `<circle cx="${nx}" cy="${ny + 54}" r="5" fill="#10b981"/>` +
    `<circle cx="${nx}" cy="${ny}" r="5" fill="${C.ink}"/>` +
    // Labels
    txt(nx + uxL * tVecLen - 16, ny + uyL * tVecLen - 4, 'T₁', { fill: C.blue, size: 13.5, weight: '700' }) +
    txt(nx + uxR * tVecLen + 16, ny + uyR * tVecLen - 4, 'T₂', { fill: C.blue, size: 13.5, weight: '700' }) +
    txt(nx - 22, ny - 46, `${thetaDeg}°`, { fill: C.amber, size: 12, weight: '700' }) +
    txt(nx + 22, ny - 46, `${thetaDeg}°`, { fill: C.amber, size: 12, weight: '700' }) +
    txt(nx + 12, 246, `W = ${weightN} N`, { fill: C.red, size: 13, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Sistema en equilibrio estático  ·  W = ${weightN} N  ·  θ = ${thetaDeg}°`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Diagrama de cuerpo libre en equilibrio con W=${weightN} N y ángulo ${thetaDeg} grados`, body);
}

export function svgKinematicsVT(uid, v0, a, t) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const vf = v0 + a * t;
  const ox = 66, oy = 242;
  const xEnd = 330, yTop = 58;
  const maxV = Math.max(vf * 1.15, 10);
  const y0 = oy - (v0 / maxV) * (oy - yTop);
  const yf = oy - (vf / maxV) * (oy - yTop);
  let grid = '';
  for (let i = 1; i <= 5; i++) {
    const gx = ox + (i / 5) * (xEnd - ox);
    const gy = oy - (i / 5) * (oy - yTop);
    grid += `<line x1="${fmt(gx)}" y1="44" x2="${fmt(gx)}" y2="${oy}" stroke="${C.grid}" stroke-width="1"/>`;
    grid += `<line x1="${ox}" y1="${fmt(gy)}" x2="358" y2="${fmt(gy)}" stroke="${C.grid}" stroke-width="1"/>`;
  }
  const body =
    grid +
    // Shaded area under v(t)
    `<polygon points="${ox},${oy} ${ox},${fmt(y0)} ${xEnd},${fmt(yf)} ${xEnd},${oy}" fill="${C.blueFill}"/>` +
    // Axes
    `<line x1="42" y1="${oy}" x2="366" y2="${oy}" stroke="${C.ink}" stroke-width="1.8" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="${ox}" y1="262" x2="${ox}" y2="30" stroke="${C.ink}" stroke-width="1.8" marker-end="url(#arr-ink-${p})"/>` +
    // Dashed guides
    `<line x1="${xEnd}" y1="${fmt(yf)}" x2="${xEnd}" y2="${oy}" stroke="${C.muted}" stroke-width="1.4" stroke-dasharray="5,4"/>` +
    `<line x1="${ox}" y1="${fmt(yf)}" x2="${xEnd}" y2="${fmt(yf)}" stroke="${C.red}" stroke-width="1.4" stroke-dasharray="5,4"/>` +
    `<line x1="${ox}" y1="${fmt(y0)}" x2="${xEnd}" y2="${fmt(y0)}" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4,4"/>` +
    // Main v(t) line
    `<line x1="${ox}" y1="${fmt(y0)}" x2="${xEnd}" y2="${fmt(yf)}" stroke="${C.blue}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="${ox}" cy="${fmt(y0)}" r="4.5" fill="${C.blue}"/>` +
    `<circle cx="${xEnd}" cy="${fmt(yf)}" r="5" fill="${C.red}"/>` +
    // Slope indicator
    txt((ox + xEnd) / 2 - 18, (y0 + yf) / 2 - 14, `pendiente a = ${a} m/s²`, { fill: C.blue, size: 11.5, weight: '700' }) +
    txt(370, oy + 4, 't (s)', { anchor: 'start', size: 11.5, fill: C.ink }) +
    txt(ox, 22, 'v (m/s)', { size: 11.5, fill: C.ink }) +
    txt(ox - 10, y0 + 4, `v₀=${v0}`, { anchor: 'end', size: 11.5, fill: C.blue, weight: '700' }) +
    txt(ox - 10, yf + 4, 'v_f=?', { anchor: 'end', size: 12, fill: C.red, weight: '700' }) +
    txt(xEnd, oy + 18, `t = ${t} s`, { size: 12, fill: C.ink, weight: '700' }) +
    txt(ox, oy + 18, '0', { size: 11, fill: C.muted }) +
    badge(200, 282, `MRUV: v₀ = ${v0} m/s  ·  a = ${a} m/s²  ·  t = ${t} s`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Gráfica velocidad-tiempo MRUV con v0=${v0}, a=${a}, t=${t}`, body);
}

export function svgFreeFall(uid, h, g = 10) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const bx = 180, topY = 66, botY = 240;
  const body =
    // Ground with hatch
    `<rect x="42" y="${botY}" width="316" height="16" fill="url(#hatch-${p})" stroke="none"/>` +
    `<line x1="42" y1="${botY}" x2="358" y2="${botY}" stroke="${C.ink}" stroke-width="2.4"/>` +
    // Release platform
    `<rect x="64" y="${topY + 12}" width="92" height="10" rx="2" fill="#cbd5e1" stroke="${C.slate}" stroke-width="1.4"/>` +
    `<line x1="156" y1="${topY}" x2="295" y2="${topY}" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4,4"/>` +
    // Vertical drop trajectory
    `<line x1="${bx}" y1="${topY}" x2="${bx}" y2="${botY - 12}" stroke="${C.blue}" stroke-width="2" stroke-dasharray="6,5" marker-end="url(#arr-blue-${p})"/>` +
    // Object at top
    `<circle cx="${bx}" cy="${topY}" r="11" fill="${C.blueFillStrong}" stroke="${C.blue}" stroke-width="2.2"/>` +
    // Ghost object near bottom
    `<circle cx="${bx}" cy="${botY - 11}" r="10" fill="none" stroke="${C.blue}" stroke-width="1.4" stroke-dasharray="3,3" opacity="0.65"/>` +
    // Gravity vector
    `<line x1="115" y1="118" x2="115" y2="184" stroke="${C.red}" stroke-width="2.8" marker-end="url(#arr-red-${p})"/>` +
    txt(104, 154, `g = ${g} m/s²`, { fill: C.red, size: 12, weight: '700', anchor: 'end' }) +
    // Height dimension arrow
    `<line x1="276" y1="${topY + 4}" x2="276" y2="${botY - 4}" stroke="${C.emerald}" stroke-width="2" marker-start="url(#arr-em-${p})" marker-end="url(#arr-em-${p})"/>` +
    txt(288, (topY + botY) / 2 + 4, `h = ${h} m`, { fill: C.emerald, size: 13.5, weight: '700', anchor: 'start' }) +
    // Top / bottom annotations
    txt(bx + 18, topY - 10, 'v₀ = 0 m/s', { fill: C.blue, size: 12, weight: '700', anchor: 'start' }) +
    txt(bx + 18, botY - 14, 't = ?', { fill: C.red, size: 13, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Caída libre desde el reposo  ·  h = ${h} m  ·  g = ${g} m/s²`, '#ecfdf5', '#a7f3d0', C.emerald, 'middle');
  return wrapSvg(uid, `Caída libre desde altura h=${h} m con g=${g} m/s²`, body);
}

export function svgProjectile(uid, v0, deg, g = 10, askLabel = 'Alcance horizontal R = ?') {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const ox = 56, oy = 238, endX = 338;
  const rad = (deg * Math.PI) / 180;
  const halfSpan = (endX - ox) / 2;
  // Exact quadratic Bezier tangency at (ox, oy): slope of (ox,oy)->(peakX,ctrlY) equals tan(deg),
  // so oy - ctrlY = halfSpan * tan(deg), and parabola peak is at peakY = (oy + ctrlY) / 2!
  const tanD = Math.tan(rad);
  let ctrlDy = halfSpan * tanD;
  let actualEndX = endX;
  if (ctrlDy > 310) {
    // Scale horizontal span down proportionally so apex stays inside canvas while preserving EXACT launch angle
    const scale = 310 / ctrlDy;
    ctrlDy = 310;
    actualEndX = ox + 2 * halfSpan * scale;
  }
  const peakX = (ox + actualEndX) / 2;
  const ctrlY = oy - ctrlDy;
  const peakY = oy - ctrlDy / 2;
  const vLen = 74;
  const vxEnd = ox + vLen * Math.cos(rad);
  const vyEnd = oy - vLen * Math.sin(rad);
  const body =
    `<line x1="${ox}" y1="40" x2="${ox}" y2="${oy}" stroke="${C.ink}" stroke-width="1.6" marker-start="url(#arr-ink-${p})"/>` +
    `<rect x="42" y="${oy}" width="322" height="12" fill="url(#hatch-${p})"/>` +
    `<line x1="42" y1="${oy}" x2="368" y2="${oy}" stroke="${C.ink}" stroke-width="2" marker-end="url(#arr-ink-${p})"/>` +
    `<path d="M ${ox} ${oy} Q ${fmt(peakX)} ${fmt(ctrlY)} ${fmt(actualEndX)} ${oy}" fill="none" stroke="${C.blue}" stroke-width="2.6" stroke-dasharray="6,4"/>` +
    `<line x1="${fmt(peakX)}" y1="${fmt(peakY)}" x2="${fmt(peakX)}" y2="${oy}" stroke="${C.emerald}" stroke-width="1.4" stroke-dasharray="4,4"/>` +
    `<circle cx="${fmt(peakX)}" cy="${fmt(peakY)}" r="4" fill="${C.emerald}"/>` +
    txt(peakX + 8, (peakY + oy) / 2, 'hₘₐₓ', { fill: C.emerald, size: 12, weight: '700', anchor: 'start' }) +
    angleArc(ox, oy, 36, 0, deg, C.amber, C.amberFill) +
    `<line x1="${ox}" y1="${oy}" x2="${fmt(vxEnd)}" y2="${fmt(vyEnd)}" stroke="${C.red}" stroke-width="3" marker-end="url(#arr-red-${p})"/>` +
    `<circle cx="${ox}" cy="${oy}" r="4.5" fill="${C.ink}"/>` +
    `<circle cx="${fmt(actualEndX)}" cy="${oy}" r="4.5" fill="${C.red}"/>` +
    `<line x1="${ox + 4}" y1="262" x2="${fmt(actualEndX - 4)}" y2="262" stroke="${C.blue}" stroke-width="1.8" marker-start="url(#arr-blue-${p})" marker-end="url(#arr-blue-${p})"/>` +
    txt(peakX, 276, askLabel, { fill: C.blue, size: 12, weight: '700' }) +
    txt(ox + 44, oy - 10, `${deg}°`, { fill: C.amber, size: 12, weight: '700', anchor: 'start' }) +
    txt(vxEnd + 8, vyEnd - 6, `v₀ = ${v0} m/s`, { fill: C.red, size: 12.5, weight: '700', anchor: 'start' }) +
    txt(ox - 12, 46, 'y', { math: true, italic: true, size: 13 }) +
    txt(372, oy + 4, 'x', { math: true, italic: true, anchor: 'start', size: 13 }) +
    badge(286, 42, `g = ${g} m/s²`, '#f8fafc', '#cbd5e1', C.slate, 'middle');
  return wrapSvg(uid, `Tiro parabólico con v0=${v0} m/s a ${deg} grados`, body);
}

export function svgNewton2Block(uid, m, a) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const bx = 148, by = 142, bw = 88, bh = 58;
  const cx = bx + bw / 2, cy = by + bh / 2;
  const floorY = by + bh;
  const body =
    // Floor
    `<rect x="36" y="${floorY}" width="328" height="16" fill="url(#hatch-${p})"/>` +
    `<line x1="36" y1="${floorY}" x2="364" y2="${floorY}" stroke="${C.ink}" stroke-width="2.2"/>` +
    // Block
    `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${C.blueFillStrong}" stroke="${C.blue}" stroke-width="2.2"/>` +
    txt(cx, cy + 5, `m = ${m} kg`, { fill: C.ink, size: 13, weight: '700' }) +
    // Normal & Weight (balanced)
    `<line x1="${cx}" y1="${by}" x2="${cx}" y2="${by - 62}" stroke="${C.emerald}" stroke-width="2.6" marker-end="url(#arr-em-${p})"/>` +
    `<line x1="${cx}" y1="${floorY}" x2="${cx}" y2="${floorY + 56}" stroke="${C.slate}" stroke-width="2.6" marker-end="url(#arr-ink-${p})"/>` +
    txt(cx + 12, by - 46, 'N', { fill: C.emerald, size: 13, weight: '700', anchor: 'start' }) +
    txt(cx + 12, floorY + 46, 'm·g', { fill: C.slate, size: 12.5, weight: '700', anchor: 'start' }) +
    // Net force vector
    `<line x1="${bx + bw}" y1="${cy}" x2="${bx + bw + 96}" y2="${cy}" stroke="${C.red}" stroke-width="3.2" marker-end="url(#arr-red-${p})"/>` +
    txt(bx + bw + 52, cy - 12, 'Fₙₑₜₐ = ?', { fill: C.red, size: 13.5, weight: '700' }) +
    // Acceleration arrow above
    `<line x1="${bx + 6}" y1="${by - 78}" x2="${bx + bw + 48}" y2="${by - 78}" stroke="${C.amber}" stroke-width="2.6" marker-end="url(#arr-amb-${p})"/>` +
    txt(bx + bw / 2 + 24, by - 88, `a = ${a} m/s²`, { fill: C.amber, size: 13, weight: '700' }) +
    badge(200, 282, `Bloque sobre superficie lisa  ·  m = ${m} kg  ·  a = ${a} m/s²`, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Diagrama de cuerpo libre segunda ley de Newton m=${m} kg, a=${a} m/s²`, body);
}

export function svgInclinedPlane(uid, m, thetaDeg, mu) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const rad = (thetaDeg * Math.PI) / 180;
  // True right-triangle wedge: bottom-left (48, 240), bottom-right (348, 240), top-right (348, 240 - 300*tan(theta))
  const x0 = 48, y0 = 240, base = 296;
  const height = Math.min(182, base * Math.tan(rad));
  const x1 = x0 + base, y1 = y0 - height;
  const trueAng = Math.atan2(height, base) * 180 / Math.PI;
  // Unit vectors along slope (up-right) and normal (up-left)
  const hyp = Math.hypot(base, height);
  const sx = base / hyp, sy = -height / hyp; // up-slope
  const nx = -height / hyp, ny = -base / hyp; // outward normal
  // Block center resting FLUSH on slope at 52% up the incline
  const tPos = 0.52;
  const bxBase = x0 + base * tPos;
  const byBase = y0 - height * tPos;
  const bw = 62, bh = 38;
  const cx = bxBase + nx * (bh / 2);
  const cy = byBase + ny * (bh / 2);
  const mgLen = 78, nLen = 68, fLen = 64;
  const body =
    // Ground hatch
    `<rect x="34" y="${y0}" width="332" height="12" fill="url(#hatch-${p})"/>` +
    // Inclined wedge
    `<polygon points="${x0},${y0} ${x1},${y0} ${x1},${fmt(y1)}" fill="#f1f5f9" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>` +
    rightAngle(x1, y0, -1, 0, 0, -1, 11, C.slate) +
    // Angle arc at (x0, y0)
    angleArc(x0, y0, 44, 0, trueAng, C.amber, C.amberFill) +
    txt(x0 + 58, y0 - 12, `θ = ${thetaDeg}°`, { fill: C.amber, size: 12.5, weight: '700', anchor: 'start' }) +
    // Rotated block flush on incline
    `<g transform="translate(${fmt(cx)},${fmt(cy)}) rotate(${fmt(-trueAng)})">` +
    `<rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="4" fill="${C.blueFillStrong}" stroke="${C.blue}" stroke-width="2"/>` +
    `<text x="0" y="5" text-anchor="middle" font-size="11.5" font-weight="700" font-family="${FONT_UI}" fill="${C.ink}">${m} kg</text></g>` +
    // Normal vector N (perpendicular to slope)
    `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(cx + nx * nLen)}" y2="${fmt(cy + ny * nLen)}" stroke="${C.emerald}" stroke-width="2.8" marker-end="url(#arr-em-${p})"/>` +
    txt(cx + nx * (nLen + 14), cy + ny * (nLen + 10), 'N', { fill: C.emerald, size: 13.5, weight: '700' }) +
    // Friction vector f_k (up the slope opposing slide)
    `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(cx + sx * fLen)}" y2="${fmt(cy + sy * fLen)}" stroke="${C.amber}" stroke-width="2.8" marker-end="url(#arr-amb-${p})"/>` +
    txt(cx + sx * (fLen + 10), cy + sy * (fLen + 10) - 8, `fₖ`, { fill: C.amber, size: 12.5, weight: '700', anchor: 'start' }) +
    // Weight vector mg (strictly vertical downward)
    `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(cx)}" y2="${fmt(cy + mgLen)}" stroke="${C.red}" stroke-width="2.8" marker-end="url(#arr-red-${p})"/>` +
    txt(cx + 10, cy + mgLen - 4, 'm·g', { fill: C.red, size: 12.5, weight: '700', anchor: 'start' }) +
    // Dashed mg·cosθ component reference
    `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(cx - nx * 56)}" y2="${fmt(cy - ny * 56)}" stroke="${C.muted}" stroke-width="1.3" stroke-dasharray="4,3"/>` +
    badge(18, 38, `m = ${m} kg  ·  θ = ${thetaDeg}°  ·  μ = ${mu}`, '#fffbeb', '#fde68a', C.amber, 'start');
  return wrapSvg(uid, `Bloque de ${m} kg en plano inclinado de ${thetaDeg} grados con fricción μ=${mu}`, body);
}

export function svgNewton3ActionReaction(uid) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const body =
    // Water band
    `<rect x="26" y="138" width="348" height="82" rx="10" fill="rgba(14,165,233,0.12)" stroke="#7dd3fc" stroke-width="1.4"/>` +
    `<path d="M 32 152 Q 62 144 92 152 T 152 152 T 212 152 T 272 152 T 332 152 T 368 152" fill="none" stroke="#38bdf8" stroke-width="1.6"/>` +
    // Body A (Water / Medio) on left
    `<rect x="64" y="160" width="96" height="44" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>` +
    txt(112, 186, 'Agua (B)', { fill: '#0369a1', size: 12.5, weight: '700' }) +
    // Body B (Swimmer / Nadador) on right
    `<rect x="240" y="160" width="104" height="44" rx="8" fill="${C.blueFillStrong}" stroke="${C.blue}" stroke-width="2"/>` +
    txt(292, 186, 'Nadador (A)', { fill: C.blue, size: 12.5, weight: '700' }) +
    // Action vector: Nadador -> Agua (leftward)
    `<line x1="160" y1="112" x2="72" y2="112" stroke="${C.red}" stroke-width="3.2" marker-end="url(#arr-red-${p})"/>` +
    txt(116, 98, 'F_{A→B} (Acción)', { fill: C.red, size: 12, weight: '700' }) +
    txt(116, 128, 'empuja agua atrás', { fill: C.slate, size: 10.5 }) +
    // Reaction vector: Agua -> Nadador (rightward, equal length)
    `<line x1="240" y1="112" x2="328" y2="112" stroke="${C.emerald}" stroke-width="3.2" marker-end="url(#arr-em-${p})"/>` +
    txt(284, 98, 'F_{B→A} (Reacción)', { fill: C.emerald, size: 12, weight: '700' }) +
    txt(284, 128, 'impulsa nadador adelante', { fill: C.slate, size: 10.5 }) +
    // Equal & opposite center divider
    `<line x1="200" y1="78" x2="200" y2="214" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4,4"/>` +
    badge(200, 44, 'Interacción entre dos cuerpos (A y B)', '#f8fafc', '#cbd5e1', C.ink, 'middle') +
    badge(200, 268, 'Fuerzas mutuas entre nadador (A) y agua (B)', '#ecfdf5', '#a7f3d0', C.emerald, 'middle');
  return wrapSvg(uid, 'Tercera ley de Newton: par acción-reacción entre nadador y agua', body);
}

export function svgMCU(uid, r, v) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const cx = 190, cy = 152, R = 88;
  const ang = (38 * Math.PI) / 180;
  const px = cx + R * Math.cos(ang);
  const py = cy - R * Math.sin(ang);
  // Radial unit vector outward
  const rx = Math.cos(ang), ry = -Math.sin(ang);
  // Tangent unit vector CCW (up-left)
  const tx = -Math.sin(ang), ty = -Math.cos(ang);
  const vLen = 70, acLen = 52;
  const body =
    // Circle trajectory
    `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.blueFill}" stroke="${C.blue}" stroke-width="2.2" stroke-dasharray="6,4"/>` +
    // Center O
    `<circle cx="${cx}" cy="${cy}" r="4" fill="${C.ink}"/>` +
    txt(cx - 12, cy + 16, 'O', { math: true, size: 13, weight: '700' }) +
    // Radius line
    `<line x1="${cx}" y1="${cy}" x2="${fmt(px)}" y2="${fmt(py)}" stroke="${C.slate}" stroke-width="1.8"/>` +
    txt((cx + px) / 2 + 16, (cy + py) / 2 + 22, `r = ${r} m`, { fill: C.ink, size: 12.5, weight: '700', anchor: 'start' }) +
    // Right angle between radius and velocity
    rightAngle(px, py, -rx, -ry, tx, ty, 10, C.slate) +
    // Centripetal acceleration inward
    `<line x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(px - rx * acLen)}" y2="${fmt(py - ry * acLen)}" stroke="${C.red}" stroke-width="3" marker-end="url(#arr-red-${p})"/>` +
    txt(px - rx * (acLen + 10) - 8, py - ry * (acLen + 10) - 12, 'a_c = ?', { fill: C.red, size: 12.5, weight: '700', anchor: 'end' }) +
    // Tangential velocity
    `<line x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(px + tx * vLen)}" y2="${fmt(py + ty * vLen)}" stroke="${C.emerald}" stroke-width="3" marker-end="url(#arr-em-${p})"/>` +
    txt(px + tx * vLen + 10, py + ty * vLen - 4, `v = ${v} m/s`, { fill: C.emerald, size: 12.5, weight: '700', anchor: 'start' }) +
    // Particle
    `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="6" fill="${C.blue}" stroke="#ffffff" stroke-width="1.8"/>` +
    badge(200, 282, `MCU  ·  r = ${r} m  ·  v = ${v} m/s`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Movimiento circular uniforme con radio r=${r} m y rapidez v=${v} m/s`, body);
}

export function svgWorkForceGraph(uid, F, d) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const ox = 72, oy = 232, xEnd = 310, yF = 94;
  const body =
    // Grid
    `<line x1="${ox}" y1="42" x2="${ox}" y2="${oy}" stroke="${C.grid}" stroke-width="1"/>` +
    // Shaded area W = F·d
    `<rect x="${ox}" y="${yF}" width="${xEnd - ox}" height="${oy - yF}" fill="url(#shade-blue-${p})" stroke="none"/>` +
    `<rect x="${ox}" y="${yF}" width="${xEnd - ox}" height="${oy - yF}" fill="${C.blueFill}" stroke="none"/>` +
    // Axes
    `<line x1="46" y1="${oy}" x2="366" y2="${oy}" stroke="${C.ink}" stroke-width="1.8" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="${ox}" y1="254" x2="${ox}" y2="34" stroke="${C.ink}" stroke-width="1.8" marker-end="url(#arr-ink-${p})"/>` +
    // Constant force segment & vertical drop
    `<line x1="${ox}" y1="${yF}" x2="${xEnd}" y2="${yF}" stroke="${C.blue}" stroke-width="3.2"/>` +
    `<line x1="${xEnd}" y1="${yF}" x2="${xEnd}" y2="${oy}" stroke="${C.blue}" stroke-width="1.8" stroke-dasharray="5,4"/>` +
    `<circle cx="${ox}" cy="${yF}" r="4.5" fill="${C.blue}"/>` +
    `<circle cx="${xEnd}" cy="${yF}" r="4.5" fill="${C.blue}"/>` +
    // Labels
    txt((ox + xEnd) / 2, (yF + oy) / 2 - 4, 'Área bajo F(x)', { fill: C.blue, size: 13.5, weight: '700' }) +
    txt((ox + xEnd) / 2, (yF + oy) / 2 + 16, 'W = ?', { fill: C.red, size: 13.5, weight: '700' }) +
    txt(ox - 10, yF + 4, `F = ${F} N`, { anchor: 'end', fill: C.blue, size: 12, weight: '700' }) +
    txt(xEnd, oy + 18, `d = ${d} m`, { fill: C.ink, size: 12.5, weight: '700' }) +
    txt(ox, oy + 18, '0', { fill: C.muted, size: 11 }) +
    txt(370, oy + 4, 'x (m)', { anchor: 'start', size: 11.5 }) +
    txt(ox, 24, 'F (N)', { size: 11.5 }) +
    badge(200, 282, `Fuerza constante F = ${F} N  ·  Desplazamiento d = ${d} m`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Gráfica fuerza-desplazamiento F=${F} N y d=${d} m`, body);
}

export function svgEnergyRamp(uid, h, g = 10) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const botY = 236, topY = 86;
  const body =
    // Ground hatch
    `<rect x="34" y="${botY}" width="332" height="14" fill="url(#hatch-${p})"/>` +
    // Smooth frictionless ramp profile
    `<path d="M 48 ${topY} C 98 ${topY}, 118 ${botY}, 218 ${botY} L 352 ${botY}" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M 48 ${topY} C 98 ${topY}, 118 ${botY}, 218 ${botY} L 48 ${botY} Z" fill="#f1f5f9" stroke="none" opacity="0.8"/>` +
    `<path d="M 48 ${topY} C 98 ${topY}, 118 ${botY}, 218 ${botY} L 352 ${botY}" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/>` +
    // Top block (v0 = 0)
    `<rect x="54" y="${topY - 24}" width="34" height="24" rx="4" fill="${C.blueFillStrong}" stroke="${C.blue}" stroke-width="2"/>` +
    txt(71, topY - 8, 'm', { math: true, italic: true, size: 12, fill: C.ink }) +
    txt(98, topY - 14, 'v₀ = 0 m/s', { fill: C.blue, size: 12, weight: '700', anchor: 'start' }) +
    // Height dimension arrow
    `<line x1="38" y1="${topY}" x2="38" y2="${botY}" stroke="${C.emerald}" stroke-width="2" marker-start="url(#arr-em-${p})" marker-end="url(#arr-em-${p})"/>` +
    `<line x1="34" y1="${topY}" x2="54" y2="${topY}" stroke="${C.emerald}" stroke-width="1.2" stroke-dasharray="3,3"/>` +
    txt(46, (topY + botY) / 2 + 4, `h = ${h} m`, { fill: C.emerald, size: 12.5, weight: '700', anchor: 'start' }) +
    // Bottom block (v = ?)
    `<rect x="244" y="${botY - 24}" width="34" height="24" rx="4" fill="${C.redFill}" stroke="${C.red}" stroke-width="2"/>` +
    txt(261, botY - 8, 'm', { math: true, italic: true, size: 12, fill: C.ink }) +
    `<line x1="278" y1="${botY - 12}" x2="342" y2="${botY - 12}" stroke="${C.red}" stroke-width="3" marker-end="url(#arr-red-${p})"/>` +
    txt(316, botY - 22, 'v = ?', { fill: C.red, size: 13.5, weight: '700' }) +
    txt(258, botY - 46, 'h = 0 m', { fill: C.red, size: 11.5, weight: '700' }) +
    badge(200, 282, `Rampa sin roce  ·  h = ${h} m  ·  g = ${g} m/s²`, '#ecfdf5', '#a7f3d0', C.emerald, 'middle');
  return wrapSvg(uid, `Rampa sin roce desde altura h=${h} m para conservación de energía`, body);
}

// ======================= MATHEMATICS GENERATORS =======================

export function svgIsoscelesTriangle(uid, angleB, withAltitude = false) {
  const rad = (Math.min(76, Math.max(25, angleB)) * Math.PI) / 180;
  const base = 224;
  const bx = 88, by = 240, cx = bx + base, cy = by;
  const halfBase = base / 2;
  const h = Math.min(180, halfBase * Math.tan(rad));
  const ax = bx + halfBase, ay = by - h;
  const actualB = Math.atan2(h, halfBase) * 180 / Math.PI;
  const actualA = 180 - 2 * actualB;
  let extra = '';
  if (withAltitude) {
    extra =
      `<line x1="${fmt(ax)}" y1="${fmt(ay)}" x2="${fmt(ax)}" y2="${by}" stroke="${C.emerald}" stroke-width="2" stroke-dasharray="5,4"/>` +
      rightAngle(ax, by, 1, 0, 0, -1, 11, C.emerald) +
      angleArc(ax, ay, 34, 270 - actualA / 2, 270, C.red, C.redFill) +
      txt(ax - 22, ay + 54, '?', { fill: C.red, size: 13, weight: '700' }) +
      txt(ax + 12, (ay + by) / 2, 'h', { math: true, italic: true, fill: C.emerald, size: 13, anchor: 'start' }) +
      txt(ax, by + 16, 'H', { math: true, size: 12.5, fill: C.emerald, weight: '700' });
  } else {
    extra =
      angleArc(ax, ay, 30, 270 - actualA / 2, 270 + actualA / 2, C.red, C.redFill) +
      txt(ax, ay + 48, '∠A = ?', { fill: C.red, size: 12.5, weight: '700' });
  }
  const body =
    `<polygon points="${fmt(ax)},${fmt(ay)} ${bx},${by} ${cx},${cy}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    tickMark(ax, ay, bx, by, 2, C.blue) +
    tickMark(ax, ay, cx, cy, 2, C.blue) +
    angleArc(bx, by, 30, 0, actualB, C.amber, C.amberFill) +
    extra +
    txt(ax, ay - 12, 'A', { math: true, size: 14, weight: '700' }) +
    txt(bx - 14, by + 8, 'B', { math: true, size: 14, weight: '700' }) +
    txt(cx + 14, cy + 8, 'C', { math: true, size: 14, weight: '700' }) +
    txt(bx + 42, by - 10, `${angleB}°`, { fill: C.amber, size: 12, weight: '700', anchor: 'start' }) +
    badge(200, 282, withAltitude ? `Isósceles AB = AC  ·  ∠B = ${angleB}°  ·  Altura AH ⊥ BC` : `Triángulo isósceles: AB = AC  ·  ∠B = ${angleB}°`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Triángulo isósceles ABC con AB=AC y ángulo B=${angleB} grados`, body);
}

export function svgParallelTransversal(uid, acuteDeg, style = 'epn') {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const deg = Math.min(78, Math.max(22, acuteDeg));
  const rad = (deg * Math.PI) / 180;
  const y1 = 104, y2 = 204;
  const dy = y2 - y1;
  const dx = dy / Math.tan(rad);
  // Center transversal around x=200
  const x1 = 200 + dx / 2, x2 = 200 - dx / 2;
  const ext = 58;
  const ux = Math.cos(rad), uy = -Math.sin(rad); // along transversal up-right
  const tx1 = x2 - ux * ext, ty1 = y2 - uy * ext;
  const tx2 = x1 + ux * ext, ty2 = y1 + uy * ext;
  const l1Name = style === 'mat1500' ? 'r' : 'l₁';
  const l2Name = style === 'mat1500' ? 's' : 'l₂';
  const body =
    // Parallel lines
    `<line x1="36" y1="${y1}" x2="364" y2="${y1}" stroke="${C.ink}" stroke-width="2.3" marker-start="url(#arr-ink-${p})" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="36" y1="${y2}" x2="364" y2="${y2}" stroke="${C.ink}" stroke-width="2.3" marker-start="url(#arr-ink-${p})" marker-end="url(#arr-ink-${p})"/>` +
    // Parallel chevrons
    chevron(74, y1, 1, 0, C.blue) + chevron(82, y1, 1, 0, C.blue) +
    chevron(74, y2, 1, 0, C.blue) + chevron(82, y2, 1, 0, C.blue) +
    // Transversal
    `<line x1="${fmt(tx1)}" y1="${fmt(ty1)}" x2="${fmt(tx2)}" y2="${fmt(ty2)}" stroke="${C.blue}" stroke-width="2.3" marker-start="url(#arr-blue-${p})" marker-end="url(#arr-blue-${p})"/>` +
    // Acute angle at l1 (top-right of intersection)
    angleArc(x1, y1, 30, 0, deg, C.red, C.redFill) +
    // Obtuse supplementary angle at l1 (top-left of intersection)
    angleArc(x1, y1, 24, deg, 180, C.amber, C.amberFill) +
    // Dots at intersections
    `<circle cx="${fmt(x1)}" cy="${y1}" r="3.5" fill="${C.ink}"/>` +
    `<circle cx="${fmt(x2)}" cy="${y2}" r="3.5" fill="${C.ink}"/>` +
    // Labels (place l1, l2 on the far left so small acute angles never collide with ∠2 on the right)
    txt(44, y1 - 12, l1Name, { math: true, italic: true, size: 14, weight: '700', anchor: 'start' }) +
    txt(44, y2 - 12, l2Name, { math: true, italic: true, size: 14, weight: '700', anchor: 'start' }) +
    txt(tx2 + 12, ty2 + 6, 't', { math: true, italic: true, fill: C.blue, size: 13.5, weight: '700' }) +
    (style === 'mat1500'
      ? txt(x1 + 42, y1 - 10, `α = ${acuteDeg}°`, { fill: C.red, size: 12.5, weight: '700', anchor: 'start' }) +
        txt(x1 - 36, y1 - 14, 'β = ?', { fill: C.amber, size: 12, weight: '700', anchor: 'end' })
      : txt(x1 + 42, y1 - 10, `∠2 = ${acuteDeg}°`, { fill: C.red, size: 12, weight: '700', anchor: 'start' }) +
        txt(x1 - 36, y1 - 14, '∠1 = ?', { fill: C.amber, size: 12, weight: '700', anchor: 'end' }) +
        txt(x1 - 30, y1 + 18, '∠3', { fill: C.slate, size: 11, weight: '700', anchor: 'end' }) +
        txt(x1 + 26, y1 + 18, '∠4', { fill: C.slate, size: 11, weight: '700', anchor: 'start' }) +
        txt(x2 - 28, y2 - 12, '∠5', { fill: C.slate, size: 11, weight: '700', anchor: 'end' }) +
        txt(x2 + 28, y2 - 12, '∠6', { fill: C.slate, size: 11, weight: '700', anchor: 'start' }) +
        txt(x2 - 30, y2 + 18, '∠7', { fill: C.slate, size: 11, weight: '700', anchor: 'end' }) +
        txt(x2 + 26, y2 + 18, '∠8', { fill: C.slate, size: 11, weight: '700', anchor: 'start' })) +
    badge(200, 282, `${l1Name} ∥ ${l2Name} cortadas por transversal t  ·  agudo = ${acuteDeg}°`, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Rectas paralelas cortadas por una transversal con ángulo agudo de ${acuteDeg} grados`, body);
}

export function svgRightTriangle(uid, opts = {}) {
  const {
    ac, bc, ab,
    acLabel = opts.labelAC,
    bcLabel = opts.labelBC,
    abLabel = opts.labelAB,
    angleAt = 'A',
    withAltitude = Boolean(opts.showAltitude),
    note = null,
    thetaSymbol = false,
    showVertices = true
  } = opts;
  // C is right angle at bottom-right (or bottom-left). Let's put C at bottom-right, A at bottom-left, B at top-right!
  // So AC = horizontal base (adjacent to A), BC = vertical leg (opposite to A), AB = hypotenuse!
  const numAC = Number(ac) || 4;
  const numBC = Number(bc) || (ab && ac && ab > ac ? Math.sqrt(ab * ab - ac * ac) : 3);
  const scale = Math.min(230 / numAC, 165 / numBC);
  const w = Math.max(95, Math.min(240, numAC * scale));
  const h = Math.max(75, Math.min(172, numBC * scale));
  const cx = 200 + w / 2, cy = 232;
  const ax = cx - w, ay = cy;
  const bx = cx, by = cy - h;
  const angA = Math.atan2(h, w) * 180 / Math.PI;
  let altSvg = '';
  if (withAltitude) {
    // Foot H of altitude from C(cx,cy) to AB
    const dx = bx - ax, dy = by - ay;
    const t = ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy);
    const hx = ax + t * dx, hy = ay + t * dy;
    const uABx = dx / Math.hypot(dx, dy), uABy = dy / Math.hypot(dx, dy);
    const uHCx = (cx - hx) / Math.hypot(cx - hx, cy - hy), uHCy = (cy - hy) / Math.hypot(cx - hx, cy - hy);
    altSvg =
      `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(hx)}" y2="${fmt(hy)}" stroke="${C.emerald}" stroke-width="2.2" stroke-dasharray="5,4"/>` +
      rightAngle(hx, hy, uABx, uABy, uHCx, uHCy, 10, C.emerald) +
      `<circle cx="${fmt(hx)}" cy="${fmt(hy)}" r="3.5" fill="${C.emerald}"/>` +
      txt((cx + hx) / 2 + 12, (cy + hy) / 2 + 10, 'h = ?', { fill: C.emerald, size: 13, weight: '700' }) +
      txt(hx - 12, hy - 8, 'H', { math: true, size: 12.5, fill: C.emerald, weight: '700' });
  }
  const lblAC = acLabel !== undefined ? acLabel : (ac ? `AC = ${ac}` : '');
  const lblBC = bcLabel !== undefined ? bcLabel : (bc ? `BC = ${bc}` : '');
  const lblAB = abLabel !== undefined ? abLabel : (ab ? `AB = ${ab}` : '');
  const body =
    `<polygon points="${fmt(ax)},${fmt(ay)} ${fmt(cx)},${fmt(cy)} ${fmt(bx)},${fmt(by)}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    rightAngle(cx, cy, -1, 0, 0, -1, 13, C.ink) +
    angleArc(ax, ay, 30, 0, angA, C.red, C.redFill) +
    altSvg +
    (showVertices ? txt(ax - 14, ay + 6, 'A', { math: true, size: 14, weight: '700' }) : '') +
    (showVertices ? txt(bx + 12, by - 8, 'B', { math: true, size: 14, weight: '700' }) : '') +
    (showVertices ? txt(cx + 14, cy + 8, 'C', { math: true, size: 14, weight: '700' }) : '') +
    (thetaSymbol ? txt(ax + 38, ay - 9, 'θ', { math: true, italic: true, fill: C.red, size: 13, weight: '700', anchor: 'start' }) : '') +
    (lblAC ? txt((ax + cx) / 2, cy + 20, lblAC, { fill: C.blue, size: 12.5, weight: '700' }) : '') +
    (lblBC ? txt(cx + 14, (cy + by) / 2 + 4, lblBC, { fill: C.emerald, size: 12.5, weight: '700', anchor: 'start' }) : '') +
    (lblAB ? txt((ax + bx) / 2 - 18, (ay + by) / 2 - 10, lblAB, { fill: C.red, size: 12.5, weight: '700', anchor: 'end' }) : '') +
    badge(200, 282, note || (showVertices ? 'Triángulo rectángulo (recto en C: ∠C = 90°)' : 'Triángulo rectángulo (ángulo recto = 90°)'), '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, showVertices ? `Triángulo rectángulo recto en C` : `Triángulo rectángulo`, body);
}

export function svgQuadrantTrig(uid, quad, xVal, yVal, rVal, givenText, unknownAxis = null) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const ox = 200, oy = 148, R = 92;
  const px = ox + (xVal / rVal) * R;
  const py = oy - (yVal / rVal) * R;
  let angDeg = Math.atan2(yVal, xVal) * 180 / Math.PI;
  if (angDeg < 0) angDeg += 360;
  const qRect = quad === 2
    ? `<rect x="44" y="28" width="156" height="120" fill="${C.blueFill}" opacity="0.5"/>`
    : `<rect x="200" y="148" width="156" height="114" fill="${C.blueFill}" opacity="0.5"/>`;
  const xLabel = unknownAxis === 'x' ? 'x = ?' : `x = ${xVal}`;
  const yLabel = unknownAxis === 'y' ? 'y = ?' : `y = ${yVal}`;
  const body =
    qRect +
    // Reference circle
    `<circle cx="${ox}" cy="${oy}" r="${R}" fill="none" stroke="${C.border}" stroke-width="1.4" stroke-dasharray="4,4"/>` +
    // Axes
    `<line x1="42" y1="${oy}" x2="358" y2="${oy}" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="${ox}" y1="264" x2="${ox}" y2="28" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#arr-ink-${p})"/>` +
    // Reference triangle
    `<polygon points="${ox},${oy} ${fmt(px)},${oy} ${fmt(px)},${fmt(py)}" fill="${C.redFill}" stroke="${C.blue}" stroke-width="1.8"/>` +
    rightAngle(px, oy, xVal < 0 ? 1 : -1, 0, 0, yVal > 0 ? -1 : 1, 9, C.slate) +
    // Angle arc from +x axis
    angleArc(ox, oy, 26, 0, angDeg, C.amber, C.amberFill) +
    // Terminal ray
    `<line x1="${ox}" y1="${oy}" x2="${fmt(px)}" y2="${fmt(py)}" stroke="${C.red}" stroke-width="3" marker-end="url(#arr-red-${p})"/>` +
    `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="4.5" fill="${C.red}"/>` +
    // Labels
    txt(364, oy + 4, 'x', { math: true, italic: true, anchor: 'start' }) +
    txt(ox + 10, 32, 'y', { math: true, italic: true, anchor: 'start' }) +
    txt(86, 48, 'Cuadrante II', { fill: quad === 2 ? C.blue : C.muted, size: 11, weight: '700' }) +
    txt(312, 248, 'Cuadrante IV', { fill: quad === 4 ? C.blue : C.muted, size: 11, weight: '700' }) +
    txt((ox + px) / 2 + (quad === 4 ? 6 : 0), oy + (yVal > 0 ? 18 : -12), xLabel, { fill: C.blue, size: 12, weight: '700' }) +
    txt(px + (xVal < 0 ? -12 : 12), (oy + py) / 2 + 4, yLabel, { fill: C.emerald, size: 12, weight: '700', anchor: xVal < 0 ? 'end' : 'start' }) +
    txt((ox + px) / 2 + (xVal < 0 ? 14 : -22), (oy + py) / 2 + (yVal > 0 ? -12 : 14), `r = ${rVal}`, { fill: C.red, size: 12, weight: '700' }) +
    badge(200, 282, givenText, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Razones trigonométricas en cuadrante ${quad}: ${givenText}`, body);
}

export function svgLawOfCosines(uid, s1, s2, degA, opts = {}) {
  const {
    vA = 'A', vB = 'B', vC = 'C',
    lbl1 = opts.label1 || `${vA}${vB} = ${s1}`,
    lbl2 = opts.label2 || `${vA}${vC} = ${s2}`,
    lblAsk = opts.labelOpp || `${vB}${vC} = ?`
  } = opts;
  const rad = (degA * Math.PI) / 180;
  // Place A at (0,0), B at (s1, 0), C at (s2*cosA, s2*sinA)
  const bx0 = s1, by0 = 0;
  const cx0 = s2 * Math.cos(rad), cy0 = s2 * Math.sin(rad);
  const minX = Math.min(0, bx0, cx0), maxX = Math.max(0, bx0, cx0);
  const minY = 0, maxY = Math.max(cy0, 1);
  const scale = Math.min(230 / Math.max(maxX - minX, 1), 155 / Math.max(maxY - minY, 1));
  const wPx = (maxX - minX) * scale;
  const hPx = (maxY - minY) * scale;
  const offX = (400 - wPx) / 2 - minX * scale;
  const offY = 230;
  const ax = offX, ay = offY;
  const bx = offX + bx0 * scale, by = offY;
  const cx = offX + cx0 * scale, cy = offY - cy0 * scale;
  const body =
    `<polygon points="${fmt(ax)},${fmt(ay)} ${fmt(bx)},${fmt(by)} ${fmt(cx)},${fmt(cy)}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    angleArc(ax, ay, 30, 0, degA, C.red, C.redFill) +
    txt(ax - 12, ay + 10, vA, { math: true, size: 14, weight: '700' }) +
    txt(bx + 12, by + 10, vB, { math: true, size: 14, weight: '700' }) +
    txt(cx, cy - 12, vC, { math: true, size: 14, weight: '700' }) +
    txt(ax + 38, ay - 10, `${degA}°`, { fill: C.red, size: 12, weight: '700', anchor: 'start' }) +
    txt((ax + bx) / 2, ay + 20, lbl1, { fill: C.blue, size: 12.5, weight: '700' }) +
    txt((ax + cx) / 2 - 14, (ay + cy) / 2 - 8, lbl2, { fill: C.emerald, size: 12.5, weight: '700', anchor: 'end' }) +
    txt((bx + cx) / 2 + 16, (by + cy) / 2 - 6, lblAsk, { fill: C.red, size: 13, weight: '700', anchor: 'start' }) +
    badge(200, 282, `${lbl1}  ·  ${lbl2}  ·  ∠${vA} = ${degA}°`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Triángulo para ley de cosenos con lados ${s1}, ${s2} y ángulo ${degA} grados`, body);
}

export function svgLawOfSines(uid, a, degA, degB) {
  const degC = 180 - degA - degB;
  const rA = (degA * Math.PI) / 180, rB = (degB * Math.PI) / 180, rC = (degC * Math.PI) / 180;
  // Side c opposite C is base AB; by Law of Sines: a/sinA = b/sinB = c/sinC
  const k = a / Math.sin(rA);
  const b = k * Math.sin(rB);
  const c = k * Math.sin(rC);
  const cx0 = b * Math.cos(rA), cy0 = b * Math.sin(rA);
  const scale = Math.min(240 / Math.max(c, 1), 155 / Math.max(cy0, 1));
  const offX = (400 - c * scale) / 2;
  const offY = 232;
  const ax = offX, ay = offY;
  const bx = offX + c * scale, by = offY;
  const cx = offX + cx0 * scale, cy = offY - cy0 * scale;
  const body =
    `<polygon points="${fmt(ax)},${fmt(ay)} ${fmt(bx)},${fmt(by)} ${fmt(cx)},${fmt(cy)}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    angleArc(ax, ay, 30, 0, degA, C.blue, C.blueFillStrong) +
    angleArc(bx, by, 28, 180 - degB, 180, C.red, C.redFill) +
    txt(ax - 12, ay + 10, 'A', { math: true, size: 14, weight: '700' }) +
    txt(bx + 12, by + 10, 'B', { math: true, size: 14, weight: '700' }) +
    txt(cx, cy - 12, 'C', { math: true, size: 14, weight: '700' }) +
    txt(ax + 40, ay - 8, `${degA}°`, { fill: C.blue, size: 12, weight: '700', anchor: 'start' }) +
    txt(bx - 36, by - 10, `${degB}°`, { fill: C.red, size: 12, weight: '700', anchor: 'end' }) +
    txt((bx + cx) / 2 + 14, (by + cy) / 2 - 6, `a = ${a}`, { fill: C.blue, size: 12.5, weight: '700', anchor: 'start' }) +
    txt((ax + cx) / 2 - 14, (ay + cy) / 2 - 6, 'b = ?', { fill: C.red, size: 13, weight: '700', anchor: 'end' }) +
    badge(200, 282, `Triángulo ABC  ·  a = ${a}  ·  ∠A = ${degA}°  ·  ∠B = ${degB}°`, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Triángulo para ley de senos con a=${a}, A=${degA}°, B=${degB}°`, body);
}

export function svgLineTwoPoints(uid, x1, y1, x2, y2) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const minX = Math.min(0, x1, x2) - 1, maxX = Math.max(0, x1, x2) + 2;
  const minY = Math.min(0, y1, y2) - 1, maxY = Math.max(0, y1, y2) + 2;
  const left = 52, right = 362, top = 34, bot = 242;
  const sx = (x) => left + ((x - minX) / (maxX - minX)) * (right - left);
  const sy = (y) => bot - ((y - minY) / (maxY - minY)) * (bot - top);
  const ox = sx(0), oy = sy(0);
  const px1 = sx(x1), py1 = sy(y1), px2 = sx(x2), py2 = sy(y2);
  let grid = '';
  for (let gx = Math.ceil(minX); gx <= Math.floor(maxX); gx++) {
    grid += `<line x1="${fmt(sx(gx))}" y1="${top}" x2="${fmt(sx(gx))}" y2="${bot}" stroke="${C.grid}" stroke-width="1"/>`;
  }
  for (let gy = Math.ceil(minY); gy <= Math.floor(maxY); gy++) {
    grid += `<line x1="${left}" y1="${fmt(sy(gy))}" x2="${right}" y2="${fmt(sy(gy))}" stroke="${C.grid}" stroke-width="1"/>`;
  }
  // Extend line slightly past A and B
  const dx = px2 - px1, dy = py2 - py1;
  const len = Math.hypot(dx, dy) || 1;
  const lx1 = px1 - (dx / len) * 32, ly1 = py1 - (dy / len) * 32;
  const lx2 = px2 + (dx / len) * 32, ly2 = py2 + (dy / len) * 32;
  const body =
    grid +
    `<line x1="${left}" y1="${fmt(oy)}" x2="${right + 10}" y2="${fmt(oy)}" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="${fmt(ox)}" y1="${bot + 10}" x2="${fmt(ox)}" y2="${top - 8}" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#arr-ink-${p})"/>` +
    // Rise/Run triangle
    `<line x1="${fmt(px1)}" y1="${fmt(py1)}" x2="${fmt(px2)}" y2="${fmt(py1)}" stroke="${C.emerald}" stroke-width="1.8" stroke-dasharray="5,4"/>` +
    `<line x1="${fmt(px2)}" y1="${fmt(py1)}" x2="${fmt(px2)}" y2="${fmt(py2)}" stroke="${C.amber}" stroke-width="1.8" stroke-dasharray="5,4"/>` +
    rightAngle(px2, py1, x2 > x1 ? -1 : 1, 0, 0, y2 > y1 ? -1 : 1, 9, C.slate) +
    // Line AB
    `<line x1="${fmt(lx1)}" y1="${fmt(ly1)}" x2="${fmt(lx2)}" y2="${fmt(ly2)}" stroke="${C.blue}" stroke-width="2.6"/>` +
    `<circle cx="${fmt(px1)}" cy="${fmt(py1)}" r="4.8" fill="${C.red}"/>` +
    `<circle cx="${fmt(px2)}" cy="${fmt(py2)}" r="4.8" fill="${C.red}"/>` +
    txt(px1 - 8, py1 - 10, `A(${x1}, ${y1})`, { fill: C.ink, size: 11.5, weight: '700', anchor: 'end' }) +
    txt(px2 + 8, py2 - 10, `B(${x2}, ${y2})`, { fill: C.ink, size: 11.5, weight: '700', anchor: 'start' }) +
    txt((px1 + px2) / 2, py1 + 16, `Δx = ${x2 - x1}`, { fill: C.emerald, size: 11.5, weight: '700' }) +
    txt(px2 + 10, (py1 + py2) / 2 + 4, `Δy = ${y2 - y1}`, { fill: C.amber, size: 11.5, weight: '700', anchor: 'start' }) +
    txt(right + 14, oy + 4, 'x', { math: true, italic: true, anchor: 'start' }) +
    txt(ox + 10, top - 2, 'y', { math: true, italic: true, anchor: 'start' }) +
    badge(200, 282, `Recta por A(${x1}, ${y1}) y B(${x2}, ${y2})`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Recta que pasa por A(${x1},${y1}) y B(${x2},${y2})`, body);
}

export function svgPerpLine(uid, m, b, px, py) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const mPerp = -1 / m;
  const bPerp = py - mPerp * px;
  const ix = (bPerp - b) / (m - mPerp);
  const iy = m * ix + b;
  const cx = (px + ix) / 2, cy = (py + iy) / 2;
  const span = Math.max(Math.abs(px - ix) + 2.5, Math.abs(py - iy) + 2.5, 4.5);
  const left = 48, right = 360, top = 32, bot = 244;
  const scale = Math.min((right - left) / (2 * span), (bot - top) / (2 * span));
  const sx = (x) => (left + right) / 2 + (x - cx) * scale;
  const sy = (y) => (top + bot) / 2 - (y - cy) * scale;
  const ox = sx(0), oy = sy(0);
  // Clip endpoints to box
  const drawLine = (slope, intercept, color, dash = '') => {
    const xA = cx - span * 0.92, yA = slope * xA + intercept;
    const xB = cx + span * 0.92, yB = slope * xB + intercept;
    return `<line x1="${fmt(sx(xA))}" y1="${fmt(sy(yA))}" x2="${fmt(sx(xB))}" y2="${fmt(sy(yB))}" stroke="${color}" stroke-width="2.5"${dash ? ` stroke-dasharray="${dash}"` : ''} clip-path="url(#clip-${p})"/>`;
  };
  const u1x = 1 / Math.hypot(1, m), u1y = -m / Math.hypot(1, m);
  const u2x = 1 / Math.hypot(1, mPerp), u2y = -mPerp / Math.hypot(1, mPerp);
  const bSign = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
  const extraDefs = `<clipPath id="clip-${p}"><rect x="${left}" y="${top}" width="${right - left}" height="${bot - top}"/></clipPath>`;
  const body =
    `<rect x="${left}" y="${top}" width="${right - left}" height="${bot - top}" fill="#fafcff" stroke="${C.grid}" stroke-width="1"/>` +
    (oy >= top && oy <= bot ? `<line x1="${left}" y1="${fmt(oy)}" x2="${right}" y2="${fmt(oy)}" stroke="${C.muted}" stroke-width="1.2" marker-end="url(#arr-mut-${p})"/>` : '') +
    (ox >= left && ox <= right ? `<line x1="${fmt(ox)}" y1="${bot}" x2="${fmt(ox)}" y2="${top}" stroke="${C.muted}" stroke-width="1.2" marker-end="url(#arr-mut-${p})"/>` : '') +
    drawLine(m, b, C.blue) +
    drawLine(mPerp, bPerp, C.red, '6,4') +
    rightAngle(sx(ix), sy(iy), u1x, u1y, u2x, u2y, 10, C.ink) +
    `<circle cx="${fmt(sx(px))}" cy="${fmt(sy(py))}" r="5" fill="${C.red}" stroke="#fff" stroke-width="1.5"/>` +
    txt(sx(px) + 10, sy(py) - 10, `P(${px}, ${py})`, { fill: C.red, size: 12, weight: '700', anchor: 'start' }) +
    txt(right - 14, top + 20, `r: y = ${m}x ${bSign}`, { fill: C.blue, size: 12, weight: '700', anchor: 'end' }) +
    txt(left + 12, top + 20, 'r⊥ (m⊥ = ?)', { fill: C.red, size: 12, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Recta r: y = ${m}x ${bSign}  ·  r⊥ pasa por P(${px}, ${py})`, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Recta y=${m}x+${b} y su perpendicular por (${px},${py})`, body, extraDefs);
}

export function svgPointLineDistance(uid, A, B, Cc, px, py) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  // Foot H of perpendicular from P(px,py) to Ax + By + Cc = 0
  const denom = A * A + B * B;
  const k = (A * px + B * py + Cc) / denom;
  const hx = px - A * k, hy = py - B * k;
  const cx = (px + hx) / 2, cy = (py + hy) / 2;
  const span = Math.max(Math.hypot(px - hx, py - hy) * 1.4, 3.8);
  const left = 48, right = 360, top = 32, bot = 244;
  const scale = Math.min((right - left) / (2 * span), (bot - top) / (2 * span));
  const sx = (x) => (left + right) / 2 + (x - cx) * scale;
  const sy = (y) => (top + bot) / 2 - (y - cy) * scale;
  // Direction vector along line: (-B, A)
  const dl = Math.hypot(A, B);
  const tx = -B / dl, ty = A / dl;
  const x1 = hx - tx * span * 1.1, y1 = hy - ty * span * 1.1;
  const x2 = hx + tx * span * 1.1, y2 = hy + ty * span * 1.1;
  const uLx = (sx(x2) - sx(x1)) / Math.hypot(sx(x2) - sx(x1), sy(y2) - sy(y1));
  const uLy = (sy(y2) - sy(y1)) / Math.hypot(sx(x2) - sx(x1), sy(y2) - sy(y1));
  const uPx = (sx(px) - sx(hx)) / (Math.hypot(sx(px) - sx(hx), sy(py) - sy(hy)) || 1);
  const uPy = (sy(py) - sy(hy)) / (Math.hypot(sx(px) - sx(hx), sy(py) - sy(hy)) || 1);
  const extraDefs = `<clipPath id="clip-${p}"><rect x="${left}" y="${top}" width="${right - left}" height="${bot - top}"/></clipPath>`;
  const eq = `${A}x ${B >= 0 ? '+' : '−'} ${Math.abs(B)}y ${Cc >= 0 ? '+' : '−'} ${Math.abs(Cc)} = 0`;
  const body =
    `<rect x="${left}" y="${top}" width="${right - left}" height="${bot - top}" fill="#fafcff" stroke="${C.grid}" stroke-width="1"/>` +
    `<line x1="${fmt(sx(x1))}" y1="${fmt(sy(y1))}" x2="${fmt(sx(x2))}" y2="${fmt(sy(y2))}" stroke="${C.blue}" stroke-width="2.6" clip-path="url(#clip-${p})"/>` +
    `<line x1="${fmt(sx(px))}" y1="${fmt(sy(py))}" x2="${fmt(sx(hx))}" y2="${fmt(sy(hy))}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="5,4"/>` +
    rightAngle(sx(hx), sy(hy), uLx, uLy, uPx, uPy, 10, C.ink) +
    `<circle cx="${fmt(sx(px))}" cy="${fmt(sy(py))}" r="5" fill="${C.red}"/>` +
    `<circle cx="${fmt(sx(hx))}" cy="${fmt(sy(hy))}" r="3.5" fill="${C.blue}"/>` +
    txt(sx(px) + uPx * 18, sy(py) + uPy * 18 + 4, `P(${px}, ${py})`, { fill: C.red, size: 12.5, weight: '700', anchor: uPx < -0.2 ? 'end' : 'start' }) +
    txt((sx(px) + sx(hx)) / 2 + uLx * 22, (sy(py) + sy(hy)) / 2 + uLy * 22 + 4, 'd = ?', { fill: C.red, size: 13, weight: '700', anchor: 'middle' }) +
    txt(left + 12, top + 20, `L: ${eq}`, { fill: C.blue, size: 12, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Punto P(${px}, ${py})  ·  Recta L: ${eq}`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Distancia del punto (${px},${py}) a la recta ${eq}`, body, extraDefs);
}

export function svgCircleAnalytic(uid, h, k, r) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const ox = 152, oy = 178;
  const maxSpan = Math.max(Math.abs(h) + r, Math.abs(k) + r, 6);
  const scale = Math.min(110 / Math.max(r, 1), 165 / maxSpan);
  const cx = ox + h * scale, cy = oy - k * scale;
  const rPx = r * scale;
  const ang = (35 * Math.PI) / 180;
  const rx = cx + rPx * Math.cos(ang), ry = cy - rPx * Math.sin(ang);
  const body =
    `<line x1="36" y1="${oy}" x2="366" y2="${oy}" stroke="${C.ink}" stroke-width="1.5" marker-end="url(#arr-ink-${p})"/>` +
    `<line x1="${ox}" y1="262" x2="${ox}" y2="28" stroke="${C.ink}" stroke-width="1.5" marker-end="url(#arr-ink-${p})"/>` +
    `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(rPx)}" fill="${C.blueFill}" stroke="${C.blue}" stroke-width="2.5"/>` +
    `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(rx)}" y2="${fmt(ry)}" stroke="${C.red}" stroke-width="2.2" marker-end="url(#arr-red-${p})"/>` +
    `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="4.5" fill="${C.ink}"/>` +
    txt(cx - 8, cy + 16, `C(${h}, ${k})`, { fill: C.ink, size: 12, weight: '700', anchor: 'end' }) +
    txt((cx + rx) / 2 - 4, (cy + ry) / 2 - 10, `r = ${r}`, { fill: C.red, size: 12.5, weight: '700' }) +
    txt(370, oy + 4, 'x', { math: true, italic: true, anchor: 'start' }) +
    txt(ox + 10, 32, 'y', { math: true, italic: true, anchor: 'start' }) +
    badge(200, 282, `Circunferencia: centro (${h}, ${k})  ·  radio r = ${r}`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Circunferencia de centro (${h},${k}) y radio ${r}`, body);
}

export function svgNumberLineUpgrade(uid, oldSvg, caption = 'Representación en la recta real ℝ', opts = {}) {
  // Parse exact mathematical geometry (rects, circles, texts) from existing mat-1500 number line SVG
  // and render it in crisp, publication-grade TikZ style!
  const { hideCenterLabel = false } = opts;
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const rects = [...oldSvg.matchAll(/<rect\s+[^>]*x="([\d.-]+)"[^>]*width="([\d.-]+)"[^>]*fill="rgba/g)]
    .map(m => ({ x: parseFloat(m[1]), w: parseFloat(m[2]) }));
  const circles = [...oldSvg.matchAll(/<circle\s+[^>]*cx="([\d.-]+)"[^>]*fill="([^"]+)"/g)]
    .map(m => ({ cx: parseFloat(m[1]), closed: m[2] !== '#ffffff' && m[2] !== '#fff' && m[2] !== 'white' && m[2] !== 'none' }));
  const texts = [...oldSvg.matchAll(/<text\s+[^>]*x="([\d.-]+)"[^>]*y="([\d.-]+)"[^>]*>([\s\S]*?)<\/text>/g)]
    .map(m => ({ x: parseFloat(m[1]), y: parseFloat(m[2]), label: m[3].replace(/<[^>]+>/g, '').trim() }));

  const centerXs = texts.filter(t => /centro/i.test(t.label)).map(t => t.x);
  const isNearCenter = (cx) => centerXs.some(tx => Math.abs(tx - cx) < 6);

  const yAxis = 152;
  let body =
    // Subtle horizontal guide band
    `<rect x="24" y="64" width="352" height="168" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>` +
    // Shaded interval bars (exact x & w preserved)
    rects.map(r => {
      const x1 = Math.max(32, r.x), x2 = Math.min(368, r.x + r.w);
      return `<rect x="${fmt(x1)}" y="${yAxis - 9}" width="${fmt(Math.max(4, x2 - x1))}" height="18" rx="4" fill="url(#shade-blue-${p})"/>` +
        `<rect x="${fmt(x1)}" y="${yAxis - 9}" width="${fmt(Math.max(4, x2 - x1))}" height="18" rx="4" fill="${C.blueFillStrong}"/>` +
        `<line x1="${fmt(x1)}" y1="${yAxis}" x2="${fmt(x2)}" y2="${yAxis}" stroke="${C.blue}" stroke-width="4" stroke-linecap="round"/>`;
    }).join('') +
    // Main real number line axis with double arrows
    `<line x1="34" y1="${yAxis}" x2="366" y2="${yAxis}" stroke="${C.ink}" stroke-width="2" marker-start="url(#arr-ink-${p})" marker-end="url(#arr-ink-${p})"/>` +
    txt(34, yAxis - 16, '−∞', { math: true, size: 13, fill: C.muted }) +
    txt(366, yAxis - 16, '+∞', { math: true, size: 13, fill: C.muted }) +
    txt(362, 86, 'ℝ', { math: true, size: 14, fill: C.slate, weight: '700' });

  // Endpoint markers (solid closed vs hollow open; never draw a hollow circle at center!)
  for (const c of circles) {
    if (isNearCenter(c.cx)) continue;
    body += `<line x1="${fmt(c.cx)}" y1="${yAxis - 16}" x2="${fmt(c.cx)}" y2="${yAxis + 16}" stroke="${C.blue}" stroke-width="1.3" stroke-dasharray="3,2"/>`;
    body += `<circle cx="${fmt(c.cx)}" cy="${yAxis}" r="6" fill="${c.closed ? C.blue : '#ffffff'}" stroke="${C.blue}" stroke-width="2.4"/>`;
  }
  // Labels positioned cleanly without collisions
  for (const t of texts) {
    const isCenter = /centro/i.test(t.label);
    if (isCenter && hideCenterLabel) continue;
    const ty = isCenter ? yAxis - 24 : yAxis + 28;
    body += txt(t.x, ty, t.label, {
      math: !isCenter,
      size: isCenter ? 11.5 : 13,
      fill: isCenter ? C.emerald : C.ink,
      weight: '700'
    });
    if (isCenter) {
      // Clean vertical tick mark instead of a misleading hollow circle
      body += `<line x1="${fmt(t.x)}" y1="${yAxis - 10}" x2="${fmt(t.x)}" y2="${yAxis + 10}" stroke="${C.emerald}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
  }
  body += badge(200, 274, caption, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, caption, body);
}

export function svgTriangleExteriorAngle(uid, degA, degC) {
  const degB = 180 - degA - degC;
  const rA = (degA * Math.PI) / 180, rB = (degB * Math.PI) / 180;
  // Base AB horizontal, extend past B to the right for exterior angle x at B!
  const base = 185;
  const ax = 68, ay = 224, bx = ax + base, by = ay;
  // Law of sines for AC and BC
  const rC = (degC * Math.PI) / 180;
  const ac = base * Math.sin(rB) / Math.sin(rC);
  const cxRaw = ax + ac * Math.cos(rA);
  const cyRaw = ay - ac * Math.sin(rA);
  // Fit vertically if tall
  const maxH = 152;
  const hRaw = ay - cyRaw;
  const k = hRaw > maxH ? maxH / hRaw : 1;
  const cx = ax + (cxRaw - ax) * k;
  const cy = ay - hRaw * k;
  const extX = Math.min(358, bx + 86);
  const trueAngA = Math.atan2(ay - cy, cx - ax) * 180 / Math.PI;
  const trueAngB = Math.atan2(by - cy, bx - cx) * 180 / Math.PI; // interior angle at B from left
  const body =
    `<polygon points="${fmt(ax)},${ay} ${fmt(bx)},${by} ${fmt(cx)},${fmt(cy)}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    `<line x1="${fmt(bx)}" y1="${by}" x2="${fmt(extX)}" y2="${by}" stroke="${C.ink}" stroke-width="2.2" stroke-dasharray="6,4"/>` +
    angleArc(ax, ay, 28, 0, trueAngA, C.blue, C.blueFillStrong) +
    angleArc(bx, by, 30, 0, 180 - trueAngB, C.red, C.redFill) +
    // Angle arc at C
    (() => {
      const aCA = Math.atan2(cy - ay, ax - cx) * 180 / Math.PI;
      const aCB = Math.atan2(cy - by, bx - cx) * 180 / Math.PI;
      return angleArc(cx, cy, 24, aCA, aCB, C.emerald, C.emeraldFill);
    })() +
    txt(ax - 12, ay + 12, 'A', { math: true, size: 14, weight: '700' }) +
    txt(bx, by + 18, 'B', { math: true, size: 14, weight: '700' }) +
    txt(cx, cy - 12, 'C', { math: true, size: 14, weight: '700' }) +
    txt(ax + 38, ay - 9, `${degA}°`, { fill: C.blue, size: 12, weight: '700', anchor: 'start' }) +
    txt(cx, cy + 36, `${degC}°`, { fill: C.emerald, size: 12, weight: '700' }) +
    txt(bx + 36, by - 14, 'x = ?', { fill: C.red, size: 13.5, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Triángulo ABC  ·  ∠A = ${degA}°  ·  ∠C = ${degC}°  ·  Ángulo exterior x`, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Triángulo ABC con ángulo A=${degA}°, C=${degC}° y ángulo exterior x en B`, body);
}

export function svgThalesTriangle(uid, ad, db, ae) {
  const ratio = Math.min(0.75, Math.max(0.25, ad / (ad + db)));
  const ax = 158, ay = 44, bx = 66, by = 236, cx = 334, cy = 236;
  const dx = ax + (bx - ax) * ratio, dy = ay + (by - ay) * ratio;
  const ex = ax + (cx - ax) * ratio, ey = ay + (cy - ay) * ratio;
  const body =
    `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    `<line x1="${fmt(dx)}" y1="${fmt(dy)}" x2="${fmt(ex)}" y2="${fmt(ey)}" stroke="${C.red}" stroke-width="2.4"/>` +
    chevron((dx + ex) / 2, dy, 1, 0, C.red) +
    chevron((bx + cx) / 2, by, 1, 0, C.red) +
    `<circle cx="${fmt(dx)}" cy="${fmt(dy)}" r="4" fill="${C.red}"/>` +
    `<circle cx="${fmt(ex)}" cy="${fmt(ey)}" r="4" fill="${C.red}"/>` +
    txt(ax, ay - 10, 'A', { math: true, size: 14, weight: '700' }) +
    txt(bx - 12, by + 10, 'B', { math: true, size: 14, weight: '700' }) +
    txt(cx + 12, cy + 10, 'C', { math: true, size: 14, weight: '700' }) +
    txt(dx - 14, dy + 4, 'D', { math: true, size: 13.5, fill: C.red, weight: '700' }) +
    txt(ex + 14, ey + 4, 'E', { math: true, size: 13.5, fill: C.red, weight: '700' }) +
    txt((ax + dx) / 2 - 14, (ay + dy) / 2, `${ad}`, { fill: C.blue, size: 12.5, weight: '700', anchor: 'end' }) +
    txt((dx + bx) / 2 - 14, (dy + by) / 2, `${db}`, { fill: C.blue, size: 12.5, weight: '700', anchor: 'end' }) +
    txt((ax + ex) / 2 + 14, (ay + ey) / 2, `${ae}`, { fill: C.emerald, size: 12.5, weight: '700', anchor: 'start' }) +
    txt((ex + cx) / 2 + 16, (ey + cy) / 2, 'EC = ?', { fill: C.red, size: 13, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Segmento DE ∥ BC  ·  AD = ${ad}, DB = ${db}, AE = ${ae}`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Teorema de Tales en triángulo ABC con DE paralelo a BC`, body);
}

export function svgRegularPolygon(uid, nSides) {
  const n = Math.max(3, Math.min(12, nSides));
  const cx = 200, cy = 144, R = 92;
  const pts = Array.from({ length: n }, (_, i) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + R * Math.cos(ang), cy + R * Math.sin(ang)];
  });
  const polyStr = pts.map(pt => `${fmt(pt[0])},${fmt(pt[1])}`).join(' ');
  // Highlight interior angle at vertex 0 (top vertex)
  const v0 = pts[0], vPrev = pts[n - 1], vNext = pts[1];
  const a1 = Math.atan2(v0[1] - vNext[1], vNext[0] - v0[0]) * 180 / Math.PI;
  const a2 = Math.atan2(v0[1] - vPrev[1], vPrev[0] - v0[0]) * 180 / Math.PI;
  const body =
    `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.grid}" stroke-width="1.2" stroke-dasharray="4,4"/>` +
    `<polygon points="${polyStr}" fill="${C.blueFill}" stroke="${C.ink}" stroke-width="2.3" stroke-linejoin="round"/>` +
    angleArc(v0[0], v0[1], 24, a2, a1, C.red, C.redFill) +
    pts.map(pt => `<circle cx="${fmt(pt[0])}" cy="${fmt(pt[1])}" r="3.5" fill="${C.blue}"/>`).join('') +
    txt(v0[0], v0[1] + 38, 'i = ?', { fill: C.red, size: 13.5, weight: '700' }) +
    txt(cx, cy + 5, `n = ${n} lados`, { fill: C.slate, size: 13, weight: '700' }) +
    badge(200, 282, `Polígono regular de ${n} lados  ·  Ángulo interior i = ?`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Polígono regular de ${n} lados mostrando ángulo interior i`, body);
}

export function svgInscribedCentralAngle(uid, centralDeg) {
  const cx = 200, cy = 148, R = 92;
  const half = (centralDeg / 2) * Math.PI / 180;
  // Place A and B symmetric at bottom, P at top
  const ax = cx - R * Math.sin(half), ay = cy + R * Math.cos(half);
  const bx = cx + R * Math.sin(half), by = cy + R * Math.cos(half);
  const px = cx - R * Math.sin(0.28), py = cy - R * Math.cos(0.28);
  const aOA = Math.atan2(cy - ay, ax - cx) * 180 / Math.PI;
  const aOB = Math.atan2(cy - by, bx - cx) * 180 / Math.PI;
  const aPA = Math.atan2(py - ay, ax - px) * 180 / Math.PI;
  const aPB = Math.atan2(py - by, bx - px) * 180 / Math.PI;
  const body =
    `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fafcff" stroke="${C.ink}" stroke-width="2.2"/>` +
    // Central radii OA, OB
    `<line x1="${cx}" y1="${cy}" x2="${fmt(ax)}" y2="${fmt(ay)}" stroke="${C.blue}" stroke-width="2.2"/>` +
    `<line x1="${cx}" y1="${cy}" x2="${fmt(bx)}" y2="${fmt(by)}" stroke="${C.blue}" stroke-width="2.2"/>` +
    // Inscribed chords PA, PB
    `<line x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(ax)}" y2="${fmt(ay)}" stroke="${C.red}" stroke-width="2.2"/>` +
    `<line x1="${fmt(px)}" y1="${fmt(py)}" x2="${fmt(bx)}" y2="${fmt(by)}" stroke="${C.red}" stroke-width="2.2"/>` +
    angleArc(cx, cy, 24, aOA, aOB, C.blue, C.blueFillStrong) +
    angleArc(px, py, 28, aPA, aPB, C.red, C.redFill) +
    `<circle cx="${cx}" cy="${cy}" r="4" fill="${C.ink}"/>` +
    `<circle cx="${fmt(ax)}" cy="${fmt(ay)}" r="4" fill="${C.ink}"/>` +
    `<circle cx="${fmt(bx)}" cy="${fmt(by)}" r="4" fill="${C.ink}"/>` +
    `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="4.5" fill="${C.red}"/>` +
    txt(cx + 14, cy - 4, 'O', { math: true, size: 13.5, weight: '700' }) +
    txt(ax - 12, ay + 12, 'A', { math: true, size: 13.5, weight: '700' }) +
    txt(bx + 12, by + 12, 'B', { math: true, size: 13.5, weight: '700' }) +
    txt(px - 8, py - 12, 'P', { math: true, size: 13.5, fill: C.red, weight: '700' }) +
    txt(cx, cy + 40, `${centralDeg}°`, { fill: C.blue, size: 12.5, weight: '700' }) +
    txt(px + 10, py + 42, 'x = ?', { fill: C.red, size: 12.5, weight: '700' }) +
    badge(200, 282, `Ángulo central ∠AOB = ${centralDeg}°  ·  Ángulo inscrito x = ?`, '#fef2f2', '#fecaca', C.red, 'middle');
  return wrapSvg(uid, `Circunferencia con ángulo central de ${centralDeg} grados y ángulo inscrito x`, body);
}

export function svgInscribedCircleSquare(uid, side) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const s = 162, x0 = 200 - s / 2, y0 = 38;
  const cx = 200, cy = y0 + s / 2, r = s / 2;
  const body =
    // Shaded square minus circle (square filled, circle punched white on top)
    `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="url(#shade-blue-${p})" stroke="none"/>` +
    `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="${C.blueFillStrong}" stroke="${C.ink}" stroke-width="2.3"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="${C.blue}" stroke-width="2.3"/>` +
    // Radius dashed line
    `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${C.red}" stroke-width="2" stroke-dasharray="5,4"/>` +
    `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${C.ink}"/>` +
    txt(cx + r / 2, cy - 10, 'r', { math: true, italic: true, fill: C.red, size: 13, weight: '700' }) +
    // Side dimension
    `<line x1="${x0}" y1="${y0 + s + 16}" x2="${x0 + s}" y2="${y0 + s + 16}" stroke="${C.ink}" stroke-width="1.6" marker-start="url(#arr-ink-${p})" marker-end="url(#arr-ink-${p})"/>` +
    txt(cx, y0 + s + 32, `L = ${side} cm`, { fill: C.ink, size: 13, weight: '700' }) +
    badge(200, 282, `Círculo inscrito en cuadrado de lado L = ${side} cm`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Círculo inscrito en cuadrado de lado ${side} cm con región sombreada`, body);
}

export function svgCylinder3D(uid, r, h) {
  const p = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const rNum = Math.max(0.5, Number(r) || 5);
  const hNum = Math.max(0.5, Number(h) || 10);
  // True geometric proportion between diameter (2*r) and height (h), safely bounded inside canvas
  const scale = Math.min(164 / (2 * rNum), 148 / hNum);
  const rx = Math.max(28, Math.min(82, rNum * scale));
  const hPx = Math.max(58, Math.min(152, hNum * scale));
  const ry = Math.max(10, Math.min(22, rx * 0.28));
  const cx = 180;
  const midY = 144;
  const topY = midY - hPx / 2;
  const botY = midY + hPx / 2;
  const body =
    // Cylinder body fill
    `<path d="M ${fmt(cx - rx)} ${fmt(topY)} L ${fmt(cx - rx)} ${fmt(botY)} A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(cx + rx)} ${fmt(botY)} L ${fmt(cx + rx)} ${fmt(topY)} Z" fill="${C.blueFill}" stroke="none"/>` +
    // Back half of bottom ellipse (dashed hidden edge)
    `<path d="M ${fmt(cx - rx)} ${fmt(botY)} A ${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(cx + rx)} ${fmt(botY)}" fill="none" stroke="${C.slate}" stroke-width="1.5" stroke-dasharray="5,4"/>` +
    // Front half of bottom ellipse (solid)
    `<path d="M ${fmt(cx - rx)} ${fmt(botY)} A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(cx + rx)} ${fmt(botY)}" fill="none" stroke="${C.ink}" stroke-width="2.2"/>` +
    // Vertical side edges
    `<line x1="${fmt(cx - rx)}" y1="${fmt(topY)}" x2="${fmt(cx - rx)}" y2="${fmt(botY)}" stroke="${C.ink}" stroke-width="2.2"/>` +
    `<line x1="${fmt(cx + rx)}" y1="${fmt(topY)}" x2="${fmt(cx + rx)}" y2="${fmt(botY)}" stroke="${C.ink}" stroke-width="2.2"/>` +
    // Top ellipse
    `<ellipse cx="${cx}" cy="${fmt(topY)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${C.blueFillStrong}" stroke="${C.ink}" stroke-width="2.2"/>` +
    // Center vertical axis
    `<line x1="${cx}" y1="${fmt(topY)}" x2="${cx}" y2="${fmt(botY)}" stroke="${C.muted}" stroke-width="1.3" stroke-dasharray="4,4"/>` +
    // Radius vector on top face
    `<line x1="${cx}" y1="${fmt(topY)}" x2="${fmt(cx + rx)}" y2="${fmt(topY)}" stroke="${C.red}" stroke-width="2.4" marker-end="url(#arr-red-${p})"/>` +
    `<circle cx="${cx}" cy="${fmt(topY)}" r="3.5" fill="${C.ink}"/>` +
    txt(cx + rx / 2, topY - 10, `r = ${r} cm`, { fill: C.red, size: 12.5, weight: '700' }) +
    // Height dimension on right
    `<line x1="${fmt(cx + rx + 24)}" y1="${fmt(topY)}" x2="${fmt(cx + rx + 24)}" y2="${fmt(botY)}" stroke="${C.emerald}" stroke-width="2" marker-start="url(#arr-em-${p})" marker-end="url(#arr-em-${p})"/>` +
    `<line x1="${fmt(cx + rx + 6)}" y1="${fmt(topY)}" x2="${fmt(cx + rx + 30)}" y2="${fmt(topY)}" stroke="${C.emerald}" stroke-width="1.1" stroke-dasharray="3,2"/>` +
    `<line x1="${fmt(cx + rx + 6)}" y1="${fmt(botY)}" x2="${fmt(cx + rx + 30)}" y2="${fmt(botY)}" stroke="${C.emerald}" stroke-width="1.1" stroke-dasharray="3,2"/>` +
    txt(cx + rx + 34, (topY + botY) / 2 + 4, `h = ${h} cm`, { fill: C.emerald, size: 13, weight: '700', anchor: 'start' }) +
    badge(200, 282, `Cilindro circular recto  ·  r = ${r} cm  ·  h = ${h} cm`, '#eff6ff', '#bfdbfe', C.blue, 'middle');
  return wrapSvg(uid, `Cilindro circular recto de radio ${r} cm y altura ${h} cm`, body);
}
