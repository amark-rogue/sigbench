# sigbench

Signature verify/sign speed + key/sig/library sizes for GUN SEA key-migration / PQ design.

**Run on your phone: https://amark-rogue.github.io/sigbench/** (tap Quick or Run full)

- Fixed test vectors (`vectors.json`, made in Node) are embedded; every impl must verify Node-made sigs, reject tampered ones, and verify its own sigs before it is timed (cross-verification Node <-> Chromium/Firefox/WebKit).
- `results.md` has the full table from the box (8-core Xeon VM, Node 24.22.1, Chromium 159, Firefox 159, WebKit 27.2).
- Rebuild: `npm i @noble/curves @noble/post-quantum @noble/hashes @oqs/liboqs-js @chainsafe/blst tweetnacl playwright esbuild`, then `node gen-vectors.mjs && node sizes.mjs && node build.mjs`.
- Test keys only; nothing here is secret.
