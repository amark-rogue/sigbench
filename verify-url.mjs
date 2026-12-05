import {chromium, webkit, firefox, devices} from 'playwright';
const url = 'https://amark-rogue.github.io/sigbench/';
for (const [name, T, dev] of [['webkit-iPhone15Pro', webkit, devices['iPhone 15 Pro']], ['chromium-Pixel7', chromium, devices['Pixel 7']]]) {
  const b = await T.launch(); const ctx = await b.newContext(dev); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + '?auto=1&quick=1');
  await p.waitForFunction(() => window.__RESULT__, null, {timeout: 400000});
  const r = await p.evaluate(() => window.__RESULT__);
  const text = await p.evaluate(() => document.getElementById('status').textContent + ' | rows in DOM: ' + document.querySelectorAll('#tbody tr').length);
  console.log(name, 'rows', r.rows.length, 'gate-fail', r.rows.filter(x => !x.ok).length, 'skipped', r.skipped.map(s => s.algo + '/' + s.impl).join(','), '|', text, '| ua', r.env.ua.slice(0, 90), 'errs', errs.length);
  await p.screenshot({path: `results/url-${name}.png`}); await b.close();
}
