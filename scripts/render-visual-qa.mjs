import fs from 'node:fs';
import { chromium } from 'playwright';

const data = JSON.parse(fs.readFileSync('C:/Temp/batch1_before_after.json', 'utf8'));
const byId = Object.fromEntries(data.map(d => [d.id, d]));

// Pick one representative per distinct generator/archetype
const groups = {
  sheet1_fis_a: ['fis-020', 'fis-039', 'fis-055', 'fis-074', 'fis-090', 'fis-109'],
  sheet2_fis_b: ['fis-128', 'fis-144', 'fis-160', 'fis-192', 'fis-240'],
  sheet3_mat_a: ['mat-175', 'mat-d169', 'mat-200', 'mat-e180', 'mat-226', 'mat-d221', 'mat-239', 'mat-d235'],
  sheet4_mat_b: ['mat-e245', 'mat-d248', 'mat-int-0249', 'mat-int-0322', 'mat-int-0323', 'mat-int-0325', 'mat-int-0326', 'mat-int-0327', 'mat-int-0328']
};

// Verify IDs exist, fallback to finding by topic/fix if any ID differs
for (const [name, ids] of Object.entries(groups)) {
  for (let i = 0; i < ids.length; i++) {
    if (!byId[ids[i]]) {
      console.log(`Missing ${ids[i]} in ${name}`);
    }
  }
}

// Also list distinct mat-int-0321..0367 fixes so we verify we covered all of them
const matInt = data.filter(d => d.id.startsWith('mat-int-03'));
const seenFix = new Map();
for (const d of matInt) {
  const k = (d.fix || '').split(':')[0];
  if (!seenFix.has(k)) seenFix.set(k, d.id);
}
console.log('mat-int-03xx archetypes:', [...seenFix.entries()]);

// Build clean HTML and render each sheet
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 620, height: 800 } });

for (const [name, ids] of Object.entries(groups)) {
  const items = ids.map(id => byId[id]).filter(Boolean);
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body { margin: 8px; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 8px; margin-bottom: 8px; }
    .hdr { grid-column: 1 / -1; font-size: 11px; font-weight: 700; color: #1e293b; display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
    .hdr span.fix { color: #0369a1; font-weight: 500; }
    .box { display: flex; flex-direction: column; align-items: center; }
    .lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; margin-bottom: 2px; }
    .lbl.b { color: #b91c1c; }
    .lbl.a { color: #15803d; }
    .svgwrap { width: 100%; max-height: 175px; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; }
    .svgwrap svg { max-width: 100%; max-height: 170px; width: auto; height: auto; display: block; }
  </style></head><body>
    ${items.map(it => `<div class="row">
      <div class="hdr"><span>${it.id} (${it.t})</span><span class="fix">${(it.fix || '').slice(0, 95)}</span></div>
      <div class="box"><div class="lbl b">ANTES</div><div class="svgwrap">${it.beforeSvg}</div></div>
      <div class="box"><div class="lbl a">DESPUÉS</div><div class="svgwrap">${it.afterSvg}</div></div>
    </div>`).join('')}
  </body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  const outPath = `C:/Temp/${name}.jpg`;
  await page.screenshot({ path: outPath, fullPage: true, type: 'jpeg', quality: 68 });
  const sz = fs.statSync(outPath).size;
  console.log(`${name}.jpg => ${sz} bytes (${items.length} items)`);
}

await browser.close();
