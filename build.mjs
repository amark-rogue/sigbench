import {build} from 'esbuild';
import fs from 'node:fs';
const r = await build({entryPoints: ['src/browser-entry.mjs'], bundle: true, format: 'iife', minify: true, write: false, target: 'es2022', loader: {'.json': 'json'}, define: {global: 'globalThis'}});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>sigbench – signature verify speed</title>
<style>body{font:14px system-ui,sans-serif;margin:10px;max-width:1100px}button{font-size:16px;padding:10px 16px;margin:4px 4px 4px 0}.w{overflow-x:auto;border:1px solid #ccc}table{border-collapse:collapse;font-size:12px;white-space:nowrap}td,th{border-bottom:1px solid #ddd;padding:3px 6px;text-align:right}td:nth-child(-n+2),th:nth-child(-n+2){text-align:left}td:first-child{white-space:normal;min-width:120px;max-width:150px}th{position:sticky;top:0;background:#eee}tr.bad{background:#fdd}pre{white-space:pre-wrap;font-size:11px}textarea{width:100%;height:5em}#info{font-size:12px;color:#555;word-break:break-all}</style></head><body>
<h3>Signature benchmark (for GUN SEA)</h3>
<p>Tap <b>Quick</b> (~1 min) or <b>Run full</b> (~4-5 min; keep screen on). Fixed test vectors made in Node are embedded: every impl must verify the Node-made signatures, reject a tampered one, and verify its own signature (gate ✓) before it is timed. Numbers are operations per second on <i>this device</i>. "batch" = 32 concurrent async WebCrypto calls. "lib KB" = minified / gzip size of the JS or wasm needed (0 = native WebCrypto).</p>
<button id="run">Run full</button><button id="quick">Quick</button> <span id="status">idle</span>
<p id="info"></p>
<div class="w"><table><thead><tr><th>scheme</th><th>impl</th><th>pub B</th><th>sig B</th><th>gate</th><th>verify/s</th><th>verify/s batch</th><th>sign/s</th><th>lib min KB</th><th>lib gz KB</th></tr></thead><tbody id="tbody"></tbody></table></div>
<h4>Skipped / unsupported on this browser</h4><pre id="skipped"></pre>
<h4>Result JSON <button id="copy">copy</button></h4><textarea id="json" readonly></textarea>
<script>${js}</script></body></html>`;
fs.writeFileSync('bench.html', html);
console.log('bench.html', (html.length / 1024) | 0, 'KB');
