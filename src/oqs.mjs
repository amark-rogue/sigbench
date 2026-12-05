// liboqs (C compiled to WASM) impls. getLib() resolves the @oqs/liboqs-js module namespace
// (npm import in Node, jsdelivr CDN import in browsers). API: sign(msg, sk), verify(msg, sig, pk).
import {ml_dsa44, ml_dsa65, ml_dsa87} from '@noble/post-quantum/ml-dsa.js';
export const oqsImpls = getLib => {
  const out = [];
  const add = (algo, fn, seedLib) => out.push({algo, impl: 'liboqs-wasm', native: false, async: false, make: async v => {
    const o = await (await getLib())[fn](), sk = seedLib ? seedLib.keygen(v.priv).secretKey : v.priv;
    return {verify: (s, m) => o.verify(m, s, v.pub), sign: m => o.sign(m, sk)};
  }});
  add('mldsa44', 'createMLDSA44', ml_dsa44); add('mldsa65', 'createMLDSA65', ml_dsa65); add('mldsa87', 'createMLDSA87', ml_dsa87);
  add('slhdsa-sha2-128s', 'createSlhDsaSha2128s'); add('slhdsa-sha2-128f', 'createSlhDsaSha2128f');
  add('slhdsa-shake-128s', 'createSlhDsaShake128s'); add('slhdsa-shake-128f', 'createSlhDsaShake128f');
  add('falcon512', 'createFalcon512'); add('falcon1024', 'createFalcon1024');
  add('falcon512-padded', 'createFalconPadded512'); add('falcon1024-padded', 'createFalconPadded1024');
  return out;
};
