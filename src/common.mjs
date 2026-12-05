// Impls that run unchanged in Node and browsers (noble JS libs + WebCrypto).
import {p256, p384, p521} from '@noble/curves/nist.js';
import {secp256k1, schnorr} from '@noble/curves/secp256k1.js';
import {ed25519} from '@noble/curves/ed25519.js';
import {ed448} from '@noble/curves/ed448.js';
import {bls12_381} from '@noble/curves/bls12-381.js';
import {ml_dsa44, ml_dsa65, ml_dsa87} from '@noble/post-quantum/ml-dsa.js';
import {slh_dsa_sha2_128s, slh_dsa_sha2_128f, slh_dsa_shake_128s, slh_dsa_shake_128f} from '@noble/post-quantum/slh-dsa.js';
import {falcon512, falcon1024, falcon512padded, falcon1024padded} from '@noble/post-quantum/falcon.js';
import nacl from 'tweetnacl';

export const enc = new TextEncoder();
// ~100 byte message, shaped like a GUN put
export const MSG = enc.encode('{"put":{"~PUBKEY.soul":{"hello":{":":"world","~":1,">":1764950000000}}}}'.padEnd(100, ' ').slice(0, 100));
export const hex = u8 => Array.from(u8, b => b.toString(16).padStart(2, '0')).join('');
export const unhex = s => Uint8Array.from(s.match(/../g) || [], h => parseInt(h, 16));
export const b64u = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

export const ALGOS = [
  ['ecdsa-p256', 'ECDSA P-256 / SHA-256'], ['ecdsa-p384', 'ECDSA P-384 / SHA-384'], ['ecdsa-p521', 'ECDSA P-521 / SHA-512'],
  ['ecdsa-k1', 'ECDSA secp256k1 / SHA-256'], ['schnorr-k1', 'Schnorr secp256k1 (BIP-340)'],
  ['ed25519', 'Ed25519'], ['ed448', 'Ed448'],
  ['rsa-pss-2048', 'RSA-PSS 2048 / SHA-256'], ['rsa-pss-3072', 'RSA-PSS 3072 / SHA-256'], ['rsa-pss-4096', 'RSA-PSS 4096 / SHA-256'],
  ['rsa-pkcs1-2048', 'RSASSA-PKCS1 2048 / SHA-256'], ['rsa-pkcs1-3072', 'RSASSA-PKCS1 3072 / SHA-256'], ['rsa-pkcs1-4096', 'RSASSA-PKCS1 4096 / SHA-256'],
  ['bls12381', 'BLS12-381 (G1 pk, G2 sig, single verify)'], ['bls12381-agg100', 'BLS12-381 aggregate-verify 100 sigs, same msg (1 op = 100 sigs)'],
  ['mldsa44', 'ML-DSA-44 (FIPS 204)'], ['mldsa65', 'ML-DSA-65 (FIPS 204)'], ['mldsa87', 'ML-DSA-87 (FIPS 204)'],
  ['slhdsa-sha2-128s', 'SLH-DSA-SHA2-128s (FIPS 205)'], ['slhdsa-sha2-128f', 'SLH-DSA-SHA2-128f (FIPS 205)'],
  ['slhdsa-shake-128s', 'SLH-DSA-SHAKE-128s (FIPS 205)'], ['slhdsa-shake-128f', 'SLH-DSA-SHAKE-128f (FIPS 205)'],
  ['falcon512', 'Falcon-512 (FN-DSA)'], ['falcon1024', 'Falcon-1024 (FN-DSA)'],
  ['falcon512-padded', 'Falcon-512 padded'], ['falcon1024-padded', 'Falcon-1024 padded'],
];

