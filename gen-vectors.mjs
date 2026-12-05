// Generate fixed test vectors once (Node). Every Node impl signs; every Node impl must verify every sig.
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import {ALGOS, MSG, hex, unhex, keygen, NIST} from './src/common.mjs';
import {allImpls} from './src/node-impls.mjs';
import {verifyQuiet} from './src/core.mjs';
const K = keygen, lib = K.libs;
const rsa = {};
for (const bits of [2048, 3072, 4096]) { const {publicKey, privateKey} = nodeCrypto.generateKeyPairSync('rsa', {modulusLength: bits}); rsa[bits] = {pub: new Uint8Array(publicKey.export({format: 'der', type: 'spki'})), priv: new Uint8Array(privateKey.export({format: 'der', type: 'pkcs8'}))}; }
const gen = {
  'ecdsa-k1': K['ecdsa-k1'], 'schnorr-k1': K['schnorr-k1'], ed25519: K.ed25519, ed448: K.ed448, bls12381: K.bls12381,
  mldsa44: () => K.mldsa(lib.ml_dsa44), mldsa65: () => K.mldsa(lib.ml_dsa65), mldsa87: () => K.mldsa(lib.ml_dsa87),
  'slhdsa-sha2-128s': () => K.pq(lib.slh_dsa_sha2_128s), 'slhdsa-sha2-128f': () => K.pq(lib.slh_dsa_sha2_128f),
  'slhdsa-shake-128s': () => K.pq(lib.slh_dsa_shake_128s), 'slhdsa-shake-128f': () => K.pq(lib.slh_dsa_shake_128f),
  falcon512: () => K.pq(lib.falcon512, 48), falcon1024: () => K.pq(lib.falcon1024, 48),
  'falcon512-padded': () => K.pq(lib.falcon512padded, 48), 'falcon1024-padded': () => K.pq(lib.falcon1024padded, 48),
};
for (const a of Object.keys(NIST)) gen[a] = () => K.nist(a);
for (const b of [2048, 3072, 4096]) { gen['rsa-pss-' + b] = () => rsa[b]; gen['rsa-pkcs1-' + b] = () => rsa[b]; }
const vectors = {msg: hex(MSG), created: new Date().toISOString(), algos: {}, excluded: []};
for (const [algo, label] of ALGOS) {
  let k, extra;
  if (algo === 'bls12381-agg100') {
    const ks = Array.from({length: 100}, () => K.bls12381());
    k = ks[0]; extra = {pubs: ks.map(x => hex(x.pub)), privs: ks.map(x => hex(x.priv))};
  } else k = gen[algo]();
  const v = {pub: k.pub, priv: k.priv, extra}; const sigs = {}; const handles = [];
  for (const im of allImpls.filter(i => i.algo === algo)) { try { const h = await im.make(v); handles.push([im, h, await h.sign(MSG)]); } catch (e) { console.log('node impl unavailable', algo, im.impl, e.message); } }
  const bad = new Set();
  for (const [im, , s] of handles) for (const [im2, h2] of handles) if (!(await verifyQuiet(h2, s))) { console.log('FORMAT MISMATCH', algo, 'sig by', im.impl, 'not verified by', im2.impl); bad.add(im.impl); }
  for (const [im, , s] of handles) if (!bad.has(im.impl)) sigs[im.impl] = hex(s);
  vectors.algos[algo] = {label, pub: hex(k.pub), priv: hex(k.priv), extra, sigs};
  if (bad.size) vectors.excluded.push({algo, impls: [...bad], reason: 'signature produced by this impl not accepted by another Node impl'});
  console.log(algo, 'pub', k.pub.length, 'sigs', Object.fromEntries(Object.entries(sigs).map(([a, b]) => [a, b.length / 2])));
}
fs.writeFileSync('vectors.json', JSON.stringify(vectors, null, 1));
