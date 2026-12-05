import {MSG, hex, unhex} from './common.mjs';
const now = () => performance.now();
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

// returns ops/s (median of runs). fn does `per` ops per call.
async function measure(fn, isAsync, {ms, runs, per = 1}) {
  let t0 = now(); isAsync ? await fn() : fn(); const one = (now() - t0) / per;
  const slow = one > 300;
  if (!slow) for (let i = 0; i < 3; i++) isAsync ? await fn() : fn();
  const chunk = Math.max(1, Math.floor(4 / Math.max(one * per, 0.001)));
  const res = [];
  for (let r = 0; r < (slow ? 1 : runs); r++) {
    let n = 0, el; const st = now();
    for (;;) {
      if (isAsync) for (let i = 0; i < chunk; i++) await fn(); else for (let i = 0; i < chunk; i++) fn();
      n += chunk * per; el = now() - st;
      if (el >= ms && n >= (slow ? 1 : 2)) break;
    }
    res.push(n / (el / 1000));
  }
  return median(res);
}

export async function verifyQuiet(h, sig, msg = MSG) { try { return !!(await h.verify(sig, msg)); } catch { return false; } }

// Run gate + bench for all impls available in this environment.
export async function runAll({impls, vectors, opts, log = () => {}, only}) {
  const onRow = opts?.onRow; const O = Object.assign({verifyMs: 500, verifyRuns: 3, batchMs: 400, signMs: 400, signRuns: 2, batch: 32}, opts);
  const rows = [], skipped = [], sigs = {}, gate = {};
  for (const [algo, V] of Object.entries(vectors.algos)) {
    if (only && !only.includes(algo)) continue;
    const v = {pub: unhex(V.pub), priv: unhex(V.priv), extra: V.extra};
    const nodeSigs = Object.entries(V.sigs).map(([k, s]) => [k, unhex(s)]);
    const primary = nodeSigs[0][1];
    for (const im of impls.filter(i => i.algo === algo)) {
      const id = algo + '/' + im.impl;
      let h;
      try { h = await im.make(v); } catch (e) { skipped.push({algo, impl: im.impl, reason: 'init: ' + String(e.message || e).slice(0, 120)}); log('skip ' + id); continue; }
      // gate 1: verifies every Node-made signature in the vector (Node -> this env)
      const g = {verifiesNodeSigs: {}, rejectsTamper: false, ownSigVerifies: false};
      try {
        for (const [k, s] of nodeSigs) g.verifiesNodeSigs[k] = await verifyQuiet(h, s);
        const bad = primary.slice(); bad[Math.floor(bad.length / 2)] ^= 1; g.rejectsTamper = !(await verifyQuiet(h, bad));
        const bad2 = MSG.slice(); bad2[3] ^= 1; g.rejectsTamper = g.rejectsTamper && !(await verifyQuiet(h, primary, bad2));
        const own = await h.sign(MSG); (sigs[algo] ??= {})[im.impl] = hex(own);
        g.ownSigVerifies = await verifyQuiet(h, own);
        g.sigLen = own.length;
      } catch (e) { g.error = String(e.message || e).slice(0, 120); }
      gate[id] = g;
      const ok = Object.values(g.verifiesNodeSigs).every(Boolean) && g.rejectsTamper && g.ownSigVerifies;
      const row = {algo, impl: im.impl, native: im.native, async: im.async, pubBytes: v.pub.length, sigBytes: primary.length, ok};
      if (!ok) { skipped.push({algo, impl: im.impl, reason: 'gate failed ' + JSON.stringify(g)}); log('GATE FAIL ' + id); rows.push(row); continue; }
      try {
        row.verify = await measure(() => h.verify(primary, MSG), im.async, {ms: O.verifyMs, runs: O.verifyRuns});
        if (im.async) row.verifyBatch = await measure(() => Promise.all(Array.from({length: O.batch}, () => h.verify(primary, MSG))), true, {ms: O.batchMs, runs: 2, per: O.batch});
        row.sign = await measure(() => h.sign(MSG), im.async, {ms: O.signMs, runs: O.signRuns});
        if (im.async) row.signBatch = await measure(() => Promise.all(Array.from({length: O.batch}, () => h.sign(MSG))), true, {ms: O.batchMs, runs: 1, per: O.batch});
      } catch (e) { row.error = String(e.message || e); }
      log(id + ' verify ' + (row.verify | 0) + '/s sign ' + (row.sign | 0) + '/s');
      rows.push(row); opts?.onRow?.(row);
    }
  }
  return {rows, skipped, sigs, gate};
}

// Verify sigs made elsewhere with every impl here: {algo:{implId:{allVerify:bool, by:{impl:bool}}}}
export async function verifyForeign({impls, vectors, foreignSigs}) {
  const out = {};
  for (const [algo, bySigner] of Object.entries(foreignSigs)) {
    const V = vectors.algos[algo]; if (!V) continue;
    const v = {pub: unhex(V.pub), priv: unhex(V.priv), extra: V.extra};
    const hs = [];
    for (const im of impls.filter(i => i.algo === algo)) { try { hs.push([im.impl, await im.make(v)]); } catch {} }
    for (const [signer, sh] of Object.entries(bySigner)) {
      const by = {};
      for (const [vi, h] of hs) by[vi] = await verifyQuiet(h, unhex(sh));
      (out[algo] ??= {})[signer] = {allVerify: Object.values(by).every(Boolean), by};
    }
  }
  return out;
}

export async function envInfo() {
  const info = {};
  if (typeof process !== 'undefined' && process.versions?.node) { info.runtime = 'node ' + process.version; info.openssl = process.versions.openssl; }
  else { info.runtime = 'browser'; info.ua = navigator.userAgent; }
  return info;
}
