import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const bankFiles = [
  'guia-bank-1000-intermedio.js',
  'guia-bank-mat-1500.js',
  'guia-bank-mat-dificil-experto.js',
];

const UNSAFE_UNICODE_RE = /[\u0300-\u036F\u20D0-\u20FF\u1D00-\u1DBF\u2080-\u209F\uFFFD]/;
const LATEX_LEAK_RE = /\{,\}|\\frac|\\dfrac|\\circ|\\left|\\right|\\sqrt|\\theta|\\pi/;

let totalFigs = 0;
const fails = [];

for (const file of bankFiles) {
  const bankPath = path.join(root, file);
  if (!fs.existsSync(bankPath)) continue;
  const code = fs.readFileSync(bankPath, 'utf8');
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(code, sb);

  const questions = [];
  for (const [k, v] of Object.entries(sb.window)) {
    if (k.endsWith('_META') || k.endsWith('_INDEX')) continue;
    if (Array.isArray(v)) questions.push(...v);
    else if (v && typeof v === 'object') {
      for (const arr of Object.values(v)) if (Array.isArray(arr)) questions.push(...arr);
    }
  }

  for (const q of questions) {
    if (!q || !Array.isArray(q.imgs) || q.imgs.length === 0) continue;
    for (const svg of q.imgs) {
      if (typeof svg !== 'string' || !svg.includes('<svg')) continue;
      totalFigs++;
      if (!svg.includes('viewBox')) fails.push(`${file}:${q.id}: sin viewBox`);
      if (!svg.includes('</svg>')) fails.push(`${file}:${q.id}: sin cierre </svg>`);
      if (!svg.includes('xmlns')) fails.push(`${file}:${q.id}: sin xmlns`);
      if (UNSAFE_UNICODE_RE.test(svg)) fails.push(`${file}:${q.id}: carácter Unicode inseguro/tofu detectado`);
      if (/Lehmann/i.test(svg)) fails.push(`${file}:${q.id}: placeholder "Fuente: Lehmann" detectado`);
      if (/\bNaN\b|\bundefined\b/.test(svg)) fails.push(`${file}:${q.id}: coordenada NaN/undefined`);
      const plainText = svg.replace(/<[^>]+>/g, ' ');
      if (LATEX_LEAK_RE.test(plainText)) fails.push(`${file}:${q.id}: escape LaTeX crudo en SVG`);
      const vb = svg.match(/viewBox="([^"]+)"/);
      if (vb) {
        const nums = vb[1].trim().split(/\s+/).map(Number);
        if (nums.length !== 4 || nums.some(isNaN) || nums[2] <= 0 || nums[3] <= 0) {
          fails.push(`${file}:${q.id}: viewBox malformado ${vb[1]}`);
        }
      }
      const opens = (svg.match(/<svg/g) || []).length;
      const closes = (svg.match(/<\/svg>/g) || []).length;
      if (opens !== closes) fails.push(`${file}:${q.id}: mismatch svg tags`);
    }
  }
}

// Also validate inline SVGs inside guia-theory-mat.js
const theoryMatPath = path.join(root, 'guia-theory-mat.js');
if (fs.existsSync(theoryMatPath)) {
  const thSvgs = fs.readFileSync(theoryMatPath, 'utf8').match(/<svg[\s\S]*?<\/svg>/g) || [];
  thSvgs.forEach((svg, idx) => {
    totalFigs++;
    if (UNSAFE_UNICODE_RE.test(svg)) fails.push(`guia-theory-mat.js:#${idx}: carácter Unicode inseguro/tofu`);
    if (/Lehmann/i.test(svg)) fails.push(`guia-theory-mat.js:#${idx}: placeholder Lehmann`);
    if (/\bNaN\b|\bundefined\b/.test(svg)) fails.push(`guia-theory-mat.js:#${idx}: coordenada NaN/undefined`);
    const plainText = svg.replace(/<[^>]+>/g, ' ');
    if (LATEX_LEAK_RE.test(plainText)) fails.push(`guia-theory-mat.js:#${idx}: escape LaTeX crudo en SVG`);
  });
}

if (totalFigs === 0) {
  console.log('STUB OK — 0 figuras (banco vacío, helpers listos).');
  process.exit(0);
}
if (fails.length) {
  console.error(`FAIL: ${fails.length} errores en ${totalFigs} figuras:`);
  fails.slice(0, 30).forEach(f => console.error('  FAIL:', f));
  process.exit(1);
}
console.log(`SUCCESS: ${totalFigs} figuras validadas OK (viewBox, XML, 0 tofu/Unicode inseguro, 0 Lehmann, 0 LaTeX crudo)`);
