import fs from 'fs';
import vm from 'vm';
import * as lib from './svg-scientific-lib.mjs';

function cleanUid(id) {
  return String(id || 'g').replace(/[^a-zA-Z0-9]/g, '');
}

// === 1. Polish remaining 258 SVGs in guia-bank-mat-1500.js ===
const m1500Path = 'guia-bank-mat-1500.js';
const m1500Raw = fs.readFileSync(m1500Path, 'utf8');
const idxPos = m1500Raw.indexOf('\nwindow.GUIA_BANK_MAT_1500_INDEX');
const m1500Tail = idxPos >= 0 ? m1500Raw.slice(idxPos) : '';
const m1500Ctx = { window: {} };
vm.runInNewContext(m1500Raw, m1500Ctx);
const m1500Obj = m1500Ctx.window.GUIA_BANK_MAT_1500;

let numLinesUpgraded = 0;
let geomPolished = 0;
let collisionsFixed = 0;
let svgIdx = 0;

for (const q of m1500Obj.mat) {
  if (!Array.isArray(q.imgs) || !q.imgs.some(im => typeof im === 'string' && im.includes('<svg'))) continue;
  if (q.imgs[0].includes('shade-blue-')) continue; // Batch 1 already upgraded
  svgIdx++;

  let svg = q.imgs[0];
  const uid = cleanUid(q.id);

  // 1a. Number lines (Valor absoluto + Inecuaciones -> 27 SVGs)
  // Remove answer-spoiling solution graphs on "Resuelva..."/"Determine..."/"¿Cuántas..." prompts;
  // keep & upgrade only "Escriba..." prompts where the graph IS the question input (with center spoiler hidden).
  if (q.t === 'Inecuaciones' || q.t === 'Valor absoluto') {
    if (q.t === 'Inecuaciones' || !/Escriba/i.test(q.prompt || '')) {
      q.imgs = [];
      numLinesUpgraded++;
      continue;
    }
    q.imgs[0] = lib.svgNumberLineUpgrade(uid, svg, 'Intervalo en la recta real ℝ', { hideCenterLabel: true });
    numLinesUpgraded++;
    continue;
  }

  // 1b. Add white text halo to all <text> elements lacking paint-order (prevents grid/line overlap)
  svg = svg.replace(/<text\b([^>]*)>/g, (m, attrs) => {
    if (attrs.includes('paint-order')) return m;
    const isTinyTick = /font-size="9"/.test(attrs);
    const sw = isTinyTick ? '2.2' : '3.4';
    return `<text${attrs} paint-order="stroke" stroke="#ffffff" stroke-width="${sw}" stroke-linejoin="round">`;
  });

  // 1c. Fix missing Spanish accents in labels
  svg = svg.replace(/>Area =/g, '>Área =');

  // 1d. Fix specific DOM text-on-text collisions detected by Playwright
  if (['mat-exp-0324', 'mat-exp-0337', 'mat-exp-0344', 'mat-exp-0359'].includes(q.id)) {
    // Shift apothem 'a' label left by -22px and down by +18px so it never collides with 'R = ...'
    svg = svg.replace(/(<text[^>]*\bx=")([0-9.]+)("[^>]*\by=")([0-9.]+)("[^>]*>)a(<\/text>)/, (_, p1, x, p2, y, p3, p4) => {
      collisionsFixed++;
      return `${p1}${(Number(x) - 22).toFixed(1)}${p2}${(Number(y) + 18).toFixed(1)}${p3}a${p4}`;
    });
  }
  if (q.id === 'mat-int-0469') {
    svg = svg.replace(/(<text[^>]*\bx=")([0-9.]+)("[^>]*\by=")([0-9.]+)("[^>]*>A\([^<]*<\/text>)/, (_, p1, x, p2, y, p3) => {
      collisionsFixed++;
      return `${p1}${(Number(x) + 12).toFixed(1)}${p2}${(Number(y) + 18).toFixed(1)}${p3}`;
    });
  }
  if (['mat-int-0499', 'mat-dif-0479', 'mat-dif-0491'].includes(q.id)) {
    // Shift point A(...) label down-right (+14px, +22px) to clear both axis ticks and 'x'
    svg = svg.replace(/(<text[^>]*\bx=")([0-9.]+)("[^>]*\by=")([0-9.]+)("[^>]*>A\([^<]*<\/text>)/, (_, p1, x, p2, y, p3) => {
      collisionsFixed++;
      return `${p1}${(Number(x) + 14).toFixed(1)}${p2}${(Number(y) + 22).toFixed(1)}${p3}`;
    });
  }
  if (q.id === 'mat-dif-0484') {
    // Shift B(?, ?) right by +14px and down by +22px to clear -10/-9 ticks
    svg = svg.replace(/(<text[^>]*\bx=")([0-9.]+)("[^>]*\by=")([0-9.]+)("[^>]*>B\(\?, \?\)<\/text>)/, (_, p1, x, p2, y, p3) => {
      collisionsFixed++;
      return `${p1}${(Number(x) + 14).toFixed(1)}${p2}${(Number(y) + 22).toFixed(1)}${p3}`;
    });
  }
  if (q.id === 'mat-exp-0487') {
    // Shift C(-1, -4) right by +16px to clear -3 tick
    svg = svg.replace(/(<text[^>]*\bx=")([0-9.]+)("[^>]*>C\([^<]*<\/text>)/, (_, p1, x, p2) => {
      collisionsFixed++;
      return `${p1}${(Number(x) + 16).toFixed(1)}${p2}`;
    });
  }
  if (q.id === 'mat-int-0479') {
    // Shift leg label '4' slightly up-right so it doesn't touch '3'
    svg = svg.replace(/(<text[^>]*\bx=")([0-9.]+)("[^>]*\by=")([0-9.]+)("[^>]*>)4(<\/text>)/g, (full, p1, x, p2, y, p3, p4) => {
      // Only shift the leg label (font-size="11" fill="#94a3b8"), not axis tick (font-size="9")
      if (full.includes('font-size="11"')) {
        collisionsFixed++;
        return `${p1}${(Number(x) + 14).toFixed(1)}${p2}${(Number(y) - 10).toFixed(1)}${p3}4${p4}`;
      }
      return full;
    });
  }

  q.imgs[0] = svg;
  geomPolished++;
}

fs.writeFileSync(m1500Path, `window.GUIA_BANK_MAT_1500 = ${JSON.stringify(m1500Obj)};${m1500Tail}`, 'utf8');

// === 2. Fix 7 LaTeX leaks & 5 top-edge 'N' overflows in guia-theory-mat.js (206 SVGs) ===
const thPath = 'guia-theory-mat.js';
let thTxt = fs.readFileSync(thPath, 'utf8');
let thLatexFixed = 0, thOverflowFixed = 0;

thTxt = thTxt.replace(/<svg[\s\S]*?<\/svg>/g, (svg) => {
  let out = svg;
  // Fix raw \dfrac{a}{b} and \frac{a}{b} inside SVG text
  if (/\\d?frac\{/.test(out)) {
    out = out.replace(/-\\d?frac\{([^}]+)\}\{([^}]+)\}/g, '−$1/$2');
    out = out.replace(/\\d?frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2');
    thLatexFixed++;
  }
  // Fix raw {,} inside SVG text
  if (out.includes('{,}')) {
    out = out.replace(/\{,\}/g, ',');
    thLatexFixed++;
  }
  // Fix top-edge overflow on compass 'N' label (handles both y="..." and escaped y=\"...\")
  out = out.replace(/(<text[^>]*\by=\\?")(-?[0-9.]+)(\\?"[^>]*>)N(<\/text>)/g, (full, p1, y, p2, p3) => {
    if (Number(y) < 16) {
      thOverflowFixed++;
      return `${p1}18.0${p2}N${p3}`;
    }
    return full;
  });
  return out;
});

fs.writeFileSync(thPath, thTxt, 'utf8');

console.log(JSON.stringify({ numLinesUpgraded, geomPolished, collisionsFixed, thLatexFixed, thOverflowFixed }, null, 2));
