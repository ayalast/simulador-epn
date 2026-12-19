import fs from 'node:fs';
import { chromium } from 'playwright';

const diffs = JSON.parse(fs.readFileSync('C:/Temp/batch1_before_after.json', 'utf8'));

// 1. Strict automated validation on ALL 500 AFTER SVGs
let errors = [];
for (const d of diffs) {
  const s = d.afterSvg;
  if (/NaN|undefined|Infinity/.test(s)) errors.push(`${d.id}: contains NaN/undefined/Infinity`);
  if (/Lehmann/i.test(s)) errors.push(`${d.id}: still mentions Lehmann`);
  if (!s.startsWith('<svg') || !s.endsWith('</svg>')) errors.push(`${d.id}: invalid svg wrapper`);
  // Check text coordinates inside 0..400, 0..300
  for (const m of s.matchAll(/<text\s+[^>]*x="([\d.-]+)"[^>]*y="([\d.-]+)"/g)) {
    const x = parseFloat(m[1]), y = parseFloat(m[2]);
    if (x < 4 || x > 396 || y < 10 || y > 296) {
      errors.push(`${d.id}: text near/out of bounds (${x}, ${y})`);
    }
  }
}
console.log(`Automated SVG Validator (500 SVGs): ${errors.length} issues.`);
if (errors.length) {
  for (const e of errors.slice(0, 20)) console.log('  WARN:', e);
}

// 2. Render Before vs After comparison sheets
const byId = Object.fromEntries(diffs.map(d => [d.id, d]));

async function renderPairSheet(ids, outPath, title) {
  const rows = ids.map(id => {
    const d = byId[id];
    return `<div class="row">
      <div class="meta"><b>${d.id}</b> · ${d.t} — <span>${d.fix}</span></div>
      <div class="pair">
        <div class="box"><div class="tag bef">ANTES</div>${d.beforeSvg}</div>
        <div class="box"><div class="tag aft">DESPUÉS</div>${d.afterSvg}</div>
      </div>
    </div>`;
  }).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;padding:10px;background:#f1f5f9;font-family:system-ui,sans-serif;}
    h2{margin:0 0 8px;font-size:13px;color:#0f172a;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
    .row{background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:6px;}
    .meta{font-size:10px;color:#334155;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .pair{display:grid;grid-template-columns:1fr 1fr;gap:6px;}
    .box{position:relative;border:1px solid #e2e8f0;border-radius:6px;background:#fff;height:132px;display:flex;align-items:center;justify-content:center;overflow:hidden;}
    .box svg{max-width:100%;max-height:100%;width:auto;height:auto;margin:0 !important;}
    .tag{position:absolute;top:3px;left:4px;font-size:8.5px;font-weight:800;padding:1px 5px;border-radius:4px;z-index:2;}
    .bef{background:#fee2e2;color:#b91c1c;}
    .aft{background:#dcfce7;color:#15803d;}
  </style></head><body><h2>${title}</h2><div class="grid">${rows}</div></body></html>`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 820, height: 520 } });
  await page.setContent(html);
  await page.screenshot({ path: outPath, type: 'jpeg', quality: 60, fullPage: true });
  await browser.close();
  console.log('Rendered', outPath, fs.statSync(outPath).size, 'bytes');
}

await renderPairSheet(
  ['fis-039', 'fis-055', 'fis-074', 'fis-128', 'fis-144', 'fis-240'],
  'C:/Temp/ba_physics.jpg',
  'Batch 1 — Física (Antes vs Después)'
);
await renderPairSheet(
  ['mat-d163', 'mat-e180', 'mat-226', 'mat-e218', 'mat-d235', 'mat-int-0328'],
  'C:/Temp/ba_math.jpg',
  'Batch 1 — Matemáticas (Antes vs Después)'
);
