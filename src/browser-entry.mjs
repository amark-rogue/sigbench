import {impls as base} from './common.mjs';
import {oqsImpls} from './oqs.mjs';
import {runAll, envInfo} from './core.mjs';
import vectors from '../vectors.json';
import sizes from '../results/sizes.json';
const OQS = 'https://cdn.jsdelivr.net/npm/@oqs/liboqs-js@0.15.1/src/index.js';
const impls = [...base, ...oqsImpls(() => import(/* @vite-ignore */ OQS))];
const $ = id => document.getElementById(id);
const fmt = n => n == null ? '' : n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? n.toFixed(0) : n >= 1 ? n.toFixed(1) : n.toFixed(2);
const kb = n => n == null ? '' : (n / 1024).toFixed(1);
function addRow(r) {
  const z = r.native ? {min: 0, gz: 0} : sizes[r.algo + '/' + r.impl];
  const tr = document.createElement('tr');
  if (!r.ok) tr.className = 'bad';
  const label = vectors.algos[r.algo].label;
  for (const x of [label, r.impl + (r.native ? ' (native)' : ' (JS/wasm)'), r.pubBytes, r.sigBytes, r.ok ? '✓' : '✗', fmt(r.verify), fmt(r.verifyBatch), fmt(r.sign), z ? kb(z.min) : '', z ? kb(z.gz) : '']) { const td = document.createElement('td'); td.textContent = x ?? ''; tr.append(td); }
  $('tbody').append(tr);
}
async function run(opts, only) {
  $('run').disabled = $('quick').disabled = true; $('status').textContent = 'running…';
  $('tbody').textContent = ''; const t0 = performance.now();
  const res = await runAll({impls, vectors, only, opts: {...opts, onRow: addRow}, log: m => { $('status').textContent = m; }});
  res.env = await envInfo(); res.env.secureContext = self.isSecureContext; res.env.cores = navigator.hardwareConcurrency;
  res.env.webcrypto = !!(globalThis.crypto && crypto.subtle); res.env.seconds = Math.round((performance.now() - t0) / 1000);
  $('skipped').textContent = res.skipped.map(s => `${s.algo}/${s.impl}: ${s.reason}`).join('\n') || 'none';
  $('json').value = JSON.stringify(res);
  window.__RESULT__ = res; $('status').textContent = 'done in ' + res.env.seconds + ' s'; $('run').disabled = $('quick').disabled = false;
  return res;
}
window.runBench = (o, only) => run(o, only);
const QUICK = {verifyMs: 150, verifyRuns: 2, batchMs: 100, signMs: 100, signRuns: 1};
$('run').onclick = () => run(undefined);
$('quick').onclick = () => run(QUICK);
$('copy').onclick = () => { $('json').select(); navigator.clipboard?.writeText($('json').value).catch(() => {}); };
$('info').textContent = navigator.userAgent + ' | cores=' + navigator.hardwareConcurrency + ' | secureContext=' + self.isSecureContext + ' | WebCrypto=' + !!(globalThis.crypto && crypto.subtle);
if (location.search.includes('auto=1')) run(location.search.includes('quick=1') ? QUICK : undefined);
