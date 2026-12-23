import fs from 'node:fs';
import vm from 'node:vm';
import { chromium } from 'playwright';

function loadBank(filePath, globalName) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(filePath, 'utf8'), ctx);
  return Object.values(ctx.window[globalName]).flat();
}

const b1000 = loadBank('C:/simulador-epn/guia-bank-1000-intermedio.js', 'GUIA_BANK_1000');
const b1500 = loadBank('C:/simulador-epn/guia-bank-mat-1500.js', 'GUIA_BANK_MAT_1500');
const all = [...b1000, ...b1500];
const byId = Object.fromEntries(all.map(q => [q.id, q]));

const sampleIds = [
  'fis-039', 'fis-055', 'fis-074', 'fis-090',
  'fis-128', 'fis-160', 'fis-192', 'fis-240',
  'mat-d163', 'mat-226', 'mat-int-0249', 'mat-int-0323'
];

const cards = sampleIds.map(id => {
  const q = byId[id];
  const svg = q?.imgs?.[0] || '<div>MISSING</div>';
  return `<div class="card"><div class="hdr">${id} — ${q?.t || ''}</div><div class="svgbox">${svg}</div><div class="pr">${(q?.prompt || '').slice(0, 95)}</div></div>`;
}).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;padding:12px;background:#f1f5f9;font-family:system-ui,sans-serif;}
.grid{display:grid;grid-template-columns:repeat(4,280px);gap:10px;}
.card{background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:4px;}
.hdr{font-size:11px;font-weight:700;color:#0f172a;}
.svgbox{height:185px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px dashed #e2e8f0;background:#fff;}
.svgbox svg{max-width:100%;max-height:100%;width:auto;height:auto;}
.pr{font-size:9.5px;color:#475569;line-height:1.25;}
</style></head><body><div class="grid">${cards}</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
await page.setContent(html);
await page.screenshot({ path: 'C:/Temp/before_sample12.jpg', type: 'jpeg', quality: 68, fullPage: true });
await browser.close();
console.log('Saved C:/Temp/before_sample12.jpg', fs.statSync('C:/Temp/before_sample12.jpg').size, 'bytes');
