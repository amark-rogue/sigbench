// Verify browser-made signatures with every Node impl (browser -> Node). Writes results/cross.json.
import fs from 'node:fs';
import {allImpls} from './src/node-impls.mjs';
import {verifyForeign} from './src/core.mjs';
const vectors = JSON.parse(fs.readFileSync('vectors.json', 'utf8'));
const out = {};
for (const e of process.argv.slice(2)) {
  const b = JSON.parse(fs.readFileSync(`results/${e}.json`, 'utf8'));
  const nodeVerifies = await verifyForeign({impls: allImpls, vectors, foreignSigs: b.sigs});
  // browser side: verified all Node-made sigs (gate.verifiesNodeSigs)
  const perAlgo = {};
  for (const [id, g] of Object.entries(b.gate)) {
    const [algo, impl] = [id.slice(0, id.indexOf('/')), id.slice(id.indexOf('/') + 1)];
    const n2b = Object.values(g.verifiesNodeSigs).length > 0 && Object.values(g.verifiesNodeSigs).every(Boolean);
    const b2n = nodeVerifies[algo]?.[impl]?.allVerify === true;
    (perAlgo[algo] ??= {})[impl] = {nodeToBrowser: n2b, browserToNode: b2n, ok: n2b && b2n};
  }
  out[e] = perAlgo;
}
fs.writeFileSync('results/cross.json', JSON.stringify(out, null, 1));
for (const [e, pa] of Object.entries(out)) { const bad = Object.entries(pa).flatMap(([a, m]) => Object.entries(m).filter(([, x]) => !x.ok).map(([i]) => a + '/' + i)); console.log(e, 'impls checked:', Object.values(pa).reduce((s, m) => s + Object.keys(m).length, 0), 'failures:', bad); }
