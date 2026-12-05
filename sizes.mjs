// Per scheme/impl JS library size: bundle only that impl's sign+verify path, esbuild --minify, gzip -9.
import {build} from 'esbuild';
import zlib from 'node:zlib';
import fs from 'node:fs';
const N = '@noble/curves/', P = '@noble/post-quantum/';
const noble = (mod, name) => `import {${name}} from '${mod}'; globalThis.x=[${name}.sign,${name}.verify,${name}.keygen,${name}.getPublicKey];`;
const entries = {};
const add = (algo, impl, src) => entries[algo + '/' + impl] = {src};
for (const [a, n] of [['ecdsa-p256', 'p256'], ['ecdsa-p384', 'p384'], ['ecdsa-p521', 'p521']]) add(a, 'noble-js', noble(N + 'nist.js', n));
add('ecdsa-k1', 'noble-js', noble(N + 'secp256k1.js', 'secp256k1')); add('schnorr-k1', 'noble-js', noble(N + 'secp256k1.js', 'schnorr'));
add('ed25519', 'noble-js', noble(N + 'ed25519.js', 'ed25519')); add('ed448', 'noble-js', noble(N + 'ed448.js', 'ed448'));
add('ed25519', 'tweetnacl-js', `import nacl from 'tweetnacl'; globalThis.x=[nacl.sign.detached,nacl.sign.detached.verify];`);
const bls = `import {bls12_381 as b} from '${N}bls12-381.js'; const L=b.longSignatures; globalThis.x=[L.sign,L.verify,L.hash,L.keygen,L.aggregatePublicKeys,L.aggregateSignatures];`;
add('bls12381', 'noble-js', bls); add('bls12381-agg100', 'noble-js', bls);
for (const n of ['44', '65', '87']) add('mldsa' + n, 'noble-js', noble(P + 'ml-dsa.js', 'ml_dsa' + n));
for (const n of ['sha2_128s', 'sha2_128f', 'shake_128s', 'shake_128f']) add('slhdsa-' + n.replace('_', '-'), 'noble-js', noble(P + 'slh-dsa.js', 'slh_dsa_' + n));
for (const [a, n] of [['falcon512', 'falcon512'], ['falcon1024', 'falcon1024'], ['falcon512-padded', 'falcon512padded'], ['falcon1024-padded', 'falcon1024padded']]) add(a, 'noble-js', noble(P + 'falcon.js', n));
const out = {};
for (const [id, {src}] of Object.entries(entries)) {
  const r = await build({stdin: {contents: src, resolveDir: process.cwd(), loader: 'js'}, bundle: true, minify: true, format: 'iife', write: false, platform: 'browser', target: 'es2022'});
  const buf = Buffer.from(r.outputFiles[0].contents); out[id] = {min: buf.length, gz: zlib.gzipSync(buf, {level: 9}).length};
}
// liboqs-wasm: per-algorithm prebuilt dist module (JS glue + embedded wasm) is what the browser fetches
const oqsMap = {mldsa44: 'ml-dsa-44', mldsa65: 'ml-dsa-65', mldsa87: 'ml-dsa-87', 'slhdsa-sha2-128s': 'slh-dsa-sha2-128s', 'slhdsa-sha2-128f': 'slh-dsa-sha2-128f', 'slhdsa-shake-128s': 'slh-dsa-shake-128s', 'slhdsa-shake-128f': 'slh-dsa-shake-128f', falcon512: 'falcon-512', falcon1024: 'falcon-1024', 'falcon512-padded': 'falcon-padded-512', 'falcon1024-padded': 'falcon-padded-1024'};
for (const [a, f] of Object.entries(oqsMap)) {
  const buf = fs.readFileSync(`node_modules/@oqs/liboqs-js/dist/${f}.min.js`);
  out[a + '/liboqs-wasm'] = {min: buf.length, gz: zlib.gzipSync(buf, {level: 9}).length, note: 'prebuilt dist module (glue + embedded wasm), not re-minified'};
}
fs.writeFileSync('results/sizes.json', JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(32), (v.min / 1024).toFixed(1).padStart(7), (v.gz / 1024).toFixed(1).padStart(7));
