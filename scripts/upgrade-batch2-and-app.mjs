import fs from 'fs';
import vm from 'vm';
import * as lib from './svg-scientific-lib.mjs';

function cleanUid(id) {
  return String(id || 'g').replace(/[^a-zA-Z0-9]/g, '');
}

function upgradeMatDEQuestion(q) {
  const uid = cleanUid(q.id);
  const p = (q.prompt || '').replace(/\$/g, '');
  const beforeSvg = (q.imgs && q.imgs[0]) || '';

  // 1. Bogus "Fuente: Lehmann" placeholders on pure algebra/arithmetic/trig-identity questions
  const nonGeomTopics = new Set([
    'Enteros', 'Racionales', 'Reales', 'Expresiones algebraicas',
    'Ecuaciones 1er grado', 'Sistemas lineales', 'Ecuaciones 2do grado',
    'Inecuaciones', 'Valor absoluto', 'Identidades trigonométricas'
  ]);
  if (beforeSvg.includes('Lehmann') && nonGeomTopics.has(q.t)) {
    return {
      afterSvg: null, // remove bogus placeholder
      fix: `Eliminado placeholder erróneo "Fuente: Lehmann - Geometria Analitica" en pregunta de ${q.t} que no requiere figura.`
    };
  }

  // 2. Geometría plana
  if (q.t === 'Geometría plana') {
    let m;
    if ((m = p.match(/Paralelas.*agudo\s+(\d+)/i)) || (m = p.match(/Dos paralelas.*agudo\s+(\d+)/i))) {
      const deg = Number(m[1]);
      return {
        afterSvg: lib.svgParallelTransversal(uid, deg, 'epn'),
        fix: `Reemplazado SVG inconsistente por rectas paralelas l_1 ∥ l_2 con transversal exacta a ${deg}°.`
      };
    }
    if ((m = p.match(/Isosceles.*(?:\\angle\s*B|∠B)\s*=\s*(\d+)/i))) {
      const deg = Number(m[1]);
      return {
        afterSvg: lib.svgIsoscelesTriangle(uid, deg, true),
        fix: `Triángulo isósceles exacto (AB = AC, ∠B = ${deg}°) con altura desde A y marcas de congruencia.`
      };
    }
    if ((m = p.match(/Rect\s+catetos\s+(\d+)\s+y\s+(\d+)/i))) {
      const a = Number(m[1]), b = Number(m[2]);
      return {
        afterSvg: lib.svgRightTriangle(uid, { ac: a, bc: b, ab: Math.hypot(a, b), labelAC: `AC = ${a}`, labelBC: `BC = ${b}`, labelAB: `AB`, showAltitude: true }),
        fix: `Triángulo rectángulo exacto de catetos ${a} y ${b} con altura h relativa a la hipotenusa.`
      };
    }
  }

  // 3. Razones trigonométricas
  if (q.t === 'Razones trigonométricas') {
    let m;
    if ((m = p.match(/Triangulo rect hip\s+(\d+)\s+cateto\s+(\d+)/i))) {
      const hyp = Number(m[1]), leg = Number(m[2]);
      const other = Math.round(Math.sqrt(Math.max(1, hyp * hyp - leg * leg)));
      return {
        afterSvg: lib.svgRightTriangle(uid, {
          ac: leg, bc: other, ab: hyp,
          labelAC: `AC = ${leg}`, labelBC: `BC = ?`, labelAB: `AB = ${hyp}`,
          angleLabel: 'A'
        }),
        fix: `Triángulo rectángulo con hipotenusa ${hyp} y cateto ${leg} (recto en C, escala real).`
      };
    }
    if ((m = p.match(/\\sin\\theta\s*=\s*(\d+)\/(\d+).*cuadrante\s+II/i))) {
      const opp = Number(m[1]), hyp = Number(m[2]);
      const adj = Math.sqrt(Math.max(1, hyp * hyp - opp * opp));
      return {
        afterSvg: lib.svgQuadrantTrig(uid, 2, -adj, opp, hyp, `Cuadrante II  ·  sen(θ) = ${opp}/${hyp}`, 'x'),
        fix: `Plano cartesiano en Cuadrante II con y = ${opp}, r = ${hyp} y cateto desconocido x = ? (sin spoiler).`
      };
    }
    if ((m = p.match(/\\cos\\theta\s*=\s*(\d+)\/(\d+).*\bIV\b/i))) {
      const adj = Number(m[1]), hyp = Number(m[2]);
      const opp = Math.sqrt(Math.max(1, hyp * hyp - adj * adj));
      return {
        afterSvg: lib.svgQuadrantTrig(uid, 4, adj, -opp, hyp, `Cuadrante IV  ·  cos(θ) = ${adj}/${hyp}`, 'y'),
        fix: `Plano cartesiano en Cuadrante IV con x = ${adj}, r = ${hyp} y cateto desconocido y = ? (sin spoiler).`
      };
    }
    if ((m = p.match(/Rect\s+catetos\s+(\d+)\s+y\s+(\d+)\s+hyp\s+(\d+)/i))) {
      const c1 = Number(m[1]), c2 = Number(m[2]), hyp = Number(m[3]);
      return {
        afterSvg: lib.svgRightTriangle(uid, {
          ac: c1, bc: c2, ab: hyp,
          labelAC: `AC = ${c1}`, labelBC: `BC = ${c2}`, labelAB: `AB = ${hyp}`,
          angleLabel: 'A',
          note: `Triángulo rectángulo (esquema no a escala · recto en C)`
        }),
        fix: `Corregidos lados del triángulo rectángulo a los valores del enunciado (${c1}, ${c2}, hyp ${hyp}).`
      };
    }
  }

  // 4. Ley senos y cosenos
  if (q.t === 'Ley senos y cosenos') {
    let m;
    if ((m = p.match(/AB\s*=\s*(\d+),\s*AC\s*=\s*(\d+).*?(\d+)\s*\^?\{?\\?circ\}?/i))) {
      const ab = Number(m[1]), ac = Number(m[2]), ang = Number(m[3]);
      return {
        afterSvg: lib.svgLawOfCosines(uid, ab, ac, ang),
        fix: `Ley de Cosenos con geometría trigonométrica exacta: AB = ${ab}, AC = ${ac}, ∠A = ${ang}°.`
      };
    }
    if ((m = p.match(/a\s*=\s*(\d+),\s*b\s*=\s*(\d+).*?(?:\\angle\s*C|∠C)\s*=\s*(\d+)/i))) {
      const a = Number(m[1]), b = Number(m[2]), ang = Number(m[3]);
      return {
        afterSvg: lib.svgLawOfCosines(uid, a, b, ang, { vA: 'C', vB: 'B', vC: 'A', label1: `a = ${a}`, label2: `b = ${b}`, labelOpp: 'c = ?' }),
        fix: `Ley de Cosenos exacta con lados a = ${a}, b = ${b} y ∠C = ${ang}°.`
      };
    }
    if ((m = p.match(/Ley senos:\s*a\s*=\s*(\d+)\s+A\s*=\s*(\d+).*?B\s*=\s*(\d+)/i))) {
      const a = Number(m[1]), A = Number(m[2]), B = Number(m[3]);
      return {
        afterSvg: lib.svgLawOfSines(uid, a, A, B),
        fix: `Corregido de diagrama de Ley de Cosenos a Ley de Senos exacta: a = ${a}, ∠A = ${A}°, ∠B = ${B}°.`
      };
    }
  }

  // 5. Rectas y circunferencias
  if (q.t === 'Rectas y circunferencias') {
    let m;
    if ((m = p.match(/y\s*=\s*(-?\d*)x\s*([+-]\s*\d+)?.*por\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/i)) ||
        (m = p.match(/por\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\).*perp.*y\s*=\s*(-?\d*)x\s*([+-]\s*\d+)?/i))) {
      let slope, intercept, px, py;
      if (p.match(/^Recta\s+r:/i)) {
        slope = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
        intercept = m[2] ? Number(m[2].replace(/\s+/g, '')) : 0;
        px = Number(m[3]); py = Number(m[4]);
      } else {
        px = Number(m[1]); py = Number(m[2]);
        slope = m[3] === '' ? 1 : m[3] === '-' ? -1 : Number(m[3]);
        intercept = m[4] ? Number(m[4].replace(/\s+/g, '')) : 0;
      }
      return {
        afterSvg: lib.svgPerpLine(uid, slope, intercept, px, py),
        fix: `Recta perpendicular exacta a y = ${slope}x${intercept >= 0 ? '+' + intercept : intercept} pasando por (${px}, ${py}).`
      };
    }
    if ((m = p.match(/Distancia\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)\s*a\s*(-?\d*)x\s*([+-]\s*\d*)y\s*([+-]\s*\d+)\s*=\s*0/i))) {
      const px = Number(m[1]), py = Number(m[2]);
      const A = m[3] === '' ? 1 : m[3] === '-' ? -1 : Number(m[3]);
      const bStr = m[4].replace(/\s+/g, '');
      const B = bStr === '+' ? 1 : bStr === '-' ? -1 : Number(bStr);
      const C = Number(m[5].replace(/\s+/g, ''));
      return {
        afterSvg: lib.svgPointLineDistance(uid, A, B, C, px, py),
        fix: `Distancia perpendicular exacta desde P(${px}, ${py}) a la recta ${A}x ${B >= 0 ? '+' : '−'} ${Math.abs(B)}y ${C >= 0 ? '+' : '−'} ${Math.abs(C)} = 0.`
      };
    }
    if ((m = p.match(/Circ\s+centro\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)\s*radio\s*(\d+)/i))) {
      const h = Number(m[1]), k = Number(m[2]), r = Number(m[3]);
      return {
        afterSvg: lib.svgCircleAnalytic(uid, h, k, r),
        fix: `Circunferencia exacta en el plano cartesiano con centro C(${h}, ${k}) y radio r = ${r}.`
      };
    }
  }

  return null;
}

