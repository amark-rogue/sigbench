import fs from 'node:fs';
const rd = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
const vectors = rd('vectors.json');
const engines = ['chromium', 'firefox', 'webkit'];
const R = {node: rd('results/node.json')}; for (const e of engines) R[e] = rd(`results/${e}.json`);
const cross = rd('results/cross.json') || {};
const sizes = rd('results/sizes.json') || {};
const kb = (a, i, any, k) => any.native ? '0' : sizes[a + '/' + i] ? (sizes[a + '/' + i][k] / 1024).toFixed(1) : 'n/a';
const f = n => n == null ? '–' : n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? n.toFixed(0) : n >= 1 ? n.toFixed(1) : n.toFixed(2);
const row = (env, algo, impl) => R[env]?.rows.find(r => r.algo === algo && r.impl === impl);
const order = []; for (const [a] of Object.entries(vectors.algos)) { const s = new Set(); for (const e of ['node', ...engines]) R[e]?.rows.forEach(r => r.algo === a && s.add(r.impl)); s.forEach(i => order.push([a, i])); }
const nodeOnlyCell = (a, i) => 'Node-only impl; its sigs ' + engines.map(e => { const bs = R[e]?.gate ? Object.entries(R[e].gate).filter(([id]) => id.startsWith(a + '/')) : []; return bs.length && bs.every(([, g]) => g.verifiesNodeSigs[i]) ? '✓' : '✗'; }).join('/');
const lines = ['| scheme | impl | pub B | sig B | verify/s Node | Chromium | Firefox | WebKit | sign/s Node | Chromium | lib min KB | lib gz KB | Cross-verified (Node↔C/F/W) |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
const batch = ['| scheme | impl | verify/s Node (batch32) | Chromium (batch32) | Firefox (batch32) | WebKit (batch32) |', '|---|---|---|---|---|---|'];
for (const [a, i] of order) {
  const n = row('node', a, i), c = row('chromium', a, i);
  const any = n || c || row('firefox', a, i) || row('webkit', a, i);
  const x = engines.map(e => { const k = cross[e]?.[a]?.[i]; return !R[e] ? '?' : !row(e, a, i) ? (n ? 'n/a' : '–') : k?.ok ? '✓' : '✗'; });
  const nodeOnly = !engines.some(e => row(e, a, i));
  lines.push(`| ${vectors.algos[a].label} | ${i}${any.native ? '*' : ''} | ${any.pubBytes} | ${any.sigBytes} | ${f(n?.verify)} | ${f(c?.verify)} | ${f(row('firefox', a, i)?.verify)} | ${f(row('webkit', a, i)?.verify)} | ${f(n?.sign)} | ${f(c?.sign)} | ${kb(a, i, any, 'min')} | ${kb(a, i, any, 'gz')} | ${nodeOnly ? nodeOnlyCell(a, i) : x.join('/')} |`);
  if (any.async) batch.push(`| ${vectors.algos[a].label} | ${i} | ${f(n?.verifyBatch)} | ${f(c?.verifyBatch)} | ${f(row('firefox', a, i)?.verifyBatch)} | ${f(row('webkit', a, i)?.verifyBatch)} |`);
}
const skipped = []; for (const e of ['node', ...engines]) R[e]?.skipped.forEach(s => skipped.push(`- ${e}: ${s.algo}/${s.impl}: ${s.reason}`));
const envs = ['node', ...engines].map(e => R[e] ? `- ${e}: ${R[e].env.browser || R[e].env.runtime} ${R[e].env.cpu || ''}` : `- ${e}: not run`);
const out = `# sigbench results\n\nVectors: ${vectors.created} (msg 100 B). \`*\` = native code. Numbers = ops/s, median of runs, sequential awaits for async.\n\n${envs.join('\n')}\n\n${lines.join('\n')}\n\n## Async WebCrypto batched (Promise.all of 32)\n\n${batch.join('\n')}\n\n## Skipped / unavailable\n\n${skipped.join('\n')}\n`;
fs.writeFileSync('results.md', out); console.log(out);