export const NIST = {
  'ecdsa-p256': {crv: 'P-256', hash: 'SHA-256', node: 'sha256', noble: p256, n: 32},
  'ecdsa-p384': {crv: 'P-384', hash: 'SHA-384', node: 'sha384', noble: p384, n: 48},
  'ecdsa-p521': {crv: 'P-521', hash: 'SHA-512', node: 'sha512', noble: p521, n: 66},
};
export const ecJwk = (algo, v) => { const {crv, n} = NIST[algo]; return {kty: 'EC', crv, x: b64u(v.pub.slice(1, 1 + n)), y: b64u(v.pub.slice(1 + n)), d: b64u(v.priv)}; };

const subtle = () => globalThis.crypto && globalThis.crypto.subtle;
const need = () => { if (!subtle()) throw new Error('WebCrypto unavailable (insecure context?)'); return subtle(); };
const I = (algo, impl, native, async, make) => ({algo, impl, native, async, make});

export const noble = {
  ecdsa: (curve, lowS) => v => ({verify: (s, m) => curve.verify(s, m, v.pub, {lowS: false}), sign: m => curve.sign(m, v.priv, {lowS})}),
  plain: lib => v => ({verify: (s, m) => lib.verify(s, m, v.pub), sign: m => lib.sign(m, v.priv)}),
};
const pq = (lib, seedKey) => v => { const sk = seedKey ? lib.keygen(v.priv).secretKey : v.priv; return {verify: (s, m) => lib.verify(s, m, v.pub), sign: m => lib.sign(m, sk)}; };
const L = bls12_381.longSignatures;
const blsHash = m => L.hash(m, 'BLS_SIG_BLS12381G2_XMD:SHA-256_SSWU_RO_POP_');

export const impls = [];
for (const a of Object.keys(NIST)) {
  const {crv, hash, noble: curve} = NIST[a];
  impls.push(I(a, 'noble-js', false, false, noble.ecdsa(curve, false)));
  impls.push(I(a, 'webcrypto', true, true, async v => {
    const s = need(), alg = {name: 'ECDSA', namedCurve: crv}, sa = {name: 'ECDSA', hash};
    const sk = await s.importKey('jwk', {...ecJwk(a, v), ext: true}, alg, false, ['sign']);
    const pk = await s.importKey('raw', v.pub, alg, false, ['verify']);
    return {verify: (sig, m) => s.verify(sa, pk, sig, m), sign: async m => new Uint8Array(await s.sign(sa, sk, m))};
  }));
}
impls.push(I('ecdsa-k1', 'noble-js', false, false, noble.ecdsa(secp256k1, true)));
impls.push(I('schnorr-k1', 'noble-js', false, false, noble.plain(schnorr)));
impls.push(I('ed25519', 'noble-js', false, false, noble.plain(ed25519)));
impls.push(I('ed25519', 'tweetnacl-js', false, false, v => {
  const sk = new Uint8Array(64); sk.set(v.priv); sk.set(v.pub, 32);
  return {verify: (s, m) => nacl.sign.detached.verify(m, s, v.pub), sign: m => nacl.sign.detached(m, sk)};
}));
impls.push(I('ed448', 'noble-js', false, false, noble.plain(ed448)));
for (const [a, name] of [['ed25519', 'Ed25519'], ['ed448', 'Ed448']]) {
  impls.push(I(a, 'webcrypto', true, true, async v => {
    const s = need(), alg = {name};
    const sk = await s.importKey('jwk', {kty: 'OKP', crv: name, x: b64u(v.pub), d: b64u(v.priv), ext: true}, alg, false, ['sign']);
    const pk = await s.importKey('raw', v.pub, alg, false, ['verify']);
    return {verify: (sig, m) => s.verify(alg, pk, sig, m), sign: async m => new Uint8Array(await s.sign(alg, sk, m))};
  }));
}
for (const bits of [2048, 3072, 4096]) {
  for (const [kind, name, sa] of [['pss', 'RSA-PSS', {name: 'RSA-PSS', saltLength: 32}], ['pkcs1', 'RSASSA-PKCS1-v1_5', {name: 'RSASSA-PKCS1-v1_5'}]]) {
    impls.push(I(`rsa-${kind}-${bits}`, 'webcrypto', true, true, async v => {
      const s = need(), alg = {name, hash: 'SHA-256'};
      const sk = await s.importKey('pkcs8', v.priv, alg, false, ['sign']);
      const pk = await s.importKey('spki', v.pub, alg, false, ['verify']);
      return {verify: (sig, m) => s.verify(sa, pk, sig, m), sign: async m => new Uint8Array(await s.sign(sa, sk, m))};
    }));
  }
}
impls.push(I('bls12381', 'noble-js', false, false, v => {
  return {verify: (s, m) => L.verify(s, blsHash(m), v.pub), sign: m => L.sign(blsHash(m), v.priv).toBytes()};
}));
impls.push(I('bls12381-agg100', 'noble-js', false, false, v => {
  const pubs = v.extra.pubs.map(unhex);
  return {verify: (s, m) => L.verify(s, blsHash(m), L.aggregatePublicKeys(pubs).toBytes()),
          sign: m => L.aggregateSignatures(v.extra.privs.map(unhex).map(k => L.sign(blsHash(m), k))).toBytes()};
}));
for (const [a, lib] of [['mldsa44', ml_dsa44], ['mldsa65', ml_dsa65], ['mldsa87', ml_dsa87]]) {
  impls.push(I(a, 'noble-js', false, false, pq(lib, true)));
  const name = a.replace('mldsa', 'ML-DSA-');
  impls.push(I(a, 'webcrypto', true, true, async v => {
    const s = need(), alg = {name};
    const sk = await s.importKey('raw-seed', v.priv, alg, false, ['sign']);
    const pk = await s.importKey('raw-public', v.pub, alg, false, ['verify']);
    return {verify: (sig, m) => s.verify(alg, pk, sig, m), sign: async m => new Uint8Array(await s.sign(alg, sk, m))};
  }));
}
for (const [a, lib] of [['slhdsa-sha2-128s', slh_dsa_sha2_128s], ['slhdsa-sha2-128f', slh_dsa_sha2_128f], ['slhdsa-shake-128s', slh_dsa_shake_128s], ['slhdsa-shake-128f', slh_dsa_shake_128f]]) impls.push(I(a, 'noble-js', false, false, pq(lib, false)));
for (const [a, lib] of [['falcon512', falcon512], ['falcon1024', falcon1024], ['falcon512-padded', falcon512padded], ['falcon1024-padded', falcon1024padded]]) impls.push(I(a, 'noble-js', false, false, pq(lib, false)));

