// Node-only impls (node:crypto, native blst) added on top of common impls.
import nodeCrypto from 'node:crypto';
import {oqsImpls} from './oqs.mjs';
import {impls as common, NIST, ecJwk, b64u} from './common.mjs';
const c = nodeCrypto;
const I = (algo, impl, native, async, make) => ({algo, impl, native, async, make});
export const nodeOnly = [];
for (const a of Object.keys(NIST)) {
  const {node} = NIST[a];
  nodeOnly.push(I(a, 'node:crypto', true, false, v => {
    const j = ecJwk(a, v), sk = c.createPrivateKey({key: j, format: 'jwk'}), {d, ...pj} = j, pk = c.createPublicKey({key: pj, format: 'jwk'});
    return {verify: (s, m) => c.verify(node, m, {key: pk, dsaEncoding: 'ieee-p1363'}, s), sign: m => new Uint8Array(c.sign(node, m, {key: sk, dsaEncoding: 'ieee-p1363'}))};
  }));
}
nodeOnly.push(I('ecdsa-k1', 'node:crypto', true, false, v => {
  const n = 32, j = {kty: 'EC', crv: 'secp256k1', x: b64u(v.pub.slice(1, 33)), y: b64u(v.pub.slice(33)), d: b64u(v.priv)};
  const sk = c.createPrivateKey({key: j, format: 'jwk'}), {d, ...pj} = j, pk = c.createPublicKey({key: pj, format: 'jwk'});
  return {verify: (s, m) => c.verify('sha256', m, {key: pk, dsaEncoding: 'ieee-p1363'}, s), sign: m => new Uint8Array(c.sign('sha256', m, {key: sk, dsaEncoding: 'ieee-p1363'}))};
}));
for (const [a, crv] of [['ed25519', 'Ed25519'], ['ed448', 'Ed448']]) nodeOnly.push(I(a, 'node:crypto', true, false, v => {
  const j = {kty: 'OKP', crv, x: b64u(v.pub), d: b64u(v.priv)};
  const sk = c.createPrivateKey({key: j, format: 'jwk'}), pk = c.createPublicKey({key: {kty: 'OKP', crv, x: j.x}, format: 'jwk'});
  return {verify: (s, m) => c.verify(null, m, pk, s), sign: m => new Uint8Array(c.sign(null, m, sk))};
}));
for (const bits of [2048, 3072, 4096]) for (const kind of ['pss', 'pkcs1']) nodeOnly.push(I(`rsa-${kind}-${bits}`, 'node:crypto', true, false, v => {
  const sk = c.createPrivateKey({key: Buffer.from(v.priv), format: 'der', type: 'pkcs8'}), pk = c.createPublicKey({key: Buffer.from(v.pub), format: 'der', type: 'spki'});
  const o = kind === 'pss' ? {padding: c.constants.RSA_PKCS1_PSS_PADDING, saltLength: 32} : {padding: c.constants.RSA_PKCS1_PADDING};
  return {verify: (s, m) => c.verify('sha256', m, {key: pk, ...o}, s), sign: m => new Uint8Array(c.sign('sha256', m, {key: sk, ...o}))};
}));
const akp = (alg) => v => {
  const sk = c.createPrivateKey({key: {kty: 'AKP', alg, pub: b64u(v.pub), priv: b64u(v.priv)}, format: 'jwk'}), pk = c.createPublicKey({key: {kty: 'AKP', alg, pub: b64u(v.pub)}, format: 'jwk'});
  return {verify: (s, m) => c.verify(null, m, pk, s), sign: m => new Uint8Array(c.sign(null, m, sk))};
};
for (const a of ['mldsa44', 'mldsa65', 'mldsa87']) {
  const alg = a.replace('mldsa', 'ML-DSA-');
  nodeOnly.push(I(a, 'node:crypto', true, false, akp(alg)));
}
for (const [a, alg] of [['slhdsa-sha2-128s', 'SLH-DSA-SHA2-128s'], ['slhdsa-sha2-128f', 'SLH-DSA-SHA2-128f'], ['slhdsa-shake-128s', 'SLH-DSA-SHAKE-128s'], ['slhdsa-shake-128f', 'SLH-DSA-SHAKE-128f']]) nodeOnly.push(I(a, 'node:crypto', true, false, akp(alg)));

// native BLST (supranational) via @chainsafe/blst - Node only
import * as blst from '@chainsafe/blst';
nodeOnly.push(I('bls12381', 'blst-native', true, false, v => {
  const sk = blst.SecretKey.fromBytes(v.priv), pk = blst.PublicKey.fromBytes(v.pub);
  return {verify: (s, m) => blst.verify(m, pk, blst.Signature.fromBytes(s)), sign: m => sk.sign(m).toBytes()};
}));
nodeOnly.push(I('bls12381-agg100', 'blst-native', true, false, v => {
  const pks = v.extra.pubs.map(h => blst.PublicKey.fromBytes(Uint8Array.from(h.match(/../g), x => parseInt(x, 16))));
  const sks = v.extra.privs.map(h => blst.SecretKey.fromBytes(Uint8Array.from(h.match(/../g), x => parseInt(x, 16))));
  return {verify: (s, m) => blst.fastAggregateVerify(m, pks, blst.Signature.fromBytes(s)), sign: m => blst.aggregateSignatures(sks.map(k => k.sign(m))).toBytes()};
}));
export const allImpls = [...common, ...oqsImpls(() => import('@oqs/liboqs-js')), ...nodeOnly];
