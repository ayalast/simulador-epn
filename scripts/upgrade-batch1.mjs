import fs from 'node:fs';
import vm from 'node:vm';
import * as lib from './svg-scientific-lib.mjs';

const DRY_RUN = process.argv.includes('--dry-run');

function loadBankObj(filePath, globalName) {
  const code = fs.readFileSync(filePath, 'utf8');
  const ctx = { window: {}, globalThis: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx, { filename: filePath });
  return { code, raw: ctx.window[globalName], allKeys: Object.keys(ctx.window) };
}

function num(m, fallback = 0) {
  return m ? parseFloat(m[1]) : fallback;
}

function generateForQuestion(q, oldSvg) {
  const pr = q.prompt || '';
  const t = q.t || '';
  const id = q.id;

  // === PHYSICS ===
  if (q.s === 'fis') {
    if (t.includes('Vectores')) {
      const vx = num(pr.match(/v_x\s*=\s*(-?[\d.]+)/i), 5);
      const vy = num(pr.match(/v_y\s*=\s*(-?[\d.]+)/i), 4);
      return {
        svg: lib.svgVector2D(id, vx, vy),
        fix: `Vector exacto a escala (${vx}, ${vy}) con proyecciones ortogonales, cuadrícula y ángulo θ.`
      };
    }
    if (t.includes('Equilibrio')) {
      const W = num(pr.match(/W\s*=\s*([\d.]+)/i), 100);
      const deg = num(pr.match(/([\d.]+)\s*\^\\circ/i), 30);
      return {
        svg: lib.svgEquilibriumTrafficLight(id, W, deg),
        fix: `Reemplaza DCL genérico (F₁/F₂) por semáforo colgante exacto W=${W} N, cables simétricos a ${deg}° y ΣF⃗=0.`
      };
    }
    if (t.includes('Cinemática')) {
      const v0 = num(pr.match(/v_0\s*=\s*([\d.]+)/i), 5);
      const a = num(pr.match(/a\s*=\s*([\d.]+)/i), 3);
      const time = num(pr.match(/t\s*=\s*([\d.]+)/i), 4);
      return {
        svg: lib.svgKinematicsVT(id, v0, a, time),
        fix: `Corrige error grave (tenía vector 2D vx/vy): ahora gráfica exacta v(t) MRUV con v₀=${v0}, a=${a}, t=${time} s.`
      };
    }
    if (t.includes('Caída libre')) {
      const h = num(pr.match(/h\s*=\s*([\d.]+)/i), 40);
      const g = num(pr.match(/g\s*=\s*([\d.]+)/i), 10);
      return {
        svg: lib.svgFreeFall(id, h, g),
        fix: `Corrige error físico (tenía parábola de proyectil): ahora caída vertical exacta desde h=${h} m con v₀=0 y g=${g} m/s².`
      };
    }
    if (t.includes('Proyectiles')) {
      const v0 = num(pr.match(/v_0\s*=\s*([\d.]+)/i), 20);
      const deg = num(pr.match(/([\d.]+)\s*\^\\circ/i), 37);
      const g = num(pr.match(/g\s*=\s*([\d.]+)/i), 10);
      const askLabel = /altura\s+m[aá]xima/i.test(pr)
        ? 'Altura máxima hₘₐₓ = ?'
        : /tiempo\s+de\s+vuelo/i.test(pr)
          ? 'Tiempo de vuelo T = ?'
          : 'Alcance horizontal R = ?';
      return {
        svg: lib.svgProjectile(id, v0, deg, g, askLabel),
        fix: `Parábola balística con tangencia exacta a ${deg}°, vector v₀=${v0} m/s y cota acorde a la incógnita.`
      };
    }
    if (t.includes('2da ley')) {
      const m = num(pr.match(/m\s*=\s*([\d.]+)/i), 3);
      const a = num(pr.match(/a\s*=\s*([\d.]+)/i), 4);
      return {
        svg: lib.svgNewton2Block(id, m, a),
        fix: `Reemplaza DCL genérico por bloque m=${m} kg acelerando a=${a} m/s² con N⃗, mg⃗ y F⃗ₙₑₜₐ.`
      };
    }
    if (t.includes('Roce')) {
      const m = num(pr.match(/m\s*=\s*([\d.]+)/i), 4);
      const deg = num(pr.match(/\\theta\s*=\s*([\d.]+)/i), 30);
      const mu = num(pr.match(/\\mu\s*=\s*([\d.]+)/i), 0.3);
      return {
        svg: lib.svgInclinedPlane(id, m, deg, mu),
        fix: `Corrige geometría rota (el bloque estaba horizontal): ahora plano inclinado real a ${deg}°, bloque rotado ${m} kg, N⃗⊥plano, mg⃗ vertical y fₖ=μN (μ=${mu}).`
      };
    }
    if (t.includes('3ra ley')) {
      return {
        svg: lib.svgNewton3ActionReaction(id),
        fix: `Reemplaza DCL genérico por par acción–reacción (F⃗_{A→B} = −F⃗_{B→A}) sobre dos cuerpos distintos.`
      };
    }
    if (t.includes('Movimiento circular')) {
      const r = num(pr.match(/r\s*=\s*([\d.]+)/i), 5);
      const v = num(pr.match(/v\s*=\s*([\d.]+)/i), 7);
      return {
        svg: lib.svgMCU(id, r, v),
        fix: `MCU exacto con radio r=${r} m, velocidad tangencial perpendicular v=${v} m/s y aceleración centrípeta a⃗_c hacia O.`
      };
    }
    if (t.includes('Trabajo y potencia')) {
      const F = num(pr.match(/F\s*=\s*([\d.]+)/i), 30);
      const d = num(pr.match(/d\s*=\s*([\d.]+)/i), 4);
      return {
        svg: lib.svgWorkForceGraph(id, F, d),
        fix: `Gráfica F(x) exacta con los datos del enunciado (F=${F} N, d=${d} m) y área sombreada W=F·d.`
      };
    }
    if (t.includes('Conservación energía')) {
      const h = num(pr.match(/h\s*=\s*([\d.]+)/i), 10);
      const g = num(pr.match(/g\s*=\s*([\d.]+)/i), 10);
      return {
        svg: lib.svgEnergyRamp(id, h, g),
        fix: `Corrige diagrama incorrecto (tenía gráfica F-x): ahora rampa lisa de altura h=${h} m (Eₚ=mgh → Eₖ=½mv²).`
      };
    }
  }

  // === MATH: mat-1500 (first 112 SVGs) ===
  if (id.startsWith('mat-int-')) {
    if (t === 'Inecuaciones') {
      return {
        svg: null,
        fix: `Eliminado SVG spoiler que revelaba directamente el conjunto solución de la inecuación en el enunciado.`
      };
    }
    if (t === 'Valor absoluto') {
      if (!/Escriba/i.test(pr)) {
        return {
          svg: null,
          fix: `Eliminado SVG spoiler que revelaba el intervalo solución de la ecuación/inecuación con valor absoluto.`
        };
      }
      return {
        svg: lib.svgNumberLineUpgrade(id, oldSvg, 'Intervalo en la recta real ℝ', { hideCenterLabel: true }),
        fix: `Recta real estilo TikZ con extremos exactos, sin marcas decorativas engañosas y sin etiqueta spoiler de centro.`
      };
    }
    if (/paralelas/i.test(pr)) {
      const deg = num(pr.match(/\\alpha\s*=\s*([\d.]+)/i), 40);
      return {
        svg: lib.svgParallelTransversal(id, deg, 'mat1500'),
        fix: `Paralelas r ∥ s con ángulos a escala real α=${deg}° y marcas de paralelismo.`
      };
    }
    if (/EXTERIOR/i.test(pr)) {
      const degA = num(pr.match(/\\widehat\{A\}\s*=\s*([\d.]+)/i), 53);
      const degC = num(pr.match(/\\widehat\{C\}\s*=\s*([\d.]+)/i), 72);
      return {
        svg: lib.svgTriangleExteriorAngle(id, degA, degC),
        fix: `Triángulo ABC construido con ángulos exactos A=${degA}°, C=${degC}° y prolongación exterior x en B.`
      };
    }
    if (/DE\s*\\parallel\s*BC/i.test(pr)) {
      const ad = num(pr.match(/AD\s*=\s*([\d.]+)/i), 4);
      const db = num(pr.match(/DB\s*=\s*([\d.]+)/i), 16);
      const ae = num(pr.match(/AE\s*=\s*([\d.]+)/i), 8);
      return {
        svg: lib.svgThalesTriangle(id, ad, db, ae),
        fix: `Teorema de Tales proporcional (AD=${ad}, DB=${db}, AE=${ae}, EC=?) con marcas de paralelismo DE ∥ BC.`
      };
    }
    if (/cilindro/i.test(pr)) {
      const r = num(pr.match(/radio\s*\$([\d.]+)\$/i), 5);
      const h = num(pr.match(/altura\s*\$([\d.]+)\$/i), 10);
      return {
        svg: lib.svgCylinder3D(id, r, h),
        fix: `Cilindro 3D técnico con elipse oculta punteada, eje central, radio r=${r} cm y cota de altura h=${h} cm.`
      };
    }
    if (/polígono regular/i.test(pr)) {
      const n = num(pr.match(/\$([\d.]+)\$\s*lados/i), 5);
      return {
        svg: lib.svgRegularPolygon(id, n),
        fix: `Polígono regular exacto de ${n} lados inscrito con ángulo interior i resaltado.`
      };
    }
    if (/ángulo central/i.test(pr)) {
      const deg = num(pr.match(/mide\s*\$([\d.]+)/i), 110);
      return {
        svg: lib.svgInscribedCentralAngle(id, deg),
        fix: `Circunferencia exacta con ángulo central ∠AOB=${deg}° y ángulo inscrito x=∠APB diferenciados por color.`
      };
    }
    if (/inscrito en un cuadrado/i.test(pr)) {
      const side = num(pr.match(/lado\s*\$([\d.]+)\$/i), 12);
      return {
        svg: lib.svgInscribedCircleSquare(id, side),
        fix: `Cuadrado de lado ${side} cm con círculo inscrito, región sombreada achurada y radio r=${side / 2} cm.`
      };
    }
    if (/cateto opuesto/i.test(pr)) {
      const op = num(pr.match(/opuesto[^$]*\$([\d.]+)\$/i), 12);
      const ady = num(pr.match(/adyacente[^$]*\$([\d.]+)\$/i), 16);
      const hyp = num(pr.match(/hipotenusa[^$]*\$([\d.]+)\$/i), 20);
      return {
        svg: lib.svgRightTriangle(id, { ac: ady, bc: op, ab: hyp, acLabel: `${ady}`, bcLabel: `${op}`, abLabel: `${hyp}`, thetaSymbol: true, showVertices: false }),
        fix: `Triángulo rectángulo a escala exacta (${ady}, ${op}, ${hyp}) con ángulo θ y ángulo recto.`
      };
    }
    if (/catetos miden/i.test(pr)) {
      const m = pr.match(/\$([\d.]+)\$\s*cm\s*y\s*\$([\d.]+)\$\s*cm/i);
      const c1 = m ? parseFloat(m[1]) : 9, c2 = m ? parseFloat(m[2]) : 12;
      return {
        svg: lib.svgRightTriangle(id, { ac: c2, bc: c1, acLabel: `${c2} cm`, bcLabel: `${c1} cm`, abLabel: 'x = ?', showVertices: false }),
        fix: `Triángulo rectángulo exacto con catetos ${c1} cm y ${c2} cm e hipotenusa x = ?.`
      };
    }
  }

  // === MATH: 1000-intermedio ===
  if (/paralelas/i.test(pr)) {
    const deg = num(pr.match(/(\d+(?:\.\d+)?)\s*(?:\^\\circ|deg|\bobtuso\b)/i) || pr.match(/agudo\s+(\d+)/i), 45);
    return {
      svg: lib.svgParallelTransversal(id, deg, 'epn'),
      fix: `Paralelas l₁ ∥ l₂ con transversal a ${deg}°, numeración ∠1..∠8 restaurada y sin spoiler de ángulo correspondiente.`
    };
  }
  if (/is[óo]sceles/i.test(pr)) {
    const degB = num(pr.match(/\\angle\s*B\s*=\s*([\d.]+)/i), 50);
    const withAlt = /altura/i.test(pr);
    return {
      svg: lib.svgIsoscelesTriangle(id, degB, withAlt),
      fix: `Triángulo isósceles a escala exacta (∠B=${degB}°) con marcas de congruencia AB=AC${withAlt ? ' y altura AH ⊥ BC' : ''}.`
    };
  }
  if (/altura\s*hip/i.test(pr)) {
    const m = pr.match(/catetos\s*([\d.]+)\s*y\s*([\d.]+)/i);
    const c1 = m ? parseFloat(m[1]) : 6, c2 = m ? parseFloat(m[2]) : 8;
    return {
      svg: lib.svgRightTriangle(id, { ac: c2, bc: c1, acLabel: `AC = ${c2}`, bcLabel: `BC = ${c1}`, abLabel: 'AB', withAltitude: true }),
      fix: `Triángulo rectángulo exacto (${c1}, ${c2}) con altura perpendicular CH ⊥ AB resaltada.`
    };
  }
  if (/cuadrante\s*II/i.test(pr)) {
    const m = pr.match(/\\sin\\theta\s*=\s*(\d+)\/(\d+)/i) || pr.match(/(\d+)\/(\d+)/);
    const opp = m ? parseFloat(m[1]) : 3;
    const hyp = m ? parseFloat(m[2]) : 5;
    const adj = Math.sqrt(Math.max(1, hyp * hyp - opp * opp));
    return {
      svg: lib.svgQuadrantTrig(id, 2, -adj, opp, hyp, `Cuadrante II  ·  sen(θ) = ${opp}/${hyp}`, 'x'),
      fix: `Plano cartesiano en Cuadrante II con y=${opp}, r=${hyp} y cateto desconocido x = ? (sin spoiler).`
    };
  }
  if (/\\cos\\theta\s*=\s*\d+\/\d+/i.test(pr) || /\bIV\b/.test(pr)) {
    const m = pr.match(/\\cos\\theta\s*=\s*(\d+)\/(\d+)/i) || pr.match(/(\d+)\/(\d+)/);
    const adj = m ? parseFloat(m[1]) : 5;
    const hyp = m ? parseFloat(m[2]) : 13;
    const opp = Math.sqrt(Math.max(1, hyp * hyp - adj * adj));
    return {
      svg: lib.svgQuadrantTrig(id, 4, adj, -opp, hyp, `Cuadrante IV  ·  cos(θ) = ${adj}/${hyp}`, 'y'),
      fix: `Plano cartesiano en Cuadrante IV con x=${adj}, r=${hyp} y cateto desconocido y = ? (sin spoiler).`
    };
  }
  if (/hipotenusa\s*([\d.]+).*cateto adyacente\s*([\d.]+)/i.test(pr)) {
    const m = pr.match(/hipotenusa\s*([\d.]+).*cateto adyacente\s*([\d.]+)/i);
    const hyp = parseFloat(m[1]), adj = parseFloat(m[2]);
    const oppExact = Math.sqrt(Math.max(1, hyp * hyp - adj * adj));
    return {
      svg: lib.svgRightTriangle(id, {
        ac: adj,
        bc: oppExact,
        ab: hyp,
        acLabel: `AC = ${adj}`,
        bcLabel: 'BC = ?',
        abLabel: `AB = ${hyp}`
      }),
      fix: `Triángulo rectángulo a escala (AB=${hyp}, AC=${adj}, BC=? sin revelar el cateto opuesto).`
    };
  }
  if (/Rect catetos/i.test(pr)) {
    const m = pr.match(/catetos\s*([\d.]+)\s*y\s*([\d.]+)\s*hyp\s*([\d.]+)/i);
    const c1 = m ? parseFloat(m[1]) : 6, c2 = m ? parseFloat(m[2]) : 12, hyp = m ? parseFloat(m[3]) : 13;
    return {
      svg: lib.svgRightTriangle(id, {
        ac: c1, bc: c2, ab: hyp,
        acLabel: `ady = ${c1}`, bcLabel: `op = ${c2}`, abLabel: `hip = ${hyp}`,
        note: 'Esquema de referencia (no a escala)'
      }),
      fix: `Reemplaza triángulo erróneo (AC=4, BC=3) por esquema rotulado con los datos del enunciado (ady=${c1}, op=${c2}, hip=${hyp}).`
    };
  }
  if (/AC\s*=\s*([\d.]+).*BC\s*=\s*([\d.]+)/i.test(pr)) {
    const m = pr.match(/AC\s*=\s*([\d.]+).*BC\s*=\s*([\d.]+)/i);
    const ac = parseFloat(m[1]), bc = parseFloat(m[2]);
    return {
      svg: lib.svgRightTriangle(id, { ac, bc, abLabel: 'AB = ?' }),
      fix: `Triángulo rectángulo a escala exacta con AC=${ac}, BC=${bc} y ángulo recto en C.`
    };
  }
  if (/Ley senos/i.test(pr)) {
    const a = num(pr.match(/a\s*=\s*([\d.]+)/i), 9);
    const degA = num(pr.match(/A\s*=\s*([\d.]+)/i), 30);
    const degB = num(pr.match(/B\s*=\s*([\d.]+)/i), 45);
    return {
      svg: lib.svgLawOfSines(id, a, degA, degB),
      fix: `Corrige figura errónea (tenía ley de cosenos): triángulo exacto para ley de senos con a=${a}, A=${degA}°, B=${degB}°.`
    };
  }
  if (/AB\s*=\s*([\d.]+).*AC\s*=\s*([\d.]+)/i.test(pr)) {
    const ab = num(pr.match(/AB\s*=\s*([\d.]+)/i), 5);
    const ac = num(pr.match(/AC\s*=\s*([\d.]+)/i), 7);
    const degA = num(pr.match(/\\angle\s*A\s*=\s*([\d.]+)/i), 60);
    return {
      svg: lib.svgLawOfCosines(id, ab, ac, degA),
      fix: `Triángulo a escala trigonométrica exacta (AB=${ab}, AC=${ac}, ∠A=${degA}°); elimina Lehmann y medidas desproporcionadas.`
    };
  }
  if (/a\s*=\s*([\d.]+).*b\s*=\s*([\d.]+).*\\angle\s*C\s*=\s*([\d.]+)/i.test(pr)) {
    const a = num(pr.match(/a\s*=\s*([\d.]+)/i), 8);
    const b = num(pr.match(/b\s*=\s*([\d.]+)/i), 5);
    const degC = num(pr.match(/\\angle\s*C\s*=\s*([\d.]+)/i), 60);
    return {
      svg: lib.svgLawOfCosines(id, a, b, degC, { vA: 'C', vB: 'B', vC: 'A', lbl1: `a = ${a}`, lbl2: `b = ${b}`, lblAsk: 'c = ?' }),
      fix: `Triángulo exacto para ley de cosenos con a=${a}, b=${b}, ∠C=${degC}° y lado c=?.`
    };
  }
  if (/pasa por\s*\$?A\((-?[\d.]+),(-?[\d.]+)\)\$?\s*y\s*\$?B\((-?[\d.]+),(-?[\d.]+)\)/i.test(pr)) {
    const m = pr.match(/A\((-?[\d.]+),(-?[\d.]+)\).*B\((-?[\d.]+),(-?[\d.]+)\)/i);
    return {
      svg: lib.svgLineTwoPoints(id, parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]), parseFloat(m[4])),
      fix: `Plano cartesiano exacto con A(${m[1]},${m[2]}), B(${m[3]},${m[4]}) y triángulo de pendiente Δx, Δy.`
    };
  }
  if (/perp/i.test(pr)) {
    const ml = pr.match(/y\s*=\s*(-?[\d.]*)x\s*([+-]\s*[\d.]+)?/i);
    const mSlope = ml ? (ml[1] === '' ? 1 : ml[1] === '-' ? -1 : parseFloat(ml[1])) : 2;
    const bInt = ml && ml[2] ? parseFloat(ml[2].replace(/\s+/g, '')) : 0;
    const pt = pr.match(/\((-?[\d.]+)\s*,\s*(-?[\d.]+)\)/);
    const px = pt ? parseFloat(pt[1]) : 2, py = pt ? parseFloat(pt[2]) : 3;
    return {
      svg: lib.svgPerpLine(id, mSlope, bInt, px, py),
      fix: `Elimina placeholder Lehmann: recta y=${mSlope}x+${bInt} y perpendicular exacta por (${px},${py}) con símbolo 90°.`
    };
  }
  if (/Distancia\s*\$?\(/i.test(pr)) {
    const pt = pr.match(/\((-?[\d.]+)\s*,\s*(-?[\d.]+)\)/);
    const eq = pr.match(/(-?[\d.]*)x\s*([+-]\s*[\d.]*)y\s*([+-]\s*[\d.]+)\s*=\s*0/i);
    const px = pt ? parseFloat(pt[1]) : 1, py = pt ? parseFloat(pt[2]) : 2;
    const parseCoeff = (s, def) => {
      if (s == null) return def;
      const clean = s.replace(/\s+/g, '');
      if (clean === '' || clean === '+') return 1;
      if (clean === '-') return -1;
      const v = parseFloat(clean);
      return Number.isNaN(v) ? def : v;
    };
    const A = eq ? parseCoeff(eq[1], 3) : 3;
    const B = eq ? parseCoeff(eq[2], -4) : -4;
    const Cc = eq ? parseCoeff(eq[3], 5) : 5;
    return {
      svg: lib.svgPointLineDistance(id, A, B, Cc, px, py),
      fix: `Distancia perpendicular exacta desde P(${px},${py}) a la recta ${A}x${B >= 0 ? '+' : ''}${B}y${Cc >= 0 ? '+' : ''}${Cc}=0.`
    };
  }
  if (/Circ\s*centro/i.test(pr)) {
    const pt = pr.match(/\((-?[\d.]+)\s*,\s*(-?[\d.]+)\)/);
    const r = num(pr.match(/radio\s*([\d.]+)/i), 5);
    const h = pt ? parseFloat(pt[1]) : 2, k = pt ? parseFloat(pt[2]) : 3;
    return {
      svg: lib.svgCircleAnalytic(id, h, k, r),
      fix: `Circunferencia exacta en el plano cartesiano con centro (${h},${k}) y radio r=${r}.`
    };
  }

  return null;
}