export const keygen = {
  nist: a => { const c = NIST[a].noble, k = c.keygen(); return {pub: c.getPublicKey(k.secretKey, false), priv: k.secretKey}; },
  'ecdsa-k1': () => { const k = secp256k1.keygen(); return {pub: secp256k1.getPublicKey(k.secretKey, false), priv: k.secretKey}; },
  'schnorr-k1': () => { const k = schnorr.keygen(); return {pub: k.publicKey, priv: k.secretKey}; },
  ed25519: () => { const k = ed25519.keygen(); return {pub: k.publicKey, priv: k.secretKey}; },
  ed448: () => { const k = ed448.keygen(); return {pub: k.publicKey, priv: k.secretKey}; },
  bls12381: () => { const k = L.keygen(); return {pub: k.publicKey.toBytes(), priv: k.secretKey}; },
  mldsa: lib => { const seed = crypto.getRandomValues(new Uint8Array(32)); return {pub: lib.keygen(seed).publicKey, priv: seed}; },
  pq: (lib, seedLen) => { const k = lib.keygen(seedLen ? crypto.getRandomValues(new Uint8Array(seedLen)) : undefined); return {pub: k.publicKey, priv: k.secretKey}; },
  libs: {ml_dsa44, ml_dsa65, ml_dsa87, slh_dsa_sha2_128s, slh_dsa_sha2_128f, slh_dsa_shake_128s, slh_dsa_shake_128f, falcon512, falcon1024, falcon512padded, falcon1024padded},
  L,
};