// === 1. Upgrade guia-bank-mat-dificil-experto.js (all 214 SVG questions across DIFICIL + EXPERTO) ===
const dePath = 'guia-bank-mat-dificil-experto.js';
const deCtx = { window: {} };
vm.runInNewContext(fs.readFileSync(dePath, 'utf8'), deCtx);
const deDif = deCtx.window.GUIA_BANK_MAT_DIFICIL;
const deExp = deCtx.window.GUIA_BANK_MAT_EXPERTO;

const reviewBatch2 = [];
let deUpgraded = 0, deRemovedLehmann = 0, deMissed = 0;

for (const q of [...deDif, ...deExp]) {
  if (!Array.isArray(q.imgs) || !q.imgs.some(im => typeof im === 'string' && im.includes('<svg'))) continue;
  const beforeSvg = q.imgs[0];
  const res = upgradeMatDEQuestion(q);
  if (!res) {
    deMissed++;
    console.error('MISSED DE:', q.id, q.t, q.prompt);
    continue;
  }
  if (res.afterSvg === null) {
    q.imgs = [];
    deRemovedLehmann++;
    reviewBatch2.push({
      n: reviewBatch2.length + 1,
      id: q.id, bank: dePath, s: q.s, t: q.t, prompt: q.prompt,
      fix: res.fix, beforeSvg,
      afterSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120"><rect x="1" y="1" width="398" height="118" rx="12" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.2"/><text x="200" y="54" text-anchor="middle" font-size="13.5" font-weight="700" font-family="Segoe UI, sans-serif" fill="#047857">✓ Placeholder erróneo eliminado</text><text x="200" y="78" text-anchor="middle" font-size="11.5" font-family="Segoe UI, sans-serif" fill="#065f46">Pregunta puramente algebraica (sin figura en el simulador)</text></svg>`
    });
  } else {
    q.imgs[0] = res.afterSvg;
    deUpgraded++;
    reviewBatch2.push({
      n: reviewBatch2.length + 1,
      id: q.id, bank: dePath, s: q.s, t: q.t, prompt: q.prompt,
      fix: res.fix, beforeSvg, afterSvg: res.afterSvg
    });
  }
}

const deOut = `/**\n * guia-bank-mat-dificil-experto.js - Solo MAT dificil+experto (${deDif.length + deExp.length})\n */\nwindow.GUIA_BANK_MAT_DIFICIL = ${JSON.stringify(deDif, null, 2)};\nwindow.GUIA_BANK_MAT_EXPERTO = ${JSON.stringify(deExp, null, 2)};\n`;
fs.writeFileSync(dePath, deOut, 'utf8');

// === 2. Fix LaTeX {,} leaks & vertex-label mismatches in remaining 258 SVGs of guia-bank-mat-1500.js ===
const m1500Path = 'guia-bank-mat-1500.js';
const m1500Raw = fs.readFileSync(m1500Path, 'utf8');
const idxPos = m1500Raw.indexOf('\nwindow.GUIA_BANK_MAT_1500_INDEX');
const m1500Tail = idxPos >= 0 ? m1500Raw.slice(idxPos) : '';
const m1500Ctx = { window: {} };
vm.runInNewContext(m1500Raw, m1500Ctx);
const m1500Obj = m1500Ctx.window.GUIA_BANK_MAT_1500;

let m1500Fixed = 0;
let svgSeen = 0;
for (const q of m1500Obj.mat) {
  if (!Array.isArray(q.imgs) || !q.imgs.some(im => typeof im === 'string' && im.includes('<svg'))) continue;
  if (q.imgs[0].includes('shade-blue-')) continue; // Batch 1 already upgraded
  svgSeen++;
  const beforeSvg = q.imgs[0];
  let svg = beforeSvg;
  const fixes = [];

  if (svg.includes('{,}')) {
    svg = svg.replace(/\{,\}/g, ',');
    fixes.push('Corregido escape LaTeX crudo "{,}" en etiquetas numéricas del SVG');
  }

  if (['mat-int-0442', 'mat-int-0449', 'mat-int-0456', 'mat-int-0463'].includes(q.id)) {
    // Vertex A (angle 120°/60°) -> O, B -> P, C -> Q to match prompt's O, P, Q and PQ = ?
    svg = svg
      .replace(/>A<\/text>/g, '>O</text>')
      .replace(/>B<\/text>/g, '>P</text>')
      .replace(/>C<\/text>/g, '>Q</text>');
    fixes.push('Corregidos vértices del triángulo de A, B, C a O, P, Q para coincidir exactamente con el enunciado (laguna PQ desde O)');
  }

  if (svg !== beforeSvg) {
    q.imgs[0] = svg;
    m1500Fixed++;
    reviewBatch2.push({
      n: reviewBatch2.length + 1,
      id: q.id, bank: m1500Path, s: q.s, t: q.t, prompt: q.prompt,
      fix: fixes.join(' · '), beforeSvg, afterSvg: svg
    });
  }
}

const m1500Out = `window.GUIA_BANK_MAT_1500 = ${JSON.stringify(m1500Obj)};${m1500Tail}`;
fs.writeFileSync(m1500Path, m1500Out, 'utf8');
fs.writeFileSync('svg-review-batch2.json', JSON.stringify(reviewBatch2), 'utf8');

console.log(JSON.stringify({ deUpgraded, deRemovedLehmann, deMissed, m1500Fixed, reviewBatch2Count: reviewBatch2.length }, null, 2));
if (deMissed > 0) process.exit(1);