// Load banks
const b1000File = 'C:/simulador-epn/guia-bank-1000-intermedio.js';
const b1500File = 'C:/simulador-epn/guia-bank-mat-1500.js';
const o1000 = loadBankObj(b1000File, 'GUIA_BANK_1000');
const o1500 = loadBankObj(b1500File, 'GUIA_BANK_MAT_1500');

const flat1000 = Object.values(o1000.raw).flat();
const flat1500 = Object.values(o1500.raw).flat();

const targets = [];
for (const q of flat1000) {
  if (Array.isArray(q.imgs) && typeof q.imgs[0] === 'string' && q.imgs[0].includes('<svg')) {
    targets.push({ bank: 'guia-bank-1000-intermedio.js', q });
  }
}
const needed1500 = 500 - targets.length;
let c1500 = 0;
for (const q of flat1500) {
  if (c1500 >= needed1500) break;
  if (Array.isArray(q.imgs) && typeof q.imgs[0] === 'string' && q.imgs[0].includes('<svg')) {
    targets.push({ bank: 'guia-bank-mat-1500.js', q });
    c1500++;
  }
}

let matched = 0, missed = [];
const diffs = [];
for (let i = 0; i < targets.length; i++) {
  const { bank, q } = targets[i];
  const beforeSvg = q.imgs[0];
  const res = generateForQuestion(q, beforeSvg);
  if (!res) {
    missed.push({ id: q.id, s: q.s, t: q.t, prompt: q.prompt });
    continue;
  }
  matched++;
  const removedBadge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120"><rect x="1" y="1" width="398" height="118" rx="12" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.2"/><text x="200" y="54" text-anchor="middle" font-size="13.5" font-weight="700" font-family="Segoe UI, sans-serif" fill="#047857">✓ Spoiler eliminado del enunciado</text><text x="200" y="78" text-anchor="middle" font-size="11.5" font-family="Segoe UI, sans-serif" fill="#065f46">La gráfica revelaba el intervalo solución (sin figura en el simulador)</text></svg>`;
  diffs.push({
    n: i + 1,
    id: q.id,
    bank,
    s: q.s,
    t: q.t,
    prompt: q.prompt,
    fix: res.fix,
    beforeSvg,
    afterSvg: res.svg === null ? removedBadge : res.svg
  });
  if (!DRY_RUN) {
    if (res.svg === null) {
      q.imgs = [];
    } else {
      q.imgs[0] = res.svg;
    }
  }
}

console.log(`Batch 1 Upgrade (${DRY_RUN ? 'DRY RUN' : 'APPLY'}): ${matched}/${targets.length} matched, ${missed.length} missed.`);
if (missed.length) {
  console.log('MISSED ITEMS:');
  for (const m of missed.slice(0, 15)) console.log(' ', m.id, m.s, m.t, m.prompt.slice(0, 100));
  process.exit(1);
}

fs.mkdirSync('C:/Temp', { recursive: true });
fs.writeFileSync('C:/Temp/batch1_before_after.json', JSON.stringify(diffs, null, 2));
console.log('Saved C:/Temp/batch1_before_after.json');

if (!DRY_RUN) {
  // Rewrite bank JS files cleanly preserving their exact header/exports!
  // For guia-bank-1000-intermedio.js: check prefix before window.GUIA_BANK_1000 =
  const idx1000 = o1000.code.indexOf('window.GUIA_BANK_1000 =');
  if (idx1000 < 0) throw new Error('Could not find window.GUIA_BANK_1000 =');
  const prefix1000 = o1000.code.slice(0, idx1000);
  fs.writeFileSync(b1000File, prefix1000 + 'window.GUIA_BANK_1000 = ' + JSON.stringify(o1000.raw) + ';\n', 'utf8');

  // For guia-bank-mat-1500.js: preserve prefix and any suffix (like window.GUIA_BANK_MAT_1500_INDEX)
  const idx1500 = o1500.code.indexOf('window.GUIA_BANK_MAT_1500 =');
  const idxSuffix = o1500.code.indexOf('\nwindow.GUIA_BANK_MAT_1500_INDEX');
  if (idx1500 < 0) throw new Error('Could not find window.GUIA_BANK_MAT_1500 =');
  const prefix1500 = o1500.code.slice(0, idx1500);
  const suffix1500 = idxSuffix >= 0 ? o1500.code.slice(idxSuffix) : '\n';
  fs.writeFileSync(b1500File, prefix1500 + 'window.GUIA_BANK_MAT_1500 = ' + JSON.stringify(o1500.raw) + ';' + suffix1500, 'utf8');
  console.log('Updated guia-bank-1000-intermedio.js and guia-bank-mat-1500.js successfully!');
}
